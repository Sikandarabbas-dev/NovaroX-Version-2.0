import type { Metadata } from "next";
import type { LegalPageView } from "@/lib/cms/public";
import { siteConfig } from "@/lib/site-config";
import { brandTitle } from "@/lib/site-title";

export function legalMetadata(doc: LegalPageView): Metadata {
  const path = doc.path;
  const url = `${siteConfig.website}${path}`;
  return {
    title: brandTitle(doc.seoTitle),
    description: doc.description,
    keywords: [],
    alternates: { canonical: path },
    // Drafts with unresolved placeholders stay out of search results until approved.
    robots: doc.pendingReview ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      type: "website",
      title: doc.seoTitle,
      description: doc.description,
      url,
      siteName: siteConfig.name,
      locale: "en_US",
      images: [{ url: "/brand/novarox-logo.png", width: 978, height: 331, alt: "NovaroX Digital" }],
    },
    twitter: {
      card: "summary_large_image",
      title: doc.seoTitle,
      description: doc.description,
      images: ["/brand/novarox-logo.png"],
    },
  };
}

/** Plain WebPage + BreadcrumbList only: nothing that implies certification or review. */
export function legalJsonLd(doc: LegalPageView) {
  const url = `${siteConfig.website}${doc.path}`;
  return JSON.stringify([
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      name: doc.title,
      description: doc.description,
      url,
      inLanguage: "en",
      isPartOf: { "@type": "WebSite", name: siteConfig.name, url: siteConfig.website },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.website },
        { "@type": "ListItem", position: 2, name: doc.title, item: url },
      ],
    },
  ]).replace(/</g, "\\u003c");
}
