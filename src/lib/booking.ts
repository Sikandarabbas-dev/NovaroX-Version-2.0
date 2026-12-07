// 15-minute discovery-call slots. Shared by the /book-a-call form (browser) and POST /api/inquiry
// (server), so both agree on which slots exist. No dependencies: time-zone maths uses Intl.
//
// Slots are NovaroX's working hours in its own time zone, shown to each visitor in theirs. A slot
// is taken once a call request for it is stored (and not marked lost/spam in the admin inbox).
// Requests are confirmed by NovaroX by email: there is no calendar integration behind this.

export const BOOKING = {
  /** NovaroX's time zone: working hours below are in this zone. */
  timeZone: "Asia/Karachi",
  /** Working days, 0 = Sunday … 6 = Saturday. */
  workDays: [1, 2, 3, 4, 5],
  /** First slot starts at startHour:00; the last one ends at endHour:00. */
  startHour: 9,
  endHour: 18,
  slotMinutes: 15,
  /** A slot can't be requested less than this long before it starts. */
  minNoticeMinutes: 120,
  /** How many dates (with at least one slot) the form offers. */
  days: 20,
} as const;

const MINUTE = 60_000;

const partsCache = new Map<string, Intl.DateTimeFormat>();
function partsFormat(timeZone: string) {
  let f = partsCache.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      weekday: "short",
    });
    partsCache.set(timeZone, f);
  }
  return f;
}

/** Wall-clock fields of an instant in a time zone. */
export function zoned(date: Date, timeZone: string) {
  const p = Object.fromEntries(partsFormat(timeZone).formatToParts(date).map((x) => [x.type, x.value]));
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday);
  return {
    year: Number(p.year),
    month: Number(p.month),
    day: Number(p.day),
    hour: Number(p.hour),
    minute: Number(p.minute),
    second: Number(p.second),
    weekday,
    /** YYYY-MM-DD in that zone. */
    dateKey: `${p.year}-${p.month}-${p.day}`,
  };
}

/** Offset of a time zone from UTC at an instant, in ms. */
function offsetAt(date: Date, timeZone: string) {
  const z = zoned(date, timeZone);
  const asUtc = Date.UTC(z.year, z.month - 1, z.day, z.hour, z.minute, z.second);
  return asUtc - Math.floor(date.getTime() / 1000) * 1000;
}

/** The instant at which the wall clock in `timeZone` shows the given date and time. */
export function wallTimeToDate(year: number, month: number, day: number, hour: number, minute: number, timeZone: string) {
  const guess = Date.UTC(year, month - 1, day, hour, minute);
  let t = guess - offsetAt(new Date(guess), timeZone);
  t = guess - offsetAt(new Date(t), timeZone); // second pass settles DST transitions
  return new Date(t);
}

/** Every bookable slot start from now on, in order (NovaroX working hours, minimum notice applied). */
export function upcomingSlots(now = new Date(), calendarDays = BOOKING.days * 2 + 14): Date[] {
  const earliest = now.getTime() + BOOKING.minNoticeMinutes * MINUTE;
  const start = zoned(now, BOOKING.timeZone);
  const out: Date[] = [];
  for (let i = 0; i < calendarDays; i++) {
    // Walk NovaroX calendar days; noon avoids any DST edge when stepping.
    const day = wallTimeToDate(start.year, start.month, start.day + i, 12, 0, BOOKING.timeZone);
    const z = zoned(day, BOOKING.timeZone);
    if (!(BOOKING.workDays as readonly number[]).includes(z.weekday)) continue;
    for (let m = BOOKING.startHour * 60; m + BOOKING.slotMinutes <= BOOKING.endHour * 60; m += BOOKING.slotMinutes) {
      const slot = wallTimeToDate(z.year, z.month, z.day, Math.floor(m / 60), m % 60, BOOKING.timeZone);
      if (slot.getTime() >= earliest) out.push(slot);
    }
  }
  return out;
}

/** True if `iso` is the start of a slot that can still be requested. */
export function isBookableSlot(iso: string, now = new Date()) {
  const t = Date.parse(iso);
  if (!Number.isFinite(t) || new Date(t).toISOString() !== iso) return false;
  return upcomingSlots(now).some((s) => s.getTime() === t);
}

export const slotEnd = (start: Date) => new Date(start.getTime() + BOOKING.slotMinutes * MINUTE);

/** "12:00" style label in a time zone (24-hour, like the rest of the form). */
export function timeLabel(date: Date, timeZone: string) {
  return date.toLocaleTimeString("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
}

/** "12:00 – 12:15" in a time zone. */
export function slotRangeLabel(start: Date, timeZone: string) {
  return `${timeLabel(start, timeZone)} – ${timeLabel(slotEnd(start), timeZone)}`;
}

/** "Tuesday 9 December 2026" in a time zone. */
export function longDateLabel(date: Date, timeZone: string) {
  return date.toLocaleDateString("en-GB", { timeZone, weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

/** Short zone name for display, e.g. "GMT+5" / "PKT" / "GMT". */
export function zoneAbbr(date: Date, timeZone: string) {
  const part = new Intl.DateTimeFormat("en-GB", { timeZone, timeZoneName: "short" })
    .formatToParts(date)
    .find((p) => p.type === "timeZoneName");
  return part?.value ?? timeZone;
}

/** A readable one-line description of a slot, e.g. for the inbox and emails. */
export function describeSlot(start: Date, timeZone: string) {
  return `${longDateLabel(start, timeZone)}, ${slotRangeLabel(start, timeZone)} (${timeZone.replace(/_/g, " ")}, ${zoneAbbr(start, timeZone)})`;
}
