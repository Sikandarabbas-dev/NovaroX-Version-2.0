import { PauseOffscreen } from "@/components/ui/pause-offscreen";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/sections/site-header";
import { SiteFooter } from "@/components/sections/site-footer";
import { DmHero } from "@/components/services/digital-marketing/dm-hero";
import { DmIntro } from "@/components/services/digital-marketing/dm-intro";
import { DmServicesGrid } from "@/components/services/digital-marketing/dm-services-grid";
import { DmPerformance } from "@/components/services/digital-marketing/dm-performance";
import { DmPaidPlatforms } from "@/components/services/digital-marketing/dm-paid-platforms";
import { DmSeo } from "@/components/services/digital-marketing/dm-seo";
import { DmSocial } from "@/components/services/digital-marketing/dm-social";
import { DmProcess } from "@/components/services/digital-marketing/dm-process";
import { DmWhyNovarox } from "@/components/services/digital-marketing/dm-why-novarox";
import { DmFaq } from "@/components/services/digital-marketing/dm-faq";
import { DmFinalCta } from "@/components/services/digital-marketing/dm-final-cta";
import { DM_SERVICES } from "@/lib/digital-marketing";
import { siteConfig } from "@/lib/site-config";
import { PageSections } from "@/components/page-builder/page-sections";
import { PreviewBar } from "@/components/cms/preview-bar";
import { getPage } from "@/lib/cms/public";
import { withPageSeo } from "@/lib/cms/page-seo";

const title = "Digital Marketing Services & Agency | NovaroX";
const description =
  "Explore NovaroX digital marketing services, including performance marketing, Meta Ads, Google Ads, TikTok Ads, SEO and social media marketing for business growth.";
const pageUrl = `${siteConfig.website}/services/digital-marketing`;

const baseMetadata: Metadata = {
  title,
  description,
  keywords: [],
  alternates: {
    canonical: "/services/digital-marketing",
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
  name: "Digital Marketing Services",
  serviceType: "Digital Marketing Agency Services",
  description,
  url: pageUrl,
  provider: {
    "@type": "Organization",
    name: siteConfig.name,
    url: siteConfig.website,
  },
  areaServed: [
    { "@type": "Country", name: "Pakistan" },
    "United States",
    "United Kingdom",
    "United Arab Emirates",
    "Canada",
    "Australia",
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Digital Marketing Disciplines",
    itemListElement: DM_SERVICES.map((service) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: service.title,
        description: service.description,
      },
    })),
  },
};

const breadcrumbJsonLd = {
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
      name: "Services",
      item: `${siteConfig.website}/#services`,
    },
    {
      "@type": "ListItem",
      position: 3,
      name: "Digital Marketing",
      item: pageUrl,
    },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("digital-marketing");
  return page ? withPageSeo(baseMetadata, page.data.seo) : baseMetadata;
}

export default async function DigitalMarketingPage() {
  const page = (await getPage("digital-marketing"))!;
  return (
    <>
      <SiteHeader />
      <main id="main" data-headings="highlight">
        <PageSections
          sections={page.data.sections}
          builtins={{
            "dm.hero": (s) => <DmHero section={s} />,
            "dm.intro": (s) => <DmIntro section={s} />,
            "dm.services": (s) => <DmServicesGrid section={s} />,
            "dm.performance": (s) => <DmPerformance section={s} />,
            "dm.paid": (s) => <DmPaidPlatforms section={s} />,
            "dm.seo": (s) => <DmSeo section={s} />,
            "dm.social": (s) => <DmSocial section={s} />,
            "dm.process": (s) => <DmProcess section={s} />,
            "dm.why": (s) => <DmWhyNovarox section={s} />,
            "dm.faq": (s) => <DmFaq section={s} />,
            "dm.cta": (s) => <DmFinalCta section={s} />,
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
      {page.preview ? <PreviewBar path="/services/digital-marketing" /> : null}
      <PauseOffscreen />
    </>
  );
}
