import type { Metadata } from "next";
import { SiteHeader } from "@/components/sections/site-header";
import { SiteFooter } from "@/components/sections/site-footer";
import { LegalPage } from "@/components/legal/legal-page";
import { legalJsonLd, legalMetadata } from "@/components/legal/legal-meta";
import { getLegalPage } from "@/lib/cms/public";

export async function generateMetadata(): Promise<Metadata> {
  const { data } = await getLegalPage("privacy");
  return legalMetadata(data);
}

export default async function PrivacyPage() {
  const { data: doc, preview } = await getLegalPage("privacy");
  return (
    <>
      <SiteHeader />
      <main id="main">
        <LegalPage doc={doc} preview={preview} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: legalJsonLd(doc) }} />
      </main>
      <SiteFooter home={false} />
    </>
  );
}