"use client";

import { useId, useState } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { WD_FAQS } from "@/lib/web-development";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";
import { InquiryCta } from "@/components/ui/inquiry-cta";
import { Accented } from "@/components/page-builder/accent";
import { faqHead, faqItems } from "@/lib/copy/faq-heads";

export function WdFaq({ section }: { section?: object } = {}) {
  const c = faqHead("wd.faq", section);
  const items = (section && faqItems(section)) ?? WD_FAQS;
  const [open, setOpen] = useState<Set<number>>(() => new Set([0]));
  const reduce = useMountedReducedMotion();
  const baseId = useId();

  const toggle = (i: number) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  return (
    <section id="faq" className="bg-white py-24 lg:py-32">
      <div className="wrap">
        <div className="grid gap-6 border-b border-navy/10 pb-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="section-label">{c.label}</p>
            <h2 className="mt-5 font-tech text-[clamp(2.1rem,3.8vw,3.4rem)] font-normal leading-[1.03] tracking-[-0.015em] text-navy">
              <Accented text={c.heading} className="text-peach" />
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-[14.5px] leading-relaxed text-steel">{c.intro}</p>
            <InquiryCta className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-navy underline decoration-flame decoration-2 underline-offset-4 transition-colors hover:text-flame">
              {c.ctaLabel}
              <ArrowUpRight size={14} />
            </InquiryCta>
          </div>
        </div>

        <div className="grid gap-x-12 lg:grid-cols-2">
          {[0, 1].map((col) => (
            <div key={col}>
              {items.map((faq, i) => {
                if ((i < Math.ceil(items.length / 2) ? 0 : 1) !== col) return null;
                const isOpen = open.has(i);
                const btnId = `${baseId}-q${i}`;
                const panelId = `${baseId}-a${i}`;
                return (
                  <div key={faq.question} className="border-b border-navy/10">
                    <h3>
                      <button
                        id={btnId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggle(i)}
                        className="group flex w-full items-start gap-4 py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame/60"
                      >
                        <span className={`mt-[3px] font-mono text-[11px] ${isOpen ? "text-flame" : "text-steel/50"}`}>
                          Q{String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="flex-1 text-[15.5px] font-semibold leading-snug text-navy transition-colors group-hover:text-flame">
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
                      className={`grid ${reduce ? "" : "transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"} ${
                        isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                      }`}
                    >
                      <div className="overflow-hidden" inert={!isOpen}>
                        <p className="pb-6 pl-10 pr-6 text-[14px] leading-relaxed text-steel">{faq.answer}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
