"use client";

import { useId, useState } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { EC_FAQS } from "@/lib/ecommerce-development";
import { InquiryCta } from "@/components/ui/inquiry-cta";
import { Accented } from "@/components/page-builder/accent";
import { faqHead, faqItems } from "@/lib/copy/faq-heads";

export function EcFaq({ section }: { section?: object } = {}) {
  const c = faqHead("ec.faq", section);
  const items = (section && faqItems(section)) ?? EC_FAQS;
  const [open, setOpen] = useState<Set<number>>(() => new Set([0]));
  const baseId = useId();

  const toggle = (i: number) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  return (
    <section id="faq" className="border-t border-navy/10 bg-mist py-24 lg:py-32">
      <div className="wrap grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <p className="section-label">{c.label}</p>
            <h2 className="mt-5 text-[clamp(2rem,3.4vw,3rem)] text-navy">
              <Accented text={c.heading} />
            </h2>
            <p className="mt-5 text-[14.5px] leading-relaxed text-steel">{c.intro}</p>
            <InquiryCta className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-navy underline decoration-flame decoration-2 underline-offset-4 transition-colors hover:text-flame">
              {c.ctaLabel}
              <ArrowUpRight size={14} />
            </InquiryCta>
          </div>
        </div>

        <div className="lg:col-span-8">
          {items.map((faq, i) => {
            const isOpen = open.has(i);
            const btnId = `${baseId}-q${i}`;
            const panelId = `${baseId}-a${i}`;
            return (
              <div key={faq.question} className="border-b border-navy/10 first:border-t">
                <h3>
                  <button
                    id={btnId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggle(i)}
                    className="group flex w-full items-start gap-4 py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame/60"
                  >
                    <span className={`mt-[3px] text-[11px] font-bold ${isOpen ? "text-flame" : "text-steel/50"}`}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="flex-1 text-[16px] font-bold leading-snug text-navy transition-colors group-hover:text-flame">
                      {faq.question}
                    </span>
                    <ChevronDown
                      size={18}
                      aria-hidden="true"
                      className={`mt-0.5 shrink-0 text-navy/40 transition-transform duration-300 ${isOpen ? "rotate-180 text-flame" : ""}`}
                    />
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
                    <p className="pb-6 pl-9 pr-6 text-[14.5px] leading-relaxed text-steel">{faq.answer}</p>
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
