import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { SiteHeader } from "@/components/sections/site-header";
import { SiteFooter } from "@/components/sections/site-footer";
import { ArticleBody, ImageCredit } from "@/components/blog/article-body";
import { ArticleToc } from "@/components/blog/article-toc";
import { ShareButtons } from "@/components/blog/share-buttons";
import { ServicePopup } from "@/components/blog/service-popup";
import { ArticleCard } from "@/components/blog/article-card";
import { RichText } from "@/components/blog/rich-text";
import {
  articlePath,
  BLOG_NAME,
  BLOG_PATH,
  categoryLabelOf,
  findArticle,
  formatDate,
  getToc,
  relatedOf,
  readingTime,
  toCard,
  wordCount,
} from "@/lib/blog";
import { SERVICE_LINKS } from "@/lib/industries";
import { siteConfig } from "@/lib/site-config";
import { brandTitle } from "@/lib/site-title";
import { getBlog } from "@/lib/blog/store";
import { PreviewBar } from "@/components/cms/preview-bar";

const absolute = (src: string) => (src.startsWith("http") ? src : `${siteConfig.website}${src}`);

type Params = { slug: string };

export async function generateStaticParams(): Promise<Params[]> {
  const { articles } = await getBlog();
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { articles, categories, author } = await getBlog();
  const a = findArticle(articles, slug);
  if (!a) return {};
  const path = articlePath(a.slug);
  const share = a.ogImage ?? { src: a.cover.src, alt: a.cover.alt, width: a.cover.width, height: a.cover.height };
  return {
    title: brandTitle(a.seoTitle),
    description: a.description,
    keywords: [],
    alternates: { canonical: a.canonical || path },
    robots: a.noindex ? { index: false, follow: true } : { index: true, follow: true },
    authors: [{ name: author.name }],
    openGraph: {
      type: "article",
      title: a.seoTitle,
      description: a.description,
      url: `${siteConfig.website}${path}`,
      siteName: siteConfig.name,
      locale: "en_US",
      publishedTime: a.publishedAt,
      modifiedTime: a.updatedAt,
      section: categoryLabelOf(categories, a.category),
      images: [{ url: share.src, width: share.width, height: share.height, alt: share.alt }],
    },
    twitter: {
      card: "summary_large_image",
      title: a.seoTitle,
      description: a.description,
      images: [share.src],
    },
  };
}

// The slug is read at the top of the page (not inside <Suspense>) so each prerendered article's
// HTML contains its full content from the first byte. A streamed fallback swapping to the article
// caused a visible layout shift. That needs `instant = false`. Every slug is still prerendered via
// generateStaticParams, and unknown slugs get a real HTTP 404 from src/proxy.ts.
export const instant = false;

export default async function ArticlePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  return (
    <>
      <SiteHeader />
      <main id="main">
        <ArticleView slug={slug} />
      </main>
      <SiteFooter home={false} />
    </>
  );
}
async function ArticleView({ slug }: { slug: string }) {
  const { articles, categories, author, preview } = await getBlog();
  const article = findArticle(articles, slug);
  if (!article) notFound();

  const categoryLabel = (id: string) => categoryLabelOf(categories, id);
  const toc = getToc(article);
  const minutes = readingTime(article);
  const related = relatedOf(articles, article).map((a) => toCard(a, categories));
  const path = articlePath(article.slug);
  const url = `${siteConfig.website}${path}`;
  const service = article.service ? SERVICE_LINKS[article.service] : null;
  const cta =
    service && article.prompt
      ? {
          title: article.prompt.title,
          text: article.prompt.text,
          cta: article.prompt.cta,
          href: service.href,
        }
      : null;

  const orgId = `${siteConfig.website}/#organization`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": orgId,
      name: siteConfig.name,
      url: siteConfig.website,
      logo: `${siteConfig.website}/brand/novarox-logo.png`,
      sameAs: [siteConfig.linkedin],
    },
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      "@id": `${url}#article`,
      headline: article.title,
      description: article.description,
      image: [absolute(article.cover.src)],
      datePublished: article.publishedAt,
      dateModified: article.updatedAt,
      inLanguage: "en",
      articleSection: categoryLabel(article.category),
      keywords: [article.primaryKeyword, ...article.secondaryKeywords].join(
        ", ",
      ),
      wordCount: wordCount(article),
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      isPartOf: {
        "@type": "Blog",
        "@id": `${siteConfig.website}${BLOG_PATH}#blog`,
        name: BLOG_NAME,
      },
      author: {
        "@type": author.kind,
        name: author.name,
        url: `${siteConfig.website}/about`,
        ...(author.kind === "Organization"
          ? { parentOrganization: { "@id": orgId } }
          : {}),
      },
      publisher: { "@id": orgId },
      citation: article.sources.map((s) => s.url),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: siteConfig.website,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Blogs",
          item: `${siteConfig.website}${BLOG_PATH}`,
        },
        { "@type": "ListItem", position: 3, name: article.title, item: url },
      ],
    },
  ];

  return (
    <>
      <article>
        <header className="bg-white pb-10 pt-28 sm:pt-32 lg:pt-36">
          <div className="wrap">
            <nav aria-label="Breadcrumb" className="mb-8">
              <ol className="flex flex-wrap items-center gap-1.5 text-[11.5px] font-medium text-steel/70">
                <li>
                  <Link href="/" className="transition-colors hover:text-navy">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true">
                  <ChevronRight size={13} className="text-steel/40" />
                </li>
                <li>
                  <Link
                    href={BLOG_PATH}
                    className="transition-colors hover:text-navy"
                  >
                    Blogs
                  </Link>
                </li>
                <li aria-hidden="true">
                  <ChevronRight size={13} className="text-steel/40" />
                </li>
                <li
                  aria-current="page"
                  className="line-clamp-1 max-w-[40ch] text-navy"
                >
                  {article.title}
                </li>
              </ol>
            </nav>

            <div className="max-w-[860px]">
              <p className="flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-[0.16em] text-steel">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-flame"
                />
                {categoryLabel(article.category)}
              </p>
              <h1 className="mt-5 text-[clamp(2.1rem,4.8vw,3.9rem)] font-bold leading-[1.04] tracking-[-0.04em] text-navy">
                {article.title}
              </h1>
              <p className="mt-6 max-w-[62ch] text-[18px] leading-relaxed text-steel">
                {article.excerpt}
              </p>
              {article.tags.length ? (
                <ul aria-label="Tags" className="mt-5 flex flex-wrap gap-2">
                  {article.tags.map((t) => (
                    <li key={t} className="rounded-full border border-navy/12 px-3 py-1 text-[12px] font-medium text-steel">
                      {t}
                    </li>
                  ))}
                </ul>
              ) : null}

              <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-3 border-y border-navy/10 py-4 text-[13.5px]">
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-steel/70">
                    Written by
                  </dt>
                  <dd className="mt-0.5 font-semibold text-navy">
                    <a href="#about-the-author" className="hover:text-flame">
                      {author.name}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-steel/70">
                    Published
                  </dt>
                  <dd className="mt-0.5 text-navy">
                    <time dateTime={article.publishedAt}>
                      {formatDate(article.publishedAt)}
                    </time>
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-steel/70">
                    Updated
                  </dt>
                  <dd className="mt-0.5 text-navy">
                    <time dateTime={article.updatedAt}>
                      {formatDate(article.updatedAt)}
                    </time>
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-steel/70">
                    Reading time
                  </dt>
                  <dd className="mt-0.5 text-navy">{minutes} min read</dd>
                </div>
              </dl>
            </div>
          </div>

          <figure className="wrap mt-10">
            <div className="relative aspect-[16/9] overflow-hidden rounded-[24px] bg-mist lg:aspect-[21/9]">
              <Image
                src={article.cover.src}
                alt={article.cover.alt}
                fill
                priority
                sizes="(max-width: 1344px) 94vw, 1250px"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-3 text-[12.5px] text-steel/75">
              <ImageCredit image={article.cover} />
            </figcaption>
          </figure>
        </header>

        <div className="wrap grid gap-10 pb-20 lg:grid-cols-12 lg:gap-12 lg:pb-28">
          <aside className="lg:col-span-3">
            <div className="lg:sticky lg:top-28">
              <ArticleToc entries={toc} />
            </div>
          </aside>

          <div className="min-w-0 lg:col-span-8 xl:col-span-7">
            <div
              id="article-content"
              className="max-w-[68ch] text-[17px] leading-[1.75] text-[#2b3756]"
            >
              {article.intro.map((p, i) => (
                <p
                  key={i}
                  className={
                    i === 0 ? "text-[19px] leading-[1.7] text-navy" : "mt-5"
                  }
                >
                  <RichText text={p} />
                </p>
              ))}
              <div className="mt-12">
                <ArticleBody blocks={article.body} cta={cta} />
              </div>
            </div>

            {article.sources.length || article.preparedNote ? (
            <section
              aria-labelledby={article.sources.length ? "sources-title" : undefined}
              aria-label={article.sources.length ? undefined : "How this article was prepared"}
              className="mt-16 max-w-[68ch] border-t border-navy/10 pt-10"
            >
              {article.sources.length ? (
              <>
              <h2
                id="sources-title"
                className="text-[20px] font-bold text-navy"
              >
                Sources and References
              </h2>
              <ol className="mt-5 space-y-3 pl-5 text-[14.5px] leading-relaxed text-steel [list-style:decimal] marker:text-steel/60">
                {article.sources.map((s) => (
                  <li key={s.url} className="pl-1">
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-[#2563EB] underline decoration-[#2563EB]/45 underline-offset-[3px] hover:text-[#1D4ED8]"
                    >
                      {s.title}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>{" "}
                    — {s.publisher}. Checked{" "}
                    <time dateTime={s.accessed}>{formatDate(s.accessed)}</time>.
                  </li>
                ))}
              </ol>
              </>
              ) : null}
              {article.preparedNote ? (
              <p className={`${article.sources.length ? "mt-6" : ""} rounded-xl bg-mist px-4 py-3 text-[13px] leading-relaxed text-steel`}>
                <strong className="text-navy">
                  How this article was prepared:
                </strong>{" "}
                {article.preparedNote}
              </p>
              ) : null}
            </section>
            ) : null}

            <div className="mt-10 max-w-[68ch]">
              <ShareButtons url={url} title={article.title} />
            </div>

            <section
              id="about-the-author"
              aria-labelledby="author-title"
              className="mt-10 max-w-[68ch] scroll-mt-28 rounded-2xl border border-navy/10 p-6"
            >
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-steel/70">
                About the author
              </p>
              <h2
                id="author-title"
                className="mt-2 text-[18px] font-bold text-navy"
              >
                {author.name}
              </h2>
              <p className="mt-2 text-[14.5px] leading-relaxed text-steel">
                {author.bio}
              </p>
              <Link
                href="/about"
                className="mt-3 inline-flex items-center gap-1 text-[13.5px] font-semibold text-navy underline decoration-flame decoration-2 underline-offset-4 hover:text-flame"
              >
                About NovaroX
              </Link>
            </section>

            <Link
              href={BLOG_PATH}
              className="mt-10 inline-flex items-center gap-2 text-[14px] font-semibold text-navy transition-colors hover:text-flame"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Back to all articles
            </Link>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section
          aria-labelledby="related-title"
          className="bg-mist py-20 lg:py-24"
        >
          <div className="wrap">
            <h2
              id="related-title"
              className="text-[clamp(1.7rem,3vw,2.4rem)] font-bold tracking-[-0.03em] text-navy"
            >
              Related Articles
            </h2>
            <ul className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((c) => (
                <li key={c.slug}>
                  <ArticleCard card={c} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {cta && article.prompt && (
        <ServicePopup
          slug={article.slug}
          title={article.prompt.title}
          text={article.prompt.text}
          cta={article.prompt.cta}
          href={cta.href}
          targetId="article-content"
        />
      )}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      {preview ? <PreviewBar path={path} /> : null}
    </>
  );
}
