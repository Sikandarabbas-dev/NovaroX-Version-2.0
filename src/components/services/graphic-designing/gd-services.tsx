"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { DESIGN_SERVICES } from "@/lib/graphic-design";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { GD_COPY } from "@/lib/copy/graphic-design";
import { overlay } from "@/lib/copy/plain";
import { PREVIEWS } from "./gd-art";

type Copy = {
  label: string;
  heading: string;
  text: string;
  services: { title: string; copy: string; deliverables: string[] }[];
  previewNote: string;
};

export function GdServices({ section }: { section?: object } = {}) {
  const c = { ...GD_COPY["gd.services"].defaults, ...section } as Copy;
  const services = overlay(DESIGN_SERVICES, c.services);
  const [active, setActive] = useState(0);
  const current = services[active];

  return (
    <section id="services" className="bg-white py-24 lg:py-32">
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

        <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-14">
          <ol className="lg:col-span-6">
            {services.map((s, i) => {
              const on = i === active;
              return (
                <li key={s.id} className="border-b border-navy/10 first:border-t">
                  <h3>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => setActive(i)}
                      className="group flex w-full items-baseline gap-5 pb-2 pt-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame/60"
                    >
                      <span className={`w-6 text-[11px] font-bold transition-colors ${on ? "text-flame" : "text-steel/50"}`}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={`flex-1 text-[clamp(1.15rem,1.8vw,1.5rem)] font-bold tracking-[-0.02em] transition-[color,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          on ? "translate-x-1 text-navy" : "text-navy/55 group-hover:text-navy"
                        }`}
                      >
                        {s.title}
                      </span>
                      <ArrowRight
                        size={18}
                        aria-hidden="true"
                        className={`shrink-0 self-center transition-all duration-500 ${on ? "translate-x-0 text-flame opacity-100" : "-translate-x-2 opacity-0"}`}
                      />
                    </button>
                  </h3>
                  {/* Descriptions stay in the DOM (crawlable); only the active one is expanded. */}
                  <div
                    className={`grid pl-11 transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden" inert={!on}>
                      <p className="text-[14px] leading-relaxed text-steel">{s.copy}</p>
                      <p className="mb-5 mt-3 flex flex-wrap gap-1.5">
                        {s.deliverables.map((d, di) => (
                          <span key={di} className="rounded-full bg-ice px-2.5 py-1 text-[11px] font-semibold text-navy">
                            {d}
                          </span>
                        ))}
                      </p>
                    </div>
                  </div>
                  {on ? null : <span className="block h-3" aria-hidden="true" />}
                </li>
              );
            })}
          </ol>

          {/* Preview: every sample stays mounted and cross-fades, so switching never shifts layout. */}
          <div className="lg:col-span-6">
            <div className="lg:sticky lg:top-28">
              <div aria-hidden="true" className="relative aspect-[5/4] w-full">
                {services.map((s, i) => {
                  const Preview = PREVIEWS[s.id];
                  const on = i === active;
                  return (
                    <div
                      key={s.id}
                      className={`absolute inset-0 transition-[opacity,transform,clip-path] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        on ? "z-10 opacity-100 [clip-path:inset(0_0_0_0_round_16px)]" : "opacity-0 [clip-path:inset(8%_8%_8%_8%_round_16px)]"
                      }`}
                    >
                      <Preview />
                    </div>
                  );
                })}
              </div>
              <p className="mt-3 flex items-center justify-between text-[11.5px] text-steel">
                <span>
                  <span className="font-semibold text-navy">{current.title}</span>{` ${c.previewNote}`}
                </span>
                <span>
                  {String(active + 1).padStart(2, "0")} / {String(services.length).padStart(2, "0")}
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
