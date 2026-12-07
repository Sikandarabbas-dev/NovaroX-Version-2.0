"use client";

import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { DM_PROCESS } from "@/lib/digital-marketing";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";
import { Accented } from "@/components/page-builder/accent";
import { DM_COPY } from "@/lib/copy/digital-marketing";
import { overlay } from "@/lib/copy/plain";

type Copy = {
  label: string;
  heading: string;
  text: string;
  steps: { title: string; subtitle: string; description: string; deliverables: string[] }[];
};

export function DmProcess({ section }: { section?: object } = {}) {
  const c = { ...DM_COPY["dm.process"].defaults, ...section } as Copy;
  const steps = overlay(DM_PROCESS, c.steps);
  const containerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const reduce = useMountedReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 75%", "end 60%"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  });

  useMotionValueEvent(smoothProgress, "change", (val) => {
    if (!Number.isFinite(val)) return;
    const idx = Math.min(steps.length - 1, Math.max(0, Math.floor(val * steps.length)));
    setActive(idx);
  });

  return (
    <section
      id="process"
      ref={containerRef}
      className="relative scroll-mt-24 bg-white py-24 lg:py-32"
    >
      <div className="wrap">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-7">
            <p className="section-label">{c.label}</p>
            <h2 className="mt-5 font-tech text-[clamp(2rem,3.5vw,3rem)] font-normal leading-[1.07] tracking-[-0.015em] text-navy">
              <Accented text={c.heading} className="text-peach" />
            </h2>
          </div>
          <p className="max-w-md text-[14.5px] leading-relaxed text-steel lg:col-span-5 lg:ml-auto">{c.text}</p>
        </div>

        {/* Scroll-triggered progress bar (desktop) */}
        <div className="mt-14 hidden lg:block">
          <div className="relative h-[2px] w-full overflow-hidden rounded-full bg-navy/10">
            {reduce ? (
              <div className="h-full w-full bg-flame" />
            ) : (
              <motion.div
                className="h-full origin-left bg-gradient-to-r from-navy via-flame to-flame"
                style={{ scaleX: smoothProgress }}
              />
            )}
          </div>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:mt-8 lg:grid-cols-4">
          {steps.map((step, idx) => {
            const isActive = idx <= active;
            return (
              <article
                key={step.index}
                onMouseEnter={() => setActive(idx)}
                onClick={() => setActive(idx)}
                className={`group relative flex flex-col rounded-2xl border p-6 transition-all duration-300 ${
                  isActive
                    ? "border-flame/40 bg-mist/75 shadow-[0_24px_60px_-42px_rgba(16,27,53,0.45)]"
                    : "border-navy/10 bg-white hover:border-navy/25"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`font-display text-[26px] font-extrabold leading-none tracking-[-0.03em] transition-colors ${
                      isActive ? "text-flame" : "text-navy/25 group-hover:text-navy/60"
                    }`}
                  >
                    {step.index}
                  </span>
                  <span
                    className={`h-2.5 w-2.5 rounded-full transition-colors ${
                      isActive ? "bg-flame" : "bg-navy/15"
                    }`}
                  />
                </div>

                <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-steel">
                  {step.subtitle}
                </p>
                <h3 className="mt-1.5 font-display text-[19px] font-bold tracking-[-0.01em] text-navy">
                  {step.title}
                </h3>
                <p className="mt-3 text-[13.5px] leading-relaxed text-steel">
                  {step.description}
                </p>

                <ul className="mt-auto flex flex-wrap gap-1.5 pt-6">
                  {step.deliverables.map((item, di) => (
                    <li
                      key={di}
                      className="rounded-full border border-navy/10 bg-white px-2.5 py-1 text-[10px] font-medium text-navy/80"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
