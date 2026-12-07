import { PauseOffscreen } from "@/components/ui/pause-offscreen";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/sections/site-header";
import { SiteFooter } from "@/components/sections/site-footer";
import { GdHero } from "@/components/services/graphic-designing/gd-hero";
import { GdServices } from "@/components/services/graphic-designing/gd-services";
import { GdIdentity } from "@/components/services/graphic-designing/gd-identity";
import { GdToolkit } from "@/components/services/graphic-designing/gd-toolkit";
import { GdProcess } from "@/components/services/graphic-designing/gd-process";
import { GdWhy } from "@/components/services/graphic-designing/gd-why";
import { GdFaq } from "@/components/services/graphic-designing/gd-faq";
import { GdFinalCta } from "@/components/services/graphic-designing/gd-final-cta";
import { DESIGN_SERVICES } from "@/lib/graphic-design";
import { siteConfig } from "@/lib/site-config";
import { PageSections } from "@/components/page-builder/page-sections";
import { PreviewBar } from "@/components/cms/preview-bar";
import { getPage } from "@/lib/cms/public";
import { withPageSeo } from "@/lib/cms/page-seo";

const title = "Graphic Design Services in Pakistan & Worldwide | NovaroX";
const description =
  "Graphic design services by NovaroX: brand identity and logo design, social media graphics, ad creatives, print and marketing collateral for Pakistan and abroad.";
const path = "/services/graphic-designing";
const pageUrl = `${siteConfig.website}${path}`;

const baseMetadata: Metadata = {
  title,
  description,
  // Clear the root layout's meta keywords for this page.
  keywords: [],
  alternates: {
    canonical: path,
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    title,
    description,
    url: pageUrl,
    siteName: siteConfig.name,
    locale: "en_US",
    images: [
      {
        url: "/brand/novarox-logo.png",
        width: 978,
        height: 331,
        alt: "NovaroX Digital",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/brand/novarox-logo.png"],
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${siteConfig.website}/#organization`,
  name: siteConfig.name,
  url: siteConfig.website,
  logo: `${siteConfig.website}/brand/novarox-logo.png`,
  email: siteConfig.email,
  telephone: siteConfig.phones[0].e164,
  address: {
    "@type": "PostalAddress",
    addressLocality: siteConfig.address.city,
    addressCountry: "PK",
  },
  sameAs: [siteConfig.linkedin],
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Graphic Design Services",
  serviceType: "Graphic Design",
  description,
  url: pageUrl,
  provider: { "@id": `${siteConfig.website}/#organization` },
  areaServed: [
    { "@type": "Country", name: "Pakistan" },
    { "@type": "Country", name: "United States" },
    { "@type": "Country", name: "United Kingdom" },
    { "@type": "Country", name: "United Arab Emirates" },
    { "@type": "Country", name: "Canada" },
    { "@type": "Country", name: "Australia" },
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Graphic Design Services",
    itemListElement: DESIGN_SERVICES.map((s) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: s.title,
        description: s.copy,
      },
    })),
  },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.website },
    { "@type": "ListItem", position: 2, name: "Services", item: `${siteConfig.website}/#services` },
    { "@type": "ListItem", position: 3, name: "Graphic Designing", item: pageUrl },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("graphic-designing");
  return page ? withPageSeo(baseMetadata, page.data.seo) : baseMetadata;
}

export default async function GraphicDesigningPage() {
  const page = (await getPage("graphic-designing"))!;
  return (
    <>
      <SiteHeader />
      <main id="main" data-headings="highlight">
        <PageSections
          sections={page.data.sections}
          builtins={{
            "gd.hero": (s) => <GdHero section={s} />,
            "gd.services": (s) => <GdServices section={s} />,
            "gd.identity": (s) => <GdIdentity section={s} />,
            "gd.toolkit": (s) => <GdToolkit section={s} />,
            "gd.process": (s) => <GdProcess section={s} />,
            "gd.why": (s) => <GdWhy section={s} />,
            "gd.faq": (s) => <GdFaq section={s} />,
            "gd.cta": (s) => <GdFinalCta section={s} />,
          }}
        />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([organizationJsonLd, serviceJsonLd, breadcrumbJsonLd]).replace(
              /</g,
              "\\u003c"
            ),
          }}
        />
      </main>
      <SiteFooter home={false} />
      {page.preview ? <PreviewBar path="/services/graphic-designing" /> : null}
      <PauseOffscreen />
    </>
  );
}
