"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ChevronRight, FileText, Globe2, Search, Sparkles } from "lucide-react";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";
import { Accented } from "@/components/page-builder/accent";
import { HERO_COPY } from "@/lib/copy/heroes";

type Scenario = {
  q: string;
  sources: string[];
  answer: string;
  kind: "bars" | "list" | "rank";
  data: [string, number | string][];
};

// Illustrative questions and data for a concept business assistant.
const SCENARIOS: Scenario[] = [
  {
    q: "Which product lines grew fastest this quarter?",
    sources: ["Sales report Q3.xlsx", "CRM pipeline"],
    answer: "Home & kitchen grew fastest, followed by outdoor. Office supplies were flat.",
    kind: "bars",
    data: [["Home", 86], ["Outdoor", 64], ["Garden", 41], ["Office", 22]],
  },
  {
    q: "Summarise the renewal terms in the supplier contract.",
    sources: ["Supplier agreement.pdf"],
    answer: "Three points need attention before renewal:",
    kind: "list",
    data: [["Renewal date", "1 March"], ["Notice period", "60 days"], ["Price review", "Annual, capped"]],
  },
  {
    q: "What should we restock first next week?",
    sources: ["Inventory sheet", "Orders, last 30 days"],
    answer: "Suggested order — please review before approving:",
    kind: "rank",
    data: [["Steel bottles", "Low stock"], ["Desk lamps", "Fast seller"], ["Notebooks", "Supplier delay"]],
  },
];

const PHASES = 4; // question → reading sources → answer → hold

type Copy = {
  eyebrow: string;
  heading: string;
  text: string;
  primaryLabel: string;
  secondaryLabel: string;
  secondaryHref: string;
  location: string;
  image: { src: string; alt: string };
};

export function AbsHero({ section }: { section?: object } = {}) {
  const c = { ...HERO_COPY["abs.hero"].defaults, ...section } as Copy;
  const reduce = useMountedReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [tick, setTick] = useState(0);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduce || !inView) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 1400);
    return () => window.clearInterval(id);
  }, [reduce, inView]);

  const s = SCENARIOS[reduce ? 0 : Math.floor(tick / PHASES) % SCENARIOS.length];
  const phase = reduce ? 3 : tick % PHASES;

  return (
    <section id="top" className="relative isolate overflow-hidden bg-navy text-white">
      <div aria-hidden="true" className="bg-grid absolute inset-0 -z-10 opacity-60" />
      <div className="wrap relative pb-16 pt-28 sm:pt-32 lg:pb-24 lg:pt-36">
        <nav aria-label="Breadcrumb" className="mb-8">
          <ol className="flex flex-wrap items-center gap-1.5 text-[11.5px] font-medium text-white/50">
            <li>
              <Link href="/" className="transition-colors hover:text-white">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight size={13} className="text-white/30" />
            </li>
            <li>
              <Link href="/#services" className="transition-colors hover:text-white">
                Services
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight size={13} className="text-white/30" />
            </li>
            <li aria-current="page" className="text-white">
              AI Business Solutions
            </li>
          </ol>
        </nav>

        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <p className="ec-rise inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.18em] text-white/65">
              <Sparkles size={13} className="text-flame" aria-hidden="true" />
              {c.eyebrow}
            </p>
            <h1 className="ec-rise mt-6 text-[clamp(2.2rem,4.2vw,3.6rem)]" style={{ animationDelay: "0.05s" }}>
              <Accented text={c.heading} />
            </h1>
            <p className="ec-rise mt-6 max-w-xl text-[15.5px] leading-relaxed text-white/65" style={{ animationDelay: "0.1s" }}>
              {c.text}
            </p>
            <div className="ec-rise mt-8 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: "0.15s" }}>
              <a href="#solutions" className="btn-primary">
                {c.primaryLabel}
                <ArrowDown size={17} aria-hidden="true" />
              </a>
              <Link href={c.secondaryHref} className="btn-ghost-dark">
                {c.secondaryLabel}
              </Link>
            </div>
            <p className="mt-10 flex items-start gap-2 border-t border-white/10 pt-6 text-[12.5px] leading-relaxed text-white/50">
              <Globe2 size={15} className="mt-0.5 shrink-0 text-flame" aria-hidden="true" />
              {c.location}
            </p>
          </div>

          <div ref={ref} className="lg:col-span-6">
            <figure className="ec-pop relative mx-auto max-w-[600px] sm:pb-20">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[26px] bg-white/5">
                <Image
                  src={c.image.src}
                  alt={c.image.alt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 92vw, 600px"
                  className="object-cover"
                />
              </div>

              {/* Concept business assistant: question → sources → answer */}
              <div
                aria-hidden="true"
                className="relative z-10 mx-3 -mt-16 rounded-2xl border border-navy/10 bg-white p-4 text-navy shadow-[0_40px_70px_-35px_rgba(0,0,0,0.8)] sm:absolute sm:-bottom-2 sm:left-[-16px] sm:mx-0 sm:mt-0 sm:w-[350px] lg:-left-12"
              >
                <div className="flex items-center gap-2 rounded-xl bg-mist px-3 py-2">
                  <Search size={14} className="shrink-0 text-steel" />
                  <p key={s.q} className="ec-rise truncate text-[12.5px] font-semibold">
                    {s.q}
                  </p>
                </div>

                <div className="mt-3 h-[150px]">
                  {phase === 0 ? (
                    <p className="flex items-center gap-2 text-[11.5px] text-steel">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-flame" /> Understanding the question…
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap gap-1.5">
                        {s.sources.map((src) => (
                          <span key={src} className="ec-rise inline-flex items-center gap-1 rounded-full bg-ice px-2 py-0.5 text-[10.5px] font-semibold text-navy">
                            <FileText size={11} /> {src}
                          </span>
                        ))}
                      </div>
                      {phase === 1 ? (
                        <p className="flex items-center gap-2 text-[11.5px] text-steel">
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-flame" /> Reading sources…
                        </p>
                      ) : (
                        <div key={`${s.q}-a`} className="ec-rise">
                          <p className="text-[12.5px] font-semibold leading-snug">{s.answer}</p>
                          {s.kind === "bars" ? (
                            <div className="mt-2.5 space-y-1.5">
                              {s.data.map(([k, v]) => (
                                <div key={k} className="flex items-center gap-2 text-[10.5px]">
                                  <span className="w-12 text-steel">{k}</span>
                                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-mist">
                                    <span className="block h-full origin-left rounded-full bg-flame transition-transform duration-700" style={{ width: `${v}%` }} />
                                  </span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <ul className="mt-2 space-y-1">
                              {s.data.map(([k, v], i) => (
                                <li key={k} className="flex items-center justify-between rounded-lg bg-mist px-2.5 py-1 text-[11px]">
                                  <span className="font-semibold">
                                    {s.kind === "rank" ? `${i + 1}. ` : ""}
                                    {k}
                                  </span>
                                  <span className={s.kind === "rank" ? "text-flame" : "text-steel"}>{v}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-navy/[0.07] pt-2 text-[10px] text-steel">
                  <span>Concept assistant · illustrative data</span>
                  <span className="flex gap-1">
                    {SCENARIOS.map((x) => (
                      <span key={x.q} className={`h-1.5 w-4 rounded-full transition-colors ${x === s ? "bg-flame" : "bg-navy/15"}`} />
                    ))}
                  </span>
                </div>
              </div>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
