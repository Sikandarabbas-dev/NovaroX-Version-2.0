"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { AuthorizationError, assertUser, type CurrentUser } from "@/lib/auth/dal";
import { can } from "@/lib/auth/roles";
import * as engine from "@/lib/cms/engine";
import { editorStateFor } from "@/lib/cms/editor-state";
import { getCollection, tagsForPublish, type CollectionDef } from "@/lib/cms/registry";
import type { ActionFailure, ActionResult, EditorState, VersionSummary } from "@/lib/cms/editor-types";
import type { EntryRow } from "@/lib/db/schema";
import { forgetSlugs } from "@/lib/cms/known-slugs";

// Server actions for the content editor. Every action re-checks, on the server, that the
// signed-in user may edit (or publish) this item's collection; the engine validates the data.
// The public site is refreshed (updateTag) only when something actually went live.

const uuid = z.uuid();

function failure(error: unknown): ActionFailure {
  if (error instanceof AuthorizationError) return { ok: false, error: error.message, code: "auth" };
  if (error instanceof engine.EngineError) {
    return { ok: false, error: error.message, code: error.code, issues: error.issues };
  }
  console.error("[cms] action failed", error);
  return { ok: false, error: "Something went wrong on the server. Your changes are still in this window; try again." };
}

async function authorize(
  entryId: unknown,
  need: "edit" | "publish",
): Promise<{ user: CurrentUser; entry: EntryRow; def: CollectionDef; actor: engine.Actor }> {
  const user = await assertUser();
  const id = uuid.safeParse(entryId);
  if (!id.success) throw new engine.EngineError("not_found", "That item doesn't exist.");
  const found = await engine.getEntryForEdit(id.data);
  const def = found && getCollection(found.entry.collection);
  if (!found || !def) throw new engine.EngineError("not_found", "That item no longer exists.");
  if (!can(user.role, def.permissions.edit) || (need === "publish" && !can(user.role, def.permissions.publish))) {
    throw new AuthorizationError(
      need === "publish" ? "Your role can't publish this content." : "Your role can't edit this content.",
    );
  }
  return { user, entry: found.entry, def, actor: { id: user.id, displayName: user.displayName } };
}

async function stateOf(entryId: string): Promise<EditorState> {
  const found = await engine.getEntryForEdit(entryId);
  if (!found) throw new engine.EngineError("not_found", "That item no longer exists.");
  return editorStateFor(found.entry);
}

function refreshPublic(collection: string, slug: string) {
  for (const tag of tagsForPublish(collection, slug)) updateTag(tag);
  forgetSlugs(collection);
}

/** Takes a published item off the website; its content stays as a draft. */
export async function unpublishEntryAction(entryId: string): Promise<ActionResult<{ state: EditorState }>> {
  try {
    const { entry, actor } = await authorize(entryId, "publish");
    const res = await engine.unpublishEntry({ entryId: entry.id, actor });
    refreshPublic(res.collection, res.slug);
    return { ok: true, state: await stateOf(entry.id) };
  } catch (error) {
    return failure(error);
  }
}

/** Permanently deletes an item (blog article or custom page) and its history. */
export async function deleteEntryAction(entryId: string): Promise<ActionResult> {
  try {
    const { entry, actor } = await authorize(entryId, "publish");
    const res = await engine.deleteEntry({ entryId: entry.id, actor });
    if (res.wasPublished) refreshPublic(res.collection, res.slug);
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function saveEntryAction(input: {
  entryId: string;
  data: unknown;
  baseVersionId: string | null;
  autosave: boolean;
}): Promise<ActionResult<{ state: EditorState; changed: boolean }>> {
  try {
    const { entry, actor } = await authorize(input.entryId, "edit");
    const res = await engine.saveDraft({
      entryId: entry.id,
      data: input.data,
      actor,
      autosave: Boolean(input.autosave),
      baseVersionId: input.baseVersionId,
    });
    return { ok: true, changed: res.changed, state: await stateOf(entry.id) };
  } catch (error) {
    return failure(error);
  }
}

export async function publishEntryAction(input: {
  entryId: string;
  expectedVersionId: string;
}): Promise<ActionResult<{ state: EditorState }>> {
  try {
    const { entry, actor } = await authorize(input.entryId, "publish");
    const res = await engine.publishEntry({ entryId: entry.id, actor, expectedVersionId: input.expectedVersionId });
    refreshPublic(res.collection, res.slug);
    return { ok: true, state: await stateOf(entry.id) };
  } catch (error) {
    return failure(error);
  }
}

export async function scheduleEntryAction(input: {
  entryId: string;
  /** ISO timestamp (the browser converts the Pakistan-time input to UTC). */
  at: string;
}): Promise<ActionResult<{ state: EditorState }>> {
  try {
    const { entry, actor } = await authorize(input.entryId, "publish");
    await engine.scheduleEntry({ entryId: entry.id, actor, at: new Date(String(input.at)) });
    return { ok: true, state: await stateOf(entry.id) };
  } catch (error) {
    return failure(error);
  }
}

export async function cancelScheduleAction(entryId: string): Promise<ActionResult<{ state: EditorState }>> {
  try {
    const { entry, actor } = await authorize(entryId, "publish");
    await engine.cancelSchedule({ entryId: entry.id, actor });
    return { ok: true, state: await stateOf(entry.id) };
  } catch (error) {
    return failure(error);
  }
}

export async function discardDraftAction(
  entryId: string,
): Promise<ActionResult<{ state: EditorState; data: unknown }>> {
  try {
    const { entry, actor } = await authorize(entryId, "publish");
    await engine.discardDraft({ entryId: entry.id, actor });
    const found = await engine.getEntryForEdit(entry.id);
    return { ok: true, state: await editorStateFor(found!.entry), data: engine.editableData(found!.entry, found!.head?.data ?? null) };
  } catch (error) {
    return failure(error);
  }
}

export async function restoreVersionAction(input: {
  entryId: string;
  versionId: string;
}): Promise<ActionResult<{ state: EditorState; data: unknown }>> {
  try {
    // Restoring only creates a new draft, so editing rights are enough.
    const { entry, actor } = await authorize(input.entryId, "edit");
    const id = uuid.safeParse(input.versionId);
    if (!id.success) throw new engine.EngineError("not_found", "That version doesn't exist.");
    await engine.restoreVersion({ entryId: entry.id, versionId: id.data, actor });
    const found = await engine.getEntryForEdit(entry.id);
    return { ok: true, state: await editorStateFor(found!.entry), data: engine.editableData(found!.entry, found!.head?.data ?? null) };
  } catch (error) {
    return failure(error);
  }
}

export async function listVersionsAction(entryId: string): Promise<ActionResult<{ versions: VersionSummary[] }>> {
  try {
    const { entry } = await authorize(entryId, "edit");
    const rows = await engine.listVersions(entry.id);
    return {
      ok: true,
      versions: rows.map((r) => ({
        ...r,
        createdByName: r.createdByName ?? "System",
        createdAt: r.createdAt.toISOString(),
        updatedAt: r.updatedAt.toISOString(),
      })),
    };
  } catch (error) {
    return failure(error);
  }
}

export async function getVersionDataAction(input: {
  entryId: string;
  versionId: string;
}): Promise<ActionResult<{ data: unknown }>> {
  try {
    const { entry } = await authorize(input.entryId, "edit");
    const id = uuid.safeParse(input.versionId);
    const row = id.success ? await engine.getVersion(entry.id, id.data) : null;
    if (!row) throw new engine.EngineError("not_found", "That version doesn't exist.");
    return { ok: true, data: row.data };
  } catch (error) {
    return failure(error);
  }
}

/**
 * Safety net for scheduled publishing: the dashboard calls this when it sees an overdue item
 * (e.g. the external scheduler is not set up yet). The real schedule runs via /api/cron/publish.
 */
export async function publishDueAction(): Promise<ActionResult<{ published: number }>> {
  try {
    const user = await assertUser();
    if (!can(user.role, "content.publish")) return { ok: true, published: 0 };
    const published = await engine.publishDue(new Date());
    for (const p of published) refreshPublic(p.collection, p.slug);
    return { ok: true, published: published.length };
  } catch (error) {
    return failure(error);
  }
}
