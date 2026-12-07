// Date ranges for the Website Analytics page. Presets use GA4's relative dates ("6daysAgo",
// "today"), which GA resolves in the property's own time zone; custom ranges are YYYY-MM-DD.
// Every range is compared with the period of the same length right before it.

export const PRESETS = {
  today: { label: "Today", days: 1 },
  "7d": { label: "7 days", days: 7 },
  "30d": { label: "30 days", days: 30 },
  "90d": { label: "90 days", days: 90 },
} as const;
export type Preset = keyof typeof PRESETS;

/** GA4 keeps standard-property data for up to 14 months; longer ranges aren't useful here. */
export const MAX_CUSTOM_DAYS = 400;

export type RangeSpec = { kind: "preset"; preset: Preset } | { kind: "custom"; start: string; end: string };

export type ResolvedRange = {
  spec: RangeSpec;
  /** e.g. "Last 7 days" or "1 Nov 2026 – 30 Nov 2026" */
  label: string;
  /** Caption for comparisons, e.g. "vs previous 7 days". */
  compareLabel: string;
  days: number;
  current: { startDate: string; endDate: string };
  previous: { startDate: string; endDate: string };
  granularity: "hour" | "date";
};

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const DAY = 86_400_000;

function parseIso(s: string): number | null {
  if (!ISO.test(s)) return null;
  const t = Date.parse(`${s}T00:00:00Z`);
  // Reject roll-overs such as 2026-02-31.
  return Number.isNaN(t) || new Date(t).toISOString().slice(0, 10) !== s ? null : t;
}
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);

export function formatIsoDate(s: string) {
  const t = parseIso(s);
  if (t === null) return s;
  return new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

/** Today as YYYY-MM-DD in a time zone (the GA property's, when known). */
export function todayIn(timeZone: string, now = new Date()) {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  } catch {
    return now.toISOString().slice(0, 10);
  }
}

export type RangeParse = { ok: true; range: ResolvedRange } | { ok: false; error: string; range: ResolvedRange };

/**
 * Reads ?range=today|7d|30d|90d|custom&from=YYYY-MM-DD&to=YYYY-MM-DD. Anything invalid falls back
 * to the last 7 days with an explanation, never to a guess.
 */
export function parseRange(
  sp: Record<string, string | string[] | undefined>,
  today: string = todayIn("Asia/Karachi"),
): RangeParse {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const key = one(sp.range);
  if (key === "custom") {
    const start = one(sp.from);
    const end = one(sp.to);
    const s = parseIso(start);
    const e = parseIso(end);
    const t = parseIso(today)!;
    let error: string | null = null;
    if (s === null || e === null) error = "Choose both a start and an end date.";
    else if (s > e) error = "The start date must be on or before the end date.";
    else if (e > t + DAY) error = "The end date can't be in the future.";
    else if ((e - s) / DAY + 1 > MAX_CUSTOM_DAYS) error = `Choose a range of at most ${MAX_CUSTOM_DAYS} days.`;
    if (error) return { ok: false, error, range: resolve({ kind: "preset", preset: "7d" }) };
    return { ok: true, range: resolve({ kind: "custom", start, end }) };
  }
  const preset: Preset = key in PRESETS ? (key as Preset) : "7d";
  return { ok: true, range: resolve({ kind: "preset", preset }) };
}

export function resolve(spec: RangeSpec): ResolvedRange {
  if (spec.kind === "preset") {
    const days = PRESETS[spec.preset].days;
    if (spec.preset === "today") {
      return {
        spec,
        label: "Today",
        compareLabel: "vs yesterday",
        days,
        current: { startDate: "today", endDate: "today" },
        previous: { startDate: "yesterday", endDate: "yesterday" },
        granularity: "hour",
      };
    }
    return {
      spec,
      label: `Last ${days} days`,
      compareLabel: `vs previous ${days} days`,
      days,
      // Includes today (partial), like the admin dashboard's ranges.
      current: { startDate: `${days - 1}daysAgo`, endDate: "today" },
      previous: { startDate: `${2 * days - 1}daysAgo`, endDate: `${days}daysAgo` },
      granularity: "date",
    };
  }
  const s = parseIso(spec.start)!;
  const e = parseIso(spec.end)!;
  const days = Math.round((e - s) / DAY) + 1;
  return {
    spec,
    label: spec.start === spec.end ? formatIsoDate(spec.start) : `${formatIsoDate(spec.start)} – ${formatIsoDate(spec.end)}`,
    compareLabel: days === 1 ? "vs the day before" : `vs previous ${days} days`,
    days,
    current: { startDate: spec.start, endDate: spec.end },
    previous: { startDate: iso(s - days * DAY), endDate: iso(s - DAY) },
    granularity: days === 1 ? "hour" : "date",
  };
}

/**
 * The calendar days a range covers, given "today" in the property's time zone, so the trend
 * shows every day (zero when GA has no rows) instead of skipping quiet days.
 */
export function daysOf(range: ResolvedRange, today: string): string[] {
  const t = parseIso(today);
  if (t === null) return [];
  let start: number;
  let end: number;
  if (range.spec.kind === "custom") {
    start = parseIso(range.spec.start)!;
    end = Math.min(parseIso(range.spec.end)!, t);
  } else {
    end = t;
    start = t - (range.days - 1) * DAY;
  }
  const out: string[] = [];
  for (let d = start; d <= end; d += DAY) out.push(iso(d));
  return out;
}

export function rangeQuery(spec: RangeSpec) {
  return spec.kind === "preset" ? `range=${spec.preset}` : `range=custom&from=${spec.start}&to=${spec.end}`;
}
