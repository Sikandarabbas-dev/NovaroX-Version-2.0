"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import { PREVIEWS } from "@/lib/web-development";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";
import { Reveal } from "@/components/ui/reveal";
import { BrowserFrame } from "./wd-browser";
import { Accented } from "@/components/page-builder/accent";
import { WD_COPY } from "@/lib/copy/web-development";

type Copy = { label: string; heading: string; text: string; features: { title: string; copy: string }[] };

type Mode = "wireframe" | "website";

// Wireframe traced from the real sikandarabbas.me hero (percent of a 1440×900 viewport):
// [left, top, width, height, variant, label?]
type WireBlock = [number, number, number, number, "box" | "accent" | "pill" | "pillAccent" | "line" | "image", string?];
const WIRE: WireBlock[] = [
  [9, 3, 8.5, 2.6, "box"],
  [60, 3.4, 4.4, 1.6, "line"],
  [65.5, 3.4, 4.4, 1.6, "line"],
  [71, 3.4, 4.4, 1.6, "line"],
  [76.5, 3.4, 4.4, 1.6, "line"],
  [84, 1.6, 7, 5.3, "pillAccent"],
  [9, 32, 24.5, 8, "box", "h1"],
  [9, 42, 19, 7.5, "accent"],
  [9, 52.2, 9.5, 2.2, "accent"],
  [9, 56, 26, 2.2, "box"],
  [9, 60.5, 20, 1.5, "line"],
  [9, 63.6, 14, 1.5, "line"],
  [9, 68.6, 35, 1.4, "line"],
  [9, 74, 12, 5.7, "pillAccent", "cta"],
  [22, 74, 10.4, 5.7, "pill"],
  [56.5, 30, 32.5, 54.5, "image", "portrait"],
];

const VARIANT: Record<WireBlock[4], string> = {
  box: "rounded-[3px] border border-dashed border-navy/35 bg-navy/[0.03]",
  accent: "rounded-[3px] border border-dashed border-flame/60 bg-flame/[0.05]",
  pill: "rounded-full border border-dashed border-navy/35",
  pillAccent: "rounded-full border border-dashed border-flame/60 bg-flame/[0.05]",
  line: "rounded-full bg-navy/12",
  image: "rounded-md border border-dashed border-navy/30 bg-navy/[0.025]",
};

function Wireframe() {
  return (
    <div
      className="absolute inset-0 bg-[#f8faff]"
      style={{
        backgroundImage:
          "linear-gradient(to right, rgba(16,27,53,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(16,27,53,0.045) 1px, transparent 1px)",
        backgroundSize: "6.25% 10%",
      }}
    >
      <div className="absolute inset-x-0 top-[8.4%] h-px bg-navy/15" />
      {WIRE.map(([l, t, w, h, v, label], i) => (
        <div
          key={i}
          className={`absolute ${VARIANT[v]}`}
          style={{ left: `${l}%`, top: `${t}%`, width: `${w}%`, height: `${h}%` }}
        >
          {v === "image" ? (
            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 0 L100 100 M100 0 L0 100" stroke="rgba(16,27,53,0.16)" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
            </svg>
          ) : null}
          {label ? (
            <span className="absolute -top-[15px] left-0 font-mono text-[8px] leading-none text-steel/70 sm:text-[9px]">
              {label}
            </span>
          ) : null}
        </div>
      ))}
    </div>
  );
}

export function WdCustomBuild({ section }: { section?: object } = {}) {
  const c = { ...WD_COPY["wd.custom"].defaults, ...section } as Copy;
  const reduce = useMountedReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef, { once: true, amount: 0.45 });
  const [override, setOverride] = useState<Mode | null>(null);
  const [autoBuilt, setAutoBuilt] = useState(false);

  // Play the wireframe → website transformation once when the stage scrolls into view.
  useEffect(() => {
    if (reduce || !inView) return;
    const id = window.setTimeout(() => setAutoBuilt(true), 650);
    return () => window.clearTimeout(id);
  }, [inView, reduce]);

  const mode: Mode = override ?? (reduce || autoBuilt ? "website" : "wireframe");
  const built = mode === "website";
  const choose = (next: Mode) => setOverride(next);

  return (
    <section id="custom-websites" className="border-y border-navy/10 bg-[#fbfcff] py-24 lg:py-32">
      <div className="wrap grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <Reveal>
            <p className="section-label">{c.label}</p>
            <h2 className="mt-5 font-tech text-[clamp(2.1rem,3.8vw,3.4rem)] font-normal leading-[1.03] tracking-[-0.015em] text-navy">
              <Accented text={c.heading} className="text-peach" />
            </h2>
            <p className="mt-6 text-[15px] leading-relaxed text-steel">{c.text}</p>
          </Reveal>

          <dl className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2">
            {c.features.map((f, i) => (
              <Reveal key={i} delay={0.04 * i} y={14}>
                <dt className="flex items-baseline gap-2.5 text-[14.5px] font-semibold text-navy">
                  <span className="font-mono text-[10.5px] text-flame">{String(i + 1).padStart(2, "0")}</span>
                  {f.title}
                </dt>
                <dd className="mt-1.5 pl-[26px] text-[13.5px] leading-relaxed text-steel">{f.copy}</dd>
              </Reveal>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-7">
          <div className="lg:sticky lg:top-32">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-[11px] text-steel">
                {built ? "// rendered interface" : "// structure first"}
              </p>
              <div
                role="group"
                aria-label="Preview mode"
                className="inline-flex rounded-full border border-navy/10 bg-white p-1"
              >
                {(["wireframe", "website"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={mode === m}
                    onClick={() => choose(m)}
                    className={`rounded-full px-4 py-1.5 text-[12px] font-semibold capitalize transition-colors ${
                      mode === m ? "bg-navy text-white" : "text-steel hover:text-navy"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div ref={stageRef} className="mt-4">
              <BrowserFrame route={PREVIEWS.custom.route} bodyClassName="relative aspect-[16/10] overflow-hidden">
                <div
                  aria-hidden={built}
                  className="absolute inset-0 transition-opacity duration-700"
                  style={{ opacity: built ? 0 : 1, transitionDelay: built ? "700ms" : "0ms" }}
                >
                  <Wireframe />
                </div>
                {/* The real website wipes in from left to right over its own wireframe. */}
                <div
                  className="absolute inset-0"
                  style={{
                    clipPath: built ? "inset(0 0 0 0)" : "inset(0 100% 0 0)",
                    transition: "clip-path 1.2s cubic-bezier(0.65,0,0.35,1)",
                  }}
                >
                  <Image
                    src={PREVIEWS.custom.src}
                    alt={PREVIEWS.custom.alt}
                    fill
                    sizes="(max-width: 1024px) 92vw, 700px"
                    className="object-cover object-top"
                  />
                </div>
                {built ? (
                  <span
                    key="wipe"
                    aria-hidden="true"
                    className="wd-wipe pointer-events-none absolute inset-y-0 left-0 w-[2px] bg-flame shadow-[0_0_16px_2px_rgba(255,94,26,0.55)]"
                  />
                ) : null}
              </BrowserFrame>
            </div>

            <div className="mt-4 grid grid-cols-4 gap-2 font-mono text-[10px] text-steel" aria-hidden="true">
              {["layout", "brand", "content", "forms"].map((s, i) => (
                <div key={s}>
                  <div className="h-[3px] overflow-hidden rounded-full bg-navy/10">
                    <div
                      className={`h-full origin-left bg-flame transition-transform duration-700 ${built ? "scale-x-100" : "scale-x-0"}`}
                      style={{ transitionDelay: built ? `${i * 220}ms` : "0ms" }}
                    />
                  </div>
                  <p className="mt-1.5">{s}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
