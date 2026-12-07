import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import { getRequestMeta } from "@/lib/auth/request-meta";
import { logActivity } from "@/lib/activity";
import { inquiryInput, recentFromIp, RATE_LIMIT, storeInquiry } from "@/lib/inquiries";

// POST /api/inquiry — stores a Contact-form or call-request submission for the admin inbox
// (/admin/inquiries). The forms call this in parallel with Web3Forms (which emails NovaroX and
// stays the source of truth) and ignore the answer, so nothing here can break the visitor's flow.
// Form contents are never logged.

const MAX_BODY = 24_000;

export async function POST(request: Request) {
  const ok = (stored: boolean) => NextResponse.json({ ok: true, stored });

  // Only same-site browser submissions (the forms on this website).
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && host && new URL(origin).host !== host) return NextResponse.json({ ok: false }, { status: 403 });

  if (!isDatabaseConfigured()) return ok(false);

  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY) return NextResponse.json({ ok: false }, { status: 413 });
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  // Bots that fill the hidden field get the same answer as everyone else, and nothing is stored.
  if (body && typeof body === "object" && String((body as Record<string, unknown>).botcheck ?? "").trim()) return ok(false);

  const parsed = inquiryInput.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });

  try {
    const { ipHash } = await getRequestMeta();
    if ((await recentFromIp(ipHash)) >= RATE_LIMIT.max) return ok(false);
    const id = await storeInquiry(parsed.data, ipHash);
    await logActivity({
      action: "inquiry.receive",
      summary: parsed.data.source === "call_request" ? "New call request received" : "New contact inquiry received",
      subjectType: "inquiry",
      subjectId: id,
      ipHash,
    });
    return ok(true);
  } catch (error) {
    console.error("[inquiry] could not store a submission", (error as Error)?.name ?? "error");
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
