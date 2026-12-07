import { ArrowUpRight, Mail } from "lucide-react";
import { getSiteSettings } from "@/lib/cms/public";
import { InquiryCta } from "@/components/ui/inquiry-cta";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { copyOf } from "@/lib/copy";
import { CTA_COPY } from "@/lib/copy/ctas";

type Copy = { eyebrow: string; heading: string; text: string; primaryLabel: string; secondaryLabel: string };

// Abstract node network: a stylised view of connected pages, services and data.
const NODES: [number, number, number][] = [
  [60, 70, 4], [170, 40, 3], [270, 95, 5], [380, 50, 3], [470, 120, 4],
  [100, 190, 3], [220, 200, 6], [340, 180, 3], [440, 240, 4],
  [50, 300, 4], [160, 320, 3], [290, 300, 4], [400, 330, 3], [500, 300, 3],
];
const EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [1, 6], [2, 6], [6, 7], [3, 7], [7, 8], [4, 8],
  [5, 6], [5, 9], [9, 10], [6, 10], [6, 11], [10, 11], [11, 12], [7, 12], [8, 13], [12, 13],
];
const HOT = new Set([2, 6, 11]);

export async function WdFinalCta({ section }: { section?: object } = {}) {
  const { email } = (await getSiteSettings()).data.contact;
  const c = copyOf<Copy>(CTA_COPY["wd.cta"], section);
  return (
    <section id="start" className="relative isolate overflow-hidden bg-navy py-24 text-white lg:py-32">
      <svg
        aria-hidden="true"
        viewBox="0 0 560 380"
        className="pointer-events-none absolute -right-24 top-1/2 h-[120%] w-auto -translate-y-1/2 opacity-60 sm:opacity-80 lg:right-0 lg:opacity-100"
        preserveAspectRatio="xMidYMid meet"
      >
        {EDGES.map(([a, b], i) => (
          <line
            key={`${a}-${b}`}
            x1={NODES[a][0]}
            y1={NODES[a][1]}
            x2={NODES[b][0]}
            y2={NODES[b][1]}
            stroke={HOT.has(a) && HOT.has(b) ? "rgba(255,94,26,0.55)" : "rgba(234,242,255,0.14)"}
            strokeWidth="1"
            strokeDasharray="4 6"
            className="wd-dash"
            style={{ animationDelay: `${-i * 0.7}s` }}
          />
        ))}
        {NODES.map(([x, y, r], i) => (
          <g key={i}>
            {HOT.has(i) ? (
              <circle cx={x} cy={y} r={r + 9} fill="rgba(255,94,26,0.12)" className="pulse-dot" style={{ animationDelay: `${-i * 0.5}s` }} />
            ) : null}
            <circle
              cx={x}
              cy={y}
              r={r}
              fill={HOT.has(i) ? "#ff5e1a" : "#101b35"}
              stroke={HOT.has(i) ? "none" : "rgba(234,242,255,0.4)"}
            />
          </g>
        ))}
      </svg>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,#101b35_30%,rgba(16,27,53,0.35)_60%,transparent)]"
      />

      <div className="wrap relative">
        <Reveal className="max-w-2xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/45">
            <span className="text-flame">$</span>
            {` ${c.eyebrow}`}
          </p>
          <h2 className="mt-6 font-tech text-[clamp(2.6rem,5.6vw,5rem)] font-normal leading-[0.98] tracking-[-0.02em]">
            <Accented text={c.heading} className="whitespace-nowrap text-peach" />
          </h2>
          <p className="mt-6 max-w-xl text-[16px] leading-relaxed text-white/65">{c.text}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <InquiryCta className="btn-primary">
              {c.primaryLabel}
              <ArrowUpRight size={17} />
            </InquiryCta>
            <a href={`mailto:${email}?subject=Web%20development%20query`} className="btn-ghost-dark">
              {c.secondaryLabel}
              <Mail size={15} />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
