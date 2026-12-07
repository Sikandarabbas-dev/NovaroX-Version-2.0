// NovaroX Insights content model.
//
// Content is plain typed data, kept separate from presentation, so it can later be fed from a
// headless CMS without touching components: a CMS adapter only has to return `Article` objects.
//
// Inline text in paragraphs, list items, table cells and callouts supports two tiny markups:
//   [anchor text](/internal-or-https-url)   and   **bold**
// Heading ids are derived from heading text (see `slugify` in ./index.ts) unless `id` is given.

import type { ServiceKey } from "@/lib/industries";

/** A category id from CMS → Blog → Blog settings (seeded from src/lib/blog/seed.ts). */
export type BlogCategoryId = string;

export type BlogImage = {
  /** Path under /public. */
  src: string;
  alt: string;
  width: number;
  height: number;
  credit: {
    creator: string;
    creatorUrl: string;
    sourceUrl: string;
    licence: string;
    licenceUrl: string;
  };
};

export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string; id?: string }
  | { type: "h3"; text: string; id?: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "table"; caption: string; head: string[]; rows: string[][] }
  | { type: "image"; image: BlogImage; caption?: string }
  | { type: "callout"; tone: "note" | "tip" | "warning"; title: string; text: string }
  /** Subtle inline service CTA, rendered from the article's `service`. */
  | { type: "cta" };

export type Source = {
  title: string;
  publisher: string;
  url: string;
  /** ISO date the source was last checked. */
  accessed: string;
};

export type Author = {
  id: string;
  name: string;
  /** "Organization" for team bylines; "Person" only once a named author has reviewed the piece. */
  kind: "Organization" | "Person";
  bio: string;
};

export type ServicePrompt = {
  title: string;
  text: string;
  cta: string;
};

export type Article = {
  slug: string;
  title: string;
  /** <title> tag; keep under ~60 characters. */
  seoTitle: string;
  /** Meta description; keep under ~160 characters. */
  description: string;
  /** Card excerpt. */
  excerpt: string;
  category: BlogCategoryId;
  primaryKeyword: string;
  secondaryKeywords: string[];
  market: "Pakistan" | "International" | "Pakistan & International";
  /** ISO dates (YYYY-MM-DD). */
  publishedAt: string;
  updatedAt: string;
  authorId: string;
  cover: BlogImage;
  /** Related NovaroX service; drives the inline CTA and the contextual popup. */
  service?: ServiceKey;
  prompt?: ServicePrompt;
  /** Shown in the homepage hero. Exactly one article should set this. */
  featured?: boolean;
  /** Editorial selection, not a popularity signal. */
  editorsPick?: boolean;
  intro: string[];
  body: Block[];
  sources: Source[];
  related: string[];
};
