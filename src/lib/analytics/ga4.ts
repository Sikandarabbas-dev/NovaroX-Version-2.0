import "server-only";
import { createPrivateKey, createSign, type KeyObject } from "node:crypto";

// Minimal client for the official Google Analytics Data API v1beta (REST), authenticated as a
// service account with the read-only Analytics scope. No SDK: a signed JWT (RS256, node:crypto)
// is exchanged for a short-lived access token at Google's OAuth endpoint. The private key and the
// token stay on the server; nothing here is ever sent to the browser.
//
// Docs: https://developers.google.com/analytics/devguides/reporting/data/v1/rest

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const API = "https://analyticsdata.googleapis.com/v1beta";
const SCOPE = "https://www.googleapis.com/auth/analytics.readonly";
const TIMEOUT_MS = 15_000;

export type Ga4Config = { propertyId: string; clientEmail: string; privateKey: string };

export type Ga4ErrorCode =
  | "not_configured"
  | "invalid_config"
  | "invalid_credentials"
  | "api_disabled"
  | "permission"
  | "not_found"
  | "quota"
  | "bad_request"
  | "unavailable";

export class Ga4Error extends Error {
  code: Ga4ErrorCode;
  status?: number;
  constructor(code: Ga4ErrorCode, message: string, status?: number) {
    super(message);
    this.name = "Ga4Error";
    this.code = code;
    this.status = status;
  }
}

export type ConfigCheck =
  | { ok: true; config: Ga4Config }
  | { ok: false; code: "not_configured"; missing: string[] }
  | { ok: false; code: "invalid_config"; problems: string[] };

/** Reads and checks the server-only reporting credentials. Never returns the key to callers that render. */
export function readGa4Config(env: NodeJS.ProcessEnv = process.env): ConfigCheck {
  const rawId = env.GA4_PROPERTY_ID?.trim() ?? "";
  const clientEmail = env.GA4_CLIENT_EMAIL?.trim() ?? "";
  // Vercel and .env files often carry the PEM on one line with literal "\n"; also strip quotes.
  const privateKey = (env.GA4_PRIVATE_KEY ?? "").trim().replace(/^"|"$/g, "").replace(/\\n/g, "\n");

  const missing = [
    !rawId && "GA4_PROPERTY_ID",
    !clientEmail && "GA4_CLIENT_EMAIL",
    !privateKey && "GA4_PRIVATE_KEY",
  ].filter(Boolean) as string[];
  if (missing.length) return { ok: false, code: "not_configured", missing };

  const propertyId = rawId.replace(/^properties\//, "");
  const problems: string[] = [];
  if (!/^\d{5,15}$/.test(propertyId)) {
    problems.push("GA4_PROPERTY_ID must be the numeric property ID (Admin → Property details), not the G- measurement ID.");
  }
  if (!/^[^@\s]+@[^@\s]+\.gserviceaccount\.com$/.test(clientEmail)) {
    problems.push("GA4_CLIENT_EMAIL must be the service account's email (ends with .gserviceaccount.com).");
  }
  if (!/-----BEGIN (RSA )?PRIVATE KEY-----/.test(privateKey)) {
    problems.push("GA4_PRIVATE_KEY must be the service account's private key, starting with -----BEGIN PRIVATE KEY-----.");
  }
  if (problems.length) return { ok: false, code: "invalid_config", problems };
  return { ok: true, config: { propertyId, clientEmail, privateKey } };
}

/* ------------------------------------------------------------------------------------------ */
/* Access tokens                                                                              */

const b64url = (input: Buffer | string) => Buffer.from(input).toString("base64url");

/** A signed JWT assertion for the OAuth 2.0 service-account flow. Exported for tests. */
export function signAssertion(config: Pick<Ga4Config, "clientEmail" | "privateKey">, nowSec = Math.floor(Date.now() / 1000)) {
  let key: KeyObject;
  try {
    key = createPrivateKey(config.privateKey);
  } catch {
    throw new Ga4Error("invalid_credentials", "GA4_PRIVATE_KEY couldn't be read as a private key. Copy the whole private_key value from the JSON key file.");
  }
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = b64url(
    JSON.stringify({ iss: config.clientEmail, scope: SCOPE, aud: TOKEN_URL, iat: nowSec, exp: nowSec + 3600 }),
  );
  const signature = createSign("RSA-SHA256").update(`${header}.${claims}`).sign(key);
  return `${header}.${claims}.${b64url(signature)}`;
}

type CachedToken = { email: string; token: string; expiresAt: number };
const g = globalThis as unknown as { __nxGa4Token?: CachedToken };

async function accessToken(config: Ga4Config): Promise<string> {
  const cached = g.__nxGa4Token;
  if (cached && cached.email === config.clientEmail && cached.expiresAt - 60_000 > Date.now()) return cached.token;

  let res: Response;
  try {
    res = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion: signAssertion(config),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof Ga4Error) throw error;
    throw new Ga4Error("unavailable", "Couldn't reach Google's sign-in service. Check the server's internet connection and try again.");
  }
  const body = (await res.json().catch(() => ({}))) as { access_token?: string; expires_in?: number; error?: string };
  if (!res.ok || !body.access_token) {
    if (res.status >= 500) throw new Ga4Error("unavailable", "Google's sign-in service is unavailable. Try again shortly.", res.status);
    throw new Ga4Error(
      "invalid_credentials",
      "Google refused the service account credentials (" +
        (body.error ?? `HTTP ${res.status}`) +
        "). Check GA4_CLIENT_EMAIL and GA4_PRIVATE_KEY, and that the key hasn't been deleted.",
      res.status,
    );
  }
  g.__nxGa4Token = {
    email: config.clientEmail,
    token: body.access_token,
    expiresAt: Date.now() + (body.expires_in ?? 3600) * 1000,
  };
  return body.access_token;
}

/* ------------------------------------------------------------------------------------------ */
/* Data API                                                                                   */

type ApiErrorBody = { error?: { code?: number; message?: string; status?: string; details?: { reason?: string }[] } };

/** Maps a Data API error response to a typed, user-presentable error. Exported for tests. */
export function toGa4Error(status: number, body: ApiErrorBody): Ga4Error {
  const err = body.error ?? {};
  const message = err.message ?? `HTTP ${status}`;
  const reasons = (err.details ?? []).map((d) => d.reason);
  if (status === 403 && (reasons.includes("SERVICE_DISABLED") || /has not been used|is disabled/i.test(message))) {
    return new Ga4Error(
      "api_disabled",
      "The Google Analytics Data API isn't enabled in the service account's Google Cloud project. Enable it (APIs & Services → Library → Google Analytics Data API) and try again in a few minutes.",
      status,
    );
  }
  if (status === 403 || err.status === "PERMISSION_DENIED") {
    return new Ga4Error(
      "permission",
      "The service account can't read this GA4 property. In Google Analytics → Admin → Property access management, add the service account's email as a Viewer.",
      status,
    );
  }
  if (status === 401) return new Ga4Error("invalid_credentials", "Google rejected the access token. Check the service account key.", status);
  if (status === 404) return new Ga4Error("not_found", "No GA4 property with that ID was found. Check GA4_PROPERTY_ID.", status);
  if (status === 429 || err.status === "RESOURCE_EXHAUSTED") {
    return new Ga4Error("quota", "The GA4 API quota for this property is used up for now. The data will load again when the quota resets (hourly / daily).", status);
  }
  if (status === 400) return new Ga4Error("bad_request", `Google Analytics rejected the report request: ${message}`, status);
  return new Ga4Error("unavailable", `Google Analytics is unavailable right now (${message}). Try again shortly.`, status);
}

async function call<T>(config: Ga4Config, method: string, body: unknown): Promise<T> {
  const token = await accessToken(config);
  let res: Response;
  try {
    res = await fetch(`${API}/properties/${config.propertyId}:${method}`, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
  } catch {
    throw new Ga4Error("unavailable", "Couldn't reach the Google Analytics Data API. Try again shortly.");
  }
  const json = (await res.json().catch(() => ({}))) as T & ApiErrorBody;
  if (!res.ok) {
    if (res.status === 401) g.__nxGa4Token = undefined;
    throw toGa4Error(res.status, json);
  }
  return json;
}

/* Request / response shapes (the subset this app uses). */

export type DateRange = { startDate: string; endDate: string; name?: string };
export type ReportRequest = {
  dateRanges?: DateRange[];
  dimensions?: { name: string }[];
  metrics: { name: string }[];
  orderBys?: ({ metric: { metricName: string }; desc?: boolean } | { dimension: { dimensionName: string }; desc?: boolean })[];
  limit?: number;
  keepEmptyRows?: boolean;
  returnPropertyQuota?: boolean;
  minuteRanges?: { startMinutesAgo: number; endMinutesAgo: number }[];
};
export type QuotaStatus = { consumed?: number; remaining?: number };
export type PropertyQuota = {
  tokensPerDay?: QuotaStatus;
  tokensPerHour?: QuotaStatus;
  tokensPerProjectPerHour?: QuotaStatus;
};
export type ReportResponse = {
  dimensionHeaders?: { name: string }[];
  metricHeaders?: { name: string }[];
  rows?: { dimensionValues?: { value?: string }[]; metricValues?: { value?: string }[] }[];
  rowCount?: number;
  propertyQuota?: PropertyQuota;
  metadata?: { timeZone?: string; subjectToThresholding?: boolean; dataLossFromOtherRow?: boolean };
};

export async function batchRunReports(config: Ga4Config, requests: ReportRequest[]): Promise<ReportResponse[]> {
  if (requests.length > 5) throw new Error("batchRunReports accepts at most 5 requests.");
  const res = await call<{ reports?: ReportResponse[] }>(config, "batchRunReports", { requests });
  return res.reports ?? [];
}

export function runRealtimeReport(config: Ga4Config, request: ReportRequest): Promise<ReportResponse> {
  return call<ReportResponse>(config, "runRealtimeReport", request);
}
