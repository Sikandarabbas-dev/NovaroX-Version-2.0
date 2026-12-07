"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { INDUSTRY_PROFILES, SERVICE_LINKS, SERVICE_ORDER, type IndustryProfile, type ServiceKey } from "@/lib/industries";
import { Accented } from "@/components/page-builder/accent";
import { INDUSTRIES_COPY } from "@/lib/copy/industries";

type Copy = {
  label: string;
  heading: string;
  text: string;
  practiceLabel: string;
  countText: string;
  linkPrefix: string;
  tableLabel: string;
  typicalLabel: string;
  note: string;
  services: { key: ServiceKey; applied: string }[];
};

// Industry × service map. Choosing a service highlights its column, the industries where it is a
// typical starting point, and how that service is applied across sectors.
export function IndSolutionMap({ section, profiles = INDUSTRY_PROFILES }: { section?: object; profiles?: IndustryProfile[] } = {}) {
  const c = { ...INDUSTRIES_COPY["ind.solutions"].defaults, ...section } as Copy;
  const [active, setActive] = useState<ServiceKey>("wd");
  const svc = SERVICE_LINKS[active];
  const applied = c.services.find((s) => s.key === active)?.applied ?? svc.applied;
  const matching = profiles.filter((ind) => ind.services.includes(active));
  const countText = c.countText.replace("{count}", String(matching.length)).replace("{total}", String(profiles.length));

  return (
    <section id="solutions" className="bg-ice/60 py-24 lg:py-32">
      <div className="wrap">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="section-label">{c.label}</p>
            <h2 className="mt-5 text-[clamp(2.1rem,4vw,3.4rem)] font-bold leading-[1.04] tracking-[-0.04em] text-navy [&_em]:not-italic [&_em]:text-flame">
              <Accented text={c.heading} />
            </h2>
          </div>
          <p className="text-[15px] leading-relaxed text-steel lg:col-span-5">{c.text}</p>
        </div>

        <div role="group" aria-label="Choose a service" className="mt-12 flex flex-wrap gap-2">
          {SERVICE_ORDER.map((key) => {
            const on = key === active;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={on}
                aria-controls="solution-map-detail solution-map-table"
                onClick={() => setActive(key)}
                className={`rounded-full border px-4 py-2 text-[13px] font-semibold transition-colors ${
                  on ? "border-navy bg-navy text-white" : "border-navy/15 bg-white text-navy hover:border-navy/40"
                }`}
              >
                {SERVICE_LINKS[key].label}
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div id="solution-map-detail" aria-live="polite" className="rounded-[24px] bg-navy p-7 text-white lg:col-span-4 lg:p-8">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-white/45">{c.practiceLabel}</p>
            <h3 key={active} className="ec-rise mt-3 text-[24px] font-bold tracking-[-0.02em]">
              {svc.label}
            </h3>
            <p key={`${active}-copy`} className="ec-rise mt-3 text-[14.5px] leading-relaxed text-white/70">
              {applied}
            </p>
            <p className="mt-6 text-[12.5px] text-white/50">{countText}</p>
            <Link
              href={svc.href}
              className="mt-6 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-white underline decoration-flame decoration-2 underline-offset-[6px] hover:text-flame"
            >
              {`${c.linkPrefix} `}
              {svc.label}
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {/* Matrix (tablet and up) */}
          <div className="hidden overflow-hidden rounded-[24px] border border-navy/10 bg-white md:block lg:col-span-8">
            <table id="solution-map-table" className="w-full border-collapse text-left">
              <caption className="sr-only">Typical starting services for each industry</caption>
              <thead>
                <tr className="border-b border-navy/10">
                  <th scope="col" className="px-5 py-4 text-[11px] font-bold uppercase tracking-[0.16em] text-steel/70">
                    {c.tableLabel}
                  </th>
                  {SERVICE_ORDER.map((key) => (
                    <th
                      key={key}
                      scope="col"
                      className={`px-2 py-4 text-center text-[11.5px] font-bold transition-colors ${
                        key === active ? "bg-ice text-navy" : "text-steel/70"
                      }`}
                    >
                      {SERVICE_LINKS[key].short}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {profiles.map((ind) => {
                  const rowOn = ind.services.includes(active);
                  return (
                    <tr key={ind.id} className="border-b border-navy/[0.06] last:border-0">
                      <th
                        scope="row"
                        className={`px-5 py-3 text-[13.5px] transition-colors ${rowOn ? "font-bold text-navy" : "font-medium text-steel/70"}`}
                      >
                        {ind.name}
                      </th>
                      {SERVICE_ORDER.map((key) => {
                        const has = ind.services.includes(key);
                        const col = key === active;
                        return (
                          <td key={key} className={`px-2 py-3 text-center transition-colors ${col ? "bg-ice" : ""}`}>
                            {has ? (
                              <span
                                className={`inline-block h-2.5 w-2.5 rounded-full transition-[background-color,transform] duration-300 ${
                                  col ? "scale-125 bg-flame" : "bg-navy/25"
                                }`}
                              >
                                <span className="sr-only">Yes</span>
                              </span>
                            ) : (
                              <span className="sr-only">No</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Compact list (mobile) */}
          <div className="rounded-[24px] border border-navy/10 bg-white p-6 md:hidden">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-steel/70">{c.typicalLabel}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {matching.map((ind) => (
                <li key={ind.id} className="rounded-full bg-ice px-3 py-1.5 text-[12.5px] font-semibold text-navy">
                  {ind.name}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="mt-5 text-[12.5px] text-steel/80">{c.note}</p>
      </div>
    </section>
  );
}
