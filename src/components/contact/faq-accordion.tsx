"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import { FAQS } from "@/lib/faqs";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";

const EASE = [0.16, 1, 0.3, 1] as const;

export function FaqAccordion({ items = FAQS }: { items?: readonly { question: string; answer: string }[] } = {}) {
  const [open, setOpen] = useState(0);
  const reduce = useMountedReducedMotion();
  const baseId = useId();

  return (
    <div className="divide-y divide-navy/10 overflow-hidden rounded-2xl border border-navy/10 bg-white shadow-[0_30px_80px_-60px_rgba(16,27,53,0.45)]">
      {items.map((faq, index) => {
        const isOpen = open === index;
        const buttonId = `${baseId}-faq-button-${index}`;
        const panelId = `${baseId}-faq-panel-${index}`;

        return (
          <div key={faq.question}>
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? -1 : index)}
                className="group flex w-full items-center justify-between gap-6 px-5 py-5 text-left transition-colors duration-200 hover:bg-mist/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-flame/60 sm:px-7 sm:py-6"
              >
                <span
                  className={`text-[14.5px] font-semibold leading-snug transition-colors duration-200 sm:text-[15.5px] ${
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
                      : "border-navy/15 bg-white text-steel group-hover:border-flame/40 group-hover:text-flame"
                  }`}
                >
                  <Plus size={15} strokeWidth={2} />
                </span>
              </button>
            </h3>

            <AnimatePresence initial={false}>
              {isOpen ? (
                <motion.div
                  key="panel"
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: reduce ? 0 : 0.32, ease: EASE }}
                  className="overflow-hidden"
                >
                  <p className="px-5 pb-6 pr-14 text-[13.5px] leading-relaxed text-steel sm:px-7 sm:pb-7 sm:pr-20">
                    {faq.answer}
                  </p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
