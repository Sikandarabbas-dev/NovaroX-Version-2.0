"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { Check, CircleCheck } from "lucide-react";
import { TECH_AREAS, type CodeToken, type WdTechArea } from "@/lib/web-development";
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
  areas: { title: string; summary: string; capabilities: string[] }[];
  stackLabel: string;
  stack: string[];
  stackNote: string;
};

const EASE = [0.16, 1, 0.3, 1] as const;

const TOKEN: Record<NonNullable<CodeToken["k"]>, string> = {
  kw: "text-[#ff9a6b]",
  str: "text-[#b9e6a8]",
  fn: "text-[#9dc0ff]",
  tag: "text-[#ff9a6b]",
  attr: "text-[#9dc0ff]",
  cm: "text-white/35 italic",
  pun: "text-white/55",
};

function Preview({ kind }: { kind: WdTechArea["preview"] }) {
  if (kind === "frontend") {
    return (
      <div className="flex h-full flex-col justify-center bg-white p-5">
        <p className="text-[8.5px] font-semibold uppercase tracking-[0.2em] text-flame">&lt;section.hero&gt;</p>
        <p className="mt-2 font-tech text-[28px] leading-none text-navy">
          Built to <em className="text-peach">perform</em>
        </p>
        <p className="mt-2 text-[11px] text-steel">Fast, accessible, responsive.</p>
        <span className="mt-4 inline-flex w-fit rounded-full bg-flame px-3.5 py-1.5 text-[10px] font-semibold text-white">
          Start a project
        </span>
      </div>
    );
  }
  if (kind === "backend") {
    return (
      <div className="flex h-full flex-col justify-center gap-2.5 bg-[#f7f9fd] p-5 font-mono text-[10.5px]">
        <p className="text-steel">
          <span className="rounded bg-navy px-1.5 py-0.5 text-white">POST</span> /api/inquiry
        </p>
        <div className="rounded-lg border border-navy/10 bg-white p-3 text-navy">
          <p className="text-steel/60">{"// validated payload"}</p>
          <p>{"{ name, email, message }"}</p>
        </div>
        <p className="inline-flex items-center gap-1.5 text-[#2f8a4c]">
          <CircleCheck size={13} aria-hidden="true" /> 200 OK · {"{ ok: true }"}
        </p>
        <p className="text-steel/70">invalid input → 400 · clear message</p>
      </div>
    );
  }
  return (
    <div className="grid h-full place-items-center bg-[#f7f9fd] p-5">
      <div className="relative w-full max-w-[240px]">
        <div className="mx-auto w-fit rounded-lg bg-navy px-3 py-2 text-[10.5px] font-semibold text-white">Your website</div>
        <div className="mx-auto h-5 w-px bg-navy/20" />
        <div className="grid grid-cols-3 gap-2">
          {["CRM", "Analytics", "Email"].map((s, i) => (
            <motion.div
              key={s}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.15, duration: 0.4 }}
              className="rounded-lg border border-navy/10 bg-white p-2 text-center"
            >
              <Check size={12} className="mx-auto text-flame" aria-hidden="true" />
              <p className="mt-1 text-[9.5px] font-semibold text-navy">{s}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function WdTech({ section }: { section?: object } = {}) {
  const c = { ...WD_COPY["wd.tech"].defaults, ...section } as Copy;
  const areas = overlay(TECH_AREAS, c.areas);
  const reduce = useMountedReducedMotion();
  const [active, setActive] = useState(0);
  const [shown, setShown] = useState(0);
  const editorRef = useRef<HTMLDivElement>(null);
  // Type only while the editor itself is at least partly on screen.
  const inView = useInView(editorRef, { amount: 0.1 });
  const area = areas[active];
  const total = area.code.length;

  useEffect(() => {
    if (reduce || !inView) return;
    const id = window.setInterval(() => {
      setShown((s) => (s >= total ? s : s + 1));
    }, 170);
    return () => window.clearInterval(id);
  }, [active, inView, reduce, total]);

  const visible = reduce ? total : Math.min(shown, total);
  const done = visible >= total;

  const select = (i: number) => {
    if (i === active) return;
    setShown(0);
    setActive(i);
  };

  return (
    <section id="technology" className="bg-white py-24 lg:py-32">
      <div className="wrap">
        <SectionHead
          label={c.label}
          wide
          title={<Accented text={c.heading} className="text-peach" />}
          copy={<p>{c.text}</p>}
        />

        <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-navy/10 bg-navy/10 md:grid-cols-3 lg:mt-16">
          {areas.map((t, i) => {
            const isActive = i === active;
            return (
              <article key={t.id} className={`relative p-6 transition-colors sm:p-7 ${isActive ? "bg-mist" : "bg-white"}`}>
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 top-0 h-[2px] origin-left bg-flame transition-transform duration-500 ${
                    isActive ? "scale-x-100" : "scale-x-0"
                  }`}
                />
                <h3>
                  <button
                    type="button"
                    aria-pressed={isActive}
                    aria-controls="wd-code-editor"
                    onClick={() => select(i)}
                    className="group flex w-full items-center justify-between gap-3 text-left text-[18px] font-semibold tracking-[-0.01em] text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame/60"
                  >
                    {t.title}
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-1 font-mono text-[9.5px] font-medium transition-colors ${
                        isActive ? "border-flame bg-flame text-white" : "border-navy/15 text-steel group-hover:border-flame/50"
                      }`}
                    >
                      {isActive ? "viewing" : "view code"}
                    </span>
                  </button>
                </h3>
                <p className="mt-3 text-[14px] leading-relaxed text-steel">{t.summary}</p>
                <ul className="mt-5 space-y-2">
                  {t.capabilities.map((cap, ci) => (
                    <li key={ci} className="flex items-start gap-2 text-[13px] text-navy">
                      <Check size={14} className="mt-0.5 shrink-0 text-flame" aria-hidden="true" />
                      {cap}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        {/* Interactive editor → preview */}
        <div
          id="wd-code-editor"
          ref={editorRef}
          aria-hidden="true"
          className="mt-8 grid overflow-hidden rounded-2xl border border-navy/10 bg-ink shadow-[0_50px_100px_-60px_rgba(16,27,53,0.8)] lg:grid-cols-[1.15fr_1fr]"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1 border-b border-white/[0.07] px-3 pt-2.5">
              {areas.map((t, i) => (
                <span
                  key={t.id}
                  className={`truncate rounded-t-md px-3 py-2 font-mono text-[10.5px] ${
                    i === active ? "bg-white/[0.06] text-white/85" : "text-white/35"
                  }`}
                >
                  {t.fileName.split("/").pop()}
                </span>
              ))}
            </div>
            <div className="h-[270px] overflow-hidden px-4 py-5 font-mono text-[11px] leading-[1.9] sm:text-[12px]">
              {area.code.map((line, i) => (
                <div
                  key={`${area.id}-${i}`}
                  className={`flex whitespace-pre transition-[opacity,transform] duration-300 ${
                    i < visible ? "translate-x-0 opacity-100" : "-translate-x-1 opacity-0"
                  }`}
                >
                  <span className="w-7 shrink-0 select-none text-white/20">{i + 1}</span>
                  <span className="min-w-0">
                    {line.map((tok, j) => (
                      <span key={j} className={tok.k ? TOKEN[tok.k] : "text-white/80"}>
                        {tok.t}
                      </span>
                    ))}
                    {i === Math.max(visible - 1, 0) ? (
                      <span className="wd-caret ml-0.5 inline-block h-[13px] w-[6px] translate-y-[2px] bg-flame" />
                    ) : null}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between border-t border-white/[0.07] px-4 py-2 font-mono text-[10px] text-white/35">
              <span>{area.fileName}</span>
              <span className={done ? "text-[#b9e6a8]" : "text-flame"}>{done ? "✓ compiled" : "● writing…"}</span>
            </div>
          </div>

          <div className="relative border-t border-white/[0.07] bg-[#0a1430] p-4 sm:p-6 lg:border-l lg:border-t-0">
            <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">Browser preview</p>
            <BrowserFrame route="localhost:3000" bodyClassName="relative h-[230px]">
              <AnimatePresence mode="wait">
                {done ? (
                  <motion.div
                    key={area.id}
                    className="absolute inset-0"
                    initial={reduce ? false : { opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.45, ease: EASE }}
                  >
                    <Preview kind={area.preview} />
                  </motion.div>
                ) : (
                  <motion.div
                    key="building"
                    className="absolute inset-0 grid place-items-center bg-white"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <div className="w-1/2">
                      <div className="h-1 overflow-hidden rounded-full bg-navy/10">
                        <div
                          className="h-full bg-flame transition-[width] duration-200"
                          style={{ width: `${(visible / total) * 100}%` }}
                        />
                      </div>
                      <p className="mt-2 text-center font-mono text-[10px] text-steel">rendering…</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </BrowserFrame>
            <p className="mt-3 text-[11px] text-white/35">Illustrative code — simplified for clarity.</p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
          <p className="shrink-0 text-[12px] font-semibold uppercase tracking-[0.16em] text-steel">{c.stackLabel}</p>
          <ul className="flex flex-wrap gap-2">
            {c.stack.map((tech, i) => (
              <li key={i} className="rounded-full border border-navy/12 bg-mist px-3 py-1.5 font-mono text-[11.5px] text-navy">
                {tech}
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-3 text-[12.5px] text-steel">{c.stackNote}</p>
      </div>
    </section>
  );
}
