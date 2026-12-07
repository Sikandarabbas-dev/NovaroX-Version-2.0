"use client";

import { Fragment, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";
import { ArrowUpRight, Plus } from "lucide-react";
import { FAQS } from "@/lib/content";
import { Reveal } from "@/components/ui/reveal";
import { InquiryCta } from "@/components/ui/inquiry-cta";
import { Accented } from "@/components/page-builder/accent";
import { faqHead, faqItems } from "@/lib/copy/faq-heads";

const EASE = [0.16, 1, 0.3, 1] as const;

export function Faq({ section }: { section?: object } = {}) {
  const c = faqHead("home.faq", section);
  const items = (section && faqItems(section)) ?? FAQS;
  const [open, setOpen] = useState<number | null>(0);
  const reduce = useMountedReducedMotion();

  return (
    <section id="faq" className="relative overflow-hidden bg-mist py-24 lg:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-flame/40 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-10 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(234,242,255,0.95),transparent_65%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 bottom-0 h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(255,94,26,0.07),transparent_65%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(16,27,53,0.05)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,black,transparent)]"
      />

      <div className="wrap relative grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <Reveal>
            <div className="lg:sticky lg:top-32">
              <p className="section-label">{c.label}</p>
              <h2 className="mt-5 text-[clamp(1.9rem,3.2vw,2.75rem)] font-bold leading-[1.06] tracking-[-0.035em]">
                {c.headingLines.map((line, i) => (
                  <Fragment key={i}>
                    {i > 0 ? <br /> : null}
                    <Accented text={line} as="span" className="text-flame" />
                  </Fragment>
                ))}
              </h2>
              <p className="mt-5 max-w-sm text-[14.5px] leading-relaxed text-steel">{c.intro}</p>
              <InquiryCta className="mt-7 inline-flex items-center gap-1.5 text-[13px] font-semibold text-navy underline decoration-flame decoration-2 underline-offset-4 transition-colors hover:text-flame">
                {c.ctaLabel}
                <ArrowUpRight size={14} />
              </InquiryCta>
              {c.note ? (
                <p className="mt-8 flex items-center gap-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-steel/60">
                  <span className="h-1.5 w-1.5 rounded-full bg-flame" />
                  {c.note}
                </p>
              ) : null}
            </div>
          </Reveal>
        </div>

        <div className="lg:col-span-7">
          <div className="space-y-3">
            {items.map((faq, index) => {
              const isOpen = open === index;
              return (
                <div
                  key={faq.question}
                  className={`faq-shine group/item relative overflow-hidden rounded-2xl border transition-[transform,border-color,background-color,box-shadow] duration-300 ${
                    isOpen
                      ? "border-flame/45 bg-white shadow-[0_30px_70px_-50px_rgba(16,27,53,0.45)]"
                      : "border-navy/10 bg-white/55 hover:-translate-y-0.5 hover:border-flame/30 hover:bg-white/90 hover:shadow-[0_22px_50px_-40px_rgba(16,27,53,0.35)]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute inset-y-4 left-0 w-[2px] rounded-full bg-flame transition-opacity duration-300 ${
                      isOpen ? "opacity-100" : "opacity-0 group-hover/item:opacity-60"
                    }`}
                  />
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? null : index)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${index}`}
                      className="relative z-10 flex w-full items-center gap-5 px-6 py-5 text-left sm:px-7"
                    >
                      <span
                        className={`font-display text-[11px] font-semibold tracking-[0.18em] transition-colors duration-300 ${
                          isOpen ? "text-flame" : "text-flame/55 group-hover/item:text-flame"
                        }`}
                      >
                        {`0${index + 1}`}
                      </span>
                      <span
                        className={`flex-1 font-display text-[15px] font-semibold leading-snug tracking-[-0.01em] transition-colors duration-300 sm:text-[16.5px] ${
                          isOpen ? "text-navy" : "text-navy/80 group-hover/item:text-navy"
                        }`}
                      >
                        {faq.question}
                      </span>
                      <span
                        className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-all duration-300 ${
                          isOpen
                            ? "rotate-45 border-flame bg-flame text-white shadow-[0_0_18px_rgba(255,94,26,0.35)]"
                            : "border-navy/15 text-navy/60 group-hover/item:border-flame/40 group-hover/item:text-flame"
                        }`}
                      >
                        <Plus size={14} />
                      </span>
                    </button>
                  </h3>

                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        id={`faq-panel-${index}`}
                        initial={reduce ? false : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.38, ease: EASE }}
                        className="relative z-10 overflow-hidden"
                      >
                        <div className="px-6 pb-6 sm:px-7">
                          <div className="border-t border-navy/10 pt-5">
                            <p className="pl-8 text-[13.5px] leading-relaxed text-steel sm:pl-9">
                              {faq.answer}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
