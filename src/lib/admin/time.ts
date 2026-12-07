// Admin date helpers. NovaroX works in Pakistan time (Asia/Karachi, UTC+5, no daylight saving);
// everything is stored in UTC and shown in this zone.

export const ADMIN_TZ = "Asia/Karachi";

const dateTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: ADMIN_TZ,
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const longDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: ADMIN_TZ,
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const shortDay = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "short" });

export function formatDateTime(d: Date | string | null | undefined) {
  if (!d) return "—";
  return dateTime.format(new Date(d));
}

export function formatLongDate(d: Date) {
  return longDate.format(d);
}

/** For a "YYYY-MM-DD" Karachi day key. */
export function formatDayKey(key: string) {
  return shortDay.format(new Date(`${key}T00:00:00Z`));
}

/** Hour of day (0–23) in Karachi. */
export function karachiHour(d: Date) {
  return Number(new Intl.DateTimeFormat("en-GB", { timeZone: ADMIN_TZ, hour: "2-digit", hour12: false }).format(d)) % 24;
}

/** "YYYY-MM-DD" of a date in Karachi. */
export function karachiDayKey(d: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: ADMIN_TZ }).format(d);
}

/** The last `days` Karachi day keys, oldest first, ending today. */
export function lastDayKeys(days: number, now = new Date()) {
  const keys: string[] = [];
  for (let i = days - 1; i >= 0; i--) {
    keys.push(karachiDayKey(new Date(now.getTime() - i * 86400000)));
  }
  return keys;
}

export function relativeTime(d: Date, now = new Date()) {
  const s = Math.round((now.getTime() - d.getTime()) / 1000);
  if (s < 45) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const days = Math.round(h / 24);
  if (days < 7) return `${days} d ago`;
  return formatDateTime(d);
}
