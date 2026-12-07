import { PauseOffscreen } from "@/components/ui/pause-offscreen";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/sections/site-header";
import { SiteFooter } from "@/components/sections/site-footer";
import { AbsHero } from "@/components/services/ai-business-solutions/abs-hero";
import { AbsSolutions } from "@/components/services/ai-business-solutions/abs-solutions";
import { AbsApps } from "@/components/services/ai-business-solutions/abs-apps";
import { AbsInsights } from "@/components/services/ai-business-solutions/abs-insights";
import { AbsIntegration } from "@/components/services/ai-business-solutions/abs-integration";
import { AbsProcess } from "@/components/services/ai-business-solutions/abs-process";
import { AbsWhy } from "@/components/services/ai-business-solutions/abs-why";
import { AbsFaq } from "@/components/services/ai-business-solutions/abs-faq";
import { AbsFinalCta } from "@/components/services/ai-business-solutions/abs-final-cta";
import { SOLUTION_AREAS } from "@/lib/ai-business-solutions";
import { siteConfig } from "@/lib/site-config";
import { PageSections } from "@/components/page-builder/page-sections";
import { PreviewBar } from "@/components/cms/preview-bar";
import { getPage } from "@/lib/cms/public";
import { withPageSeo } from "@/lib/cms/page-seo";

const title = "AI Business Solutions & AI Development Services | NovaroX";
const description =
  "Custom AI business solutions from NovaroX: AI-powered applications, data analysis, knowledge assistants and AI inside your systems, for Pakistan and abroad.";
const path = "/services/ai-business-solutions";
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
  name: "AI Business Solutions",
  serviceType: "AI Development Services",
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
    name: "AI Business Solutions",
    itemListElement: SOLUTION_AREAS.map((s) => ({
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
    { "@type": "ListItem", position: 3, name: "AI Business Solutions", item: pageUrl },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("ai-business-solutions");
  return page ? withPageSeo(baseMetadata, page.data.seo) : baseMetadata;
}

export default async function AiBusinessSolutionsPage() {
  const page = (await getPage("ai-business-solutions"))!;
  return (
    <>
      <SiteHeader />
      <main id="main" data-headings="highlight">
        <PageSections
          sections={page.data.sections}
          builtins={{
            "abs.hero": (s) => <AbsHero section={s} />,
            "abs.solutions": (s) => <AbsSolutions section={s} />,
            "abs.apps": (s) => <AbsApps section={s} />,
            "abs.insights": (s) => <AbsInsights section={s} />,
            "abs.integration": (s) => <AbsIntegration section={s} />,
            "abs.process": (s) => <AbsProcess section={s} />,
            "abs.why": (s) => <AbsWhy section={s} />,
            "abs.faq": (s) => <AbsFaq section={s} />,
            "abs.cta": (s) => <AbsFinalCta section={s} />,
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
      {page.preview ? <PreviewBar path="/services/ai-business-solutions" /> : null}
      <PauseOffscreen />
    </>
  );
}
