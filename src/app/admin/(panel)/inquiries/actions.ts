"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { AuthorizationError, assertPermission } from "@/lib/auth/dal";
import { logActivity } from "@/lib/activity";
import { addInquiryNote, deleteInquiry, setInquiryStatus } from "@/lib/inquiries";
import { INQUIRY_STATUSES, STATUS_LABELS } from "@/lib/inquiry-status";
import type { ActionResult } from "@/lib/cms/editor-types";

// Inquiry inbox actions. Every action re-checks the permission on the server.

const id = z.uuid();

function fail(error: unknown): { ok: false; error: string } {
  if (error instanceof AuthorizationError) return { ok: false, error: error.message };
  console.error("[inquiries] action failed", error);
  return { ok: false, error: "Something went wrong on the server. Try again." };
}

export async function setInquiryStatusAction(input: { id: string; status: string }): Promise<ActionResult> {
  try {
    const user = await assertPermission("inquiries.manage");
    const inquiryId = id.parse(input.id);
    const status = z.enum(INQUIRY_STATUSES).parse(input.status);
    const row = await setInquiryStatus(inquiryId, status);
    if (!row) return { ok: false, error: "That inquiry no longer exists." };
    await logActivity({
      action: "inquiry.status",
      summary: `${user.displayName} marked an inquiry as ${STATUS_LABELS[status]}`,
      actor: { id: user.id, displayName: user.displayName },
      subjectType: "inquiry",
      subjectId: inquiryId,
      meta: { status },
    });
    refresh();
    return { ok: true };
  } catch (error) {
    if (error instanceof z.ZodError) return { ok: false, error: "That status isn't valid." };
    return fail(error);
  }
}

export async function addInquiryNoteAction(input: { id: string; text: string }): Promise<ActionResult> {
  try {
    const user = await assertPermission("inquiries.manage");
    const inquiryId = id.parse(input.id);
    const text = String(input.text ?? "").trim();
    if (!text) return { ok: false, error: "Write a note first." };
    if (text.length > 4000) return { ok: false, error: "Keep notes under 4,000 characters." };
    const row = await addInquiryNote(inquiryId, { at: new Date().toISOString(), by: user.displayName, text });
    if (!row) return { ok: false, error: "That inquiry no longer exists." };
    await logActivity({
      action: "inquiry.note",
      summary: `${user.displayName} added a note to an inquiry`,
      actor: { id: user.id, displayName: user.displayName },
      subjectType: "inquiry",
      subjectId: inquiryId,
    });
    refresh();
    return { ok: true };
  } catch (error) {
    return fail(error);
  }
}

export async function deleteInquiryAction(inquiryId: string): Promise<ActionResult> {
  let deleted = false;
  try {
    const user = await assertPermission("inquiries.manage");
    const row = await deleteInquiry(id.parse(inquiryId));
    if (!row) return { ok: false, error: "That inquiry no longer exists." };
    // The log keeps no personal data from the inquiry.
    await logActivity({
      action: "inquiry.delete",
      summary: `${user.displayName} deleted an inquiry`,
      actor: { id: user.id, displayName: user.displayName },
      subjectType: "inquiry",
      subjectId: row.id,
    });
    deleted = true;
  } catch (error) {
    return fail(error);
  }
  if (deleted) redirect("/admin/inquiries?notice=deleted");
  return { ok: true };
}
