"use client";

import { useState, type CSSProperties } from "react";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { GD_COPY } from "@/lib/copy/graphic-design";

// A sample identity ("yourbrand", a placeholder like the e-commerce page's yourstore.com) used
// only in this section. Every colour comes from the --b* variables so the colourway switch
// recolours all applications at once.
function Mark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill="var(--b1)" className="transition-[fill] duration-700" />
      <path d="M50 50V96A46 46 0 0 1 4 50Z" fill="var(--b2)" className="transition-[fill] duration-700" />
      <rect x="50" y="18" width="28" height="28" rx="4" fill="var(--b3)" className="transition-[fill] duration-700" />
    </svg>
  );
}

const COLOURWAYS = [
  { name: "Amber", vars: { "--b1": "#e8a33d", "--b2": "#1f3d36", "--b3": "#f6efe3", "--b4": "#c65d3b" } },
  { name: "Indigo", vars: { "--b1": "#f2c14e", "--b2": "#28306b", "--b3": "#eef0fa", "--b4": "#5b6ee1" } },
  { name: "Rose", vars: { "--b1": "#f3a6a0", "--b2": "#4a1f2c", "--b3": "#fbf0ee", "--b4": "#b4475c" } },
];

const tile = "relative overflow-hidden rounded-2xl transition-colors duration-700";

type Copy = {
  label: string;
  heading: string;
  text: string;
  colourwayLabel: string;
  note: string;
  points: { title: string; copy: string }[];
};

export function GdIdentity({ section }: { section?: object } = {}) {
  const c = { ...GD_COPY["gd.identity"].defaults, ...section } as Copy;
  const [cw, setCw] = useState(0);

  return (
    <section id="brand-identity" className="border-y border-navy/10 bg-mist py-24 lg:py-32">
      <div className="wrap">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-6">
            <p className="section-label">{c.label}</p>
            <h2 className="mt-5 text-[clamp(2rem,3.4vw,3rem)] text-navy">
              <Accented text={c.heading} />
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-6">
            <p className="text-[15px] leading-relaxed text-steel">{c.text}</p>
          </Reveal>
        </div>
        <div className="mt-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-steel">{c.colourwayLabel}</p>
            <div role="radiogroup" aria-label="Brand colourway" className="flex gap-1.5 rounded-full border border-navy/10 bg-white p-1">
              {COLOURWAYS.map((w, i) => (
                <button
                  key={w.name}
                  type="button"
                  role="radio"
                  aria-checked={i === cw}
                  onClick={() => setCw(i)}
                  className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-[12.5px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame/60 ${
                    i === cw ? "bg-navy text-white" : "text-navy/70 hover:text-navy"
                  }`}
                >
                  <span className="h-3 w-3 rounded-full ring-1 ring-black/10" style={{ background: w.vars["--b1"] }} />
                  {w.name}
                </button>
              ))}
            </div>
          </div>

          {/* One concept brand across six applications; every colour comes from the same variables. */}
          <div
            aria-hidden="true"
            className="mt-5 grid auto-rows-[118px] grid-cols-2 gap-3 sm:auto-rows-[150px] sm:grid-cols-4 lg:auto-rows-[170px] lg:grid-cols-6"
            style={COLOURWAYS[cw].vars as CSSProperties}
          >
            {/* Storefront sign */}
            <div className={`${tile} col-span-2 row-span-2 flex flex-col bg-[var(--b2)]`}>
              <div className="flex flex-1 flex-col items-center justify-center gap-3">
                <Mark className="h-20 w-20 sm:h-24 sm:w-24" />
                <span className="text-[17px] font-extrabold lowercase tracking-[0.04em] text-[var(--b3)] transition-colors duration-700">
                  your<span className="font-medium">brand</span>
                </span>
                <span className="text-[9px] font-semibold uppercase tracking-[0.3em] text-[var(--b1)] transition-colors duration-700">Your tagline here</span>
              </div>
              <div className="flex h-7">
                {[0, 1, 2, 3, 4, 5, 6, 7].map((s) => (
                  <span key={s} className={`flex-1 transition-colors duration-700 ${s % 2 ? "bg-[var(--b3)]" : "bg-[var(--b4)]"}`} />
                ))}
              </div>
              <span className="absolute left-3 top-3 rounded-full bg-white/15 px-2 py-0.5 text-[9px] font-semibold text-white">Signage</span>
            </div>

            {/* Business card */}
            <div className={`${tile} col-span-2 flex items-center gap-4 bg-white p-4`}>
              <Mark className="h-12 w-12 shrink-0" />
              <div>
                <p className="text-[13px] font-extrabold text-[var(--b2)] transition-colors duration-700">Your Name</p>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--b4)] transition-colors duration-700">Founder</p>
                <p className="mt-1.5 text-[10px] text-steel">hello@yourbrand.example</p>
              </div>
              <span className="absolute bottom-0 right-0 h-full w-3 bg-[var(--b1)] transition-colors duration-700" />
            </div>

            {/* App icon */}
            <div className={`${tile} flex flex-col items-center justify-center gap-2 bg-[var(--b3)]`}>
              <span className="grid h-14 w-14 place-items-center rounded-[16px] bg-[var(--b2)] shadow-md transition-colors duration-700">
                <Mark className="h-9 w-9" />
              </span>
              <span className="text-[9px] font-semibold text-[var(--b2)] transition-colors duration-700">App icon</span>
            </div>

            {/* Social post */}
            <div className={`${tile} flex flex-col justify-between bg-[var(--b1)] p-3`}>
              <span className="text-[8px] font-bold uppercase tracking-[0.16em] text-[var(--b2)] transition-colors duration-700">Post</span>
              <p className="text-[15px] font-extrabold leading-tight text-[var(--b2)] transition-colors duration-700">New season, new look.</p>
            </div>

            {/* Brand guidelines: typography and colour page */}
            <div className={`${tile} col-span-2 grid grid-cols-[auto_1fr] gap-4 bg-white p-4`}>
              <div className="flex flex-col justify-between">
                <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-steel">Guidelines</span>
                <span className="text-[40px] font-extrabold leading-none text-[var(--b2)] transition-colors duration-700">Aa</span>
                <span className="text-[8.5px] font-semibold text-steel">Manrope · 800 / 500</span>
              </div>
              <div className="flex flex-col justify-between">
                <div className="space-y-1">
                  {[["H1", "w-[90%] h-2"], ["H2", "w-[70%] h-1.5"], ["Body", "w-[82%] h-1"]].map(([t, cls]) => (
                    <span key={t} className="flex items-center gap-2">
                      <span className="w-7 text-[8px] font-bold text-steel">{t}</span>
                      <span className={`block rounded-full bg-[var(--b2)]/70 transition-colors duration-700 ${cls}`} />
                    </span>
                  ))}
                </div>
                <div className="flex gap-1">
                  {["--b1", "--b2", "--b3", "--b4"].map((v) => (
                    <span key={v} className="h-4 flex-1 rounded ring-1 ring-black/5 transition-colors duration-700" style={{ background: `var(${v})` }} />
                  ))}
                </div>
              </div>
            </div>

            {/* Packaging: a box wrapped in the brand pattern, with its label */}
            <div className={`${tile} col-span-2 flex items-center justify-center gap-4 bg-[var(--b3)]`}>
              <div
                className="relative h-[72%] w-[38%] rounded-md shadow-[0_18px_30px_-18px_rgba(16,27,53,0.6)] transition-colors duration-700"
                style={{ background: "repeating-linear-gradient(135deg, var(--b4) 0 8px, var(--b1) 8px 18px)" }}
              >
                <span className="absolute inset-x-[14%] top-1/2 flex -translate-y-1/2 items-center justify-center gap-1 rounded bg-[var(--b3)] py-1.5 transition-colors duration-700">
                  <Mark className="h-4 w-4" />
                  <span className="text-[8px] font-extrabold lowercase text-[var(--b2)] transition-colors duration-700">yourbrand</span>
                </span>
              </div>
              <div className="h-[46%] w-[18%] rounded-md bg-[var(--b2)] shadow-[0_18px_30px_-18px_rgba(16,27,53,0.6)] transition-colors duration-700" />
              <span className="absolute bottom-2 right-3 text-[9px] font-semibold text-[var(--b2)] transition-colors duration-700">Packaging</span>
            </div>
          </div>
          <p className="mt-3 text-[11.5px] text-steel">{c.note}</p>
          <ul className="mt-14 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            {c.points.map((p, i) => (
              <li key={i} className="border-l-2 border-navy/10 pl-4 transition-colors hover:border-flame">
                <h3 className="text-[14.5px] font-bold text-navy">{p.title}</h3>
                <p className="mt-0.5 text-[13.5px] leading-relaxed text-steel">{p.copy}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>  );
}
