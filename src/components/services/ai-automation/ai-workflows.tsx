"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Check, CircleDot, Sparkles, Zap, Flag, UserCheck, ArrowRight, ArrowDown } from "lucide-react";
import { SCENARIOS, type Scenario } from "@/lib/ai-automation";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { AI_COPY } from "@/lib/copy/ai-automation";
import { overlay } from "@/lib/copy/plain";

type Copy = {
  label: string;
  heading: string;
  text: string;
  reviewLabel: string;
  scenarios: Partial<Scenario>[];
  note: string;
  points: { title: string; copy: string }[];
};

const STAGES = [
  { key: "trigger", label: "Trigger", icon: Zap },
  { key: "ai", label: "AI Processing", icon: Sparkles },
  { key: "action", label: "Action", icon: CircleDot },
  { key: "result", label: "Result", icon: Flag },
] as const;

export function AiWorkflows({ section }: { section?: object } = {}) {
  const c = { ...AI_COPY["ai.workflows"].defaults, ...section } as Copy;
  const scenarios = overlay(SCENARIOS, c.scenarios);
  const reduce = useMountedReducedMotion();
  const baseId = useId();
  const [scenario, setScenario] = useState(0);
  const [review, setReview] = useState(true);
  const [step, setStep] = useState(0);
  const [inView, setInView] = useState(false);
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const boxRef = useRef<HTMLDivElement>(null);
  const s = scenarios[scenario];

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Walk the highlight through the pipeline while it is on screen.
  useEffect(() => {
    if (reduce || !inView) return;
    const id = window.setInterval(() => setStep((v) => (v + 1) % (STAGES.length + 1)), 1500);
    return () => window.clearInterval(id);
  }, [reduce, inView]);

  const choose = (i: number) => {
    setScenario(i);
    setStep(0);
  };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (i + dir + SCENARIOS.length) % SCENARIOS.length;
    choose(next);
    tabsRef.current[next]?.focus();
  };

  const reached = (i: number) => reduce || step > i;

  return (
    <section id="workflows" className="border-y border-navy/10 bg-ice/60 py-24 lg:py-32">
      <div className="wrap">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7">
            <p className="section-label">{c.label}</p>
            <h2 className="mt-5 text-[clamp(2rem,3.6vw,3.2rem)] text-navy">
              <Accented text={c.heading} />
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-5">
            <p className="text-[15px] leading-relaxed text-steel">{c.text}</p>
          </Reveal>
        </div>

        <div ref={boxRef} className="mt-12 rounded-[28px] border border-navy/10 bg-white p-5 shadow-[0_40px_80px_-60px_rgba(16,27,53,0.5)] sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div role="tablist" aria-label="Example workflow" className="flex flex-wrap gap-1.5">
              {scenarios.map((sc, i) => (
                <button
                  key={sc.id}
                  ref={(el) => {
                    tabsRef.current[i] = el;
                  }}
                  id={`${baseId}-tab-${i}`}
                  role="tab"
                  type="button"
                  aria-selected={i === scenario}
                  aria-controls={`${baseId}-panel`}
                  tabIndex={i === scenario ? 0 : -1}
                  onClick={() => choose(i)}
                  onKeyDown={(e) => onKey(e, i)}
                  className={`rounded-full px-4 py-2 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame/60 ${
                    i === scenario ? "bg-navy text-white" : "border border-navy/12 text-navy/70 hover:text-navy"
                  }`}
                >
                  {sc.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              aria-pressed={review}
              onClick={() => setReview((r) => !r)}
              className="inline-flex items-center gap-2.5 self-start rounded-full border border-navy/12 py-1.5 pl-1.5 pr-3.5 text-[12.5px] font-semibold text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame/60 sm:self-auto"
            >
              <span className={`relative h-5 w-9 rounded-full transition-colors ${review ? "bg-flame" : "bg-navy/15"}`}>
                <span
                  className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-[left] duration-300 ${review ? "left-[18px]" : "left-0.5"}`}
                />
              </span>
              {c.reviewLabel}
            </button>
          </div>

          <div id={`${baseId}-panel`} role="tabpanel" aria-labelledby={`${baseId}-tab-${scenario}`} className="mt-8">
            <ol className="grid gap-3 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] lg:items-stretch lg:gap-0">
              {STAGES.map((stage, i) => {
                const data = s[stage.key];
                const Icon = stage.icon;
                const active = !reduce && step === i + 1;
                const lit = reached(i);
                return (
                  <li key={stage.key} className="contents">
                    <div
                      className={`relative rounded-2xl border p-5 transition-[border-color,background-color,box-shadow] duration-500 ${
                        active
                          ? "border-flame bg-flame/[0.05] shadow-[0_18px_40px_-24px_rgba(255,94,26,0.6)]"
                          : lit
                            ? "border-navy/15 bg-white"
                            : "border-navy/10 bg-mist/60"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-steel">
                          {String(i + 1).padStart(2, "0")} · {stage.label}
                        </span>
                        <span
                          className={`grid h-8 w-8 place-items-center rounded-lg transition-colors duration-500 ${
                            lit ? (stage.key === "ai" ? "bg-flame text-white" : "bg-navy text-white") : "bg-white text-navy/40"
                          }`}
                        >
                          {lit && !active ? <Check size={15} aria-hidden="true" /> : <Icon size={15} aria-hidden="true" />}
                        </span>
                      </div>
                      <h3 className="mt-4 text-[16px] font-bold leading-snug text-navy">{data.title}</h3>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-steel">{data.detail}</p>

                      {stage.key === "ai" && review ? (
                        <p className="mt-4 flex items-start gap-2 rounded-xl bg-ice px-3 py-2.5 text-[12px] font-medium leading-snug text-navy">
                          <UserCheck size={14} className="mt-px shrink-0 text-flame" aria-hidden="true" />
                          {s.review}
                        </p>
                      ) : null}
                    </div>
                    {i < STAGES.length - 1 ? (
                      <span aria-hidden="true" className="flex items-center justify-center py-0.5 lg:px-2">
                        <ArrowRight size={16} className={`hidden transition-colors duration-500 lg:block ${reached(i) ? "text-flame" : "text-navy/20"}`} />
                        <ArrowDown size={16} className={`transition-colors duration-500 lg:hidden ${reached(i) ? "text-flame" : "text-navy/20"}`} />
                      </span>
                    ) : null}
                  </li>
                );
              })}
            </ol>
            <p className="mt-5 text-[11.5px] text-steel">{c.note}</p>
          </div>
        </div>

        <ul className="mt-14 grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
          {c.points.map((p, i) => (
            <li key={i} className="border-t border-navy/15 pt-4">
              <h3 className="text-[15px] font-bold text-navy">{p.title}</h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-steel">{p.copy}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
