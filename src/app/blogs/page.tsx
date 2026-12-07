import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/sections/site-header";
import { SiteFooter } from "@/components/sections/site-footer";
import { BlogHero } from "@/components/blog/blog-hero";
import { BlogFilter } from "@/components/blog/blog-filter";
import { BlogFinalCta, EditorsPicks, NewsletterSection } from "@/components/blog/blog-sections";
import { activeCategoriesOf, articlePath, BLOG_NAME, BLOG_PATH, editorsPicksOf, featuredOf, toCard } from "@/lib/blog";
import { getBlog } from "@/lib/blog/store";
import { PreviewBar } from "@/components/cms/preview-bar";
import { siteConfig } from "@/lib/site-config";

const title = "NovaroX Insights | Digital Growth Guides for Businesses";
const description =
  "Practical, sourced guides on digital marketing, websites, e-commerce, branding and AI for businesses in Pakistan and worldwide, from the NovaroX team.";
const pageUrl = `${siteConfig.website}${BLOG_PATH}`;

export const metadata: Metadata = {
  title,
  description,
  keywords: [],
  alternates: { canonical: BLOG_PATH },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    title,
    description,
    url: pageUrl,
    siteName: siteConfig.name,
    locale: "en_US",
    images: [{ url: "/images/blog/street-food-vendor-at-work.webp", width: 1600, height: 900, alt: "NovaroX Insights" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/images/blog/street-food-vendor-at-work.webp"] },
};

export default async function BlogsPage() {
  const blog = await getBlog();
  // Articles hidden from search engines stay readable by link but aren't listed.
  const articles = blog.articles.filter((a) => !a.noindex);
  const card = (a: (typeof articles)[number]) => toCard(a, blog.categories);
  const cards = articles.map(card);
  const categories = activeCategoriesOf(articles, blog.categories).map((c) => ({ ...c, count: articles.filter((a) => a.category === c.id).length }));
  const featured = featuredOf(articles);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": `${siteConfig.website}/#organization`,
      name: siteConfig.name,
      url: siteConfig.website,
      logo: `${siteConfig.website}/brand/novarox-logo.png`,
      sameAs: [siteConfig.linkedin],
    },
    {
      "@context": "https://schema.org",
      "@type": "Blog",
      "@id": `${pageUrl}#blog`,
      name: BLOG_NAME,
      description,
      url: pageUrl,
      inLanguage: "en",
      publisher: { "@id": `${siteConfig.website}/#organization` },
      blogPost: articles.map((a) => ({
        "@type": "BlogPosting",
        headline: a.title,
        url: `${siteConfig.website}${articlePath(a.slug)}`,
        datePublished: a.publishedAt,
        dateModified: a.updatedAt,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.website },
        { "@type": "ListItem", position: 2, name: "Blogs", item: pageUrl },
      ],
    },
  ];

  return (
    <>
      <SiteHeader />
      <main id="main">
        {featured ? <BlogHero featured={card(featured)} /> : null}

        <section id="latest" aria-labelledby="latest-title" className="bg-white py-20 lg:py-28">
          <div className="wrap">
            <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="section-label">Latest articles</p>
                <h2 id="latest-title" className="mt-4 text-[clamp(1.9rem,3.6vw,3rem)] font-bold leading-[1.05] tracking-[-0.035em] text-navy">
                  Browse by Topic
                </h2>
              </div>
              <p className="max-w-sm text-[14px] leading-relaxed text-steel">
                Every article lists its sources. Looking for hands-on help instead? See{" "}
                <Link href="/#services" className="font-semibold text-navy underline decoration-flame decoration-2 underline-offset-4 hover:text-flame">
                  our services
                </Link>
                .
              </p>
            </div>
            <BlogFilter cards={cards} categories={categories} />
          </div>
        </section>

        <EditorsPicks picks={editorsPicksOf(articles).map(card)} />
        <NewsletterSection />
        <BlogFinalCta />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      </main>
      <SiteFooter home={false} />
      {blog.preview ? <PreviewBar path={BLOG_PATH} /> : null}
    </>
  );
}
