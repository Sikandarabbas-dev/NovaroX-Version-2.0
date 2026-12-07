import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { batchRunReports, Ga4Error, readGa4Config, runRealtimeReport, type Ga4ErrorCode, type ReportResponse } from "./ga4";
import { parseRanked, parseTotals, parseTrend, type Ranked, type Totals, type TrendPoint } from "./parse";
import { resolve, todayIn, type RangeSpec } from "./range";

// Cached GA4 reads for the admin "Website Analytics" page.
//
// - "use cache: remote": the GA4 Data API has per-property token quotas, and serverless instances
//   each have their own memory, so results are kept in the shared (remote) cache where the host
//   provides one (in-memory locally). Reports: 10 minutes; realtime: 1 minute.
// - Failures are returned as values (thrown errors lose their details across the cache
//   boundary) and cached only briefly, so a fixed problem shows up again quickly.
// - Refresh: the page's Refresh button calls updateTag(GA4_TAG) (src/app/admin/analytics-actions.ts).

export const GA4_TAG = "ga4";

export type Failure = { ok: false; code: Ga4ErrorCode; message: string; missing?: string[]; problems?: string[] };
export type Result<T> = { ok: true; data: T } | Failure;

export type Overview = {
  fetchedAt: string;
  timeZone: string;
  totals: Totals;
  previous: Totals;
  trend: TrendPoint[];
  countries: Ranked[];
  cities: Ranked[];
  pages: Ranked[];
  landingPages: Ranked[];
  channels: Ranked[];
  sources: Ranked[];
  devices: Ranked[];
  browsers: Ranked[];
  quota: { dayRemaining: number | null; hourRemaining: number | null } | null;
  /** GA withheld some rows (thresholding) or folded them into "(other)". */
  partial: boolean;
};

export type Realtime = { fetchedAt: string; activeUsers: number; pages: Ranked[]; countries: Ranked[]; devices: Ranked[] };

/** Configuration state, checked outside any cache so new env vars take effect on restart. */
export function analyticsConfigState(): Failure | { ok: true; propertyId: string; clientEmail: string } {
  const check = readGa4Config();
  // The service account email isn't secret (it's what gets added in GA's access settings).
  if (check.ok) return { ok: true, propertyId: check.config.propertyId, clientEmail: check.config.clientEmail };
  if (check.code === "not_configured") {
    return { ok: false, code: "not_configured", message: "Google Analytics reporting isn't connected yet.", missing: check.missing };
  }
  return { ok: false, code: "invalid_config", message: "The Google Analytics settings need fixing.", problems: check.problems };
}

function failure(error: unknown): Failure {
  if (error instanceof Ga4Error) return { ok: false, code: error.code, message: error.message };
  console.error("[analytics] unexpected error", error);
  return { ok: false, code: "unavailable", message: "Something went wrong while loading Google Analytics data. Try again shortly." };
}

const TOP = 10;
const metric = (name: string) => ({ name });
const dim = (name: string) => ({ name });
const byMetric = (metricName: string) => [{ metric: { metricName }, desc: true }];

export async function getOverview(spec: RangeSpec): Promise<Result<Overview>> {
  "use cache: remote";
  cacheTag(GA4_TAG);

  const check = readGa4Config();
  if (!check.ok) {
    cacheLife({ stale: 30, revalidate: 30, expire: 60 });
    return { ok: false, code: check.code, message: "Google Analytics reporting isn't configured." };
  }
  const config = check.config;
  const range = resolve(spec);
  const current = [{ ...range.current }];

  try {
    const [first, second] = await Promise.all([
      batchRunReports(config, [
        {
          dateRanges: [
            { ...range.current, name: "current" },
            { ...range.previous, name: "previous" },
          ],
          metrics: ["totalUsers", "newUsers", "sessions", "screenPageViews"].map(metric),
        },
        {
          dateRanges: current,
          dimensions: [dim(range.granularity === "hour" ? "hour" : "date")],
          metrics: ["totalUsers", "sessions", "screenPageViews"].map(metric),
          limit: 500,
        },
        { dateRanges: current, dimensions: [dim("country")], metrics: [metric("totalUsers")], orderBys: byMetric("totalUsers"), limit: TOP },
        {
          dateRanges: current,
          dimensions: [dim("city"), dim("country")],
          metrics: [metric("totalUsers")],
          orderBys: byMetric("totalUsers"),
          limit: TOP,
        },
        { dateRanges: current, dimensions: [dim("pagePath")], metrics: [metric("screenPageViews")], orderBys: byMetric("screenPageViews"), limit: TOP },
      ]),
      batchRunReports(config, [
        { dateRanges: current, dimensions: [dim("landingPage")], metrics: [metric("sessions")], orderBys: byMetric("sessions"), limit: TOP },
        { dateRanges: current, dimensions: [dim("sessionDefaultChannelGroup")], metrics: [metric("sessions")], orderBys: byMetric("sessions"), limit: 25 },
        { dateRanges: current, dimensions: [dim("sessionSource")], metrics: [metric("sessions")], orderBys: byMetric("sessions"), limit: TOP },
        { dateRanges: current, dimensions: [dim("deviceCategory")], metrics: [metric("totalUsers")], orderBys: byMetric("totalUsers"), limit: 10 },
        {
          dateRanges: current,
          dimensions: [dim("browser")],
          metrics: [metric("totalUsers")],
          orderBys: byMetric("totalUsers"),
          limit: 25,
          returnPropertyQuota: true,
        },
      ]),
    ]);
    const all: ReportResponse[] = [...first, ...second];
    const timeZone = all.find((r) => r.metadata?.timeZone)?.metadata?.timeZone ?? "UTC";
    const today = todayIn(timeZone);
    const totals = parseTotals(first[0]);
    const quota = second[4]?.propertyQuota;

    cacheLife({ stale: 60, revalidate: 600, expire: 3600 });
    return {
      ok: true,
      data: {
        fetchedAt: new Date().toISOString(),
        timeZone,
        totals: totals.current,
        previous: totals.previous,
        trend: parseTrend(first[1], range, today, timeZone),
        countries: parseRanked(first[2]),
        cities: parseRanked(first[3], { join: ", " }),
        pages: parseRanked(first[4]),
        landingPages: parseRanked(second[0]),
        channels: parseRanked(second[1]),
        sources: parseRanked(second[2]),
        devices: parseRanked(second[3]),
        browsers: parseRanked(second[4]),
        quota: quota
          ? { dayRemaining: quota.tokensPerDay?.remaining ?? null, hourRemaining: quota.tokensPerHour?.remaining ?? null }
          : null,
        partial: all.some((r) => r.metadata?.subjectToThresholding || r.metadata?.dataLossFromOtherRow),
      },
    };
  } catch (error) {
    const f = failure(error);
    // Quota errors: wait longer before asking Google again.
    if (f.code === "quota") cacheLife({ stale: 60, revalidate: 300, expire: 600 });
    else cacheLife({ stale: 30, revalidate: 30, expire: 60 });
    return f;
  }
}

export async function getRealtime(): Promise<Result<Realtime>> {
  "use cache: remote";
  cacheTag(GA4_TAG);

  const check = readGa4Config();
  if (!check.ok) {
    cacheLife({ stale: 30, revalidate: 30, expire: 60 });
    return { ok: false, code: check.code, message: "Google Analytics reporting isn't configured." };
  }
  const config = check.config;
  const active = [metric("activeUsers")];
  try {
    // Realtime has its own quota and no batch endpoint; four small requests (last 30 minutes).
    const [total, pages, countries, devices] = await Promise.all([
      runRealtimeReport(config, { metrics: active }),
      runRealtimeReport(config, { dimensions: [dim("unifiedScreenName")], metrics: active, orderBys: byMetric("activeUsers"), limit: 8 }),
      runRealtimeReport(config, { dimensions: [dim("country")], metrics: active, orderBys: byMetric("activeUsers"), limit: 8 }),
      runRealtimeReport(config, { dimensions: [dim("deviceCategory")], metrics: active, orderBys: byMetric("activeUsers"), limit: 5 }),
    ]);
    cacheLife({ stale: 30, revalidate: 60, expire: 300 });
    return {
      ok: true,
      data: {
        fetchedAt: new Date().toISOString(),
        activeUsers: Number(total.rows?.[0]?.metricValues?.[0]?.value ?? 0) || 0,
        pages: parseRanked(pages),
        countries: parseRanked(countries),
        devices: parseRanked(devices),
      },
    };
  } catch (error) {
    const f = failure(error);
    if (f.code === "quota") cacheLife({ stale: 60, revalidate: 300, expire: 600 });
    else cacheLife({ stale: 30, revalidate: 30, expire: 60 });
    return f;
  }
}
