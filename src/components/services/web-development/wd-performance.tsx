"use client";

import { useRef } from "react";
import { useInView } from "motion/react";
import { Check } from "lucide-react";
import { PIPELINE_STAGES } from "@/lib/web-development";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { WD_COPY } from "@/lib/copy/web-development";
import { overlay } from "@/lib/copy/plain";

type Copy = {
  label: string;
  heading: string;
  text: string;
  stages: { label: string; title: string; items: string[] }[];
  note: string;
};

const R = 26;
const C = 2 * Math.PI * R;
const STEP = 0.55; // seconds between stages

function StageRing({ on, index }: { on: boolean; index: number }) {
  return (
    <svg viewBox="0 0 64 64" className="h-16 w-16 shrink-0" aria-hidden="true">
      <circle cx="32" cy="32" r={R} fill="#0a1430" stroke="rgba(255,255,255,0.12)" strokeWidth="2" />
      <circle
        cx="32"
        cy="32"
        r={R}
        fill="none"
        stroke="#ff5e1a"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray={C}
        strokeDashoffset={on ? 0 : C}
        transform="rotate(-90 32 32)"
        style={{ transition: `stroke-dashoffset 0.9s cubic-bezier(0.16,1,0.3,1) ${index * STEP}s` }}
      />
      <text x="32" y="36.5" textAnchor="middle" fontSize="11" fontFamily="var(--font-manrope), sans-serif" fill="rgba(255,255,255,0.75)">
        {String(index + 1).padStart(2, "0")}
      </text>
    </svg>
  );
}

export function WdPerformance({ section }: { section?: object } = {}) {
  const c = { ...WD_COPY["wd.performance"].defaults, ...section } as Copy;
  const stages = overlay(PIPELINE_STAGES, c.stages);
  const reduce = useMountedReducedMotion();
  const ref = useRef<HTMLOListElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const on = reduce || inView;

  return (
    <section id="performance" className="relative isolate overflow-hidden bg-ink py-24 text-white lg:py-32">
      <div aria-hidden="true" className="bg-dots pointer-events-none absolute inset-0 opacity-60" />
      <div className="wrap relative">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7">
            <p className="section-label !text-white/50">{c.label}</p>
            <h2 className="mt-5 font-tech text-[clamp(2.1rem,3.8vw,3.4rem)] font-normal leading-[1.03] tracking-[-0.015em]">
              <Accented text={c.heading} className="text-peach" />
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-5">
            <p className="text-[15px] leading-relaxed text-white/60">{c.text}</p>
          </Reveal>
        </div>

        <div className="relative mt-16">
          {/* Connecting track (desktop) */}
          <div aria-hidden="true" className="pointer-events-none absolute left-8 right-[calc(25%-3.125rem)] top-8 hidden h-px bg-white/10 md:block">
            <span
              className="block h-full origin-left bg-gradient-to-r from-flame to-flame/40"
              style={{
                transform: on ? "scaleX(1)" : "scaleX(0)",
                transition: `transform ${STEP * 3 + 0.6}s cubic-bezier(0.45,0,0.2,1) 0.2s`,
              }}
            />
          </div>
          {/* Connecting track (mobile) */}
          <div aria-hidden="true" className="pointer-events-none absolute bottom-8 left-8 top-8 w-px bg-white/10 md:hidden">
            <span
              className="block h-full w-full origin-top bg-flame"
              style={{
                transform: on ? "scaleY(1)" : "scaleY(0)",
                transition: `transform ${STEP * 3 + 0.6}s cubic-bezier(0.45,0,0.2,1) 0.2s`,
              }}
            />
          </div>

          <ol ref={ref} className="relative grid gap-10 md:grid-cols-4 md:gap-6">
          {stages.map((stage, i) => (
            <li key={stage.id} className="group relative flex gap-5 md:block">
              <div className="relative z-10 transition-transform duration-300 group-hover:scale-105">
                <StageRing on={on} index={i} />
              </div>
              <div className="md:mt-6">
                <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-flame">
                  {stage.label}
                  <span
                    className="text-white/0 transition-colors duration-300"
                    style={{ color: on ? "rgba(185,230,168,0.9)" : undefined, transitionDelay: `${i * STEP + 0.8}s` }}
                    aria-hidden="true"
                  >
                    ✓
                  </span>
                </p>
                <h3 className="mt-2 text-[17px] font-semibold text-white">{stage.title}</h3>
                <ul className="mt-3 space-y-2">
                  {stage.items.map((item, ii) => (
                    <li key={ii} className="flex items-start gap-2 text-[13.5px] text-white/60">
                      <Check size={13} className="mt-1 shrink-0 text-white/35" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
          </ol>
        </div>

        <p className="mt-14 max-w-2xl border-t border-white/10 pt-6 text-[13px] leading-relaxed text-white/45">{c.note}</p>
      </div>
    </section>
  );
}
