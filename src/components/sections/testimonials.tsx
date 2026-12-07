"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { TESTIMONIALS } from "@/lib/content";

const LABELS = [
  "Growth strategy",
  "Web design & build",
  "AI automation",
  "Brand identity",
  "E-commerce",
  "Product design",
  "SEO & content",
  "Technology partner",
];

const TINTS = [
  "bg-[radial-gradient(circle_at_50%_-8%,rgba(255,94,26,0.22),transparent_58%)]",
  "bg-[radial-gradient(circle_at_50%_-8%,rgba(234,242,255,0.14),transparent_58%)]",
  "bg-[radial-gradient(circle_at_50%_-8%,rgba(255,94,26,0.12),transparent_58%)]",
  "bg-[radial-gradient(circle_at_50%_-8%,rgba(150,185,255,0.15),transparent_58%)]",
];

const tintAt = (index: number) => TINTS[index % TINTS.length];

function QuoteMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className="h-8 w-8 text-flame" fill="currentColor">
      <path d="M20 10c-6.6 2.4-11 8.4-11 15.6V38h13V24h-7c.4-4.2 2.4-7.2 6-9l-1-5Zm19 0c-6.6 2.4-11 8.4-11 15.6V38h13V24h-7c.4-4.2 2.4-7.2 6-9l-1-5Z" />
    </svg>
  );
}

function Person({ index }: { index: number }) {
  const item = TESTIMONIALS[index];
  return (
    <div className="flex items-center gap-3.5">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white/[0.07] text-[11px] font-bold tracking-[0.08em] text-white/75 ring-1 ring-white/15">
        {item.initials}
      </span>
      <span>
        <span className="block text-[13.5px] font-semibold text-white">{item.name}</span>
        <span className="mt-0.5 block text-[11.5px] text-white/45">{item.role}</span>
      </span>
    </div>
  );
}

export function Testimonials() {
  const [active, setActive] = useState(0);

  return (
    <section id="testimonials" className="relative overflow-hidden bg-ink py-24 text-white lg:py-32">
      <div
        aria-hidden="true"
        className="bg-dots pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_100%,black,transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 h-[440px] w-[440px] rounded-full bg-[radial-gradient(circle,rgba(255,94,26,0.1),transparent_65%)]"
      />

      <div className="wrap relative">
        <div className="mx-auto max-w-2xl text-center">
          <div className="flex justify-center">
            <p className="eyebrow text-white/45">
              <span className="h-1.5 w-1.5 rounded-full bg-flame" />
              Client voices
            </p>
          </div>
          <h2 className="mt-5 font-tech text-[clamp(1.9rem,3.2vw,2.85rem)] font-normal leading-[1.08] tracking-[-0.01em]">
            Partnership, <em className="text-peach">in their words.</em>
          </h2>
          <p className="mt-5 text-[14px] leading-relaxed text-white/45">
            We only publish quotes a client has approved. Until sign-off, these slots are
            clearly marked as editable samples.
          </p>
        </div>

        {/* Desktop: expanding card rail */}
        <div
          className="mt-14 hidden gap-2.5 lg:mt-16 lg:flex lg:h-[520px]"
          onMouseLeave={() => setActive(0)}
        >
          {TESTIMONIALS.map((item, index) => {
            const expanded = active === index;
            return (
              <article
                key={index}
                onMouseEnter={() => setActive(index)}
                className={`relative overflow-hidden rounded-[26px] border transition-[flex-grow,border-color,background-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  expanded
                    ? "flex-[3.8] border-white/20 bg-white/[0.05]"
                    : "flex-[0.85] border-white/10 bg-white/[0.02] hover:border-white/25"
                }`}
              >
                <div aria-hidden="true" className={`absolute inset-0 ${tintAt(index)}`} />

                <button
                  type="button"
                  onClick={() => setActive(index)}
                  onFocus={() => setActive(index)}
                  aria-expanded={expanded}
                  aria-controls={`testimonial-panel-${index}`}
                  className="absolute inset-0 z-20 cursor-pointer"
                >
                  <span className="sr-only">{`Show ${LABELS[index]} testimonial`}</span>
                </button>

                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 flex flex-col items-center justify-between py-7 transition-opacity duration-300 ${
                    expanded ? "opacity-0" : "opacity-100"
                  }`}
                >
                  <span className="text-[10px] font-semibold tracking-[0.22em] text-white/35">
                    {`0${index + 1}`}
                  </span>
                  <span className="rotate-180 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/65 [writing-mode:vertical-rl]">
                    {LABELS[index]}
                  </span>
                  <span className="grid h-8 w-8 place-items-center rounded-full border border-white/15 text-white/40">
                    <Plus size={13} />
                  </span>
                </div>

                <div
                  id={`testimonial-panel-${index}`}
                  aria-hidden={!expanded}
                  className={`relative z-10 flex h-full flex-col p-8 transition-opacity duration-500 ${
                    expanded ? "opacity-100" : "pointer-events-none opacity-0"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <QuoteMark />
                    {item.sample ? (
                      <span className="rounded-full border border-flame/30 bg-flame/[0.08] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-flame">
                        Editable sample
                      </span>
                    ) : null}
                  </div>

                  <blockquote className="mt-7 max-w-2xl font-display text-[clamp(1.05rem,1.35vw,1.35rem)] font-medium leading-[1.45] tracking-[-0.01em] text-white/90">
                    {item.quote}
                  </blockquote>

                  <div className="mt-auto flex items-end justify-between gap-6 pt-8">
                    <Person index={index} />
                    <span
                      aria-hidden="true"
                      className="font-display text-[58px] font-extrabold leading-none tracking-[-0.04em] text-white/[0.06]"
                    >
                      {`0${index + 1}`}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Mobile: stacked expandable cards */}
        <div className="mt-10 space-y-3 lg:hidden">
          {TESTIMONIALS.map((item, index) => {
            const expanded = active === index;
            return (
              <article
                key={index}
                className={`relative overflow-hidden rounded-2xl border transition-colors duration-300 ${
                  expanded ? "border-white/20 bg-white/[0.05]" : "border-white/10 bg-white/[0.02]"
                }`}
              >
                <div aria-hidden="true" className={`absolute inset-0 ${tintAt(index)}`} />
                <button
                  type="button"
                  onClick={() => setActive(expanded ? -1 : index)}
                  aria-expanded={expanded}
                  aria-controls={`testimonial-mobile-${index}`}
                  className="relative z-10 flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="flex items-center gap-3.5">
                    <span className="text-[10px] font-semibold tracking-[0.2em] text-flame/80">
                      {`0${index + 1}`}
                    </span>
                    <span>
                      <span className="block text-[13.5px] font-semibold text-white">
                        {LABELS[index]}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-white/40">
                        {item.sample ? "Editable sample" : item.name}
                      </span>
                    </span>
                  </span>
                  <Plus
                    size={16}
                    className={`shrink-0 text-white/50 transition-transform duration-300 ${
                      expanded ? "rotate-45" : ""
                    }`}
                  />
                </button>

                <div
                  id={`testimonial-mobile-${index}`}
                  className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-5 pb-6">
                      <blockquote className="text-[14px] leading-relaxed text-white/70">
                        {item.quote}
                      </blockquote>
                      <div className="mt-5">
                        <Person index={index} />
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
