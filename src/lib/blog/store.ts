import "server-only";
// NovaroX Insights content from the CMS (CMS → Blog). One cached read returns every published
// article (plus categories and byline); publishing, unpublishing or deleting any article refreshes
// it through the `cms:blog_post` tag. Until the blog has been opened in the admin (or without a
// database) the articles written in code are used, so the site looks exactly as before.

import { cacheLife, cacheTag } from "next/cache";
import { draftMode } from "next/headers";
import { collectionTag } from "@/lib/cms/registry";
import { readCollection, readEntryData, wasImported } from "@/lib/cms/public";
import {
  BLOG_SETTINGS_SLUG,
  articleToData,
  blogPostFallback,
  blogPostFields,
  blogSettingsFields,
  blogSettingsSeed,
  dataToArticle,
  type BlogArticle,
  type BlogPostData,
  type BlogSettings,
} from "@/lib/cms/collections/blog";
import { complete } from "@/lib/cms/spec";
import { SEED_ARTICLES } from "./seed";
import { authorFrom, sortArticles, type Category } from "./index";

export type Blog = {
  articles: BlogArticle[];
  categories: Category[];
  author: ReturnType<typeof authorFrom>;
  preview: boolean;
};

const POST_FIELDS = blogPostFields([]);

export async function getBlog(): Promise<Blog> {
  "use cache";
  cacheLife("max");
  cacheTag(collectionTag("blog_post"), collectionTag("blog_settings"));

  const { isEnabled: preview } = await draftMode();
  const [rows, imported, storedSettings] = await Promise.all([
    readCollection("blog_post", preview),
    wasImported("blog_post"),
    readEntryData("blog_settings", BLOG_SETTINGS_SLUG, preview),
  ]);

  const settings = complete(blogSettingsFields, storedSettings ?? blogSettingsSeed(), blogSettingsSeed()) as BlogSettings;
  // Order within the same published date (sortArticles is a stable sort): the most recently
  // created first; articles imported together keep the order they had in code.
  const seedIndex = (slug: string) => {
    const i = SEED_ARTICLES.findIndex((a) => a.slug === slug);
    return i < 0 ? -1 : i;
  };
  const ordered = [...rows].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime() || seedIndex(a.slug) - seedIndex(b.slug),
  );
  const articles: BlogArticle[] = imported
    ? ordered.map((r) => dataToArticle(r.slug, complete(POST_FIELDS, r.data, blogPostFallback(r.slug)) as unknown as BlogPostData))
    : SEED_ARTICLES.map((a) => dataToArticle(a.slug, articleToData(a)));

  return { articles: sortArticles(articles), categories: settings.categories, author: authorFrom(settings.author), preview };
}
