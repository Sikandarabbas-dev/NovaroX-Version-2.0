import { connection, NextResponse } from "next/server";
import { isDatabaseConfigured, withDbTimeout } from "@/lib/db";
import { takenSlots } from "@/lib/inquiries";

// GET /api/booking/availability — start times (ISO, UTC) of 15-minute call slots that are already
// requested, so /book-a-call can hide them. Only times are returned, never who asked for them.
// POST /api/inquiry re-checks the slot when a request is sent, so this list is a convenience.
export async function GET() {
  await connection(); // always per request, never prerendered
  const headers = { "Cache-Control": "no-store" };
  if (!isDatabaseConfigured()) return NextResponse.json({ ok: false, error: "unavailable" }, { status: 503, headers });
  try {
    const taken = await withDbTimeout(takenSlots(new Date()), "taken call slots", 10_000);
    return NextResponse.json({ ok: true, taken }, { headers });
  } catch {
    console.error("[booking] could not read taken slots");
    return NextResponse.json({ ok: false, error: "server" }, { status: 500, headers });
  }
}
