"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion } from "motion/react";
import { Check } from "lucide-react";
import { WD_CAPABILITIES } from "@/lib/web-development";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";
import { SectionHead } from "@/components/ui/section-head";
import { BrowserFrame } from "./wd-browser";
import { Accented } from "@/components/page-builder/accent";
import { WD_COPY } from "@/lib/copy/web-development";
import { overlay } from "@/lib/copy/plain";

type Copy = {
  label: string;
  heading: string;
  text: string;
  capabilities: { title: string; description: string; highlights: string[] }[];
  noteLead: string;
  noteLinkLabel: string;
  noteLinkHref: string;
  captionLabel: string;
};

const EASE = [0.16, 1, 0.3, 1] as const;

export function WdCapabilities({ section }: { section?: object } = {}) {
  const c = { ...WD_COPY["wd.capabilities"].defaults, ...section } as Copy;
  const capabilities = overlay(WD_CAPABILITIES, c.capabilities);
  const [active, setActive] = useState(0);
  const reduce = useMountedReducedMotion();
  const current = capabilities[active];

  return (
    <section id="capabilities" className="bg-white py-24 lg:py-32">
      <div className="wrap">
        <SectionHead
          label={c.label}
          wide
          title={<Accented text={c.heading} className="text-peach" />}
          copy={<p>{c.text}</p>}
        />

        <div className="mt-14 grid gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-14">
          <div className="order-2 lg:order-1 lg:col-span-5">
            <ol className="border-t border-navy/10">
              {capabilities.map((cap, i) => {
                const isActive = i === active;
                return (
                  <li key={cap.id} className="relative border-b border-navy/10">
                    <span
                      aria-hidden="true"
                      className={`absolute left-0 top-0 h-full w-[2px] origin-top bg-flame transition-transform duration-500 ${
                        isActive ? "scale-y-100" : "scale-y-0"
                      }`}
                    />
                    <h3>
                      <button
                        type="button"
                        aria-pressed={isActive}
                        aria-controls="wd-capability-preview"
                        onClick={() => setActive(i)}
                        onMouseEnter={() => setActive(i)}
                        className="group flex w-full items-baseline gap-4 py-5 pl-5 pr-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-flame/60"
                      >
                        <span className={`font-mono text-[11px] ${isActive ? "text-flame" : "text-steel/50"}`}>
                          {cap.index}
                        </span>
                        <span
                          className={`text-[17px] font-semibold tracking-[-0.01em] transition-colors sm:text-[19px] ${
                            isActive ? "text-navy" : "text-navy/60 group-hover:text-navy"
                          }`}
                        >
                          {cap.title}
                        </span>
                      </button>
                    </h3>
                    <div className="pb-5 pl-[52px] pr-2">
                      <p className="text-[14px] leading-relaxed text-steel">{cap.description}</p>
                      <div
                        className={`grid transition-[grid-template-rows] duration-500 ${
                          isActive ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                        }`}
                      >
                        <ul className="flex flex-wrap gap-x-4 overflow-hidden">
                          {cap.highlights.map((h, hi) => (
                            <li key={hi} className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-medium text-navy">
                              <Check size={13} className="text-flame" aria-hidden="true" />
                              {h}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    {/* On small screens the preview sits inline under the active item. */}
                    {isActive ? (
                      <div className="pb-6 lg:hidden">
                        <BrowserFrame route={cap.preview.route} bodyClassName="relative aspect-[16/10]">
                          <motion.div
                            key={cap.id}
                            className="absolute inset-0"
                            initial={reduce ? false : { opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.45, ease: EASE }}
                          >
                            <Image
                              src={cap.preview.src}
                              alt={cap.preview.alt}
                              fill
                              sizes="92vw"
                              className="object-cover object-top"
                            />
                          </motion.div>
                        </BrowserFrame>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ol>

            <p className="mt-6 text-[13px] leading-relaxed text-steel">
              {`${c.noteLead} `}
              <Link
                href={c.noteLinkHref}
                className="font-semibold text-navy underline decoration-flame decoration-2 underline-offset-4 hover:text-flame"
              >
                {c.noteLinkLabel}
              </Link>
              .
            </p>
          </div>

          <div className="hidden lg:order-2 lg:col-span-7 lg:block">
            <div className="lg:sticky lg:top-32">
              <figure id="wd-capability-preview" className="relative rounded-2xl bg-mist p-6">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-2xl opacity-70"
                  style={{
                    backgroundImage: "radial-gradient(rgba(16,27,53,0.12) 1px, transparent 1px)",
                    backgroundSize: "18px 18px",
                  }}
                />
                <BrowserFrame route={current.preview.route} className="relative" bodyClassName="relative aspect-[16/10] bg-[#00284b]">
                  {/* All pages stay mounted so switching is an instant cross-fade. */}
                  {capabilities.map((cap, i) => (
                    <div
                      key={cap.id}
                      aria-hidden={i !== active}
                      className={`absolute inset-0 transition-[opacity,transform,filter] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        i === active ? "scale-100 opacity-100 blur-0" : "scale-[1.015] opacity-0 blur-[3px]"
                      }`}
                    >
                      <Image
                        src={cap.preview.src}
                        alt={cap.preview.alt}
                        fill
                        sizes="680px"
                        className="object-cover object-top"
                      />
                    </div>
                  ))}
                </BrowserFrame>
                <figcaption className="relative mt-4 flex items-center justify-between gap-4 font-mono text-[10.5px] text-steel">
                  <span>
                    {`${c.captionLabel} `}
                    <span className="text-navy">{current.preview.route}</span>
                  </span>
                  <span className="flex shrink-0 gap-1.5" aria-hidden="true">
                    {capabilities.map((cap, i) => (
                      <span
                        key={cap.id}
                        className={`h-1 rounded-full transition-all duration-500 ${
                          i === active ? "w-8 bg-flame" : "w-3 bg-navy/15"
                        }`}
                      />
                    ))}
                  </span>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
