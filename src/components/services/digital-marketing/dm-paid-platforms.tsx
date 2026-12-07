"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, Play, Search, Share2 } from "lucide-react";
import { PAID_PLATFORMS, type PaidPlatform } from "@/lib/digital-marketing";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";
import { InquiryCta } from "@/components/ui/inquiry-cta";
import { Accented } from "@/components/page-builder/accent";
import { DM_COPY } from "@/lib/copy/digital-marketing";
import { overlay } from "@/lib/copy/plain";

type Copy = {
  label: string;
  heading: string;
  text: string;
  platforms: Partial<PaidPlatform>[];
  bestForLabel: string;
  askPrefix: string;
};

const EASE = [0.16, 1, 0.3, 1] as const;

function PlatformGlyph({ id }: { id: PaidPlatform["id"] }) {
  if (id === "meta-ads") {
    return (
      <svg viewBox="0 0 28 28" className="h-5 w-5" fill="none" aria-hidden="true">
        <path
          d="M5.5 17.5C5.5 13 8.2 9.5 11.2 9.5c2.2 0 3.6 2.1 5.2 4.8 1.5 2.5 2.7 4.2 4.5 4.2 2 0 3.6-1.9 3.6-4.5s-1.6-4.5-3.6-4.5c-1.7 0-2.9 1.6-4.1 3.7"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (id === "google-ads") {
    return <Search size={18} strokeWidth={1.9} aria-hidden="true" />;
  }
  return <Play size={17} strokeWidth={1.9} aria-hidden="true" />;
}

function PlatformMotionStage({ activeId, reduce }: { activeId: PaidPlatform["id"]; reduce: boolean }) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-navy/10 bg-ink p-6 text-white shadow-[0_36px_90px_-48px_rgba(16,27,53,0.65)] sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(255,94,26,0.18),transparent_70%)]"
      />

      <AnimatePresence mode="wait">
        {activeId === "meta-ads" ? (
          <motion.div
            key="meta-stage"
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: EASE }}
            className="relative"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-flame">
                  Meta Ads Architecture
                </p>
                <p className="mt-1 font-display text-[15px] font-semibold text-white">
                  Facebook &amp; Instagram Audience + Creative Matrix
                </p>
              </div>
              <Share2 size={16} className="text-[#9DC0FF]" aria-hidden="true" />
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {[
                { stage: "Prospecting", format: "Reels + Carousel", signal: "Audience signals" },
                { stage: "Testing Lab", format: "3 Creative Angles", signal: "Hook & CTA split" },
                { stage: "Retargeting", format: "Dynamic Reminder", signal: "CAPI conversion" },
              ].map((col, idx) => (
                <div
                  key={col.stage}
                  className="relative rounded-2xl border border-white/10 bg-white/[0.04] p-4"
                >
                  <span className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#9DC0FF]">
                    0{idx + 1} · {col.stage}
                  </span>
                  <p className="mt-2 font-display text-[13.5px] font-semibold text-white">
                    {col.format}
                  </p>
                  <p className="mt-1 text-[11.5px] text-white/50">{col.signal}</p>
                  <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <motion.div
                      initial={reduce ? false : { width: 0 }}
                      animate={{ width: `${72 + idx * 10}%` }}
                      transition={{ duration: 0.7, delay: idx * 0.1, ease: EASE }}
                      className="h-full rounded-full bg-gradient-to-r from-[#9DC0FF] to-flame"
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        ) : null}

        {activeId === "google-ads" ? (
          <motion.div
            key="google-stage"
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: EASE }}
            className="relative"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-flame">
                  Google Ads Architecture
                </p>
                <p className="mt-1 font-display text-[15px] font-semibold text-white">
                  Search Intent Capture &amp; Message Alignment
                </p>
              </div>
              <Search size={16} className="text-flame" aria-hidden="true" />
            </div>

            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-[#070e1f] px-4 py-3">
                <Search size={15} className="shrink-0 text-flame" aria-hidden="true" />
                <span className="text-[12.5px] text-white/80">
                  High-intent buyer query · Exact &amp; Phrase Match
                </span>
                <span className="ml-auto rounded-full bg-flame/15 px-2.5 py-0.5 text-[10px] font-semibold text-flame">
                  Intent Match
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { title: "Ad Group Hygiene", detail: "Tightly themed intent clusters + negatives" },
                  { title: "Responsive Ad Copy", detail: "Headline & value-prop testing per query" },
                  { title: "Landing Alignment", detail: "Fast page match + tracked lead events" },
                ].map((node, i) => (
                  <motion.div
                    key={node.title}
                    initial={reduce ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: i * 0.08, ease: EASE }}
                    className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5"
                  >
                    <p className="text-[11px] font-semibold text-ice">{node.title}</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-white/50">{node.detail}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        ) : null}

        {activeId === "tiktok-ads" ? (
          <motion.div
            key="tiktok-stage"
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: EASE }}
            className="relative"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-flame">
                  TikTok Ads Architecture
                </p>
                <p className="mt-1 font-display text-[15px] font-semibold text-white">
                  Short-Form Video Pacing &amp; Creative Iteration
                </p>
              </div>
              <Play size={16} className="text-[#9DC0FF]" aria-hidden="true" />
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-4">
              {[
                { beat: "0–2s", title: "Visual Hook", note: "Pattern interrupt" },
                { beat: "2–7s", title: "Problem Framing", note: "Buyer relevance" },
                { beat: "7–14s", title: "Product Proof", note: "Native demonstration" },
                { beat: "14–20s", title: "Clear CTA", note: "Pixel-tracked tap" },
              ].map((beat, idx) => (
                <div
                  key={beat.beat}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-flame">{beat.beat}</span>
                    <span className="h-1.5 w-1.5 rounded-full bg-[#9DC0FF]" />
                  </div>
                  <p className="mt-2 font-display text-[13px] font-semibold text-white">
                    {beat.title}
                  </p>
                  <p className="mt-1 text-[11px] text-white/50">{beat.note}</p>
                  <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
                    <motion.div
                      initial={reduce ? false : { width: 0 }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 0.8, delay: idx * 0.12, ease: EASE }}
                      className="h-full bg-flame"
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export function DmPaidPlatforms({ section }: { section?: object } = {}) {
  const c = { ...DM_COPY["dm.paid"].defaults, ...section } as Copy;
  const platforms = overlay(PAID_PLATFORMS, c.platforms);
  const [active, setActive] = useState<PaidPlatform["id"]>("meta-ads");
  const reduce = useMountedReducedMotion();

  return (
    <section className="relative bg-white py-24 lg:py-32">
      <div className="wrap">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="section-label">{c.label}</p>
            <h2 className="mt-5 font-tech text-[clamp(2rem,3.5vw,3rem)] font-normal leading-[1.07] tracking-[-0.015em] text-navy">
              <Accented text={c.heading} className="text-peach" />
            </h2>
          </div>
          <p className="max-w-md text-[14.5px] leading-relaxed text-steel">{c.text}</p>
        </div>

        {/* Interactive Desktop Platform Switcher + Animated SVG/Motion Stage */}
        <div className="mt-12">
          <div
            role="tablist"
            aria-label="Inspect paid advertising platform architecture"
            className="mb-5 flex flex-wrap gap-2.5"
          >
            {platforms.map((platform) => {
              const isSelected = active === platform.id;
              return (
                <button
                  key={platform.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActive(platform.id)}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[12.5px] font-semibold transition-all duration-200 ${
                    isSelected
                      ? "border-navy bg-navy text-white shadow-[0_14px_30px_-18px_rgba(16,27,53,0.75)]"
                      : "border-navy/15 bg-mist text-navy/75 hover:border-flame/45 hover:text-navy"
                  }`}
                >
                  <PlatformGlyph id={platform.id} />
                  {platform.shortLabel}
                </button>
              );
            })}
          </div>

          <PlatformMotionStage activeId={active} reduce={reduce} />
        </div>

        {/* All three detailed panels always visible & crawlable with individual anchor IDs */}
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {platforms.map((platform) => {
            const isHighlighted = active === platform.id;
            return (
              <article
                key={platform.id}
                id={platform.id}
                data-future-route={platform.futureRoute}
                onMouseEnter={() => setActive(platform.id)}
                className={`scroll-mt-24 flex flex-col rounded-2xl border p-6 transition-all duration-300 sm:p-7 ${
                  isHighlighted
                    ? "border-flame/45 bg-mist/70 shadow-[0_24px_60px_-42px_rgba(16,27,53,0.45)]"
                    : "border-navy/10 bg-white hover:border-navy/25"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl border border-navy/10 bg-ice text-navy">
                    <PlatformGlyph id={platform.id} />
                  </span>
                  <span className="text-[11px] font-bold tracking-[0.2em] text-flame">
                    {platform.index}
                  </span>
                </div>

                <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.18em] text-steel">
                  {platform.eyebrow}
                </p>
                <h3 className="mt-2 font-display text-[21px] font-bold tracking-[-0.015em] text-navy">
                  {platform.name}
                </h3>
                <p className="mt-2 text-[14px] font-medium leading-snug text-navy/85">
                  {platform.headline}
                </p>
                <p className="mt-3 text-[13.5px] leading-relaxed text-steel">
                  {platform.summary}
                </p>

                <ul className="mt-5 space-y-2.5 border-t border-navy/10 pt-5">
                  {platform.capabilities.map((cap, ci) => (
                    <li
                      key={ci}
                      className="flex items-start gap-2.5 text-[12.5px] leading-snug text-navy/80"
                    >
                      <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-flame/12 text-flame">
                        <Check size={10} strokeWidth={3} />
                      </span>
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>

                <p className="mt-5 rounded-xl border border-navy/10 bg-white px-3.5 py-2.5 text-[12px] leading-relaxed text-steel">
                  <strong className="font-semibold text-navy">{`${c.bestForLabel} `}</strong>
                  {platform.bestFor}
                </p>

                <InquiryCta className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[12.5px] font-semibold text-navy underline decoration-flame decoration-2 underline-offset-4 transition-colors hover:text-flame">
                  {`${c.askPrefix} `}
                  {platform.shortLabel}
                  <ArrowUpRight size={14} />
                </InquiryCta>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
