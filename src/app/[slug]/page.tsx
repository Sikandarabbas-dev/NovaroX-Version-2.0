import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/sections/site-header";
import { SiteFooter } from "@/components/sections/site-footer";
import { CustomPageHeader } from "@/components/page-builder/generic-sections";
import { PageSections } from "@/components/page-builder/page-sections";
import { PreviewBar } from "@/components/cms/preview-bar";
import { getPage, listCustomPages } from "@/lib/cms/public";
import { withPageSeo } from "@/lib/cms/page-seo";
import { builtinPage } from "@/lib/cms/collections/pages";
import { siteConfig } from "@/lib/site-config";

// Pages created in the admin (Website → Pages → New page), served at /<slug>. Built-in pages
// have their own routes, which take precedence over this one. Unknown or unpublished slugs get a
// real 404 from src/proxy.ts; notFound() below is the fallback.

type Params = { slug: string };

export async function generateStaticParams(): Promise<Params[]> {
  const pages = await listCustomPages();
  // Next needs at least one entry to prerender this route; the placeholder renders as not found.
  return pages.length ? pages.map((p) => ({ slug: p.slug })) : [{ slug: "__none" }];
}

async function load(slug: string) {
  if (builtinPage(slug)) return null;
  return getPage(slug);
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const page = await load(slug);
  if (!page) return {};
  const path = `/${slug}`;
  const base: Metadata = {
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url: `${siteConfig.website}${path}`,
      siteName: siteConfig.name,
      images: [{ url: "/brand/novarox-logo.png", width: 978, height: 331, alt: "NovaroX Digital" }],
    },
    twitter: { card: "summary_large_image", images: ["/brand/novarox-logo.png"] },
  };
  return withPageSeo(base, page.data.seo);
}

// Read the slug outside <Suspense> so the page's HTML is complete from the first byte (as on
// blog articles).
export const instant = false;

export default async function CustomPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const page = await load(slug);
  if (!page) notFound();
  const { data, preview } = page;
  return (
    <>
      <SiteHeader />
      <main id="main">
        <CustomPageHeader title={data.title} intro={data.intro} />
        <PageSections sections={data.sections} builtins={{}} />
      </main>
      <SiteFooter home={false} />
      {preview ? <PreviewBar path={`/${slug}`} /> : null}
    </>
  );
}
