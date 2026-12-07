import type { Metadata } from "next";
import { SiteHeader } from "@/components/sections/site-header";
import { SiteFooter } from "@/components/sections/site-footer";
import { IndHero } from "@/components/industries/ind-hero";
import { IndGrid } from "@/components/industries/ind-grid";
import { IndChallenges } from "@/components/industries/ind-challenges";
import { IndSolutionMap } from "@/components/industries/ind-solution-map";
import { IndExperience } from "@/components/industries/ind-experience";
import { IndProcess } from "@/components/industries/ind-process";
import { IndFaq } from "@/components/industries/ind-faq";
import { IndFinalCta } from "@/components/industries/ind-final-cta";
import { siteConfig } from "@/lib/site-config";
import { PageSections } from "@/components/page-builder/page-sections";
import { PreviewBar } from "@/components/cms/preview-bar";
import { getPage } from "@/lib/cms/public";
import { withPageSeo } from "@/lib/cms/page-seo";
import { industryProfiles } from "@/lib/copy/industries";

const title = "Digital Solutions by Industry | Pakistan & Global | NovaroX";
const description =
  "Industry-specific digital solutions from NovaroX: marketing, websites, e-commerce, design and AI for healthcare, retail, education, real estate and more.";
const path = "/industries";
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

const webPageJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${pageUrl}#webpage`,
  name: title,
  description,
  url: pageUrl,
  inLanguage: "en",
  publisher: { "@id": `${siteConfig.website}/#organization` },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.website },
    { "@type": "ListItem", position: 2, name: "Industries", item: pageUrl },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("industries");
  return page ? withPageSeo(baseMetadata, page.data.seo) : baseMetadata;
}

export default async function IndustriesPage() {
  const page = (await getPage("industries"))!;
  const profiles = industryProfiles(page.data.sections);
  return (
    <>
      <SiteHeader />
      <main id="main">
        <PageSections
          sections={page.data.sections}
          builtins={{
            "ind.hero": (s) => <IndHero section={s} profiles={profiles} />,
            "ind.grid": (s) => <IndGrid section={s} profiles={profiles} />,
            "ind.challenges": (s) => <IndChallenges section={s} />,
            "ind.solutions": (s) => <IndSolutionMap section={s} profiles={profiles} />,
            "ind.experience": (s) => <IndExperience section={s} />,
            "ind.process": (s) => <IndProcess section={s} />,
            "ind.faq": (s) => <IndFaq section={s} />,
            "ind.cta": (s) => <IndFinalCta section={s} />,
          }}
        />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([organizationJsonLd, webPageJsonLd, breadcrumbJsonLd]).replace(/</g, "\\u003c"),
          }}
        />
      </main>
      <SiteFooter home={false} />
      {page.preview ? <PreviewBar path="/industries" /> : null}
    </>
  );
}
