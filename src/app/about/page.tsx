import type { Metadata } from "next";
import { SiteHeader } from "@/components/sections/site-header";
import { SiteFooter } from "@/components/sections/site-footer";
import { AboutHero } from "@/components/about/about-hero";
import { WhoWeAre } from "@/components/about/who-we-are";
import { Team } from "@/components/about/team";
import { MissionVision } from "@/components/about/mission-vision";
import { Strategy } from "@/components/about/strategy";
import { AboutServices } from "@/components/about/about-services";
import { AboutCta } from "@/components/about/about-cta";
import { siteConfig } from "@/lib/site-config";
import { PageSections } from "@/components/page-builder/page-sections";
import { PreviewBar } from "@/components/cms/preview-bar";
import { getPage } from "@/lib/cms/public";
import { withPageSeo } from "@/lib/cms/page-seo";

const title = "About NovaroX | Digital Growth & Technology Studio, Lahore";
const description =
  "NovaroX is a Lahore-based digital growth and technology studio, established in 2025, bringing marketing, design, development and AI together in one team.";
const pageUrl = `${siteConfig.website}/about`;

const baseMetadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/about" },
  openGraph: {
    type: "website",
    title,
    description,
    url: pageUrl,
    siteName: siteConfig.name,
    images: [{ url: "/brand/novarox-logo.png", width: 978, height: 331, alt: "NovaroX" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/brand/novarox-logo.png"] },
};

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("about");
  return page ? withPageSeo(baseMetadata, page.data.seo) : baseMetadata;
}

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${pageUrl}#webpage`,
    name: title,
    description,
    url: pageUrl,
    about: { "@id": `${siteConfig.website}/#organization` },
  },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteConfig.website}/#organization`,
    name: siteConfig.name,
    url: siteConfig.website,
    logo: `${siteConfig.website}/brand/novarox-logo.png`,
    foundingDate: String(siteConfig.founded),
    address: { "@type": "PostalAddress", addressLocality: siteConfig.address.city, addressCountry: "PK" },
    sameAs: [siteConfig.linkedin, siteConfig.tiktok, siteConfig.facebook],
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.website },
      { "@type": "ListItem", position: 2, name: "About", item: pageUrl },
    ],
  },
];

export default async function AboutPage() {
  const page = (await getPage("about"))!;
  return (
    <>
      <SiteHeader />
      <main id="main">
        <PageSections
          sections={page.data.sections}
          builtins={{
            "about.hero": (s) => <AboutHero section={s} />,
            "about.who": (s) => <WhoWeAre section={s} />,
            "about.team": () => <Team />,
            "about.mission": (s) => <MissionVision section={s} />,
            "about.strategy": (s) => <Strategy section={s} />,
            "about.services": (s) => <AboutServices section={s} />,
            "about.cta": (s) => <AboutCta section={s} />,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      </main>
      <SiteFooter home={false} />
      {page.preview ? <PreviewBar path="/about" /> : null}
    </>
  );
}
