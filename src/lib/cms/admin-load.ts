import "server-only";
import type { CurrentUser } from "@/lib/auth/dal";
import { can } from "@/lib/auth/roles";
import { withDbTimeout } from "@/lib/db";
import { ensureSeeded, getEntryBySlug, getEntryForEdit } from "./engine";
import { editorStateFor } from "./editor-state";
import { getCollection } from "./registry";
import { complete, type FieldSpec } from "./spec";

/**
 * Everything an admin editor page needs for one item: imports the collection's existing content
 * on first use, then returns the toolbar state and the data to edit (newest draft, else the
 * published version), completed with any field added to the spec since it was saved.
 * Returns null when the item doesn't exist.
 */
export async function loadForEdit(opts: {
  user: CurrentUser;
  collection: string;
  slug: string;
  fields?: readonly FieldSpec[];
  fallback?: unknown;
}) {
  const def = getCollection(opts.collection);
  if (!def) return null;
  return withDbTimeout(
    (async () => {
      await ensureSeeded(def.id, { id: opts.user.id, displayName: opts.user.displayName });
      const entry = await getEntryBySlug(def.id, opts.slug);
      const found = entry && (await getEntryForEdit(entry.id));
      if (!found) return null;
      const raw = (found.head?.data as Record<string, unknown> | undefined) ?? {};
      const data = opts.fields ? complete(opts.fields, raw, opts.fallback) : raw;
      return {
        def,
        entry: found.entry,
        state: await editorStateFor(found.entry),
        data,
        canPublish: can(opts.user.role, def.permissions.publish),
        publicPath: def.publicPath(opts.slug),
      };
    })(),
    "this item",
  );
}
