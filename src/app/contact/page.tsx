import type { Metadata } from "next";
import { SiteHeader } from "@/components/sections/site-header";
import { SiteFooter } from "@/components/sections/site-footer";
import { ContactHero } from "@/components/contact/contact-hero";
import { ContactFaqSection, ContactInquirySection } from "@/components/contact/contact-sections";
import { PageSections } from "@/components/page-builder/page-sections";
import { PreviewBar } from "@/components/cms/preview-bar";
import { getPage } from "@/lib/cms/public";
import { withPageSeo } from "@/lib/cms/page-seo";
import { FAQS } from "@/lib/faqs";
import { faqItems } from "@/lib/copy/faqs";

const title = "Contact NovaroX | Send a Project Inquiry or Book a Call";
const description =
  "Contact NovaroX about digital marketing, websites, e-commerce, design or AI. Send a project inquiry or book a 15-minute discovery call. We reply within 24 hours.";

const baseMetadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/contact" },
  openGraph: {
    type: "website",
    title,
    description,
    url: "https://www.novaroxdigital.com/contact",
    siteName: "NovaroX Digital",
    images: [{ url: "/brand/novarox-logo.png", width: 978, height: 331, alt: "NovaroX" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/brand/novarox-logo.png"],
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("contact");
  return page ? withPageSeo(baseMetadata, page.data.seo) : baseMetadata;
}

const faqJsonLd = (faqs: readonly { question: string; answer: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  })),
});

export default async function ContactPage() {
  const page = (await getPage("contact"))!;
  const faqSection = page.data.sections.find((s) => s.type === "contact.faq");
  const faqs = faqSection ? (faqItems(faqSection) ?? FAQS) : null;
  return (
    <>
      <SiteHeader />
      <main id="main">
        <PageSections
          sections={page.data.sections}
          builtins={{
            "contact.hero": (s) => <ContactHero section={s} />,
            "contact.inquiry": (s) => <ContactInquirySection section={s} />,
            "contact.faq": (s) => <ContactFaqSection section={s} />,
          }}
        />

        {faqs ? (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(faqs)).replace(/</g, "\\u003c") }}
          />
        ) : null}
      </main>
      <SiteFooter home={false} />
      {page.preview ? <PreviewBar path="/contact" /> : null}
    </>
  );
}
