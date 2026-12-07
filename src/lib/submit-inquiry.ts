// Browser side of the public forms (Contact inquiry, call request).
//
// 1. saveInquiry() POSTs to /api/inquiry, which stores the submission in the database. Its answer
//    decides what the visitor sees: the thank-you message only after { ok: true } (saved).
// 2. notifyByEmail() then sends NovaroX an email copy through Web3Forms when
//    NEXT_PUBLIC_WEB3FORMS_KEY is set. Best effort: it never delays or fails a saved submission,
//    and without a key it does nothing (submissions are still in /admin/inquiries).

export type SaveError = "invalid" | "slot_taken" | "slot_unavailable" | "rate_limited" | "unavailable" | "server" | "network";
export type SaveResult = { ok: true; id?: string } | { ok: false; error: SaveError };

export async function saveInquiry(payload: Record<string, unknown>): Promise<SaveResult> {
  try {
    const response = await fetch("/api/inquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await response.json().catch(() => null)) as { ok?: boolean; id?: string; error?: SaveError } | null;
    if (response.ok && data?.ok === true) return { ok: true, id: data.id };
    return { ok: false, error: data?.error ?? "server" };
  } catch {
    return { ok: false, error: "network" };
  }
}

/** Fire-and-forget email notification to NovaroX (never to the visitor). */
export function notifyByEmail(fields: Record<string, string>) {
  const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
  if (!accessKey) return;
  void fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ access_key: accessKey, ...fields, botcheck: "" }),
  }).catch(() => {});
}

/** What to tell the visitor when saving failed. */
export function saveErrorMessage(error: SaveError, kind: "inquiry" | "call") {
  switch (error) {
    case "invalid":
      return "Some details look incomplete. Please check the form and try again, or email us directly.";
    case "slot_taken":
      return "Sorry, someone has just requested that time. Please choose another slot.";
    case "slot_unavailable":
      return "That time is no longer available. Please choose another slot.";
    case "rate_limited":
      return "You've sent several requests in a short time. Please wait a few minutes and try again, or email us directly.";
    default:
      return kind === "call"
        ? "We couldn't save your call request just now. Please try again, or email us to arrange a call."
        : "We couldn't send your inquiry just now. Please try again, or email us directly.";
  }
}
