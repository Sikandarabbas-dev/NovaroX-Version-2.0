// CMS collections for NovaroX Insights:
//   blog_post      — one item per article; the item's slug is the article URL (/blogs/<slug>).
//   blog_settings  — one item ("global"): the category list and the editorial author byline.
// The seven articles written in code (src/lib/blog/articles/*) are imported once with the same
// slugs, so every existing URL keeps working. Converters map between the stored shape (which the
// generic editor understands) and the `Article` type the blog components render.

import { objectSchema, type FieldSpec, type ImageValue } from "../spec";
import type { Article, Author, Block, BlogCategoryId, BlogImage } from "@/lib/blog/types";
import { AUTHORS, CATEGORIES, SEED_ARTICLES } from "@/lib/blog/seed";
import { SERVICE_LINKS, type ServiceKey } from "@/lib/industries";

export const BLOG_SETTINGS_SLUG = "global";
export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/* ------------------------------------------------------------------------------------------ */
/* Article fields                                                                              */

const creditFields: FieldSpec[] = [
  { kind: "text", key: "creator", label: "Photographer / creator", max: 120 },
  { kind: "link", key: "creatorUrl", label: "Creator link" },
  { kind: "link", key: "sourceUrl", label: "Source page" },
  { kind: "text", key: "licence", label: "Licence", max: 80, placeholder: "e.g. Unsplash License" },
  { kind: "link", key: "licenceUrl", label: "Licence link" },
];

const photo = (key: string, label: string, required = false): FieldSpec => ({
  kind: "group",
  key,
  label,
  hint: "Real photographs only, with a licence you have checked on the source page. The credit is shown under the image.",
  fields: [{ kind: "image", key: "image", label: "Image", required }, { kind: "group", key: "credit", label: "Credit", fields: creditFields }],
});

const SERVICE_OPTIONS = [
  { value: "", label: "None" },
  ...(Object.entries(SERVICE_LINKS) as [ServiceKey, { label: string }][]).map(([value, s]) => ({ value, label: s.label })),
];

export const blogBlockTypes = [
  { type: "p", label: "Paragraph", fields: [{ kind: "text", key: "text", label: "Text", rich: true, multiline: true, max: 6000, required: true }] },
  {
    type: "h2",
    label: "Heading (H2)",
    fields: [
      { kind: "text", key: "text", label: "Heading", max: 160, required: true },
      { kind: "text", key: "id", label: "Anchor (optional)", max: 80, hint: "Leave empty to build it from the heading." },
    ],
  },
  {
    type: "h3",
    label: "Subheading (H3)",
    fields: [
      { kind: "text", key: "text", label: "Heading", max: 160, required: true },
      { kind: "text", key: "id", label: "Anchor (optional)", max: 80 },
    ],
  },
  { type: "ul", label: "Bullet list", fields: [{ kind: "strings", key: "items", label: "Items", rich: true, itemMax: 1500, required: true }] },
  { type: "ol", label: "Numbered list", fields: [{ kind: "strings", key: "items", label: "Items", rich: true, itemMax: 1500, required: true }] },
  {
    type: "table",
    label: "Table",
    fields: [
      { kind: "text", key: "caption", label: "Caption", max: 200, required: true },
      { kind: "strings", key: "head", label: "Column headings", itemMax: 120, required: true, keepEmpty: true, hint: "Leave a line empty for an empty heading cell." },
      {
        kind: "list",
        key: "rows",
        label: "Rows",
        itemLabel: "Row",
        fields: [{ kind: "strings", key: "cells", label: "Cells (one per column)", rich: true, itemMax: 600, keepEmpty: true, hint: "Leave a line empty for an empty cell." }],
      },
    ],
  },
  {
    type: "image",
    label: "Image",
    fields: [photo("photo", "Photo", true), { kind: "text", key: "caption", label: "Caption", max: 300 }],
  },
  {
    type: "callout",
    label: "Callout box",
    fields: [
      {
        kind: "select",
        key: "tone",
        label: "Style",
        options: [
          { value: "note", label: "Note" },
          { value: "tip", label: "Tip" },
          { value: "warning", label: "Warning" },
        ],
      },
      { kind: "text", key: "title", label: "Title", max: 120, required: true },
      { kind: "text", key: "text", label: "Text", rich: true, multiline: true, max: 2000, required: true },
    ],
  },
  { type: "cta", label: "Service call-to-action", hint: "Shows the article's service prompt (set under Service) inside the text.", fields: [] },
] as const satisfies readonly { type: string; label: string; hint?: string; fields: readonly FieldSpec[] }[];

/** The editor fields. `categories` fills the category dropdown (it comes from Blog settings). */
export function blogPostFields(categories: readonly { id: string; label: string }[]): FieldSpec[] {
  return [
    { kind: "text", key: "title", label: "Title", required: true, max: 140 },
    { kind: "text", key: "excerpt", label: "Excerpt (cards and the article header)", required: true, max: 320, multiline: true },
    {
      kind: "select",
      key: "category",
      label: "Category",
      dynamic: true,
      options: categories.map((c) => ({ value: c.id, label: c.label })),
    },
    { kind: "strings", key: "tags", label: "Tags", itemMax: 40, maxItems: 12, hint: "Short topic labels, shown under the article." },
    {
      kind: "group",
      key: "dates",
      label: "Dates",
      fields: [
        { kind: "date", key: "publishedAt", label: "Published date", required: true, hint: "Shown on the article; newest articles are listed first." },
        { kind: "date", key: "updatedAt", label: "Last updated", required: true },
      ],
    },
    photo("cover", "Featured image", true),
    { kind: "strings", key: "intro", label: "Introduction paragraphs", rich: true, itemMax: 3000, required: true },
    { kind: "blocks", key: "body", label: "Article body", types: blogBlockTypes, maxItems: 300, required: true },
    {
      kind: "list",
      key: "sources",
      label: "Sources",
      itemLabel: "Source",
      titleKey: "title",
      hint: "Every factual claim must trace to one of these sources.",
      fields: [
        { kind: "text", key: "title", label: "Title", required: true, max: 240 },
        { kind: "text", key: "publisher", label: "Publisher", required: true, max: 120 },
        { kind: "link", key: "url", label: "Link", required: true },
        { kind: "date", key: "accessed", label: "Checked on", required: true },
      ],
    },
    {
      kind: "text",
      key: "preparedNote",
      label: "How this article was prepared (optional)",
      multiline: true,
      max: 600,
      hint: "Shown under the sources after “How this article was prepared:”. Describe honestly how this article was researched and written; leave empty to hide the note.",
    },
    {
      kind: "group",
      key: "promo",
      label: "Service prompt",
      hint: "Links the article to a NovaroX service: an inline call-to-action and a small popup while reading.",
      fields: [
        { kind: "select", key: "service", label: "Service", options: SERVICE_OPTIONS },
        { kind: "text", key: "title", label: "Prompt title", max: 120 },
        { kind: "text", key: "text", label: "Prompt text", max: 300, multiline: true },
        { kind: "text", key: "cta", label: "Button label", max: 40 },
      ],
    },
    {
      kind: "group",
      key: "placement",
      label: "Placement",
      fields: [
        { kind: "bool", key: "featured", label: "Featured article", hint: "Shown large at the top of the blog page. If several are ticked, the newest is used." },
        { kind: "bool", key: "editorsPick", label: "Editor's pick", hint: "Listed in the Editor's picks section (an editorial choice, not a popularity signal)." },
        { kind: "strings", key: "related", label: "Related articles (slugs)", itemMax: 80, maxItems: 6, hint: "e.g. seo-vs-google-ads-small-business. Unknown or unpublished slugs are skipped." },
      ],
    },
    {
      kind: "group",
      key: "seo",
      label: "SEO",
      fields: [
        { kind: "text", key: "seoTitle", label: "SEO title", required: true, max: 70 },
        { kind: "text", key: "description", label: "Meta description", required: true, max: 170, multiline: true },
        { kind: "text", key: "primaryKeyword", label: "Primary keyword", max: 80 },
        { kind: "strings", key: "secondaryKeywords", label: "Secondary keywords", itemMax: 80, maxItems: 12 },
        {
          kind: "select",
          key: "market",
          label: "Market",
          options: [
            { value: "Pakistan & International", label: "Pakistan & International" },
            { value: "Pakistan", label: "Pakistan" },
            { value: "International", label: "International" },
          ],
        },
        { kind: "link", key: "canonical", label: "Canonical URL (optional)", hint: "Leave empty to use this article's own address." },
        { kind: "image", key: "ogImage", label: "Share image (optional)", hint: "Defaults to the featured image." },
        { kind: "bool", key: "noindex", label: "Hide from search engines (noindex)", hint: "Also leaves the article out of the sitemap." },
      ],
    },
    { kind: "hidden", key: "authorId", label: "Author" },
  ];
}

const draftPostSchema = objectSchema(blogPostFields([]), false);
const publishPostSchema = objectSchema(blogPostFields([]), true);
export { draftPostSchema as blogPostDraftSchema, publishPostSchema as blogPostPublishSchema };

/* ------------------------------------------------------------------------------------------ */
/* Stored shape <-> Article                                                                    */

type Credit = BlogImage["credit"];
type Photo = { image: ImageValue; credit: Credit };
type StoredBlock = { type: string; [k: string]: unknown };

export type BlogPostData = {
  title: string;
  excerpt: string;
  category: string;
  tags: string[];
  dates: { publishedAt: string; updatedAt: string };
  cover: Photo;
  intro: string[];
  body: StoredBlock[];
  sources: { title: string; publisher: string; url: string; accessed: string }[];
  preparedNote: string;
  promo: { service: string; title: string; text: string; cta: string };
  placement: { featured: boolean; editorsPick: boolean; related: string[] };
  seo: {
    seoTitle: string;
    description: string;
    primaryKeyword: string;
    secondaryKeywords: string[];
    market: Article["market"];
    canonical: string;
    ogImage: ImageValue;
    noindex: boolean;
  };
  authorId: string;
};

/** An Article plus the CMS-only fields. */
export type BlogArticle = Article & {
  tags: string[];
  canonical: string;
  noindex: boolean;
  ogImage: ImageValue | null;
  /** Shown after "How this article was prepared:"; empty hides the note. */
  preparedNote: string;
};

/** The preparation note of the articles written in code (each was AI-assisted and source-checked). */
export const SEED_PREPARED_NOTE =
  "it was drafted with AI assistance from the sources listed above, and its facts were checked against those sources on the dates shown. It is general information, not legal, tax or financial advice. Details such as prices and policies change, so confirm them with the original source before acting.";

const toPhoto = (img: BlogImage): Photo => ({
  image: { src: img.src, alt: img.alt, width: img.width, height: img.height },
  credit: { ...img.credit },
});
const fromPhoto = (p: Photo): BlogImage => ({
  src: p.image.src,
  alt: p.image.alt,
  width: p.image.width || 1600,
  height: p.image.height || 900,
  credit: {
    creator: p.credit?.creator ?? "",
    creatorUrl: p.credit?.creatorUrl ?? "",
    sourceUrl: p.credit?.sourceUrl ?? "",
    licence: p.credit?.licence ?? "",
    licenceUrl: p.credit?.licenceUrl ?? "",
  },
});

function blockToStored(b: Block): StoredBlock {
  switch (b.type) {
    case "table":
      return { type: "table", caption: b.caption, head: [...b.head], rows: b.rows.map((cells) => ({ cells: [...cells] })) };
    case "image":
      return { type: "image", photo: toPhoto(b.image), caption: b.caption ?? "" };
    case "h2":
    case "h3":
      return { type: b.type, text: b.text, id: b.id ?? "" };
    default:
      return structuredClone(b) as StoredBlock;
  }
}

function blockFromStored(b: StoredBlock): Block | null {
  const s = (k: string) => String(b[k] ?? "");
  const list = (k: string) => (Array.isArray(b[k]) ? (b[k] as string[]) : []);
  switch (b.type) {
    case "p":
      return { type: "p", text: s("text") };
    case "h2":
    case "h3":
      return s("id") ? { type: b.type, text: s("text"), id: s("id") } : { type: b.type, text: s("text") };
    case "ul":
    case "ol":
      return { type: b.type, items: list("items") };
    case "table":
      return {
        type: "table",
        caption: s("caption"),
        head: list("head"),
        rows: (Array.isArray(b.rows) ? (b.rows as { cells?: string[] }[]) : []).map((r) => r.cells ?? []),
      };
    case "image":
      return s("caption")
        ? { type: "image", image: fromPhoto(b.photo as Photo), caption: s("caption") }
        : { type: "image", image: fromPhoto(b.photo as Photo) };
    case "callout":
      return { type: "callout", tone: (s("tone") || "note") as "note", title: s("title"), text: s("text") };
    case "cta":
      return { type: "cta" };
    default:
      return null;
  }
}

export function articleToData(a: Article & Partial<Pick<BlogArticle, "tags" | "canonical" | "noindex">>): BlogPostData {
  return {
    title: a.title,
    excerpt: a.excerpt,
    category: a.category,
    tags: a.tags ?? [],
    dates: { publishedAt: a.publishedAt, updatedAt: a.updatedAt },
    cover: toPhoto(a.cover),
    intro: [...a.intro],
    body: a.body.map(blockToStored),
    sources: a.sources.map((s) => ({ ...s })),
    preparedNote: SEED_PREPARED_NOTE,
    promo: { service: a.service ?? "", title: a.prompt?.title ?? "", text: a.prompt?.text ?? "", cta: a.prompt?.cta ?? "" },
    placement: { featured: Boolean(a.featured), editorsPick: Boolean(a.editorsPick), related: [...a.related] },
    seo: {
      seoTitle: a.seoTitle,
      description: a.description,
      primaryKeyword: a.primaryKeyword,
      secondaryKeywords: [...a.secondaryKeywords],
      market: a.market,
      canonical: a.canonical ?? "",
      ogImage: { src: "", alt: "" },
      noindex: Boolean(a.noindex),
    },
    authorId: a.authorId,
  };
}

export function dataToArticle(slug: string, d: BlogPostData): BlogArticle {
  const service = (d.promo.service || undefined) as ServiceKey | undefined;
  const prompt = d.promo.title && d.promo.text && d.promo.cta ? { title: d.promo.title, text: d.promo.text, cta: d.promo.cta } : undefined;
  return {
    slug,
    title: d.title,
    seoTitle: d.seo.seoTitle || d.title,
    description: d.seo.description || d.excerpt,
    excerpt: d.excerpt,
    category: d.category as BlogCategoryId,
    primaryKeyword: d.seo.primaryKeyword,
    secondaryKeywords: d.seo.secondaryKeywords,
    market: d.seo.market,
    publishedAt: d.dates.publishedAt,
    updatedAt: d.dates.updatedAt || d.dates.publishedAt,
    authorId: d.authorId || "editorial",
    cover: fromPhoto(d.cover),
    ...(service ? { service } : {}),
    ...(prompt ? { prompt } : {}),
    featured: d.placement.featured,
    editorsPick: d.placement.editorsPick,
    intro: d.intro,
    body: d.body.map(blockFromStored).filter((b): b is Block => b !== null),
    sources: d.sources,
    related: d.placement.related,
    tags: d.tags,
    canonical: d.seo.canonical,
    noindex: d.seo.noindex,
    ogImage: d.seo.ogImage?.src ? d.seo.ogImage : null,
    preparedNote: (d.preparedNote ?? "").trim(),
  };
}

/** Fallback for fields an article stored before they existed: the code version, if it has one. */
export function blogPostFallback(slug: string): BlogPostData | undefined {
  const seed = SEED_ARTICLES.find((a) => a.slug === slug);
  return seed ? articleToData(seed) : undefined;
}

/** A new, empty article (dates default to today in Pakistan time). */
export function newArticleData(title: string, today: string, category: string): BlogPostData {
  return {
    title,
    excerpt: "",
    category,
    tags: [],
    dates: { publishedAt: today, updatedAt: today },
    cover: { image: { src: "", alt: "" }, credit: { creator: "", creatorUrl: "", sourceUrl: "", licence: "", licenceUrl: "" } },
    intro: [],
    body: [],
    sources: [],
    preparedNote: "",
    promo: { service: "", title: "", text: "", cta: "" },
    placement: { featured: false, editorsPick: false, related: [] },
    seo: { seoTitle: "", description: "", primaryKeyword: "", secondaryKeywords: [], market: "Pakistan & International", canonical: "", ogImage: { src: "", alt: "" }, noindex: false },
    authorId: "editorial",
  };
}

export const blogPostSeed = () => SEED_ARTICLES.map((a) => ({ slug: a.slug, data: articleToData(a) as unknown as Record<string, unknown> }));

/* ------------------------------------------------------------------------------------------ */
/* Blog settings                                                                               */

export const blogSettingsFields: FieldSpec[] = [
  {
    kind: "list",
    key: "categories",
    label: "Categories",
    itemLabel: "Category",
    titleKey: "label",
    minItems: 1,
    maxItems: 20,
    hint: "The order here is the order of the filter buttons on the blog page. Only categories with at least one published article are shown.",
    fields: [
      { kind: "text", key: "label", label: "Name", required: true, max: 50 },
      { kind: "text", key: "id", label: "ID", required: true, max: 40, hint: "Lower-case letters, numbers and dashes. Don't change the ID of a category that articles already use." },
    ],
  },
  {
    kind: "group",
    key: "author",
    label: "Byline",
    hint: "Shown as “Written by” and in “About the author” on every article.",
    fields: [
      { kind: "text", key: "name", label: "Name", required: true, max: 80 },
      { kind: "text", key: "bio", label: "Bio", required: true, max: 600, multiline: true },
    ],
  },
];

export type BlogSettings = { categories: { id: string; label: string }[]; author: { name: string; bio: string } };

export const blogSettingsDraftSchema = objectSchema(blogSettingsFields, false);
export const blogSettingsPublishSchema = objectSchema(blogSettingsFields, true).superRefine((d, ctx) => {
  const seen = new Set<string>();
  (d.categories as { id: string }[]).forEach((c, i) => {
    if (!SLUG_RE.test(c.id)) ctx.addIssue({ code: "custom", path: ["categories", i, "id"], message: "Use lower-case letters, numbers and dashes." });
    if (seen.has(c.id)) ctx.addIssue({ code: "custom", path: ["categories", i, "id"], message: "Two categories can't share an ID." });
    seen.add(c.id);
  });
});

export function blogSettingsSeed(): BlogSettings {
  const a: Author = AUTHORS.editorial;
  return { categories: CATEGORIES.map((c) => ({ id: c.id, label: c.label })), author: { name: a.name, bio: a.bio } };
}
