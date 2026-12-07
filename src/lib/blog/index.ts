// NovaroX Insights helpers. Articles come from the CMS (src/lib/blog/store.ts → getBlog(), which
// falls back to the code seed in ./seed.ts); everything here is a pure function of an article list,
// so components and pages share one implementation.
import type { Article, Author, Block } from "./types";

export type { Article, Author, Block, BlogCategoryId, BlogImage, Source } from "./types";

export const BLOG_PATH = "/blogs";
export const BLOG_NAME = "NovaroX Insights";

export type Category = { id: string; label: string };

export const categoryLabelOf = (categories: readonly Category[], id: string) => categories.find((c) => c.id === id)?.label ?? id;

/** Newest first; equal dates keep the given order. */
export const sortArticles = <A extends Article>(list: readonly A[]): A[] =>
  [...list].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

export const findArticle = <A extends Article>(list: readonly A[], slug: string) => list.find((a) => a.slug === slug);

export const featuredOf = <A extends Article>(list: readonly A[]): A | undefined => sortArticles(list).find((a) => a.featured) ?? sortArticles(list)[0];

export const editorsPicksOf = <A extends Article>(list: readonly A[]) => list.filter((a) => a.editorsPick && !a.featured);

export const relatedOf = <A extends Article>(list: readonly A[], article: Article) =>
  article.related.map((slug) => findArticle(list, slug)).filter((a): a is A => Boolean(a) && a!.slug !== article.slug);

/** Categories that currently have at least one article, in display order. */
export const activeCategoriesOf = (list: readonly Article[], categories: readonly Category[]) =>
  categories.filter((c) => list.some((a) => a.category === c.id));

export const articlePath = (slug: string) => `${BLOG_PATH}/${slug}`;

// ---------------------------------------------------------------------------------------------
// Text helpers

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/\*\*|\[|\]\([^)]*\)/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

/** Strip the inline link/bold markup to plain text. */
export const plain = (text: string) => text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*/g, "");

export const headingId = (block: Extract<Block, { type: "h2" | "h3" }>) => block.id || slugify(block.text);

export type TocEntry = { id: string; text: string; level: 2 | 3 };

export const getToc = (article: Article): TocEntry[] =>
  article.body.flatMap((b) =>
    b.type === "h2" || b.type === "h3" ? [{ id: headingId(b), text: plain(b.text), level: b.type === "h2" ? 2 : 3 } as TocEntry] : [],
  );

const blockText = (b: Block): string => {
  switch (b.type) {
    case "p":
    case "h2":
    case "h3":
      return b.text;
    case "ul":
    case "ol":
      return b.items.join(" ");
    case "table":
      return [b.caption, ...b.head, ...b.rows.flat()].join(" ");
    case "callout":
      return `${b.title} ${b.text}`;
    default:
      return "";
  }
};

export const wordCount = (article: Article) =>
  plain([article.title, ...article.intro, ...article.body.map(blockText)].join(" "))
    .split(/\s+/)
    .filter(Boolean).length;

/** Minutes at ~200 words per minute, rounded up. */
export const readingTime = (article: Article) => Math.max(1, Math.ceil(wordCount(article) / 200));

export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** Serializable card data for client components. */
export type ArticleCard = {
  slug: string;
  href: string;
  title: string;
  excerpt: string;
  category: string;
  categoryLabel: string;
  publishedAt: string;
  dateLabel: string;
  readingTime: number;
  cover: { src: string; alt: string; width: number; height: number };
};

export const toCard = (a: Article, categories: readonly Category[]): ArticleCard => ({
  slug: a.slug,
  href: articlePath(a.slug),
  title: a.title,
  excerpt: a.excerpt,
  category: a.category,
  categoryLabel: categoryLabelOf(categories, a.category),
  publishedAt: a.publishedAt,
  dateLabel: formatDate(a.publishedAt),
  readingTime: readingTime(a),
  cover: { src: a.cover.src, alt: a.cover.alt, width: a.cover.width, height: a.cover.height },
});

export const authorFrom = (byline: { name: string; bio: string }): Author => ({
  id: "editorial",
  name: byline.name,
  kind: "Organization",
  bio: byline.bio,
});
