"use client";

import { useState } from "react";
import { BookOpen, Database, Globe, LayoutGrid, Plug, Sparkles, Wrench } from "lucide-react";
import { SYSTEM_NODES, type SystemNode } from "@/lib/ai-business-solutions";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { Inline } from "@/components/page-builder/generic-sections";
import { ABS_COPY } from "@/lib/copy/ai-business-solutions";
import { overlay } from "@/lib/copy/plain";

type Copy = {
  label: string;
  heading: string;
  text: string;
  hubTitle: string;
  hubText: string;
  nodes: { label: string; example: string; copy: string }[];
  connectionLabel: string;
  exampleLabel: string;
  note: string;
};

const ICONS: Record<SystemNode["id"], typeof Plug> = {
  apps: LayoutGrid,
  internal: Wrench,
  apis: Plug,
  data: Database,
  customer: Globe,
  knowledge: BookOpen,
};

// Node positions (percent of the diagram box): three systems on each side of the AI layer.
const POS: [number, number][] = [
  [13, 16],
  [13, 50],
  [13, 84],
  [87, 16],
  [87, 50],
  [87, 84],
];

export function AbsIntegration({ section }: { section?: object } = {}) {
  const c = { ...ABS_COPY["abs.integration"].defaults, ...section } as Copy;
  const nodes = overlay(SYSTEM_NODES, c.nodes);
  const [active, setActive] = useState(0);
  const node = nodes[active];

  return (
    <section id="ai-integration" className="bg-white py-24 lg:py-32">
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

        <div className="mt-12 grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-center">
          {/* Hub diagram */}
          <div className="relative rounded-[26px] border border-navy/10 bg-mist/60 p-4 sm:p-6">
            <div className="relative hidden h-[380px] lg:block">
              <svg aria-hidden="true" className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                {POS.map(([x, y], i) => (
                  <line
                    key={i}
                    x1="50"
                    y1="50"
                    x2={x}
                    y2={y}
                    vectorEffect="non-scaling-stroke"
                    strokeWidth={i === active ? 2 : 1}
                    stroke={i === active ? "#ff5e1a" : "#101b35"}
                    strokeOpacity={i === active ? 1 : 0.15}
                    className={i === active ? "ec-flow" : ""}
                  />
                ))}
              </svg>
              {nodes.map((n, i) => {
                const Icon = ICONS[n.id];
                const on = i === active;
                const [x, y] = POS[i];
                return (
                  <button
                    key={n.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setActive(i)}
                    className={`absolute flex w-[190px] -translate-x-1/2 -translate-y-1/2 items-center gap-2.5 rounded-2xl border bg-white px-3 py-2.5 text-left shadow-sm transition-[border-color,box-shadow,transform] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame/60 ${
                      on ? "scale-[1.04] border-flame shadow-[0_18px_40px_-24px_rgba(255,94,26,0.7)]" : "border-navy/10 hover:border-navy/25"
                    }`}
                    style={{ left: `${x}%`, top: `${y}%` }}
                  >
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${on ? "bg-flame text-white" : "bg-mist text-navy"}`}>
                      <Icon size={15} aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-[12.5px] font-bold leading-tight text-navy">{n.label}</span>
                      <span className="block text-[10.5px] text-steel">{n.example}</span>
                    </span>
                  </button>
                );
              })}
              <div className="absolute left-1/2 top-1/2 flex w-[170px] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2 rounded-3xl bg-navy p-5 text-center text-white shadow-[0_30px_60px_-30px_rgba(16,27,53,0.8)]">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-flame">
                  <Sparkles size={20} aria-hidden="true" />
                </span>
                <span className="text-[13px] font-bold leading-tight">{c.hubTitle}</span>
                <span className="text-[10.5px] text-white/55">{c.hubText}</span>
              </div>
            </div>

            {/* Compact layout below lg: the AI layer, then the systems as a grid */}
            <div className="lg:hidden">
              <div className="mx-auto flex max-w-[260px] items-center gap-3 rounded-2xl bg-navy p-4 text-white">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-flame">
                  <Sparkles size={18} aria-hidden="true" />
                </span>
                <span className="text-[13px] font-bold">{c.hubTitle}</span>
              </div>
              <div className="mx-auto h-5 w-px bg-navy/20" aria-hidden="true" />
              <div className="grid grid-cols-2 gap-2">
                {nodes.map((n, i) => {
                  const Icon = ICONS[n.id];
                  const on = i === active;
                  return (
                    <button
                      key={n.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setActive(i)}
                      className={`flex items-center gap-2 rounded-xl border bg-white p-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame/60 ${
                        on ? "border-flame" : "border-navy/10"
                      }`}
                    >
                      <Icon size={15} aria-hidden="true" className={on ? "shrink-0 text-flame" : "shrink-0 text-navy"} />
                      <span className="text-[12px] font-bold leading-tight text-navy">{n.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Selected connection */}
          <div aria-live="polite">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-flame">
              {`${c.connectionLabel} `}
              {String(active + 1).padStart(2, "0")}
              {` / ${String(nodes.length).padStart(2, "0")}`}
            </p>
            <h3 key={node.id} className="ec-rise mt-3 text-[24px] font-bold leading-snug text-navy">
              {node.label}
            </h3>
            <p key={`${node.id}-c`} className="ec-rise mt-2 text-[15px] leading-relaxed text-steel">
              {node.copy}
            </p>
            <p className="mt-4 inline-flex rounded-full bg-ice px-3 py-1 text-[12px] font-semibold text-navy">
              {`${c.exampleLabel} `}
              {node.example}
            </p>

            <div className="mt-8 border-t border-navy/10 pt-6 text-[13.5px] leading-relaxed text-steel">
              <Inline text={c.note} linkClassName="font-semibold text-navy underline decoration-flame decoration-2 underline-offset-4 hover:text-flame" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
