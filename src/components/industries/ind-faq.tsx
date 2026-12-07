import { Plus } from "lucide-react";
import { INDUSTRY_FAQS } from "@/lib/industries";
import { Accented } from "@/components/page-builder/accent";
import { faqHead, faqItems } from "@/lib/copy/faq-heads";

// Native <details> keeps the FAQ interactive with no client JavaScript; answers stay in the DOM.
export function IndFaq({ section }: { section?: object } = {}) {
  const c = faqHead("ind.faq", section);
  const items = (section && faqItems(section)) ?? INDUSTRY_FAQS;
  return (
    <section id="faq" className="bg-white py-24 lg:py-32">
      <div className="wrap grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="section-label">{c.label}</p>
          <h2 className="mt-5 text-[clamp(2.1rem,3.6vw,3rem)] font-bold leading-[1.04] tracking-[-0.04em] text-navy">
            <Accented text={c.heading} as="span" className="text-flame" />
          </h2>
        </div>
        <div className="border-t border-navy/10 lg:col-span-8">
          {items.map((faq, i) => (
            <details key={faq.question} name="industry-faq" open={i === 0} className="group border-b border-navy/10">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-6 text-left [&::-webkit-details-marker]:hidden">
                <h3 className="text-[17px] font-bold leading-snug text-navy transition-colors group-hover:text-flame sm:text-[18px]">
                  {faq.question}
                </h3>
                <Plus
                  size={20}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-navy/40 transition-transform duration-300 group-open:rotate-45 group-open:text-flame"
                />
              </summary>
              <p className="max-w-2xl pb-6 text-[15px] leading-relaxed text-steel">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
