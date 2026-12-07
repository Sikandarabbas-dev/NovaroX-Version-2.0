import type { Metadata } from "next";
import type { PageSeo } from "./collections/pages";
import { brandTitle } from "@/lib/site-title";

/**
 * Applies a page's CMS SEO settings to the metadata the page had in code. Only the values the
 * owner controls are replaced (title, description, canonical, share image, noindex). The tab
 * title gets the site's brand suffix (brandTitle); share titles keep the stored title.
 */
export function withPageSeo(base: Metadata, seo: PageSeo): Metadata {
  const { title, description } = seo;
  const meta: Metadata = {
    ...base,
    title: brandTitle(title),
    description,
    openGraph: base.openGraph ? { ...base.openGraph, title, description } : undefined,
    twitter: base.twitter ? { ...base.twitter, title, description } : undefined,
  };
  if (seo.canonical) {
    meta.alternates = { ...base.alternates, canonical: seo.canonical };
    if (meta.openGraph) meta.openGraph = { ...meta.openGraph, url: seo.canonical };
  }
  if (seo.ogImage?.src) {
    const image = { url: seo.ogImage.src, alt: seo.ogImage.alt || title };
    if (meta.openGraph) meta.openGraph = { ...meta.openGraph, images: [image] };
    if (meta.twitter) meta.twitter = { ...meta.twitter, images: [seo.ogImage.src] };
  }
  if (seo.noindex) meta.robots = { index: false, follow: true };
  if (!meta.openGraph) delete meta.openGraph;
  if (!meta.twitter) delete meta.twitter;
  return meta;
}
