import { draftMode } from "next/headers";
import type { NextRequest } from "next/server";

// POST /api/preview/exit (the preview bar's "Exit preview" button): turns Draft Mode off and
// returns to the same page. Needs no session (leaving preview is always allowed), and only
// same-site paths are accepted as the destination so it can't be used as an open redirect.
export async function POST(request: NextRequest) {
  (await draftMode()).disable();
  let next = "/";
  try {
    const form = await request.formData();
    const value = String(form.get("next") ?? "");
    if (value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")) next = value;
  } catch {
    // No form body: go home.
  }
  return new Response(null, { status: 303, headers: { Location: next, "Cache-Control": "no-store" } });
}
