"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, CheckCircle2, Globe, MapPin, Search } from "lucide-react";
import { SEO_CAPABILITIES, SEO_STEPS } from "@/lib/digital-marketing";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";
import { InquiryCta } from "@/components/ui/inquiry-cta";
import { Accented } from "@/components/page-builder/accent";
import { DM_COPY } from "@/lib/copy/digital-marketing";
import { overlay } from "@/lib/copy/plain";

type Copy = {
  label: string;
  heading: string;
  text: string;
  capabilities: { title: string; copy: string }[];
  localTitle: string;
  localText: string;
  globalTitle: string;
  globalText: string;
  note: string;
  ctaLabel: string;
};

const EASE = [0.16, 1, 0.3, 1] as const;

export function DmSeo({ section }: { section?: object } = {}) {
  const c = { ...DM_COPY["dm.seo"].defaults, ...section } as Copy;
  const capabilities = overlay(SEO_CAPABILITIES, c.capabilities);
  const [activeStep, setActiveStep] = useState(0);
  const reduce = useMountedReducedMotion();
  const current = SEO_STEPS[activeStep];

  return (
    <section
      id="seo"
      className="relative scroll-mt-24 overflow-hidden border-y border-navy/10 bg-mist py-24 lg:py-32"
    >
      <div className="wrap">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Left: Detailed SEO Copy + Local vs International SEO */}
          <div className="lg:col-span-6">
            <p className="section-label">{c.label}</p>
            <h2 className="mt-5 font-tech text-[clamp(2rem,3.5vw,3rem)] font-normal leading-[1.07] tracking-[-0.015em] text-navy">
              <Accented text={c.heading} className="text-peach" />
            </h2>
            <p className="mt-5 text-[15px] leading-relaxed text-steel">{c.text}</p>

            <div className="mt-8 space-y-4">
              {capabilities.map((item, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-navy/10 bg-white p-5 transition-colors duration-300 hover:border-flame/35"
                >
                  <h3 className="font-display text-[15.5px] font-bold text-navy">{item.title}</h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-steel">{item.copy}</p>
                </div>
              ))}
            </div>

            {/* Local SEO vs International SEO comparison */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-navy/10 bg-white p-5">
                <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-flame">
                  <MapPin size={13} />
                  {c.localTitle}
                </span>
                <p className="mt-2.5 text-[13px] leading-relaxed text-steel">{c.localText}</p>
              </div>
              <div className="rounded-2xl border border-navy/10 bg-white p-5">
                <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-navy">
                  <Globe size={13} className="text-flame" />
                  {c.globalTitle}
                </span>
                <p className="mt-2.5 text-[13px] leading-relaxed text-steel">{c.globalText}</p>
              </div>
            </div>
          </div>

          {/* Right: Interactive Animated SEO Visualization */}
          <div className="lg:col-span-6">
            <div
              data-animated-dashboard="seo"
              className="overflow-hidden rounded-3xl border border-navy/15 bg-navy p-5 text-white shadow-[0_38px_95px_-48px_rgba(16,27,53,0.7)] sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-flame">
                    Interactive SEO System View
                  </p>
                  <p className="mt-1 text-[13px] text-white/75">
                    How technical health, intent mapping &amp; content compound
                  </p>
                </div>
                <span className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-[10px] text-white/55">
                  Illustrative flow
                </span>
              </div>

              {/* Interactive SEO Process Step Buttons */}
              <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {SEO_STEPS.map((step, idx) => {
                  const selected = activeStep === idx;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => setActiveStep(idx)}
                      aria-pressed={selected}
                      className={`rounded-xl border px-3 py-2.5 text-left transition-all duration-200 ${
                        selected
                          ? "border-flame bg-flame text-white"
                          : "border-white/10 bg-white/[0.03] text-white/65 hover:border-white/25 hover:text-white"
                      }`}
                    >
                      <span className="block text-[9.5px] font-bold tracking-[0.16em] opacity-80">
                        {step.index}
                      </span>
                      <span className="mt-0.5 block text-[11.5px] font-semibold">
                        {step.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Active Step Detail */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={reduce ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25, ease: EASE }}
                  className="mt-5 rounded-2xl border border-white/10 bg-[#070e1f]/90 p-4 sm:p-5"
                >
                  <h3 className="font-display text-[15px] font-semibold text-white">
                    {current.title}
                  </h3>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-white/60">
                    {current.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {current.checks.map((check) => (
                      <span
                        key={check}
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-ice"
                      >
                        <CheckCircle2 size={12} className="text-flame" />
                        {check}
                      </span>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Animated SVG Search Result + Keyword Mapping + Visibility Curve */}
              <div className="mt-4 grid gap-4 sm:grid-cols-12">
                {/* SERP Structure Illustration */}
                <div className="rounded-2xl border border-white/10 bg-[#070e1f]/90 p-4 sm:col-span-7">
                  <div className="flex items-center gap-2 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-2 text-[11px] text-white/75">
                    <Search size={13} className="text-flame" aria-hidden="true" />
                    <span>Target commercial query cluster</span>
                  </div>

                  <div className="mt-3.5 space-y-2.5">
                    <div className="rounded-xl border border-flame/35 bg-white/[0.04] p-3">
                      <p className="text-[9.5px] text-[#9DC0FF]">
                        novaroxdigital.com › services › digital-marketing
                      </p>
                      <p className="mt-1 text-[12px] font-semibold text-white">
                        Structured Service Page · Semantic H1/H2 + Schema
                      </p>
                      <div className="mt-2 space-y-1.5">
                        <span className="block h-1.5 w-full rounded bg-white/15" />
                        <span className="block h-1.5 w-4/5 rounded bg-white/10" />
                      </div>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.02] px-3 py-2 text-[10.5px] text-white/65">
                      <span>Internal Links</span>
                      <span className="text-flame">Home · About · Contact</span>
                    </div>
                  </div>
                </div>

                {/* Compounding Organic Visibility Curve */}
                <div className="rounded-2xl border border-white/10 bg-[#070e1f]/90 p-4 sm:col-span-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/50">
                    Organic Trajectory
                  </p>
                  <svg
                    viewBox="0 0 180 120"
                    className="mt-2 h-28 w-full"
                    role="img"
                    aria-label="Illustrative compounding organic search visibility curve over time"
                  >
                    <defs>
                      <linearGradient id="seo-curve" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#9DC0FF" />
                        <stop offset="100%" stopColor="#FF5E1A" />
                      </linearGradient>
                    </defs>
                    <line x1="10" y1="100" x2="170" y2="100" stroke="rgba(255,255,255,0.12)" />
                    <motion.path
                      key={current.id}
                      d="M 14 96 C 55 92, 85 78, 118 52 C 138 36, 154 24, 168 18"
                      fill="none"
                      stroke="url(#seo-curve)"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      initial={reduce ? false : { pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.85, ease: EASE }}
                    />
                    <circle cx="168" cy="18" r="4" fill="#FF5E1A" stroke="#FFFFFF" strokeWidth="1.5" />
                  </svg>
                  <p className="mt-1 text-[10.5px] leading-snug text-white/45">
                    Compounding crawl, content &amp; authority over time
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                <p className="text-[11.5px] text-white/55">{c.note}</p>
                <InquiryCta className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-flame transition-colors hover:text-white">
                  {c.ctaLabel}
                  <ArrowUpRight size={14} />
                </InquiryCta>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
