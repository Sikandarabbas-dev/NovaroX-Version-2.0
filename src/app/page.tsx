import type { Metadata } from "next";
import { SiteHeader } from "@/components/sections/site-header";
import { Hero } from "@/components/sections/hero";
import { LogoMarquee } from "@/components/sections/logo-marquee";
import { Services } from "@/components/sections/services";
import { About } from "@/components/sections/about";
import { Industries } from "@/components/sections/industries";
import { Process } from "@/components/sections/process";
import { Pricing } from "@/components/sections/pricing";
import { Faq } from "@/components/sections/faq";
import { SiteFooter } from "@/components/sections/site-footer";
import { siteConfig } from "@/lib/site-config";
import { SITE_TITLE } from "@/lib/site-title";
import { PageSections } from "@/components/page-builder/page-sections";
import { PreviewBar } from "@/components/cms/preview-bar";
import { getPage } from "@/lib/cms/public";
import { withPageSeo } from "@/lib/cms/page-seo";
import { industryProfiles } from "@/lib/copy/industries";

const title = "Digital Marketing, Web & AI Agency in Lahore | NovaroX";
const description =
  "NovaroX is a Lahore-based digital growth studio: digital marketing, web and e-commerce development, design and AI solutions for businesses worldwide.";

const baseMetadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    title,
    description,
    url: `${siteConfig.website}/`,
    siteName: siteConfig.name,
    images: [{ url: "/brand/novarox-logo.png", width: 978, height: 331, alt: "NovaroX Digital" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/brand/novarox-logo.png"] },
};

// The Home tab always reads the company name; the SEO title still feeds the share (OG/Twitter) title.
export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("home");
  const meta = page ? withPageSeo(baseMetadata, page.data.seo) : baseMetadata;
  return { ...meta, title: { absolute: SITE_TITLE } };
}

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteConfig.website}/#organization`,
    name: siteConfig.name,
    url: siteConfig.website,
    logo: `${siteConfig.website}/brand/novarox-logo.png`,
    foundingDate: String(siteConfig.founded),
    email: siteConfig.email,
    telephone: siteConfig.phones[0].e164,
    address: { "@type": "PostalAddress", addressLocality: siteConfig.address.city, addressCountry: "PK" },
    sameAs: [siteConfig.linkedin, siteConfig.tiktok, siteConfig.facebook],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteConfig.website}/#website`,
    name: siteConfig.name,
    url: siteConfig.website,
    publisher: { "@id": `${siteConfig.website}/#organization` },
  },
];

export default async function Home() {
  const [home, industriesPage] = await Promise.all([getPage("home"), getPage("industries")]);
  const page = home!;
  const profiles = industryProfiles(industriesPage?.data.sections);
  return (
    <>
      <SiteHeader />
      <main id="main">
        <PageSections
          sections={page.data.sections}
          builtins={{
            "home.hero": (s) => <Hero section={s} />,
            "home.logos": (s) => <LogoMarquee section={s} />,
            "home.services": (s) => <Services section={s} />,
            "home.about": (s) => <About section={s} />,
            "home.industries": (s) => <Industries section={s} profiles={profiles} />,
            "home.process": (s) => <Process section={s} />,
            "home.pricing": (s) => <Pricing section={s} />,
            "home.faq": (s) => <Faq section={s} />,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      </main>
      <SiteFooter />
      {page.preview ? <PreviewBar path="/" /> : null}
    </>
  );
}
