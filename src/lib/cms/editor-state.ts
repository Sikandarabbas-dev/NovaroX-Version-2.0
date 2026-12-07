import "server-only";
import { inArray } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import type { EntryRow } from "@/lib/db/schema";
import type { EditorState } from "./editor-types";

/** Builds the toolbar state for an entry (one extra query for the version numbers). */
export async function editorStateFor(entry: EntryRow): Promise<EditorState> {
  const headId = entry.draftVersionId ?? entry.publishedVersionId;
  const ids = [headId, entry.publishedVersionId, entry.scheduledVersionId].filter(Boolean) as string[];
  const rows = ids.length
    ? await getDb()
        .select({
          id: schema.entryVersions.id,
          number: schema.entryVersions.number,
          updatedAt: schema.entryVersions.updatedAt,
          createdByName: schema.entryVersions.createdByName,
        })
        .from(schema.entryVersions)
        .where(inArray(schema.entryVersions.id, ids))
    : [];
  const byId = new Map(rows.map((r) => [r.id, r]));
  const head = headId ? byId.get(headId) : undefined;
  return {
    entryId: entry.id,
    collection: entry.collection,
    slug: entry.slug,
    title: entry.title,
    status: entry.status,
    headVersionId: headId,
    headNumber: head?.number ?? null,
    headSavedAt: head?.updatedAt.toISOString() ?? null,
    headSavedBy: head?.createdByName ?? null,
    hasDraft: Boolean(entry.draftVersionId),
    hasPublished: Boolean(entry.publishedVersionId),
    publishedAt: entry.publishedAt?.toISOString() ?? null,
    publishedNumber: entry.publishedVersionId ? (byId.get(entry.publishedVersionId)?.number ?? null) : null,
    scheduledAt: entry.scheduledAt?.toISOString() ?? null,
    scheduledNumber: entry.scheduledVersionId ? (byId.get(entry.scheduledVersionId)?.number ?? null) : null,
    scheduledIsHead: Boolean(entry.scheduledVersionId && entry.scheduledVersionId === headId),
  };
}
