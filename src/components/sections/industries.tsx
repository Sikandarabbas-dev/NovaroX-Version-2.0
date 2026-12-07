"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { INDUSTRY_PROFILES, SERVICE_LINKS, type IndustryProfile } from "@/lib/industries";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";
import { Accented } from "@/components/page-builder/accent";
import { HOME_COPY } from "@/lib/copy/home";

const EASE = [0.16, 1, 0.3, 1] as const;
const pad = (n: number) => String(n + 1).padStart(2, "0");

// Home-page preview of the Industries page: an index of sectors beside one large, real
// photograph. Hover, focus or tap a sector to swap the panel; each links to its full profile.
type Copy = {
  label: string;
  heading: string;
  text: string;
  profileLabel: string;
  cardLinkLabel: string;
  footerText: string;
  footerLinkLabel: string;
};

export function Industries({ section, profiles = INDUSTRY_PROFILES }: { section?: object; profiles?: IndustryProfile[] } = {}) {
  const c = { ...HOME_COPY["home.industries"].defaults, ...section } as Copy;
  const [active, setActive] = useState(0);
  const reduce = useMountedReducedMotion();
  const current = profiles[active];

  return (
    <section id="industries" className="relative bg-white py-24 lg:py-32">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <p className="section-label">{c.label}</p>
            <h2 className="mt-5 text-[clamp(1.9rem,3.4vw,3rem)] font-bold leading-[1.06] tracking-[-0.035em] text-navy">
              <Accented text={c.heading} as="span" className="text-flame" />
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="max-w-md text-[15.5px] leading-relaxed text-steel lg:ml-auto">{c.text}</p>
          </div>
        </div>

        {/* Desktop: sector index + photo panel */}
        <div className="mt-14 hidden gap-8 lg:grid lg:grid-cols-12">
          <ul className="lg:col-span-5" aria-label="Industries">
            {profiles.map((industry, index) => {
              const isActive = index === active;
              return (
                <li key={industry.id} className="border-b border-navy/10 first:border-t">
                  <button
                    type="button"
                    onMouseEnter={() => setActive(index)}
                    onFocus={() => setActive(index)}
                    onClick={() => setActive(index)}
                    aria-pressed={isActive}
                    aria-controls="industry-panel"
                    className="group flex w-full items-center gap-5 py-[15px] text-left"
                  >
                    <span
                      className={`w-6 text-[12px] font-semibold tabular-nums tracking-[0.08em] transition-colors duration-300 ${
                        isActive ? "text-flame" : "text-steel/45"
                      }`}
                    >
                      {pad(index)}
                    </span>
                    <span
                      className={`flex-1 text-[18px] font-semibold tracking-[-0.02em] transition-[color,transform] duration-300 ${
                        isActive ? "translate-x-1 text-navy" : "text-steel group-hover:text-navy"
                      }`}
                    >
                      {industry.name}
                    </span>
                    <ArrowRight
                      size={16}
                      aria-hidden="true"
                      className={`transition-[opacity,transform,color] duration-300 ${
                        isActive ? "translate-x-0 text-flame opacity-100" : "-translate-x-2 opacity-0"
                      }`}
                    />
                  </button>
                </li>
              );
            })}
          </ul>

          <div id="industry-panel" aria-live="polite" className="relative lg:col-span-7">
            <div className="relative h-full min-h-[520px] overflow-hidden rounded-[28px] bg-navy">
              <AnimatePresence initial={false}>
                <motion.div
                  key={current.id}
                  initial={reduce ? false : { opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduce ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.6, ease: EASE }}
                  className="absolute inset-0"
                >
                  <Image
                    src={current.image}
                    alt={current.alt}
                    fill
                    sizes="(max-width: 1280px) 56vw, 700px"
                    quality={80}
                    className="object-cover"
                  />
                </motion.div>
              </AnimatePresence>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[linear-gradient(180deg,rgba(16,27,53,0)_30%,rgba(16,27,53,0.92)_100%)]"
              />

              <div className="absolute inset-x-0 bottom-0 p-8 text-white xl:p-10">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={current.id}
                    initial={reduce ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.35, ease: EASE }}
                  >
                    <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-white/60">
                      {pad(active)} / {String(profiles.length).padStart(2, "0")}
                    </p>
                    <h3 className="mt-2 text-[28px] font-bold leading-tight tracking-[-0.03em]">{current.name}</h3>
                    <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-white/75">{current.summary}</p>
                    <div className="mt-5 flex flex-wrap items-center gap-2">
                      {current.services.map((key) => (
                        <Link
                          key={key}
                          href={SERVICE_LINKS[key].href}
                          className="rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[12px] font-medium text-white backdrop-blur-sm transition-colors hover:border-white hover:bg-white hover:text-navy"
                        >
                          {SERVICE_LINKS[key].label}
                        </Link>
                      ))}
                      <Link
                        href={`/industries#industry-${current.id}`}
                        className="ml-auto inline-flex items-center gap-1.5 text-[13px] font-semibold text-white underline decoration-flame decoration-2 underline-offset-[5px]"
                      >
                        {c.profileLabel}
                        <ArrowUpRight size={14} />
                      </Link>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile & tablet: swipeable photo cards */}
        <ul className="-mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:hidden">
          {profiles.map((industry, index) => (
            <li key={industry.id} className="w-[78%] shrink-0 snap-start sm:w-[46%]">
              <Link
                href={`/industries#industry-${industry.id}`}
                className="group block overflow-hidden rounded-2xl border border-navy/10 bg-white"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-ice">
                  <Image
                    src={industry.image}
                    alt={industry.alt}
                    fill
                    sizes="(max-width: 640px) 78vw, 46vw"
                    quality={75}
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-navy">
                    {pad(index)}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="text-[17px] font-bold leading-snug tracking-[-0.02em] text-navy">{industry.name}</h3>
                  <p className="mt-2 line-clamp-3 text-[13.5px] leading-relaxed text-steel">{industry.summary}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-navy">
                    {c.cardLinkLabel}
                    <ArrowUpRight size={14} className="text-flame" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-navy/10 pt-8 sm:flex-row sm:items-center lg:mt-12">
          <p className="text-[14px] text-steel">{c.footerText}</p>
          <Link href="/industries" className="btn-ghost-light group">
            {c.footerLinkLabel}
            <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
