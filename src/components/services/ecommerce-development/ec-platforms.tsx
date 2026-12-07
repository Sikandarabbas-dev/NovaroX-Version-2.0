"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { Check, Info } from "lucide-react";
import { EC_PLATFORMS } from "@/lib/ecommerce-development";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { EC_COPY } from "@/lib/copy/ecommerce-development";
import { overlay } from "@/lib/copy/plain";

type Copy = {
  label: string;
  heading: string;
  text: string;
  platforms: { label: string; title: string; summary: string; bestFor: string[]; considerations: string[] }[];
  diagramLabel: string;
  fitLabel: string;
  considerationsLabel: string;
  note: string;
};

// Who looks after each layer of the diagram.
const OWNERS: Record<string, string[]> = {
  shopify: ["Designed & built by NovaroX", "Hosted & maintained by Shopify", "Shopify + your payment provider", "Run by your team"],
  custom: ["Designed & built by NovaroX", "Built by NovaroX", "Commerce platform or custom", "Connected by NovaroX"],
};

export function EcPlatforms({ section }: { section?: object } = {}) {
  const c = { ...EC_COPY["ec.platforms"].defaults, ...section } as Copy;
  const platforms = overlay(EC_PLATFORMS, c.platforms);
  const [active, setActive] = useState(0);
  const baseId = useId();
  const platform = platforms[active];

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (active + (e.key === "ArrowRight" ? 1 : -1) + EC_PLATFORMS.length) % EC_PLATFORMS.length;
    setActive(next);
    document.getElementById(`${baseId}-tab-${next}`)?.focus();
  };

  return (
    <section id="platforms" className="bg-navy py-24 text-white lg:py-32">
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

        <div role="tablist" aria-label="E-commerce platform" className="mt-12 inline-flex rounded-full border border-white/12 bg-white/[0.04] p-1">
          {platforms.map((p, i) => (
            <button
              key={p.id}
              id={`${baseId}-tab-${i}`}
              role="tab"
              type="button"
              aria-selected={i === active}
              aria-controls={`${baseId}-panel`}
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              onKeyDown={onKey}
              className={`rounded-full px-5 py-2 text-[13px] font-semibold transition-colors ${
                i === active ? "bg-white text-navy" : "text-white/65 hover:text-white"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div
          id={`${baseId}-panel`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${active}`}
          className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-14"
        >
          {/* Architecture */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 sm:p-7">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-white/40">
                {c.diagramLabel}
              </p>
              <ol key={platform.id} className="relative mt-6 space-y-3">
                <span aria-hidden="true" className="absolute bottom-6 left-[19px] top-6 w-px bg-white/10">
                  <svg className="absolute inset-0 h-full w-px overflow-visible" preserveAspectRatio="none">
                    <line x1="0.5" y1="0" x2="0.5" y2="100%" stroke="#ff5e1a" strokeWidth="1.5" className="ec-flow" />
                  </svg>
                </span>
                {platform.layers.map((layer, i) => (
                  <li
                    key={layer.label}
                    className="ec-toast relative flex items-center gap-4 rounded-2xl border border-white/10 bg-[#0c1730] p-3.5 pl-3"
                    style={{ animationDelay: `${i * 0.08}s` }}
                  >
                    <span className="relative z-10 grid h-[30px] w-[30px] shrink-0 place-items-center rounded-full border border-white/15 bg-navy text-[11px] font-bold text-white/80">
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[14.5px] font-bold">{layer.label}</p>
                      <p className="text-[12.5px] text-white/55">{layer.detail}</p>
                    </div>
                    <span
                      className={`hidden shrink-0 rounded-full px-2.5 py-1 text-[10.5px] font-semibold sm:inline ${
                        OWNERS[platform.id][i].includes("NovaroX") ? "bg-flame/15 text-[#ff9a6a]" : "bg-white/[0.06] text-white/60"
                      }`}
                    >
                      {OWNERS[platform.id][i]}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Fit */}
          <div className="lg:col-span-5">
            <h3 className="text-[22px] font-bold tracking-[-0.02em]">{platform.title}</h3>
            <p className="mt-3 text-[14.5px] leading-relaxed text-white/65">{platform.summary}</p>
            <p className="mt-7 text-[11px] font-bold uppercase tracking-[0.18em] text-white/40">{c.fitLabel}</p>
            <ul className="mt-3 space-y-2">
              {platform.bestFor.map((b, bi) => (
                <li key={bi} className="flex items-start gap-2.5 text-[14px] text-white/85">
                  <Check size={15} className="mt-0.5 shrink-0 text-flame" aria-hidden="true" />
                  {b}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.18em] text-white/40">{c.considerationsLabel}</p>
            <ul className="mt-3 space-y-2">
              {platform.considerations.map((x, xi) => (
                <li key={xi} className="flex items-start gap-2.5 text-[14px] text-white/65">
                  <Info size={15} className="mt-0.5 shrink-0 text-white/40" aria-hidden="true" />
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mt-10 max-w-3xl border-t border-white/10 pt-6 text-[13.5px] leading-relaxed text-white/55">{c.note}</p>
      </div>
    </section>
  );
}
