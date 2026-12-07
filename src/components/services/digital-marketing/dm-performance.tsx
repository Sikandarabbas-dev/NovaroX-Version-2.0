"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Activity, ArrowUpRight, Filter, Layers3 } from "lucide-react";
import { PERFORMANCE_PILLARS, PERFORMANCE_TABS } from "@/lib/digital-marketing";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";
import { InquiryCta } from "@/components/ui/inquiry-cta";
import { Accented } from "@/components/page-builder/accent";
import { DM_COPY } from "@/lib/copy/digital-marketing";
import { overlay } from "@/lib/copy/plain";

type Copy = {
  eyebrow: string;
  heading: string;
  text: string;
  pillars: { title: string; detail: string }[];
  ctaLabel: string;
};

const EASE = [0.16, 1, 0.3, 1] as const;

export function DmPerformance({ section }: { section?: object } = {}) {
  const c = { ...DM_COPY["dm.performance"].defaults, ...section } as Copy;
  const pillars = overlay(PERFORMANCE_PILLARS, c.pillars);
  const [activeTab, setActiveTab] = useState(0);
  const reduce = useMountedReducedMotion();
  const current = PERFORMANCE_TABS[activeTab];

  return (
    <section
      id="performance-marketing"
      className="relative scroll-mt-24 overflow-hidden bg-ink py-24 text-white lg:py-32"
    >
      <div
        aria-hidden="true"
        className="bg-dots pointer-events-none absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_75%_60%_at_75%_40%,black,transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-20 h-[480px] w-[480px] rounded-full bg-[radial-gradient(circle,rgba(255,94,26,0.12),transparent_65%)] blur-2xl"
      />

      <div className="wrap relative z-10 grid items-start gap-12 lg:grid-cols-12 lg:gap-12">
        {/* Left: Detailed Performance Marketing Copy */}
        <div className="lg:col-span-5">
          <p className="eyebrow text-white/50">
            <span className="h-1.5 w-1.5 rounded-full bg-flame" />
            {c.eyebrow}
          </p>
          <h2 className="mt-5 font-tech text-[clamp(2rem,3.4vw,2.95rem)] font-normal leading-[1.07] tracking-[-0.015em]">
            <Accented text={c.heading} className="text-peach" />
          </h2>
          <p className="mt-5 text-[14.5px] leading-relaxed text-white/60">{c.text}</p>

          <div className="mt-8 space-y-4">
            {pillars.map((pillar, i) => (
              <div
                key={i}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition-colors duration-300 hover:border-flame/35 sm:p-5"
              >
                <div className="flex items-start gap-3">
                  <span className="font-display text-[11px] font-bold tracking-[0.18em] text-flame">
                    0{i + 1}
                  </span>
                  <div>
                    <h3 className="font-display text-[14.5px] font-semibold text-white">
                      {pillar.title}
                    </h3>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-white/55">
                      {pillar.detail}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <InquiryCta className="mt-7 inline-flex items-center gap-2 text-[13px] font-semibold text-white underline decoration-flame decoration-2 underline-offset-4 transition-colors hover:text-flame">
            {c.ctaLabel}
            <ArrowUpRight size={15} />
          </InquiryCta>
        </div>

        {/* Right: Interactive Animated Performance Marketing Dashboard */}
        <div className="lg:col-span-7">
          <div
            data-animated-dashboard="performance"
            className="overflow-hidden rounded-3xl border border-white/12 bg-[#0b152d]/95 p-5 shadow-[0_40px_100px_-40px_rgba(0,0,0,0.85)] sm:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-flame">
                  Interactive Campaign Telemetry
                </p>
                <p className="mt-1 text-[13px] font-medium text-white/80">{current.focus}</p>
              </div>
              <span className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-[10px] font-medium text-white/60">
                Illustrative channel model
              </span>
            </div>

            {/* Channel Filter Tabs */}
            <div
              role="tablist"
              aria-label="Performance dashboard channel view"
              className="mt-5 flex flex-wrap gap-2"
            >
              {PERFORMANCE_TABS.map((tab, idx) => {
                const selected = activeTab === idx;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveTab(idx)}
                    className={`rounded-full border px-3.5 py-1.5 text-[11.5px] font-semibold transition-all duration-200 ${
                      selected
                        ? "border-flame bg-flame text-white shadow-[0_8px_24px_-10px_rgba(255,94,26,0.8)]"
                        : "border-white/12 bg-white/[0.03] text-white/60 hover:border-white/25 hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Animated SVG Line Graph + Moving Data Point */}
            <div className="mt-6 rounded-2xl border border-white/10 bg-[#070e1f]/90 p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[11px] font-semibold text-white/75">
                  <Activity size={14} className="text-flame" />
                  Optimization Efficiency Trajectory
                </span>
                <span className="text-[10px] uppercase tracking-[0.16em] text-white/40">
                  Learning → Scaling
                </span>
              </div>

              <svg
                viewBox="0 0 480 170"
                className="h-44 w-full sm:h-48"
                role="img"
                aria-label={`Animated performance trend graph for ${current.label}`}
              >
                <defs>
                  <linearGradient id="perf-area" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FF5E1A" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#FF5E1A" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="perf-stroke" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#9DC0FF" />
                    <stop offset="55%" stopColor="#FF5E1A" />
                    <stop offset="100%" stopColor="#FFFFFF" />
                  </linearGradient>
                </defs>

                {[35, 75, 115, 155].map((y) => (
                  <line
                    key={y}
                    x1="16"
                    y1={y}
                    x2="464"
                    y2={y}
                    stroke="rgba(255,255,255,0.06)"
                    strokeDasharray="3 5"
                  />
                ))}

                <AnimatePresence mode="wait">
                  <motion.g
                    key={current.id}
                    initial={reduce ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <polygon points={current.areaPoints} fill="url(#perf-area)" />
                    <motion.polyline
                      points={current.curvePoints}
                      fill="none"
                      stroke="url(#perf-stroke)"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={reduce ? false : { pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.9, ease: EASE }}
                    />
                    <circle
                      cx={current.highlightX}
                      cy={current.highlightY}
                      r="9"
                      fill="rgba(255,94,26,0.22)"
                    />
                    <circle
                      cx={current.highlightX}
                      cy={current.highlightY}
                      r="4"
                      fill="#FF5E1A"
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                    {!reduce ? (
                      // Native SVG animation (same path, timing and easing as before) so the
                      // signal dot no longer runs JavaScript on every frame.
                      <circle r="3.4" fill="#EAF2FF" cx="18" cy="136" opacity="0.25">
                        {(
                          [
                            ["cx", "18;146;274;338;462"],
                            ["cy", `136;112;76;${current.highlightY};24`],
                            ["opacity", "0.25;1;1;1;0.25"],
                          ] as const
                        ).map(([attr, values]) => (
                          <animate
                            key={attr}
                            attributeName={attr}
                            values={values}
                            dur="4.4s"
                            repeatCount="indefinite"
                            calcMode="spline"
                            keyTimes="0;0.25;0.5;0.75;1"
                            keySplines="0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1;0.42 0 0.58 1"
                          />
                        ))}
                      </circle>
                    ) : null}
                  </motion.g>
                </AnimatePresence>

                <text x="18" y="167" fill="rgba(255,255,255,0.38)" fontSize="9">
                  Audit
                </text>
                <text x="146" y="167" fill="rgba(255,255,255,0.38)" fontSize="9">
                  Segmentation
                </text>
                <text x="274" y="167" fill="rgba(255,255,255,0.38)" fontSize="9">
                  Creative Split
                </text>
                <text x="414" y="167" fill="rgba(255,255,255,0.58)" fontSize="9">
                  Refinement
                </text>
              </svg>
            </div>

            {/* Bottom 2 Panels: Animated Conversion Funnel + Campaign Progress */}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-[#070e1f]/90 p-4">
                <p className="inline-flex items-center gap-2 text-[11px] font-semibold text-white/75">
                  <Filter size={13} className="text-flame" />
                  Conversion Funnel Flow
                </p>
                <div className="mt-4 space-y-2.5">
                  {current.funnelStages.map((stage, idx) => (
                    <div key={stage.label}>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-white/70">{stage.label}</span>
                        <span className="text-[10px] font-semibold text-white/40">
                          {stage.ratio}
                        </span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/[0.06]">
                        <motion.div
                          key={`${current.id}-${stage.label}`}
                          initial={reduce ? false : { width: 0 }}
                          animate={{ width: `${stage.widthPct}%` }}
                          transition={{
                            duration: 0.65,
                            delay: reduce ? 0 : idx * 0.08,
                            ease: EASE,
                          }}
                          className={`h-full rounded-full ${
                            idx === 3
                              ? "bg-flame"
                              : idx === 2
                                ? "bg-[#ff8a54]"
                                : "bg-gradient-to-r from-[#9DC0FF]/70 to-ice/90"
                          }`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#070e1f]/90 p-4">
                <p className="inline-flex items-center gap-2 text-[11px] font-semibold text-white/75">
                  <Layers3 size={13} className="text-[#9DC0FF]" />
                  Active Campaign Workflows
                </p>
                <div className="mt-4 space-y-3">
                  {current.campaignTracks.map((track, idx) => (
                    <div
                      key={track.name}
                      className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-2.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-medium text-white/85">{track.name}</span>
                        <span className="text-[10px] text-flame">{track.phase}</span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                        <motion.div
                          key={`${current.id}-${track.name}`}
                          initial={reduce ? false : { width: 0 }}
                          animate={{ width: `${track.progress}%` }}
                          transition={{
                            duration: 0.75,
                            delay: reduce ? 0 : idx * 0.1,
                            ease: EASE,
                          }}
                          className="h-full rounded-full bg-gradient-to-r from-flame to-[#9DC0FF]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
