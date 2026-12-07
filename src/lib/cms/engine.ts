import "server-only";
import { and, asc, desc, eq, inArray, isNotNull, lte, sql } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { logActivity } from "@/lib/activity";
import { getCollection, type CollectionDef } from "./registry";
import { stableStringify } from "./stable";

// The content engine: draft, autosave, publish, schedule, discard, history and restore for every
// CMS collection. Pure data operations with no Next.js imports — server actions and the
// scheduler call these, then refresh the public cache tags they return.
//
// Model: each save writes an immutable version. The entry points at
//   published_version_id → what the public site shows,
//   draft_version_id     → the newest unpublished working copy (null = nothing pending),
//   scheduled_version_id → the snapshot that goes live at scheduled_at.
// Publishing never edits a version; restoring copies an old version into a new draft.

export type Actor = { id: string; displayName: string };

export type EngineErrorCode = "not_found" | "invalid" | "conflict" | "state";
export class EngineError extends Error {
  code: EngineErrorCode;
  issues?: { path: string; message: string }[];
  constructor(code: EngineErrorCode, message: string, issues?: { path: string; message: string }[]) {
    super(message);
    this.name = "EngineError";
    this.code = code;
    this.issues = issues;
  }
}

type Tx = Parameters<Parameters<ReturnType<typeof getDb>["transaction"]>[0]>[0];
const e = schema.entries;
const v = schema.entryVersions;

function requireCollection(id: string): CollectionDef {
  const def = getCollection(id);
  if (!def) throw new EngineError("not_found", `Unknown collection “${id}”.`);
  return def;
}

export { stableStringify };

function validate(schemaToUse: CollectionDef["draftSchema"], data: unknown, label: string) {
  const parsed = schemaToUse.safeParse(data);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message }));
    throw new EngineError("invalid", `${label}: ${issues.length} ${issues.length === 1 ? "field needs" : "fields need"} attention.`, issues);
  }
  return parsed.data;
}

/** Stored data brought up to the collection's current fields (see CollectionDef.upgrade). */
function upgraded(def: CollectionDef, slug: string, data: unknown): unknown {
  return def.upgrade ? def.upgrade(slug, data) : data;
}

/** The data to hand to the editor for an entry (old versions completed with today's fields). */
export function editableData(entry: { collection: string; slug: string }, data: unknown): unknown {
  const def = getCollection(entry.collection);
  return def && data != null ? upgraded(def, entry.slug, data) : data;
}

/** Media ids referenced anywhere in the data, under a `mediaId` key. */
export function collectMediaIds(data: unknown, out = new Set<string>()): Set<string> {
  if (Array.isArray(data)) data.forEach((d) => collectMediaIds(d, out));
  else if (data && typeof data === "object") {
    for (const [k, val] of Object.entries(data)) {
      if (k === "mediaId" && typeof val === "string" && /^[0-9a-f-]{36}$/i.test(val)) out.add(val);
      else collectMediaIds(val, out);
    }
  }
  return out;
}

/** Rebuilds media usages from every version that is live, pending or scheduled. */
async function rebuildUsages(tx: Tx, entryId: string) {
  const [entry] = await tx.select().from(e).where(eq(e.id, entryId)).limit(1);
  await tx.delete(schema.mediaUsages).where(eq(schema.mediaUsages.entryId, entryId));
  if (!entry) return;
  const ids = [entry.publishedVersionId, entry.draftVersionId, entry.scheduledVersionId].filter(Boolean) as string[];
  if (!ids.length) return;
  const versions = await tx.select({ data: v.data }).from(v).where(inArray(v.id, ids));
  const mediaIds = new Set<string>();
  versions.forEach((ver) => collectMediaIds(ver.data, mediaIds));
  if (!mediaIds.size) return;
  const existing = await tx.select({ id: schema.media.id }).from(schema.media).where(inArray(schema.media.id, [...mediaIds]));
  if (existing.length) {
    await tx.insert(schema.mediaUsages).values(existing.map((m) => ({ mediaId: m.id, entryId }))).onConflictDoNothing();
  }
}

async function nextNumber(tx: Tx, entryId: string) {
  const [{ n }] = await tx
    .select({ n: sql<number>`coalesce(max(${v.number}), 0)::int + 1` })
    .from(v)
    .where(eq(v.entryId, entryId));
  return n;
}

async function lockEntry(tx: Tx, entryId: string) {
  const [entry] = await tx.select().from(e).where(eq(e.id, entryId)).for("update").limit(1);
  if (!entry) throw new EngineError("not_found", "That item no longer exists.");
  return entry;
}

/* ------------------------------------------------------------------------------------------ */
/* Reading                                                                                     */

export async function listEntries(collection: string) {
  requireCollection(collection);
  return getDb().select().from(e).where(eq(e.collection, collection)).orderBy(asc(e.createdAt));
}

/** Every entry with the data an editor would open (newest draft, else published), in one query. */
export async function listEntriesWithHead(collection: string) {
  requireCollection(collection);
  return getDb()
    .select({ entry: e, data: v.data })
    .from(e)
    .leftJoin(v, eq(v.id, sql`coalesce(${e.draftVersionId}, ${e.publishedVersionId})`))
    .where(eq(e.collection, collection))
    .orderBy(desc(e.createdAt));
}

export async function getEntryBySlug(collection: string, slug: string) {
  const [entry] = await getDb()
    .select()
    .from(e)
    .where(and(eq(e.collection, collection), eq(e.slug, slug)))
    .limit(1);
  return entry ?? null;
}

/** The entry plus the version an editor should open (newest draft, else the published one). */
export async function getEntryForEdit(entryId: string) {
  const db = getDb();
  const [entry] = await db.select().from(e).where(eq(e.id, entryId)).limit(1);
  if (!entry) return null;
  const headId = entry.draftVersionId ?? entry.publishedVersionId;
  const [head] = headId ? await db.select().from(v).where(eq(v.id, headId)).limit(1) : [];
  return { entry, head: head ?? null };
}

export async function listVersions(entryId: string, limit = 60) {
  return getDb()
    .select({
      id: v.id,
      number: v.number,
      kind: v.kind,
      createdByName: v.createdByName,
      createdAt: v.createdAt,
      updatedAt: v.updatedAt,
      note: v.note,
    })
    .from(v)
    .where(eq(v.entryId, entryId))
    .orderBy(desc(v.number))
    .limit(limit);
}

export async function getVersion(entryId: string, versionId: string) {
  const [row] = await getDb()
    .select()
    .from(v)
    .where(and(eq(v.id, versionId), eq(v.entryId, entryId)))
    .limit(1);
  return row ?? null;
}

/* ------------------------------------------------------------------------------------------ */
/* Seeding: content that already exists in code becomes the first published version.          */

export async function ensureSeeded(collection: string, actor: Actor | null): Promise<number> {
  const def = requireCollection(collection);
  if (!def.seed) return 0;
  const db = getDb();
  const importedBefore = async (q: Tx | typeof db) => {
    const [row] = await q
      .select({ id: schema.activityLog.id })
      .from(schema.activityLog)
      .where(and(eq(schema.activityLog.action, "content.import"), eq(schema.activityLog.subjectType, collection)))
      .limit(1);
    return Boolean(row);
  };
  // Items that can't be deleted (fixed collections, protected slugs such as the built-in pages)
  // are imported whenever they're missing: a new one added to the code appears in the admin.
  // Deletable items (articles, custom pages) are imported only once, so a deleted one never returns.
  const undeletable = (slug: string) => Boolean(def.fixedItems || def.protectedSlugs?.includes(slug));
  const missing = async (q: Tx | typeof db) => {
    const present = new Set((await q.select({ slug: e.slug }).from(e).where(eq(e.collection, collection))).map((r) => r.slug));
    const imported = !def.fixedItems && (await importedBefore(q));
    return def.seed!().filter((item) => !present.has(item.slug) && (!imported || undeletable(item.slug)));
  };
  // Cheap check first (the common case: nothing to do), without a transaction.
  if ((await missing(db)).length === 0) return 0;

  // The whole import runs in one transaction, with its activity rows, under a per-collection lock:
  // a failure part-way imports nothing (so "imported once" can never cover a half import), and two
  // concurrent first visits can't both import.
  const done = await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${"cms-import:" + collection}))`);
    const out: { id: string; title: string }[] = [];
    for (const item of await missing(tx)) {
      const data = validate(def.draftSchema, item.data, def.singular);
      const [entry] = await tx
        .insert(e)
        .values({
          collection,
          slug: item.slug,
          title: def.titleOf(data),
          status: "published",
          publishedAt: new Date(),
          createdBy: actor?.id ?? null,
          updatedBy: actor?.id ?? null,
        })
        .returning();
      const [ver] = await tx
        .insert(v)
        .values({
          entryId: entry.id,
          number: 1,
          kind: "import",
          data,
          createdBy: actor?.id ?? null,
          createdByName: actor?.displayName ?? "System",
          note: "Imported from the website's existing content",
        })
        .returning();
      await tx.update(e).set({ publishedVersionId: ver.id }).where(eq(e.id, entry.id));
      await rebuildUsages(tx, entry.id);
      await tx.insert(schema.activityLog).values({
        action: "content.import",
        summary: `Imported ${def.singular} “${def.titleOf(data)}” from the existing website`.slice(0, 500),
        userId: actor?.id ?? null,
        actorName: actor?.displayName ?? null,
        subjectType: collection,
        subjectId: entry.id,
      });
      out.push({ id: entry.id, title: def.titleOf(data) });
    }
    return out;
  });
  return done.length;
}

/* ------------------------------------------------------------------------------------------ */
/* Writing                                                                                     */

export type SaveResult = {
  versionId: string;
  savedAt: Date;
  /** False when the data was identical to the current version, so nothing new was written. */
  changed: boolean;
};

/**
 * Saves a working copy. `baseVersionId` is the version the editor started from; if someone else
 * has saved since, this throws a conflict instead of overwriting their work. Consecutive
 * autosaves by the same person update one version rather than filling the history.
 */
export async function saveDraft(input: {
  entryId: string;
  data: unknown;
  actor: Actor;
  autosave?: boolean;
  baseVersionId?: string | null;
}): Promise<SaveResult> {
  const db = getDb();
  const result = await db.transaction(async (tx): Promise<SaveResult & { title?: string; def?: CollectionDef }> => {
    const entry = await lockEntry(tx, input.entryId);
    const def = requireCollection(entry.collection);
    const data = validate(def.draftSchema, input.data, "Couldn't save");
    const headId = entry.draftVersionId ?? entry.publishedVersionId;

    if (input.baseVersionId !== undefined && input.baseVersionId !== headId) {
      throw new EngineError(
        "conflict",
        "Someone saved a newer version while you were editing. Reload to see it (your changes are still in this window — copy anything you need first).",
      );
    }

    const [head] = headId ? await tx.select().from(v).where(eq(v.id, headId)).limit(1) : [];
    if (head && stableStringify(head.data) === stableStringify(data)) {
      return { versionId: head.id, savedAt: head.updatedAt, changed: false };
    }

    const now = new Date();
    let versionId: string;
    if (
      input.autosave &&
      head &&
      head.id === entry.draftVersionId &&
      head.kind === "autosave" &&
      head.createdBy === input.actor.id
    ) {
      await tx.update(v).set({ data, updatedAt: now }).where(eq(v.id, head.id));
      versionId = head.id;
    } else {
      const [ver] = await tx
        .insert(v)
        .values({
          entryId: entry.id,
          number: await nextNumber(tx, entry.id),
          kind: input.autosave ? "autosave" : "draft",
          data,
          createdBy: input.actor.id,
          createdByName: input.actor.displayName,
          createdAt: now,
          updatedAt: now,
        })
        .returning({ id: v.id });
      versionId = ver.id;
    }

    await tx
      .update(e)
      .set({
        draftVersionId: versionId,
        title: def.titleOf(data),
        updatedBy: input.actor.id,
        updatedAt: now,
      })
      .where(eq(e.id, entry.id));
    await rebuildUsages(tx, entry.id);
    return { versionId, savedAt: now, changed: true, title: def.titleOf(data), def };
  });
  // Manual saves are logged; autosaves are not (they would flood the log every few seconds).
  if (result.changed && !input.autosave && result.def) {
    await logActivity({
      action: "content.save",
      summary: `${input.actor.displayName} saved a draft of ${result.def.singular} “${result.title}”`,
      actor: input.actor,
      subjectType: result.def.id,
      subjectId: input.entryId,
    });
  }
  return { versionId: result.versionId, savedAt: result.savedAt, changed: result.changed };
}

/** Publishes the current draft. Validates everything first; nothing changes if it fails. */
export async function publishEntry(input: { entryId: string; actor: Actor; expectedVersionId?: string }) {
  const db = getDb();
  const result = await db.transaction(async (tx) => {
    const entry = await lockEntry(tx, input.entryId);
    const def = requireCollection(entry.collection);
    if (!entry.draftVersionId) {
      throw new EngineError("state", "There are no unpublished changes to publish.");
    }
    if (input.expectedVersionId && input.expectedVersionId !== entry.draftVersionId) {
      throw new EngineError("conflict", "A newer version was saved while you were working. Reload before publishing.");
    }
    const [ver] = await tx.select().from(v).where(eq(v.id, entry.draftVersionId)).limit(1);
    const data = validate(def.publishSchema, upgraded(def, entry.slug, ver.data), "Can't publish yet");
    const now = new Date();
    await tx.update(v).set({ kind: "published", updatedAt: ver.updatedAt }).where(eq(v.id, ver.id));
    await tx
      .update(e)
      .set({
        publishedVersionId: ver.id,
        draftVersionId: null,
        scheduledVersionId: null,
        scheduledAt: null,
        status: "published",
        publishedAt: now,
        title: def.titleOf(data),
        updatedBy: input.actor.id,
        updatedAt: now,
      })
      .where(eq(e.id, entry.id));
    await rebuildUsages(tx, entry.id);
    return { collection: entry.collection, slug: entry.slug, title: def.titleOf(data), number: ver.number, def };
  });
  await logActivity({
    action: "content.publish",
    summary: `${input.actor.displayName} published ${result.def.singular} “${result.title}” (version ${result.number})`,
    actor: input.actor,
    subjectType: result.collection,
    subjectId: input.entryId,
  });
  return { collection: result.collection, slug: result.slug };
}

/** Schedules the current draft to go live at `at` (UTC). Later edits don't change the snapshot. */
export async function scheduleEntry(input: { entryId: string; actor: Actor; at: Date }) {
  if (Number.isNaN(input.at.getTime())) throw new EngineError("invalid", "Choose a valid date and time.");
  if (input.at.getTime() < Date.now() + 60_000) {
    throw new EngineError("invalid", "Choose a time at least a minute from now.");
  }
  if (input.at.getTime() > Date.now() + 366 * 86400000) {
    throw new EngineError("invalid", "Choose a time within the next year.");
  }
  const db = getDb();
  const result = await db.transaction(async (tx) => {
    const entry = await lockEntry(tx, input.entryId);
    const def = requireCollection(entry.collection);
    if (!entry.draftVersionId) throw new EngineError("state", "Save your changes before scheduling.");
    const [ver] = await tx.select().from(v).where(eq(v.id, entry.draftVersionId)).limit(1);
    const data = validate(def.publishSchema, upgraded(def, entry.slug, ver.data), "Can't schedule yet");
    await tx
      .update(e)
      .set({ scheduledVersionId: ver.id, scheduledAt: input.at, status: "scheduled", updatedBy: input.actor.id, updatedAt: new Date() })
      .where(eq(e.id, entry.id));
    await rebuildUsages(tx, entry.id);
    return { title: def.titleOf(data), number: ver.number, def, collection: entry.collection };
  });
  await logActivity({
    action: "content.schedule",
    summary: `${input.actor.displayName} scheduled ${result.def.singular} “${result.title}” (version ${result.number})`,
    actor: input.actor,
    subjectType: result.collection,
    subjectId: input.entryId,
    meta: { at: input.at.toISOString() },
  });
}

export async function cancelSchedule(input: { entryId: string; actor: Actor }) {
  const db = getDb();
  const result = await db.transaction(async (tx) => {
    const entry = await lockEntry(tx, input.entryId);
    const def = requireCollection(entry.collection);
    if (!entry.scheduledVersionId) throw new EngineError("state", "Nothing is scheduled.");
    await tx
      .update(e)
      .set({
        scheduledVersionId: null,
        scheduledAt: null,
        status: entry.publishedVersionId ? "published" : "draft",
        updatedBy: input.actor.id,
        updatedAt: new Date(),
      })
      .where(eq(e.id, entry.id));
    await rebuildUsages(tx, entry.id);
    return { title: entry.title, def, collection: entry.collection };
  });
  await logActivity({
    action: "content.unschedule",
    summary: `${input.actor.displayName} cancelled the scheduled publish of “${result.title}”`,
    actor: input.actor,
    subjectType: result.collection,
    subjectId: input.entryId,
  });
}

/** Drops the unpublished changes and goes back to the published version (kept in history). */
export async function discardDraft(input: { entryId: string; actor: Actor }) {
  const db = getDb();
  const result = await db.transaction(async (tx) => {
    const entry = await lockEntry(tx, input.entryId);
    if (!entry.draftVersionId) throw new EngineError("state", "There are no unpublished changes to discard.");
    if (!entry.publishedVersionId) {
      throw new EngineError("state", "This item has never been published, so there is no earlier version to go back to.");
    }
    const def = requireCollection(entry.collection);
    const [live] = await tx.select({ data: v.data }).from(v).where(eq(v.id, entry.publishedVersionId)).limit(1);
    await tx
      .update(e)
      .set({
        draftVersionId: null,
        title: live ? def.titleOf(live.data as Record<string, unknown>) : entry.title,
        updatedBy: input.actor.id,
        updatedAt: new Date(),
      })
      .where(eq(e.id, entry.id));
    await rebuildUsages(tx, entry.id);
    return entry;
  });
  await logActivity({
    action: "content.discard",
    summary: `${input.actor.displayName} discarded unpublished changes to “${result.title}”`,
    actor: input.actor,
    subjectType: result.collection,
    subjectId: input.entryId,
  });
}

/** Copies an earlier version into a new draft. History is never rewritten. */
export async function restoreVersion(input: { entryId: string; versionId: string; actor: Actor }) {
  const db = getDb();
  const result = await db.transaction(async (tx) => {
    const entry = await lockEntry(tx, input.entryId);
    const def = requireCollection(entry.collection);
    const [old] = await tx
      .select()
      .from(v)
      .where(and(eq(v.id, input.versionId), eq(v.entryId, entry.id)))
      .limit(1);
    if (!old) throw new EngineError("not_found", "That version doesn't belong to this item.");
    // An old version gets any field added since (e.g. section copy) from today's defaults.
    const data = validate(def.draftSchema, upgraded(def, entry.slug, old.data), "That version can't be restored");
    const now = new Date();
    const [ver] = await tx
      .insert(v)
      .values({
        entryId: entry.id,
        number: await nextNumber(tx, entry.id),
        kind: "restore",
        data,
        createdBy: input.actor.id,
        createdByName: input.actor.displayName,
        createdAt: now,
        updatedAt: now,
        note: `Restored from version ${old.number}`,
      })
      .returning({ id: v.id, number: v.number });
    await tx
      .update(e)
      .set({ draftVersionId: ver.id, title: def.titleOf(data), updatedBy: input.actor.id, updatedAt: now })
      .where(eq(e.id, entry.id));
    await rebuildUsages(tx, entry.id);
    return { old: old.number, newNumber: ver.number, versionId: ver.id, title: def.titleOf(data), collection: entry.collection };
  });
  await logActivity({
    action: "content.restore",
    summary: `${input.actor.displayName} restored version ${result.old} of “${result.title}” as a new draft (version ${result.newNumber})`,
    actor: input.actor,
    subjectType: result.collection,
    subjectId: input.entryId,
  });
  return { versionId: result.versionId };
}

/* ------------------------------------------------------------------------------------------ */
/* Creating and removing items (collections without fixed items: blog posts, custom pages)    */

/** Creates a new item as an unpublished draft (version 1). Fails if the slug is taken. */
export async function createEntry(input: { collection: string; slug: string; data: unknown; actor: Actor }) {
  const def = requireCollection(input.collection);
  if (def.fixedItems) throw new EngineError("state", `New ${def.singular} items can't be added.`);
  const data = validate(def.draftSchema, input.data, "Couldn't create");
  const db = getDb();
  const entry = await db.transaction(async (tx) => {
    const [row] = await tx
      .insert(e)
      .values({
        collection: def.id,
        slug: input.slug,
        title: def.titleOf(data),
        status: "draft",
        createdBy: input.actor.id,
        updatedBy: input.actor.id,
      })
      .onConflictDoNothing()
      .returning();
    if (!row) throw new EngineError("conflict", "That address is already used by another item. Choose a different one.");
    const [ver] = await tx
      .insert(v)
      .values({
        entryId: row.id,
        number: 1,
        kind: "draft",
        data,
        createdBy: input.actor.id,
        createdByName: input.actor.displayName,
      })
      .returning({ id: v.id });
    await tx.update(e).set({ draftVersionId: ver.id }).where(eq(e.id, row.id));
    await rebuildUsages(tx, row.id);
    return row;
  });
  await logActivity({
    action: "content.create",
    summary: `${input.actor.displayName} created ${def.singular} “${def.titleOf(data)}”`,
    actor: input.actor,
    subjectType: def.id,
    subjectId: entry.id,
  });
  return entry;
}

/**
 * Takes an item off the public site. Its published version becomes the working draft (nothing is
 * lost), and any schedule is cancelled. Returns what the caller must refresh.
 */
export async function unpublishEntry(input: { entryId: string; actor: Actor }) {
  const db = getDb();
  const result = await db.transaction(async (tx) => {
    const entry = await lockEntry(tx, input.entryId);
    const def = requireCollection(entry.collection);
    if (def.fixedItems || def.protectedSlugs?.includes(entry.slug)) {
      throw new EngineError("state", `This ${def.singular} is part of the website and can't be unpublished.`);
    }
    if (!entry.publishedVersionId) throw new EngineError("state", "This item isn't published.");
    await tx
      .update(e)
      .set({
        publishedVersionId: null,
        draftVersionId: entry.draftVersionId ?? entry.publishedVersionId,
        scheduledVersionId: null,
        scheduledAt: null,
        status: "draft",
        updatedBy: input.actor.id,
        updatedAt: new Date(),
      })
      .where(eq(e.id, entry.id));
    await rebuildUsages(tx, entry.id);
    return { entry, def };
  });
  await logActivity({
    action: "content.unpublish",
    summary: `${input.actor.displayName} unpublished ${result.def.singular} “${result.entry.title}”`,
    actor: input.actor,
    subjectType: result.entry.collection,
    subjectId: input.entryId,
  });
  return { collection: result.entry.collection, slug: result.entry.slug };
}

/** Permanently deletes an item and its whole history (the activity log keeps a record). */
export async function deleteEntry(input: { entryId: string; actor: Actor }) {
  const db = getDb();
  const result = await db.transaction(async (tx) => {
    const entry = await lockEntry(tx, input.entryId);
    const def = requireCollection(entry.collection);
    if (def.fixedItems || def.protectedSlugs?.includes(entry.slug)) {
      throw new EngineError("state", `This ${def.singular} is part of the website and can't be deleted.`);
    }
    // Media usages and versions go with the entry (ON DELETE CASCADE).
    await tx.delete(e).where(eq(e.id, entry.id));
    return { entry, def };
  });
  await logActivity({
    action: "content.delete",
    summary: `${input.actor.displayName} deleted ${result.def.singular} “${result.entry.title}”`,
    actor: input.actor,
    subjectType: result.entry.collection,
    subjectId: input.entryId,
  });
  return { collection: result.entry.collection, slug: result.entry.slug, wasPublished: Boolean(result.entry.publishedVersionId) };
}

/* ------------------------------------------------------------------------------------------ */
/* Scheduler                                                                                   */

/**
 * Publishes every scheduled item that is due. Safe to call often and concurrently: due rows are
 * claimed with FOR UPDATE SKIP LOCKED, so two runs never publish the same item twice.
 * Returns what went live, so the caller can refresh those cache tags.
 */
export async function publishDue(now = new Date()) {
  const db = getDb();
  const published: { id: string; collection: string; slug: string; title: string }[] = [];
  for (;;) {
    const batch = await db.transaction(async (tx) => {
      const due = await tx
        .select()
        .from(e)
        .where(and(isNotNull(e.scheduledVersionId), lte(e.scheduledAt, now)))
        .orderBy(asc(e.scheduledAt))
        .limit(20)
        .for("update", { skipLocked: true });
      for (const entry of due) {
        const versionId = entry.scheduledVersionId as string;
        await tx.update(v).set({ kind: "published" }).where(eq(v.id, versionId));
        await tx
          .update(e)
          .set({
            publishedVersionId: versionId,
            draftVersionId: entry.draftVersionId === versionId ? null : entry.draftVersionId,
            scheduledVersionId: null,
            scheduledAt: null,
            status: "published",
            publishedAt: now,
            updatedAt: now,
          })
          .where(eq(e.id, entry.id));
        await rebuildUsages(tx, entry.id);
      }
      return due;
    });
    for (const entry of batch) {
      published.push({ id: entry.id, collection: entry.collection, slug: entry.slug, title: entry.title });
      await logActivity({
        action: "content.publish_scheduled",
        summary: `Scheduled publish: “${entry.title}” went live`,
        subjectType: entry.collection,
        subjectId: entry.id,
      });
    }
    if (batch.length < 20) break;
  }
  return published;
}
