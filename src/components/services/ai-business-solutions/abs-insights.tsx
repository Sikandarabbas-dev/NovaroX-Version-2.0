"use client";

import { useState } from "react";
import { AlertTriangle, FileText, Sparkles, TrendingUp } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { ABS_COPY } from "@/lib/copy/ai-business-solutions";

type Copy = {
  label: string;
  heading: string;
  text: string;
  note: string;
  showLabel: string;
  hideLabel: string;
  points: { title: string; copy: string }[];
};

// Illustrative dashboard data (30 days of orders).
const SERIES = [42, 45, 44, 48, 51, 49, 53, 55, 54, 58, 57, 60, 61, 38, 59, 62, 64, 63, 66, 68, 67, 70, 72, 71, 74, 73, 76, 78, 77, 80];
const W = 600;
const H = 180;
const max = 90;
const pts = SERIES.map((v, i) => [(i / (SERIES.length - 1)) * W, H - (v / max) * H] as const);
const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
const area = `${line} L${W} ${H} L0 ${H} Z`;
const dip = pts[13];

const KPIS = [
  { label: "Orders (30 days)", value: "1,842", delta: "+12%" },
  { label: "Average order", value: "Rs 6,150", delta: "+4%" },
  { label: "Repeat customers", value: "38%", delta: "+3 pts" },
];

const SUMMARY = [
  "Orders grew steadily through the month, ending about 12% above the previous period.",
  "One sharp dip on day 14 lines up with two delayed supplier deliveries — worth confirming.",
  "Repeat customers drove most of the growth; new-customer orders were flat.",
];

export function AbsInsights({ section }: { section?: object } = {}) {
  const c = { ...ABS_COPY["abs.insights"].defaults, ...section } as Copy;
  const [summary, setSummary] = useState(false);

  return (
    <section id="business-intelligence" className="relative overflow-hidden bg-navy py-24 text-white lg:py-32">
      <div className="wrap">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7">
            <p className="section-label !text-white/50">{c.label}</p>
            <h2 className="mt-5 text-[clamp(2rem,3.6vw,3.2rem)]">
              <Accented text={c.heading} />
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-5">
            <p className="text-[15px] leading-relaxed text-white/65">{c.text}</p>
          </Reveal>
        </div>

        <Reveal className="group mt-12">
          <div aria-hidden="true" className="rounded-[26px] border border-white/10 bg-white/[0.03] p-4 sm:p-6">
            <div className="grid gap-3 sm:grid-cols-3">
              {KPIS.map((k, i) => (
                <div
                  key={k.label}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 opacity-0 transition-[opacity,transform] duration-700 [transform:translateY(10px)] group-data-[revealed=true]:opacity-100 group-data-[revealed=true]:[transform:none] motion-reduce:opacity-100 motion-reduce:[transform:none]"
                  style={{ transitionDelay: `${0.15 + i * 0.1}s` }}
                >
                  <p className="text-[11px] font-semibold text-white/50">{k.label}</p>
                  <p className="mt-1 flex items-baseline gap-2">
                    <span className="text-[24px] font-extrabold tracking-[-0.02em]">{k.value}</span>
                    <span className="flex items-center gap-0.5 text-[11.5px] font-bold text-[#5fd08a]">
                      <TrendingUp size={12} /> {k.delta}
                    </span>
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-3 grid gap-3 lg:grid-cols-[1.6fr_1fr]">
              <div className="relative rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <p className="text-[11px] font-semibold text-white/50">Daily orders</p>
                <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 h-auto w-full overflow-visible" preserveAspectRatio="none">
                  {[0.25, 0.5, 0.75].map((f) => (
                    <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} stroke="white" strokeOpacity="0.07" />
                  ))}
                  <path d={area} fill="url(#abs-area)" className="opacity-0 transition-opacity delay-700 duration-1000 group-data-[revealed=true]:opacity-100 motion-reduce:opacity-100" />
                  <path
                    d={line}
                    fill="none"
                    stroke="#ff5e1a"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                    className="[stroke-dasharray:900] [stroke-dashoffset:900] transition-[stroke-dashoffset] duration-[1800ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-data-[revealed=true]:[stroke-dashoffset:0] motion-reduce:[stroke-dashoffset:0]"
                  />
                  <circle
                    cx={dip[0]}
                    cy={dip[1]}
                    r="7"
                    fill="none"
                    stroke="#ffd166"
                    strokeWidth="2"
                    className="opacity-0 transition-opacity delay-[1600ms] duration-500 group-data-[revealed=true]:opacity-100 motion-reduce:opacity-100"
                  />
                  <defs>
                    <linearGradient id="abs-area" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0" stopColor="#ff5e1a" stopOpacity="0.25" />
                      <stop offset="1" stopColor="#ff5e1a" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                </svg>
                <span
                  className="absolute rounded-md bg-[#ffd166] px-1.5 py-0.5 text-[10px] font-bold text-navy opacity-0 transition-opacity delay-[1700ms] duration-500 group-data-[revealed=true]:opacity-100 motion-reduce:opacity-100"
                  style={{ left: `calc(${(dip[0] / W) * 100}% + 14px)`, top: "62%" }}
                >
                  Day 14: unusual dip
                </span>
              </div>

              <div className="flex flex-col gap-3">
                <div className="rounded-2xl border border-[#ffd166]/30 bg-[#ffd166]/[0.06] p-4 opacity-0 transition-opacity delay-[1900ms] duration-700 group-data-[revealed=true]:opacity-100 motion-reduce:opacity-100">
                  <p className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#ffd166]">
                    <AlertTriangle size={12} /> AI note
                  </p>
                  <p className="mt-1.5 text-[12.5px] leading-snug text-white/85">
                    Orders fell 37% on day 14. Two supplier deliveries were marked late that day — check
                    stock records to confirm.
                  </p>
                </div>
                <div className="flex-1 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <p className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-white/50">
                    <FileText size={12} /> Monthly report
                  </p>
                  {summary ? (
                    <ul className="mt-2 space-y-1.5">
                      {SUMMARY.map((l, i) => (
                        <li key={l} className="ec-rise text-[12px] leading-snug text-white/80" style={{ animationDelay: `${i * 0.25}s` }}>
                          {l}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="mt-2 space-y-1.5">
                      {[92, 80, 86, 60].map((w) => (
                        <span key={w} className="block h-1.5 rounded-full bg-white/10" style={{ width: `${w}%` }} />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11.5px] text-white/45">{c.note}</p>
          <button
            type="button"
            aria-pressed={summary}
            onClick={() => setSummary((v) => !v)}
            className="inline-flex items-center gap-2 self-start rounded-full bg-white px-4 py-2 text-[12.5px] font-semibold text-navy transition-colors hover:bg-ice focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame/60"
          >
            <Sparkles size={14} className="text-flame" aria-hidden="true" />
            {summary ? c.hideLabel : c.showLabel}
          </button>
        </div>
        <p className="sr-only" aria-live="polite">
          {summary ? `Example report summary: ${SUMMARY.join(" ")}` : ""}
        </p>

        <ol className="mt-14 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {c.points.map((p, i) => (
            <li key={i} className="flex gap-4 border-t border-white/15 py-6">
              <span aria-hidden="true" className="pt-0.5 text-[12px] font-bold tabular-nums text-flame">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="text-[15px] font-bold">{p.title}</h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/60">{p.copy}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
