import { PauseOffscreen } from "@/components/ui/pause-offscreen";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/sections/site-header";
import { SiteFooter } from "@/components/sections/site-footer";
import { AiHero } from "@/components/services/ai-automation/ai-hero";
import { AiSolutions } from "@/components/services/ai-automation/ai-solutions";
import { AiWorkflows } from "@/components/services/ai-automation/ai-workflows";
import { AiChatbot } from "@/components/services/ai-automation/ai-chatbot";
import { AiIntegrations } from "@/components/services/ai-automation/ai-integrations";
import { AiProcess } from "@/components/services/ai-automation/ai-process";
import { AiWhy } from "@/components/services/ai-automation/ai-why";
import { AiFaq } from "@/components/services/ai-automation/ai-faq";
import { AiFinalCta } from "@/components/services/ai-automation/ai-final-cta";
import { AI_AREAS } from "@/lib/ai-automation";
import { siteConfig } from "@/lib/site-config";
import { PageSections } from "@/components/page-builder/page-sections";
import { PreviewBar } from "@/components/cms/preview-bar";
import { getPage } from "@/lib/cms/public";
import { withPageSeo } from "@/lib/cms/page-seo";

const title = "AI Automation Services for Business Workflows | NovaroX";
const description =
  "AI automation services by NovaroX: workflow automation, AI chatbots, lead routing, document processing and system integrations, with human review built in.";
const path = "/services/ai-automation";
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
  name: "AI Automation Services",
  serviceType: "AI Automation",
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
    name: "AI Automation Services",
    itemListElement: AI_AREAS.map((a) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: a.title,
        description: a.copy,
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
    { "@type": "ListItem", position: 3, name: "AI Automation", item: pageUrl },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("ai-automation");
  return page ? withPageSeo(baseMetadata, page.data.seo) : baseMetadata;
}

export default async function AiAutomationPage() {
  const page = (await getPage("ai-automation"))!;
  return (
    <>
      <SiteHeader />
      <main id="main" data-headings="highlight">
        <PageSections
          sections={page.data.sections}
          builtins={{
            "ai.hero": (s) => <AiHero section={s} />,
            "ai.solutions": (s) => <AiSolutions section={s} />,
            "ai.workflows": (s) => <AiWorkflows section={s} />,
            "ai.chatbot": (s) => <AiChatbot section={s} />,
            "ai.integrations": (s) => <AiIntegrations section={s} />,
            "ai.process": (s) => <AiProcess section={s} />,
            "ai.why": (s) => <AiWhy section={s} />,
            "ai.faq": (s) => <AiFaq section={s} />,
            "ai.cta": (s) => <AiFinalCta section={s} />,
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
      {page.preview ? <PreviewBar path="/services/ai-automation" /> : null}
      <PauseOffscreen />
    </>
  );
}
