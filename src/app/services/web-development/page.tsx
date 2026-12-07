import { PauseOffscreen } from "@/components/ui/pause-offscreen";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/sections/site-header";
import { SiteFooter } from "@/components/sections/site-footer";
import { WdHero } from "@/components/services/web-development/wd-hero";
import { WdCapabilities } from "@/components/services/web-development/wd-capabilities";
import { WdCustomBuild } from "@/components/services/web-development/wd-custom-build";
import { WdWebApps } from "@/components/services/web-development/wd-web-apps";
import { WdTech } from "@/components/services/web-development/wd-tech";
import { WdResponsive } from "@/components/services/web-development/wd-responsive";
import { WdPerformance } from "@/components/services/web-development/wd-performance";
import { WdProcess } from "@/components/services/web-development/wd-process";
import { WdWhy } from "@/components/services/web-development/wd-why";
import { WdFaq } from "@/components/services/web-development/wd-faq";
import { WdFinalCta } from "@/components/services/web-development/wd-final-cta";
import { WD_CAPABILITIES } from "@/lib/web-development";
import { siteConfig } from "@/lib/site-config";
import { PageSections } from "@/components/page-builder/page-sections";
import { PreviewBar } from "@/components/cms/preview-bar";
import { getPage } from "@/lib/cms/public";
import { withPageSeo } from "@/lib/cms/page-seo";

const title = "Web Development Services & Custom Websites | NovaroX";
const description =
  "Explore NovaroX web development services for custom websites, web applications, responsive experiences and modern digital solutions for businesses.";
const path = "/services/web-development";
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
  name: "Web Development Services",
  serviceType: "Web Development",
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
    name: "Web Development Services",
    itemListElement: WD_CAPABILITIES.map((cap) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: cap.title,
        description: cap.description,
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
    { "@type": "ListItem", position: 3, name: "Web Development", item: pageUrl },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("web-development");
  return page ? withPageSeo(baseMetadata, page.data.seo) : baseMetadata;
}

export default async function WebDevelopmentPage() {
  const page = (await getPage("web-development"))!;
  return (
    <>
      <SiteHeader />
      <main id="main" data-headings="highlight">
        <PageSections
          sections={page.data.sections}
          builtins={{
            "wd.hero": (s) => <WdHero section={s} />,
            "wd.capabilities": (s) => <WdCapabilities section={s} />,
            "wd.custom": (s) => <WdCustomBuild section={s} />,
            "wd.apps": (s) => <WdWebApps section={s} />,
            "wd.tech": (s) => <WdTech section={s} />,
            "wd.responsive": (s) => <WdResponsive section={s} />,
            "wd.performance": (s) => <WdPerformance section={s} />,
            "wd.process": (s) => <WdProcess section={s} />,
            "wd.why": (s) => <WdWhy section={s} />,
            "wd.faq": (s) => <WdFaq section={s} />,
            "wd.cta": (s) => <WdFinalCta section={s} />,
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
      {page.preview ? <PreviewBar path="/services/web-development" /> : null}
      <PauseOffscreen />
    </>
  );
}
