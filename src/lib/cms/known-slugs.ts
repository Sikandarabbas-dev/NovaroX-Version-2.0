import "server-only";
import { and, eq, isNotNull } from "drizzle-orm";
import { getDb, isDatabaseConfigured, schema } from "@/lib/db";

// Published slugs of a CMS collection, for src/proxy.ts, which answers unknown URLs (blog
// articles, custom pages) with a real 404 instead of a streamed "soft 404". Kept in memory for
// 30 seconds per server instance, so a publish/unpublish can take up to 30 s to show at that URL on
// an instance that cached the old list. The instance that published it forgets at once: the map
// lives on globalThis because the proxy and the server actions are separate module graphs in the
// same Node process.

const TTL_MS = 30_000;
type SlugCache = Map<string, { at: number; slugs: Set<string> }>;
const KEY = Symbol.for("novarox.cms.knownSlugs");
const store = globalThis as typeof globalThis & { [KEY]?: SlugCache };
const cache: SlugCache = (store[KEY] ??= new Map());

/**
 * The published slugs, `fallback` before the collection was ever imported (or without a database),
 * or null if the database couldn't be read (the proxy then lets the page decide).
 */
export async function knownSlugs(collection: string, fallback: readonly string[]): Promise<Set<string> | null> {
  if (!isDatabaseConfigured()) return new Set(fallback);
  const hit = cache.get(collection);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.slugs;
  try {
    const db = getDb();
    const e = schema.entries;
    const [rows, anyRow, imported] = await Promise.all([
      db.select({ slug: e.slug }).from(e).where(and(eq(e.collection, collection), isNotNull(e.publishedVersionId))),
      db.select({ id: e.id }).from(e).where(eq(e.collection, collection)).limit(1),
      db
        .select({ id: schema.activityLog.id })
        .from(schema.activityLog)
        .where(and(eq(schema.activityLog.action, "content.import"), eq(schema.activityLog.subjectType, collection)))
        .limit(1),
    ]);
    const slugs = anyRow.length || imported.length ? new Set(rows.map((r) => r.slug)) : new Set(fallback);
    cache.set(collection, { at: Date.now(), slugs });
    return slugs;
  } catch (error) {
    console.error("[proxy] couldn't read published slugs", collection, (error as Error)?.name ?? "error");
    return null;
  }
}

/** Forget a cached list (after publishing, unpublishing or deleting on this instance). */
export function forgetSlugs(collection: string) {
  cache.delete(collection);
}
