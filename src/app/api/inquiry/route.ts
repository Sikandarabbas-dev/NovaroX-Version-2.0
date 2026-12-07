import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import { getRequestMeta } from "@/lib/auth/request-meta";
import { logActivity } from "@/lib/activity";
import { inquiryInput, recentFromIp, RATE_LIMIT, SlotTakenError, storeInquiry } from "@/lib/inquiries";
import { isBookableSlot } from "@/lib/booking";

// POST /api/inquiry — saves a Contact-form inquiry or a call request in the database (the admin
// inbox, /admin/inquiries). This is the source of truth: the forms show their thank-you message
// only after this answers { ok: true } with the stored id, and an email notification (Web3Forms,
// optional) is sent by the browser only after that. Form contents are never logged.
//
// Errors carry a code the forms turn into a message:
//   400 invalid · 409 slot_taken · 422 slot_unavailable · 429 rate_limited · 503 unavailable · 500 server

const MAX_BODY = 24_000;

const fail = (status: number, error: string) => NextResponse.json({ ok: false, error }, { status });

export async function POST(request: Request) {
  // Only same-site browser submissions (the forms on this website).
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && host && new URL(origin).host !== host) return fail(403, "forbidden");

  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY) return fail(413, "too_large");
    body = JSON.parse(text);
  } catch {
    return fail(400, "invalid");
  }

  // Bots that fill the hidden field get a plain OK, and nothing is stored.
  if (body && typeof body === "object" && String((body as Record<string, unknown>).botcheck ?? "").trim()) {
    return NextResponse.json({ ok: true });
  }

  const parsed = inquiryInput.safeParse(body);
  if (!parsed.success) return fail(400, "invalid");
  const input = parsed.data;

  // A call request must name a real, still-bookable 15-minute slot.
  if (input.source === "call_request") {
    const slot = input.details.slotStart;
    if (!slot || !isBookableSlot(slot)) return fail(422, "slot_unavailable");
  }

  if (!isDatabaseConfigured()) {
    console.error("[inquiry] DATABASE_URL is not set: submissions can't be saved");
    return fail(503, "unavailable");
  }

  let id: string;
  let ipHash: string | null = null;
  try {
    ipHash = (await getRequestMeta()).ipHash;
    if ((await recentFromIp(ipHash)) >= RATE_LIMIT.max) return fail(429, "rate_limited");
    id = await storeInquiry(input, ipHash);
  } catch (error) {
    if (error instanceof SlotTakenError) return fail(409, "slot_taken");
    // Name and Postgres error code only: a message could quote submitted values.
    const cause = (error as { cause?: { code?: string } })?.cause;
    console.error("[inquiry] could not store a submission", (error as Error)?.name ?? "error", (error as { code?: string })?.code ?? cause?.code ?? "");
    return fail(500, "server");
  }

  // The submission is saved; the activity log is a nice-to-have and must not turn that into an error.
  try {
    await logActivity({
      action: "inquiry.receive",
      summary: input.source === "call_request" ? "New call request received" : "New contact inquiry received",
      subjectType: "inquiry",
      subjectId: id,
      ipHash,
    });
  } catch {
    console.error("[inquiry] stored, but the activity log entry failed");
  }

  return NextResponse.json({ ok: true, id }, { status: 201 });
}
