import { PauseOffscreen } from "@/components/ui/pause-offscreen";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/sections/site-header";
import { SiteFooter } from "@/components/sections/site-footer";
import { EcHero } from "@/components/services/ecommerce-development/ec-hero";
import { EcSolutions } from "@/components/services/ecommerce-development/ec-solutions";
import { EcCustom } from "@/components/services/ecommerce-development/ec-custom";
import { EcPlatforms } from "@/components/services/ecommerce-development/ec-platforms";
import { EcCatalog } from "@/components/services/ecommerce-development/ec-catalog";
import { EcCheckout } from "@/components/services/ecommerce-development/ec-checkout";
import { EcResponsive } from "@/components/services/ecommerce-development/ec-responsive";
import { EcSeo } from "@/components/services/ecommerce-development/ec-seo";
import { EcIntegrations } from "@/components/services/ecommerce-development/ec-integrations";
import { EcProcess } from "@/components/services/ecommerce-development/ec-process";
import { EcWhy } from "@/components/services/ecommerce-development/ec-why";
import { EcFaq } from "@/components/services/ecommerce-development/ec-faq";
import { EcFinalCta } from "@/components/services/ecommerce-development/ec-final-cta";
import { EC_SOLUTIONS } from "@/lib/ecommerce-development";
import { siteConfig } from "@/lib/site-config";
import { PageSections } from "@/components/page-builder/page-sections";
import { PreviewBar } from "@/components/cms/preview-bar";
import { getPage } from "@/lib/cms/public";
import { withPageSeo } from "@/lib/cms/page-seo";

const title = "E-Commerce Development Services | Online Stores | NovaroX";
const description =
  "E-commerce development services by NovaroX: custom online stores, Shopify builds, smooth checkout and SEO-ready product pages for Pakistan and worldwide.";
const path = "/services/ecommerce-development";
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
  name: "E-Commerce Development Services",
  serviceType: "E-Commerce Development",
  description,
  url: pageUrl,
  provider: { "@id": `${siteConfig.website}/#organization` },
  areaServed: [
    { "@type": "Country", name: "Pakistan" },
    { "@type": "Country", name: "United States" },
    { "@type": "Country", name: "United Kingdom" },
    { "@type": "Country", name: "United Arab Emirates" },
    { "@type": "Country", name: "Saudi Arabia" },
    { "@type": "Country", name: "Canada" },
    { "@type": "Country", name: "Australia" },
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "E-Commerce Development Services",
    itemListElement: EC_SOLUTIONS.map((s) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: s.title,
        description: s.description,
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
    { "@type": "ListItem", position: 3, name: "E-Commerce Development", item: pageUrl },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("ecommerce-development");
  return page ? withPageSeo(baseMetadata, page.data.seo) : baseMetadata;
}

export default async function EcommerceDevelopmentPage() {
  const page = (await getPage("ecommerce-development"))!;
  return (
    <>
      <SiteHeader />
      <main id="main" data-headings="highlight">
        <PageSections
          sections={page.data.sections}
          builtins={{
            "ec.hero": (s) => <EcHero section={s} />,
            "ec.solutions": (s) => <EcSolutions section={s} />,
            "ec.custom": (s) => <EcCustom section={s} />,
            "ec.platforms": (s) => <EcPlatforms section={s} />,
            "ec.catalog": (s) => <EcCatalog section={s} />,
            "ec.checkout": (s) => <EcCheckout section={s} />,
            "ec.responsive": (s) => <EcResponsive section={s} />,
            "ec.seo": (s) => <EcSeo section={s} />,
            "ec.integrations": (s) => <EcIntegrations section={s} />,
            "ec.process": (s) => <EcProcess section={s} />,
            "ec.why": (s) => <EcWhy section={s} />,
            "ec.faq": (s) => <EcFaq section={s} />,
            "ec.cta": (s) => <EcFinalCta section={s} />,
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
      {page.preview ? <PreviewBar path="/services/ecommerce-development" /> : null}
      <PauseOffscreen />
    </>
  );
}
