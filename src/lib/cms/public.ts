import "server-only";
// Public readers for CMS content. Pages call these instead of importing the TS modules directly.
//
// - Cached with "use cache" + cacheLife("max") and tagged per collection and per item, so a
//   publish (updateTag / revalidateTag on those tags) refreshes exactly the affected pages.
// - The public site only ever sees the last PUBLISHED version. In Draft Mode (turned on only by
//   the signed-in /admin/preview route) the newest draft is shown instead; Next re-runs cached
//   functions on every request in Draft Mode and never stores their output.
// - With no database configured, or before a module has been opened in the admin (nothing
//   imported yet), the content in code is returned, so the site works exactly as before.

import { cacheLife, cacheTag } from "next/cache";
import { draftMode } from "next/headers";
import { and, eq, sql } from "drizzle-orm";
import { getDb, isDatabaseConfigured, schema } from "@/lib/db";
import { collectionTag, entryTag } from "./registry";
import { LEGAL_PATHS, legalSeed, type LegalPageData, type LegalSlug } from "./collections/legal";
import {
  SITE_SETTINGS_SLUG,
  siteSettingsFields,
  siteSettingsSeed,
  type SiteSettings,
} from "./collections/site-settings";
import { TEAM_SLUG, teamFields, teamSeed, type TeamData } from "./collections/team";
import {
  builtinPage,
  builtinPageSeed,
  pageBlocksSpec,
  pagePath,
  type PageData,
  type PageSeo,
  upgradePageData,
} from "./collections/pages";
import { complete } from "./spec";

export type Published<T> = {
  data: T;
  /** True while Draft Mode is on: the page shows a preview bar and draft content. */
  preview: boolean;
};

export async function readEntryData(collection: string, slug: string, preview: boolean): Promise<unknown | null> {
  if (!isDatabaseConfigured()) return null;
  const db = getDb();
  const [entry] = await db
    .select({
      publishedVersionId: schema.entries.publishedVersionId,
      draftVersionId: schema.entries.draftVersionId,
    })
    .from(schema.entries)
    .where(and(eq(schema.entries.collection, collection), eq(schema.entries.slug, slug)))
    .limit(1);
  if (!entry) return null;
  const versionId = preview ? (entry.draftVersionId ?? entry.publishedVersionId) : entry.publishedVersionId;
  if (!versionId) return null;
  const [version] = await db
    .select({ data: schema.entryVersions.data })
    .from(schema.entryVersions)
    .where(eq(schema.entryVersions.id, versionId))
    .limit(1);
  return version?.data ?? null;
}

/**
 * Every item of a collection that the public may see, with its data: the published version, or in
 * Draft Mode the newest draft (including items never published, so new ones can be previewed).
 */
export async function readCollection(
  collection: string,
  preview: boolean,
): Promise<{ slug: string; data: unknown; publishedAt: Date | null; createdAt: Date }[]> {
  if (!isDatabaseConfigured()) return [];
  const db = getDb();
  const e = schema.entries;
  const v = schema.entryVersions;
  const versionId = preview ? sql`coalesce(${e.draftVersionId}, ${e.publishedVersionId})` : sql`${e.publishedVersionId}`;
  return db
    .select({ slug: e.slug, data: v.data, publishedAt: e.publishedAt, createdAt: e.createdAt })
    .from(e)
    .innerJoin(v, sql`${v.id} = ${versionId}`)
    .where(eq(e.collection, collection));
}

/** Whether a collection's code content has ever been imported (so an empty list is intentional). */
export async function wasImported(collection: string): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  const db = getDb();
  const [entry] = await db.select({ id: schema.entries.id }).from(schema.entries).where(eq(schema.entries.collection, collection)).limit(1);
  if (entry) return true;
  const [log] = await db
    .select({ id: schema.activityLog.id })
    .from(schema.activityLog)
    .where(and(eq(schema.activityLog.action, "content.import"), eq(schema.activityLog.subjectType, collection)))
    .limit(1);
  return Boolean(log);
}

export type LegalPageView =LegalPageData & { slug: LegalSlug; path: string };

export async function getLegalPage(slug: LegalSlug): Promise<Published<LegalPageView>> {
  "use cache";
  cacheLife("max");
  cacheTag(collectionTag("legal_page"), entryTag("legal_page", slug));

  const { isEnabled: preview } = await draftMode();
  const stored = (await readEntryData("legal_page", slug, preview)) as LegalPageData | null;
  // Fill any field missing from older stored data from the code version, so the page never breaks.
  const data = { ...legalSeed(slug), ...(stored ?? {}) };
  return { data: { ...data, slug, path: LEGAL_PATHS[slug] }, preview };
}

/**
 * Site-wide settings (contact details, navigation, footer, default SEO). Used by the root layout,
 * the header and the footer, so publishing settings refreshes every public page.
 */
export async function getSiteSettings(): Promise<Published<SiteSettings>> {
  "use cache";
  cacheLife("max");
  cacheTag(collectionTag("site_settings"), entryTag("site_settings", SITE_SETTINGS_SLUG));

  const { isEnabled: preview } = await draftMode();
  const stored = await readEntryData("site_settings", SITE_SETTINGS_SLUG, preview);
  const data = complete(siteSettingsFields, stored ?? siteSettingsSeed(), siteSettingsSeed()) as SiteSettings;
  return { data, preview };
}

export type PageView = PageData & { slug: string; path: string; builtin: boolean };

/**
 * A website page: its SEO and its sections in order (hidden ones removed), each completed with
 * the copy defaults from code. Built-in pages fall back to their code version (no database, or
 * not imported yet); a built-in section missing from stored data (added to the code later) is
 * shown at its place in the code order. Custom pages return null unless published (or in preview).
 */
export async function getPage(slug: string): Promise<Published<PageView> | null> {
  "use cache";
  cacheLife("max");
  cacheTag(collectionTag("page"), entryTag("page", slug));

  const { isEnabled: preview } = await draftMode();
  const builtin = builtinPage(slug);
  const stored = (await readEntryData("page", slug, preview)) as Partial<PageData> | null;
  if (!stored && !builtin) return null;
  const raw = (stored ?? builtinPageSeed(builtin!)) as Record<string, unknown>;
  const data = upgradePageData(slug, raw);
  const known = new Set(pageBlocksSpec(slug).types.map((t) => t.type));
  data.sections = data.sections.filter((sec) => !sec.hidden && known.has(sec.type));
  return { data: { ...data, slug, path: pagePath(slug), builtin: Boolean(builtin) }, preview };
}

/** Published custom pages (slug + SEO flags), for the sitemap and the proxy's 404 check. */
export async function listCustomPages(): Promise<{ slug: string; noindex: boolean; canonical: string; updatedAt: Date | null }[]> {
  "use cache";
  cacheLife("max");
  cacheTag(collectionTag("page"));
  const rows = await readCollection("page", false);
  return rows
    .filter((r) => !builtinPage(r.slug))
    .map((r) => {
      const seo = ((r.data as Partial<PageData>)?.seo ?? {}) as Partial<PageSeo>;
      return { slug: r.slug, noindex: Boolean(seo.noindex), canonical: seo.canonical ?? "", updatedAt: r.publishedAt };
    });
}

/** The About page's team section. */
export async function getTeam(): Promise<Published<TeamData>> {
  "use cache";
  cacheLife("max");
  cacheTag(collectionTag("team"), entryTag("team", TEAM_SLUG));

  const { isEnabled: preview } = await draftMode();
  const stored = await readEntryData("team", TEAM_SLUG, preview);
  // Stored members keep their own values; a member saved before a field existed gets its default.
  const data = complete(teamFields, stored ?? teamSeed(), stored ? undefined : teamSeed()) as TeamData;
  return { data, preview };
}
