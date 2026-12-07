// The CMS collections. Each module registers its validation schemas, how its public URL is
// built, which cache tags its public pages use, and (for content that already exists in code)
// the seed that is imported into the database the first time the module is opened.

import type { z } from "zod";
import type { Permission } from "@/lib/auth/roles";
import {
  LEGAL_PATHS,
  LEGAL_SLUGS,
  legalDraftSchema,
  legalPublishSchema,
  legalSeed,
  type LegalSlug,
} from "./collections/legal";
import {
  SITE_SETTINGS_SLUG,
  siteSettingsDraftSchema,
  siteSettingsPublishSchema,
  siteSettingsSeed,
} from "./collections/site-settings";
import {
  BLOG_SETTINGS_SLUG,
  blogPostDraftSchema,
  blogPostPublishSchema,
  blogPostSeed,
  blogSettingsDraftSchema,
  blogSettingsPublishSchema,
  blogSettingsSeed,
} from "./collections/blog";
import { TEAM_SLUG, teamDraftSchema, teamPublishSchema, teamSeed } from "./collections/team";
import { BUILTIN_SLUGS, pageDraftSchema, pagePath, pagePublishSchema, pagesSeed, upgradePageData } from "./collections/pages";

export type CollectionDef = {
  id: string;
  label: string;
  singular: string;
  /** Checked on every save, including autosave: shape + safety (no HTML, safe links). */
  draftSchema: z.ZodType<Record<string, unknown>>;
  /** Checked before Publish and Schedule: everything required. */
  publishSchema: z.ZodType<Record<string, unknown>>;
  titleOf: (data: Record<string, unknown>) => string;
  /** Public URL for preview links and "View live"; null when the item has no page. */
  publicPath: (slug: string) => string | null;
  /** Extra cache tags to refresh when an item is published (e.g. the sitemap). */
  extraTags: string[];
  permissions: { edit: Permission; publish: Permission };
  /** Items that exist in code today; imported once. Fixed collections can't add or delete items. */
  seed?: () => { slug: string; data: Record<string, unknown> }[];
  fixedItems?: boolean;
  adminPath: string;
  /** Admin URL of one item (default: `${adminPath}/${slug}`). */
  editPath?: (slug: string) => string;
  /** Items that can't be unpublished or deleted (e.g. the built-in website pages). */
  protectedSlugs?: readonly string[];
  /**
   * Brings stored data up to today's fields (values added since it was saved come from the
   * seed). Applied on restore, publish and schedule, and to data handed back to the editor.
   */
  upgrade?: (slug: string, data: unknown) => Record<string, unknown>;
};

export const editPathOf = (def: CollectionDef, slug: string) => (def.editPath ? def.editPath(slug) : `${def.adminPath}/${slug}`);

export const COLLECTIONS = {
  legal_page: {
    id: "legal_page",
    label: "Legal pages",
    singular: "legal page",
    draftSchema: legalDraftSchema as unknown as z.ZodType<Record<string, unknown>>,
    publishSchema: legalPublishSchema as unknown as z.ZodType<Record<string, unknown>>,
    titleOf: (d) => String(d.title ?? "Untitled"),
    publicPath: (slug) => LEGAL_PATHS[slug as LegalSlug] ?? null,
    extraTags: ["sitemap"],
    permissions: { edit: "content.edit", publish: "content.publish" },
    seed: () => LEGAL_SLUGS.map((slug) => ({ slug, data: legalSeed(slug) as unknown as Record<string, unknown> })),
    fixedItems: true,
    adminPath: "/admin/legal",
  },
  site_settings: {
    id: "site_settings",
    label: "Site settings",
    singular: "site settings",
    draftSchema: siteSettingsDraftSchema as unknown as z.ZodType<Record<string, unknown>>,
    publishSchema: siteSettingsPublishSchema as unknown as z.ZodType<Record<string, unknown>>,
    titleOf: () => "Site settings",
    publicPath: () => "/",
    // Header, footer and contact details appear on every page, including the sitemap's pages.
    extraTags: [],
    permissions: { edit: "content.edit", publish: "content.publish" },
    seed: () => [{ slug: SITE_SETTINGS_SLUG, data: siteSettingsSeed() as unknown as Record<string, unknown> }],
    fixedItems: true,
    adminPath: "/admin/settings",
    editPath: () => "/admin/settings",
  },
  blog_post: {
    id: "blog_post",
    label: "Blog articles",
    singular: "article",
    draftSchema: blogPostDraftSchema as unknown as z.ZodType<Record<string, unknown>>,
    publishSchema: blogPostPublishSchema as unknown as z.ZodType<Record<string, unknown>>,
    titleOf: (d) => String(d.title || "Untitled article"),
    publicPath: (slug) => `/blogs/${slug}`,
    extraTags: ["sitemap"],
    permissions: { edit: "content.edit", publish: "content.publish" },
    seed: blogPostSeed,
    adminPath: "/admin/blog",
  },
  blog_settings: {
    id: "blog_settings",
    label: "Blog settings",
    singular: "blog settings",
    draftSchema: blogSettingsDraftSchema as unknown as z.ZodType<Record<string, unknown>>,
    publishSchema: blogSettingsPublishSchema as unknown as z.ZodType<Record<string, unknown>>,
    titleOf: () => "Blog settings",
    publicPath: () => "/blogs",
    extraTags: [],
    permissions: { edit: "content.edit", publish: "content.publish" },
    seed: () => [{ slug: BLOG_SETTINGS_SLUG, data: blogSettingsSeed() as unknown as Record<string, unknown> }],
    fixedItems: true,
    adminPath: "/admin/blog",
    editPath: () => "/admin/blog/settings",
  },
  team: {
    id: "team",
    label: "Team",
    singular: "team",
    draftSchema: teamDraftSchema as unknown as z.ZodType<Record<string, unknown>>,
    publishSchema: teamPublishSchema as unknown as z.ZodType<Record<string, unknown>>,
    titleOf: () => "Team",
    publicPath: () => "/about#team",
    extraTags: [],
    permissions: { edit: "content.edit", publish: "content.publish" },
    seed: () => [{ slug: TEAM_SLUG, data: teamSeed() as unknown as Record<string, unknown> }],
    fixedItems: true,
    adminPath: "/admin/team",
    editPath: () => "/admin/team",
  },
  page: {
    id: "page",
    label: "Pages",
    singular: "page",
    draftSchema: pageDraftSchema as unknown as z.ZodType<Record<string, unknown>>,
    publishSchema: pagePublishSchema as unknown as z.ZodType<Record<string, unknown>>,
    titleOf: (d) => String(d.title || (d.seo as { title?: string } | undefined)?.title || "Untitled page"),
    publicPath: pagePath,
    extraTags: ["sitemap"],
    permissions: { edit: "content.edit", publish: "content.publish" },
    seed: pagesSeed,
    adminPath: "/admin/pages",
    protectedSlugs: BUILTIN_SLUGS,
    upgrade: (slug, data) => upgradePageData(slug, data) as unknown as Record<string, unknown>,
  },
} satisfies Record<string, CollectionDef>;

export type CollectionId = keyof typeof COLLECTIONS;

export function getCollection(id: string): CollectionDef | null {
  return (COLLECTIONS as Record<string, CollectionDef>)[id] ?? null;
}

/** Cache tags: one per collection and one per item. Public readers tag with both. */
export const collectionTag = (collection: string) => `cms:${collection}`;
export const entryTag = (collection: string, slug: string) => `cms:${collection}:${slug}`;

export function tagsForPublish(collection: string, slug: string) {
  const def = getCollection(collection);
  return [collectionTag(collection), entryTag(collection, slug), ...(def?.extraTags ?? [])];
}
