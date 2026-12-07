"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { ABS_FAQS } from "@/lib/ai-business-solutions";
import { Accented } from "@/components/page-builder/accent";
import { faqHead, faqItems } from "@/lib/copy/faq-heads";

export function AbsFaq({ section }: { section?: object } = {}) {
  const c = faqHead("abs.faq", section);
  const items = (section && faqItems(section)) ?? ABS_FAQS;
  const [open, setOpen] = useState<number | null>(0);
  const baseId = useId();

  return (
    <section id="faq" className="border-t border-navy/10 bg-ice/50 py-24 lg:py-32">
      <div className="wrap grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="section-label">{c.label}</p>
          <h2 className="mt-5 text-[clamp(2rem,3.4vw,3rem)] text-navy">
            <Accented text={c.heading} />
          </h2>
        </div>
        <div className="grid gap-3 md:grid-cols-2 lg:col-span-8">
          {items.map((faq, i) => {
            const isOpen = open === i;
            const btnId = `${baseId}-q${i}`;
            const panelId = `${baseId}-a${i}`;
            return (
              <div key={faq.question} className={`self-start rounded-2xl border bg-white transition-colors ${isOpen ? "border-flame/40" : "border-navy/10"}`}>
                <h3>
                  <button
                    id={btnId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex w-full items-start justify-between gap-3 rounded-2xl p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame/60"
                  >
                    <span className="text-[15px] font-bold leading-snug text-navy">{faq.question}</span>
                    <ChevronDown
                      size={18}
                      aria-hidden="true"
                      className={`mt-0.5 shrink-0 transition-transform duration-300 ${isOpen ? "rotate-180 text-flame" : "text-navy/40"}`}
                    />
                  </button>
                </h3>
                {/* Answers stay in the DOM so every FAQ is crawlable. */}
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={btnId}
                  className={`grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                >
                  <div className="overflow-hidden" inert={!isOpen}>
                    <p className="px-5 pb-5 text-[14px] leading-relaxed text-steel">{faq.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
