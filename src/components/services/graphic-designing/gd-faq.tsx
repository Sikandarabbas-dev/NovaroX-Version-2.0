"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";
import { DESIGN_FAQS } from "@/lib/graphic-design";
import { Accented } from "@/components/page-builder/accent";
import { faqHead, faqItems } from "@/lib/copy/faq-heads";

export function GdFaq({ section }: { section?: object } = {}) {
  const c = faqHead("gd.faq", section);
  const items = (section && faqItems(section)) ?? DESIGN_FAQS;
  const [open, setOpen] = useState<number | null>(0);
  const baseId = useId();

  return (
    <section id="faq" className="bg-white py-24 lg:py-32">
      <div className="wrap max-w-3xl">
        <div className="text-center">
          <p className="section-label justify-center">{c.label}</p>
          <h2 className="mt-5 text-[clamp(2rem,3.4vw,3rem)] text-navy">
            <Accented text={c.heading} />
          </h2>
        </div>

        <div className="mt-12 space-y-3">
          {items.map((faq, i) => {
            const isOpen = open === i;
            const btnId = `${baseId}-q${i}`;
            const panelId = `${baseId}-a${i}`;
            return (
              <div
                key={faq.question}
                className={`rounded-2xl border transition-colors duration-300 ${isOpen ? "border-navy/15 bg-mist" : "border-navy/10 bg-white"}`}
              >
                <h3>
                  <button
                    id={btnId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame/60"
                  >
                    <span className="text-[15.5px] font-bold leading-snug text-navy">{faq.question}</span>
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition-[transform,background-color,color] duration-300 ${
                        isOpen ? "rotate-45 bg-flame text-white" : "bg-ice text-navy"
                      }`}
                    >
                      <Plus size={16} aria-hidden="true" />
                    </span>
                  </button>
                </h3>
                {/* Answers stay in the DOM so every FAQ is crawlable. */}
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={btnId}
                  className={`grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden" inert={!isOpen}>
                    <p className="px-5 pb-5 text-[14.5px] leading-relaxed text-steel">{faq.answer}</p>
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
