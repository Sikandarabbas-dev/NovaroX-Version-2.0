"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronRight,
  FileInput,
  Globe2,
  Loader2,
  Mail,
  Sparkles,
  UserCheck,
  Users,
  Workflow,
} from "lucide-react";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";
import { InquiryCta } from "@/components/ui/inquiry-cta";
import { Accented } from "@/components/page-builder/accent";
import { HERO_COPY } from "@/lib/copy/heroes";

// One example automation run, shown step by step.
const RUN = [
  { icon: FileInput, kind: "Trigger", title: "New website inquiry", meta: "Contact form" },
  { icon: Sparkles, kind: "AI step", title: "Read and classify request", meta: "Quote request · high priority" },
  { icon: Users, kind: "Action", title: "Create CRM contact", meta: "Owner: Sales team" },
  { icon: UserCheck, kind: "Review", title: "Draft reply checked", meta: "Approved by a person" },
  { icon: Mail, kind: "Result", title: "Customer gets a reply", meta: "With the right next step" },
];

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

export function AiHero({ section }: { section?: object } = {}) {
  const c = { ...HERO_COPY["ai.hero"].defaults, ...section } as Copy;
  const reduce = useMountedReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduce || !visible) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 1400);
    return () => window.clearInterval(id);
  }, [reduce, visible]);

  // Steps complete one by one, then the run holds briefly and restarts.
  const cycle = RUN.length + 2;
  const done = reduce ? RUN.length : Math.min(tick % cycle, RUN.length);

  return (
    <section id="top" className="relative isolate overflow-hidden border-b border-navy/10 bg-white text-navy">
      <div className="wrap relative pb-16 pt-28 sm:pt-32 lg:pb-24 lg:pt-36">
        <nav aria-label="Breadcrumb" className="mb-8">
          <ol className="flex flex-wrap items-center gap-1.5 text-[11.5px] font-medium text-steel/75">
            <li>
              <Link href="/" className="transition-colors hover:text-navy">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight size={13} className="text-steel/40" />
            </li>
            <li>
              <Link href="/#services" className="transition-colors hover:text-navy">
                Services
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight size={13} className="text-steel/40" />
            </li>
            <li aria-current="page" className="text-navy">
              AI Automation
            </li>
          </ol>
        </nav>

        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <p className="ec-rise inline-flex items-center gap-2 rounded-full bg-ice px-3 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.18em] text-steel">
              <Workflow size={13} className="text-flame" aria-hidden="true" />
              {c.eyebrow}
            </p>

            <h1 className="ec-rise mt-6 text-[clamp(2.2rem,4.2vw,3.6rem)] text-navy" style={{ animationDelay: "0.05s" }}>
              <Accented text={c.heading} />
            </h1>

            <p className="ec-rise mt-6 max-w-xl text-[15.5px] leading-relaxed text-steel" style={{ animationDelay: "0.1s" }}>
              {c.text}
            </p>

            <div className="ec-rise mt-8 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: "0.15s" }}>
              <InquiryCta className="btn-primary">
                {c.primaryLabel}
                <ArrowUpRight size={17} />
              </InquiryCta>
              <Link href={c.secondaryHref} className="btn-ghost-light">
                {c.secondaryLabel}
              </Link>
            </div>

            <p className="mt-10 flex items-start gap-2 border-t border-navy/10 pt-6 text-[12.5px] leading-relaxed text-steel">
              <Globe2 size={15} className="mt-0.5 shrink-0 text-flame" aria-hidden="true" />
              {c.location}
            </p>
          </div>

          <div ref={ref} className="relative lg:col-span-6">
            <figure className="ec-pop relative mx-auto max-w-[600px] sm:pb-16">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[26px] bg-mist">
                <Image
                  src={c.image.src}
                  alt={c.image.alt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 92vw, 600px"
                  className="object-cover"
                />
              </div>

              {/* Example automation run */}
              <div
                aria-hidden="true"
                className="relative z-10 mx-3 -mt-14 rounded-2xl border border-navy/10 bg-white/95 p-4 shadow-[0_30px_60px_-30px_rgba(16,27,53,0.55)] backdrop-blur sm:absolute sm:-bottom-2 sm:right-[-12px] sm:mx-0 sm:mt-0 sm:w-[330px] lg:-left-10 lg:right-auto"
              >
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-steel">Example run</p>
                  <p className="text-[11px] font-semibold text-navy/60">
                    {done}/{RUN.length} steps
                  </p>
                </div>
                <ol className="mt-3 space-y-1.5">
                  {RUN.map((step, i) => {
                    const state = i < done ? "done" : i === done ? "running" : "queued";
                    const Icon = step.icon;
                    return (
                      <li
                        key={step.title}
                        className={`flex items-center gap-3 rounded-xl px-2.5 py-2 transition-colors duration-500 ${
                          state === "running" ? "bg-flame/[0.07]" : ""
                        }`}
                      >
                        <span
                          className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg transition-colors duration-500 ${
                            state === "done" ? "bg-navy text-white" : state === "running" ? "bg-flame text-white" : "bg-mist text-navy/40"
                          }`}
                        >
                          <Icon size={14} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className={`block text-[12.5px] font-semibold ${state === "queued" ? "text-navy/45" : "text-navy"}`}>
                            {step.title}
                          </span>
                          <span className="block truncate text-[11px] text-steel">
                            {step.kind} · {step.meta}
                          </span>
                        </span>
                        <span className="shrink-0">
                          {state === "done" ? (
                            <Check size={15} className="text-[#2f8a4c]" />
                          ) : state === "running" ? (
                            <Loader2 size={15} className="animate-spin text-flame" />
                          ) : (
                            <span className="block h-2 w-2 rounded-full bg-navy/15" />
                          )}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </div>
              <figcaption className="sr-only">
                Photo of two colleagues at a laptop, with an illustrative automation run: a website
                inquiry is classified by AI, added to the CRM, reviewed by a person and answered.
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
