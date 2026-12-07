// 15-minute call slots (src/lib/booking.ts): working hours in NovaroX's zone, visitor-zone labels,
// minimum notice and slot validation. No database.
import { test } from "node:test";
import assert from "node:assert/strict";
import { BOOKING, describeSlot, isBookableSlot, slotEnd, slotRangeLabel, upcomingSlots, wallTimeToDate, zoned } from "@/lib/booking";

// Monday 8 Dec 2025, 08:00 in Lahore (03:00 UTC).
const NOW = new Date("2025-12-08T03:00:00.000Z");

test("wallTimeToDate converts zone wall-clock times to instants", () => {
  assert.equal(wallTimeToDate(2025, 12, 8, 9, 0, "Asia/Karachi").toISOString(), "2025-12-08T04:00:00.000Z");
  assert.equal(wallTimeToDate(2025, 7, 1, 9, 0, "Europe/London").toISOString(), "2025-07-01T08:00:00.000Z"); // BST
  assert.equal(wallTimeToDate(2025, 12, 1, 9, 0, "Europe/London").toISOString(), "2025-12-01T09:00:00.000Z"); // GMT
  assert.equal(wallTimeToDate(2025, 3, 9, 12, 0, "America/New_York").toISOString(), "2025-03-09T16:00:00.000Z"); // DST day
});

test("slots are 15 minutes inside working hours on working days, with minimum notice", () => {
  const slots = upcomingSlots(NOW);
  assert.ok(slots.length > 0);
  // First slot: 10:00 Lahore (09:00 + 08:00 now is inside the 2-hour notice → 10:00).
  assert.equal(slots[0].toISOString(), "2025-12-08T05:00:00.000Z");
  for (const s of slots) {
    const z = zoned(s, BOOKING.timeZone);
    assert.ok(BOOKING.workDays.includes(z.weekday), `weekday ${z.weekday}`);
    const minutes = z.hour * 60 + z.minute;
    assert.ok(minutes >= BOOKING.startHour * 60 && minutes + BOOKING.slotMinutes <= BOOKING.endHour * 60);
    assert.equal(z.minute % BOOKING.slotMinutes, 0);
    assert.ok(s.getTime() >= NOW.getTime() + BOOKING.minNoticeMinutes * 60_000);
  }
  // A full working day has (18 - 9) * 4 = 36 slots.
  const tuesday = slots.filter((s) => zoned(s, BOOKING.timeZone).dateKey === "2025-12-09");
  assert.equal(tuesday.length, 36);
  assert.equal(slots.filter((s) => zoned(s, BOOKING.timeZone).weekday === 6).length, 0);
});

test("labels show the visitor's zone and an end time 15 minutes later", () => {
  const start = new Date("2025-12-09T07:00:00.000Z"); // 12:00 Lahore
  assert.equal(slotEnd(start).toISOString(), "2025-12-09T07:15:00.000Z");
  assert.equal(slotRangeLabel(start, "Asia/Karachi"), "12:00 – 12:15");
  assert.equal(slotRangeLabel(start, "Europe/London"), "07:00 – 07:15");
  assert.match(describeSlot(start, "Asia/Karachi"), /Tuesday,? 9 December 2025, 12:00 – 12:15 \(Asia\/Karachi, /);
});

test("isBookableSlot accepts real future slots only", () => {
  assert.equal(isBookableSlot("2025-12-09T07:00:00.000Z", NOW), true);
  assert.equal(isBookableSlot("2025-12-09T07:05:00.000Z", NOW), false); // not on the grid
  assert.equal(isBookableSlot("2025-12-09T14:00:00.000Z", NOW), false); // 19:00 Lahore, after hours
  assert.equal(isBookableSlot("2025-12-13T07:00:00.000Z", NOW), false); // Saturday
  assert.equal(isBookableSlot("2025-12-08T04:00:00.000Z", NOW), false); // inside minimum notice
  assert.equal(isBookableSlot("2025-12-09T07:00:00Z", NOW), false); // non-canonical ISO
  assert.equal(isBookableSlot("tomorrow", NOW), false);
});
