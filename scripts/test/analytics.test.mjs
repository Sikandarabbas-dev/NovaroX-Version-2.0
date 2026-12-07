// GA4 integration: config checks, JWT signing, error mapping, range parsing and report parsing.
// No network: nothing here talks to Google.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createVerify, generateKeyPairSync } from "node:crypto";
import { readGa4Config, signAssertion, toGa4Error } from "@/lib/analytics/ga4";
import { parseRange, resolve, daysOf } from "@/lib/analytics/range";
import { parseTotals, parseRanked, parseTrend, pctChange } from "@/lib/analytics/parse";
import { toSlices, CHANNEL_COLORS } from "@/lib/analytics/colors";

const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const pem = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
const email = "reader@novarox-test.iam.gserviceaccount.com";

test("config: reports exactly which variables are missing", () => {
  const r = readGa4Config({});
  assert.equal(r.ok, false);
  assert.deepEqual(r.missing, ["GA4_PROPERTY_ID", "GA4_CLIENT_EMAIL", "GA4_PRIVATE_KEY"]);
});

test("config: rejects a measurement ID used as property ID, accepts escaped PEM newlines", () => {
  const bad = readGa4Config({ GA4_PROPERTY_ID: "G-ABC123", GA4_CLIENT_EMAIL: email, GA4_PRIVATE_KEY: pem });
  assert.equal(bad.ok, false);
  assert.equal(bad.code, "invalid_config");
  const ok = readGa4Config({ GA4_PROPERTY_ID: "properties/412345678", GA4_CLIENT_EMAIL: email, GA4_PRIVATE_KEY: `"${pem.replace(/\n/g, "\\n")}"` });
  assert.equal(ok.ok, true);
  assert.equal(ok.config.propertyId, "412345678");
  assert.match(ok.config.privateKey, /^-----BEGIN PRIVATE KEY-----\n/);
});

test("JWT assertion: RS256, read-only scope, verifiable with the public key", () => {
  const jwt = signAssertion({ clientEmail: email, privateKey: pem }, 1_800_000_000);
  const [h, c, s] = jwt.split(".");
  assert.deepEqual(JSON.parse(Buffer.from(h, "base64url")), { alg: "RS256", typ: "JWT" });
  const claims = JSON.parse(Buffer.from(c, "base64url"));
  assert.equal(claims.iss, email);
  assert.equal(claims.scope, "https://www.googleapis.com/auth/analytics.readonly");
  assert.equal(claims.exp - claims.iat, 3600);
  assert.ok(createVerify("RSA-SHA256").update(`${h}.${c}`).verify(publicKey, Buffer.from(s, "base64url")));
});

test("JWT assertion: an unreadable key is an invalid_credentials error, not a crash", () => {
  assert.throws(() => signAssertion({ clientEmail: email, privateKey: "-----BEGIN PRIVATE KEY-----\nnope\n-----END PRIVATE KEY-----" }), {
    code: "invalid_credentials",
  });
});

test("API errors map to clear categories", () => {
  assert.equal(toGa4Error(403, { error: { status: "PERMISSION_DENIED", message: "User does not have sufficient permissions" } }).code, "permission");
  assert.equal(toGa4Error(403, { error: { message: "Google Analytics Data API has not been used in project 1 before or it is disabled.", details: [{ reason: "SERVICE_DISABLED" }] } }).code, "api_disabled");
  assert.equal(toGa4Error(429, { error: { status: "RESOURCE_EXHAUSTED" } }).code, "quota");
  assert.equal(toGa4Error(404, {}).code, "not_found");
  assert.equal(toGa4Error(503, {}).code, "unavailable");
});

test("ranges: presets, custom validation and previous period", () => {
  assert.deepEqual(resolve({ kind: "preset", preset: "7d" }).current, { startDate: "6daysAgo", endDate: "today" });
  assert.deepEqual(resolve({ kind: "preset", preset: "7d" }).previous, { startDate: "13daysAgo", endDate: "7daysAgo" });
  assert.equal(resolve({ kind: "preset", preset: "today" }).granularity, "hour");
  const custom = parseRange({ range: "custom", from: "2026-11-01", to: "2026-11-30" }, "2026-12-07");
  assert.equal(custom.ok, true);
  assert.deepEqual(custom.range.previous, { startDate: "2026-10-02", endDate: "2026-10-31" });
  for (const [from, to] of [["2026-11-30", "2026-11-01"], ["2026-02-31", "2026-03-01"], ["2026-12-01", "2027-01-30"], ["", ""]]) {
    const r = parseRange({ range: "custom", from, to }, "2026-12-07");
    assert.equal(r.ok, false, `${from}..${to}`);
    assert.equal(r.range.label, "Last 7 days");
  }
  assert.equal(parseRange({ range: "nonsense" }).range.label, "Last 7 days");
});

test("reports: totals per date range, ranked rows, gap-filled trend", () => {
  const totals = parseTotals({
    rows: [
      { dimensionValues: [{ value: "current" }], metricValues: [{ value: "120" }, { value: "80" }, { value: "150" }, { value: "400" }] },
      { dimensionValues: [{ value: "previous" }], metricValues: [{ value: "100" }, { value: "70" }, { value: "130" }, { value: "390" }] },
    ],
  });
  assert.deepEqual(totals.current, { users: 120, newUsers: 80, sessions: 150, views: 400 });
  assert.equal(totals.previous.users, 100);
  assert.deepEqual(parseTotals(undefined).current, { users: 0, newUsers: 0, sessions: 0, views: 0 });

  const cities = parseRanked({ rows: [{ dimensionValues: [{ value: "(not set)" }, { value: "Pakistan" }], metricValues: [{ value: "5" }] }] }, { join: ", " });
  assert.deepEqual(cities, [{ key: "(not set)|Pakistan", label: "Unknown, Pakistan", value: 5 }]);

  const range = resolve({ kind: "preset", preset: "7d" });
  assert.equal(daysOf(range, "2026-12-07").length, 7);
  const trend = parseTrend({ rows: [{ dimensionValues: [{ value: "20261205" }], metricValues: [{ value: "3" }, { value: "4" }, { value: "9" }] }] }, range, "2026-12-07", "Asia/Karachi");
  assert.equal(trend.length, 7);
  assert.equal(trend[0].key, "2026-12-01");
  assert.deepEqual(trend.find((p) => p.key === "2026-12-05"), { key: "2026-12-05", label: "5 Dec", users: 3, sessions: 4, views: 9 });
  assert.equal(trend.filter((p) => p.users === 0).length, 6);
});

test("donut slices: fixed colours per entity, the rest folded into Other", () => {
  const { slices, otherNames } = toSlices(
    [
      { key: "a", label: "Direct", value: 10 },
      { key: "b", label: "Paid Search", value: 3 },
      { key: "c", label: "Organic Search", value: 5 },
    ],
    CHANNEL_COLORS,
  );
  assert.deepEqual(slices.map((s) => [s.label, s.color]), [["Direct", "var(--series-2)"], ["Organic Search", "var(--series-1)"], ["Other", "#6b7385"]]);
  assert.deepEqual(otherNames, ["Paid Search"]);
  assert.equal(pctChange(5, 0), null);
  assert.equal(pctChange(150, 100), 50);
});
