import { ContactInfo } from "@/components/contact/contact-info";
import { InquiryForm } from "@/components/contact/inquiry-form";
import { FaqAccordion } from "@/components/contact/faq-accordion";
import { Accented } from "@/components/page-builder/accent";
import { copyOf } from "@/lib/copy";
import { FAQ_COPY, faqItems } from "@/lib/copy/faqs";

/** The inquiry form beside the contact details. */
export function ContactInquirySection({ section }: { section?: object } = {}) {
  return (
    <section aria-label="Project inquiry" className="relative bg-mist py-20 lg:py-28">
      {/* Form first in the DOM (and on mobile); the contact column sits on the left on desktop. */}
      <div className="wrap grid gap-14 lg:grid-cols-12 lg:items-start lg:gap-12">
        <div className="lg:order-2 lg:col-span-7">
          <InquiryForm />
        </div>
        <div className="lg:order-1 lg:col-span-5">
          <ContactInfo section={section} />
        </div>
      </div>
    </section>
  );
}

type FaqHead = { label: string; heading: string; intro: string };

export function ContactFaqSection({ section }: { section?: object } = {}) {
  const c = copyOf<FaqHead>(FAQ_COPY["contact.faq"], section);
  return (
    <section className="border-t border-navy/10 bg-white py-20 lg:py-28">
      <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <p className="section-label">{c.label}</p>
          <h2 className="mt-5 text-[clamp(2rem,3.4vw,2.9rem)] font-bold leading-[1.06] tracking-[-0.035em] text-navy">
            <Accented text={c.heading} as="span" className="text-flame" />
          </h2>
          <p className="mt-4 max-w-sm text-[13.5px] leading-relaxed text-steel">{c.intro}</p>
        </div>
        <div className="lg:col-span-8">
          <FaqAccordion items={section ? faqItems(section) : undefined} />
        </div>
      </div>
    </section>
  );
}
