import type { ReportResponse } from "./ga4";
import { daysOf, type ResolvedRange } from "./range";

// Turns GA4 Data API responses into the shapes the admin page renders. Pure functions: every
// number shown comes straight from a GA4 row; missing rows become 0, never an estimate.

export type Totals = { users: number; newUsers: number; sessions: number; views: number };
export type Ranked = { key: string; label: string; value: number };
export type TrendPoint = { key: string; label: string; users: number; sessions: number; views: number };

const num = (v: string | undefined) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

export const ZERO_TOTALS: Totals = { users: 0, newUsers: 0, sessions: 0, views: 0 };

/** Totals report: no dimensions, metrics [totalUsers,newUsers,sessions,screenPageViews], date ranges "current"/"previous". */
export function parseTotals(report: ReportResponse | undefined): { current: Totals; previous: Totals } {
  const out = { current: { ...ZERO_TOTALS }, previous: { ...ZERO_TOTALS } };
  for (const row of report?.rows ?? []) {
    const name = row.dimensionValues?.[0]?.value;
    const m = row.metricValues ?? [];
    const t: Totals = { users: num(m[0]?.value), newUsers: num(m[1]?.value), sessions: num(m[2]?.value), views: num(m[3]?.value) };
    if (name === "previous" || name === "date_range_1") out.previous = t;
    else out.current = t;
  }
  return out;
}

/** A label for GA's placeholder values. */
export function cleanLabel(value: string | undefined, fallback = "Unknown") {
  const v = (value ?? "").trim();
  return !v || v === "(not set)" || v === "(other)" ? fallback : v;
}

/** One dimension + one metric, already sorted and limited by the request. */
export function parseRanked(report: ReportResponse | undefined, opts: { join?: string } = {}): Ranked[] {
  return (report?.rows ?? []).map((row) => {
    const dims = (row.dimensionValues ?? []).map((d) => d.value ?? "");
    const label = opts.join !== undefined ? dims.map((d) => cleanLabel(d)).join(opts.join) : cleanLabel(dims[0]);
    return { key: dims.join("|"), label, value: num(row.metricValues?.[0]?.value) };
  });
}

function hourIn(timeZone: string, now: Date) {
  try {
    return Number(new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", hourCycle: "h23" }).format(now));
  } catch {
    return now.getUTCHours();
  }
}

/**
 * Trend report: dimension "date" (YYYYMMDD) or "hour" (00–23), metrics [totalUsers, sessions,
 * screenPageViews]. Fills the gaps so quiet days/hours show as 0.
 */
export function parseTrend(
  report: ReportResponse | undefined,
  range: ResolvedRange,
  today: string,
  timeZone: string,
  now = new Date(),
): TrendPoint[] {
  const byKey = new Map<string, Omit<TrendPoint, "key" | "label">>();
  for (const row of report?.rows ?? []) {
    const raw = row.dimensionValues?.[0]?.value ?? "";
    const key = range.granularity === "hour" ? raw.padStart(2, "0") : `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}`;
    const m = row.metricValues ?? [];
    byKey.set(key, { users: num(m[0]?.value), sessions: num(m[1]?.value), views: num(m[2]?.value) });
  }
  const empty = { users: 0, sessions: 0, views: 0 };

  if (range.granularity === "hour") {
    const day = range.spec.kind === "custom" ? range.spec.start : today;
    const last = day === today ? hourIn(timeZone, now) : day < today ? 23 : -1;
    return Array.from({ length: last + 1 }, (_, h) => {
      const key = String(h).padStart(2, "0");
      return { key, label: `${key}:00`, ...(byKey.get(key) ?? empty) };
    });
  }
  return daysOf(range, today).map((day) => ({
    key: day,
    label: new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }),
    ...(byKey.get(day) ?? empty),
  }));
}

/** Whole-number % change; null when there's nothing to compare against. */
export function pctChange(now: number, prev: number): number | null {
  if (prev === 0) return now === 0 ? 0 : null;
  return Math.round(((now - prev) / prev) * 100);
}
