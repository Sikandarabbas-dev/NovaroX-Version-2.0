"use client";

import { useId, useState } from "react";
import { ArrowUpRight, Plus } from "lucide-react";
import { DM_FAQS } from "@/lib/digital-marketing";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";
import { InquiryCta } from "@/components/ui/inquiry-cta";
import { Accented } from "@/components/page-builder/accent";
import { faqHead, faqItems } from "@/lib/copy/faq-heads";

export function DmFaq({ section }: { section?: object } = {}) {
  const c = faqHead("dm.faq", section);
  const items = (section && faqItems(section)) ?? DM_FAQS;
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const reduce = useMountedReducedMotion();
  const baseId = useId();

  return (
    <section id="faq" className="relative scroll-mt-24 bg-white py-24 lg:py-32">
      <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <p className="section-label">{c.label}</p>
            <h2 className="mt-5 font-tech text-[clamp(2rem,3.4vw,2.95rem)] font-normal leading-[1.06] tracking-[-0.015em] text-navy">
              <Accented text={c.heading} className="text-peach" />
            </h2>
            <p className="mt-4 max-w-sm text-[14.5px] leading-relaxed text-steel">{c.intro}</p>
            <InquiryCta className="mt-7 inline-flex items-center gap-1.5 text-[13px] font-semibold text-navy underline decoration-flame decoration-2 underline-offset-4 transition-colors hover:text-flame">
              {c.ctaLabel}
              <ArrowUpRight size={14} />
            </InquiryCta>
          </div>
        </div>

        <div className="lg:col-span-8">
          <div className="divide-y divide-navy/10 overflow-hidden rounded-2xl border border-navy/10 bg-mist/40 shadow-[0_28px_70px_-55px_rgba(16,27,53,0.4)]">
            {items.map((faq, index) => {
              const isOpen = openIndex === index;
              const buttonId = `${baseId}-q-${index}`;
              const panelId = `${baseId}-a-${index}`;

              return (
                <div key={faq.question} className="bg-white">
                  <h3>
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenIndex(isOpen ? null : index)}
                      className="group flex w-full items-center gap-4 px-5 py-5 text-left transition-colors duration-200 hover:bg-mist/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-flame/60 sm:px-7"
                    >
                      <span
                        className={`font-display text-[11px] font-semibold tracking-[0.18em] ${
                          isOpen ? "text-flame" : "text-steel/60 group-hover:text-flame"
                        }`}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={`flex-1 font-display text-[15px] font-semibold leading-snug sm:text-[16px] ${
                          isOpen ? "text-navy" : "text-navy/85 group-hover:text-navy"
                        }`}
                      >
                        {faq.question}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-all duration-300 ${
                          isOpen
                            ? "rotate-45 border-flame bg-flame text-white"
                            : "border-navy/15 text-navy/60 group-hover:border-flame/40 group-hover:text-flame"
                        }`}
                      >
                        <Plus size={14} />
                      </span>
                    </button>
                  </h3>

                  {/* Always rendered in DOM so all 18 answers remain crawlable */}
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className={`grid ${
                      reduce ? "" : "transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                    } ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                  >
                    <div className="overflow-hidden">
                      <p className="border-t border-navy/5 px-5 pb-6 pl-12 pt-4 text-[13.5px] leading-relaxed text-steel sm:px-7 sm:pl-16">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
