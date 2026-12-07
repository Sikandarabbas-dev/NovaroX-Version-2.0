import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { siteConfig } from "@/lib/site-config";
import { articlePath, BLOG_PATH } from "@/lib/blog";
import { getBlog } from "@/lib/blog/store";
import { getLegalPage, getPage, listCustomPages } from "@/lib/cms/public";
import { BUILTIN_PAGES } from "@/lib/cms/collections/pages";
import { LEGAL_SLUGS } from "@/lib/cms/collections/legal";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("max");
  cacheTag("sitemap");

  const now = new Date();
  const base = siteConfig.website;
  const articles = (await getBlog()).articles.filter((a) => !a.noindex && !a.canonical);
  const legal = await Promise.all(LEGAL_SLUGS.map(async (slug) => (await getLegalPage(slug)).data));
  // Website pages set to noindex, or pointing their canonical elsewhere, stay out of the sitemap.
  const builtinSeo = new Map(
    await Promise.all(BUILTIN_PAGES.map(async (p) => [p.path, (await getPage(p.slug))?.data.seo] as const)),
  );
  const listed = (path: string) => {
    const seo = builtinSeo.get(path);
    return !seo || (!seo.noindex && !seo.canonical);
  };
  const custom = (await listCustomPages()).filter((p) => !p.noindex && !p.canonical);

  const entries: MetadataRoute.Sitemap = [
    {
      url: base,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${base}/services`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${base}/services/digital-marketing`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${base}/services/web-development`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${base}/services/ecommerce-development`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${base}/services/ai-automation`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${base}/services/graphic-designing`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${base}/services/ai-business-solutions`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${base}/industries`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${base}${BLOG_PATH}`,
      lastModified: articles[0] ? new Date(`${articles[0].updatedAt}T00:00:00Z`) : now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...articles.map((a) => ({
      url: `${base}${articlePath(a.slug)}`,
      lastModified: new Date(`${a.updatedAt}T00:00:00Z`),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    {
      url: `${base}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${base}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${base}${siteConfig.bookingPath}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    // A legal page joins the sitemap once it is no longer "pending review" (until then it is noindex).
    ...legal
      .filter((doc) => !doc.pendingReview)
      .map((doc) => ({
        url: `${base}${doc.path}`,
        lastModified: new Date(`${doc.lastUpdated}T00:00:00Z`),
        changeFrequency: "yearly" as const,
        priority: 0.3,
      })),
    ...custom.map((p) => ({
      url: `${base}/${p.slug}`,
      lastModified: p.updatedAt ?? now,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
  return entries.filter((e) => listed(e.url.slice(base.length) || "/"));
}
