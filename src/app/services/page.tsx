import type { Metadata } from "next";
import { SiteHeader } from "@/components/sections/site-header";
import { SiteFooter } from "@/components/sections/site-footer";
import { ServicesHero, ServicesList } from "@/components/services-index/services-sections";
import { CtaSection } from "@/components/page-builder/generic-sections";
import { PageSections } from "@/components/page-builder/page-sections";
import { PreviewBar } from "@/components/cms/preview-bar";
import { getPage, getSiteSettings } from "@/lib/cms/public";
import { withPageSeo } from "@/lib/cms/page-seo";
import { builtinPage } from "@/lib/cms/collections/pages";
import { siteConfig } from "@/lib/site-config";

const path = "/services";
const pageUrl = `${siteConfig.website}${path}`;
const seed = builtinPage("services")!.seo;

const baseMetadata: Metadata = {
  title: seed.title,
  description: seed.description,
  alternates: { canonical: path },
  openGraph: {
    type: "website",
    title: seed.title,
    description: seed.description,
    url: pageUrl,
    siteName: siteConfig.name,
    images: [{ url: "/brand/novarox-logo.png", width: 978, height: 331, alt: "NovaroX Digital" }],
  },
  twitter: { card: "summary_large_image", title: seed.title, description: seed.description, images: ["/brand/novarox-logo.png"] },
};

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("services");
  return page ? withPageSeo(baseMetadata, page.data.seo) : baseMetadata;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

export default async function ServicesPage() {
  const [page, settings] = await Promise.all([getPage("services"), getSiteSettings()]);
  const { data, preview } = page!;
  const services = settings.data.services.items;
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.website },
      { "@type": "ListItem", position: 2, name: "Services", item: pageUrl },
    ],
  };
  return (
    <>
      <SiteHeader />
      <main id="main">
        <PageSections
          sections={data.sections}
          builtins={{
            "services.hero": (s) => <ServicesHero copy={s as Any} />,
            "services.list": (s) => <ServicesList services={services} linkLabel={String((s as Any).linkLabel ?? "")} />,
            "services.cta": (s) => <CtaSection {...(s as Any)} />,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c") }}
        />
      </main>
      <SiteFooter home={false} />
      {preview ? <PreviewBar path={path} /> : null}
    </>
  );
}
