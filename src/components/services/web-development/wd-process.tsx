"use client";

import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { WD_PROCESS } from "@/lib/web-development";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";
import { SectionHead } from "@/components/ui/section-head";
import { Accented } from "@/components/page-builder/accent";
import { WD_COPY } from "@/lib/copy/web-development";
import { overlay } from "@/lib/copy/plain";

type Copy = { label: string; heading: string; text: string; stages: { title: string; description: string; outputs: string[] }[] };

const COUNT = WD_PROCESS.length;

export function WdProcess({ section }: { section?: object } = {}) {
  const c = { ...WD_COPY["wd.process"].defaults, ...section } as Copy;
  const stages = overlay(WD_PROCESS, c.stages);
  const reduce = useMountedReducedMotion();
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 55%"] });
  const [reached, setReached] = useState(0);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    // Stage i sits at i / (COUNT - 1) along the track; light it once the packet reaches it.
    setReached(v <= 0.001 ? 0 : Math.min(COUNT, Math.floor(v * (COUNT - 1) + 1.02)));
  });

  const scaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const packetLeft = useTransform(scrollYProgress, (v) => `${Math.min(1, Math.max(0, v)) * 100}%`);
  const packetTop = packetLeft;

  const activeCount = reduce ? COUNT : reached;

  return (
    <section id="process" className="bg-white py-24 lg:py-32">
      <div className="wrap">
        <SectionHead
          label={c.label}
          title={<Accented text={c.heading} className="text-peach" />}
          copy={<p>{c.text}</p>}
        />

        <div className="relative mt-16 lg:mt-20">
          {/* Desktop horizontal track */}
          <div aria-hidden="true" className="absolute left-[10%] right-[10%] top-[22px] hidden h-[2px] bg-navy/10 md:block">
            <motion.div className="h-full origin-left bg-flame" style={{ scaleX: reduce ? 1 : scaleX }} />
            {!reduce ? (
              <motion.span
                className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-sm bg-flame shadow-[0_0_0_5px_rgba(255,94,26,0.18)]"
                style={{ left: packetLeft, rotate: 45 }}
              />
            ) : null}
          </div>
          {/* Mobile vertical track */}
          <div aria-hidden="true" className="absolute bottom-6 left-[22px] top-6 w-[2px] bg-navy/10 md:hidden">
            <motion.div className="h-full w-full origin-top bg-flame" style={{ scaleY: reduce ? 1 : scaleX }} />
            {!reduce ? (
              <motion.span
                className="absolute left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-sm bg-flame shadow-[0_0_0_5px_rgba(255,94,26,0.18)]"
                style={{ top: packetTop, rotate: 45 }}
              />
            ) : null}
          </div>

          <ol ref={ref} className="relative grid gap-10 md:grid-cols-5 md:gap-4">
            {stages.map((stage, i) => {
              const isOn = i < activeCount;
              return (
                <li key={stage.index} className="relative flex gap-5 md:flex-col md:items-center md:gap-0 md:text-center">
                  <span
                    className={`relative z-10 grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full border-2 font-mono text-[12px] font-semibold transition-all duration-500 ${
                      isOn
                        ? "border-flame bg-flame text-white shadow-[0_10px_24px_-10px_rgba(255,94,26,0.8)]"
                        : "border-navy/15 bg-white text-steel"
                    }`}
                  >
                    {stage.index}
                  </span>
                  <div
                    className={`transition-opacity duration-500 md:mt-6 md:px-2 ${isOn ? "opacity-100" : "opacity-55"}`}
                  >
                    <h3 className="text-[16.5px] font-semibold leading-snug text-navy">{stage.title}</h3>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-steel">{stage.description}</p>
                    <ul className="mt-3 flex flex-wrap gap-1.5 md:justify-center">
                      {stage.outputs.map((o, oi) => (
                        <li key={oi} className="rounded-full bg-mist px-2.5 py-1 font-mono text-[10px] text-navy/75">
                          {o}
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
