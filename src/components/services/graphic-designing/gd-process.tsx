import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { GD_COPY } from "@/lib/copy/graphic-design";
import { copyOf } from "@/lib/copy";

type Copy = { label: string; heading: string; text: string; stepLabel: string; steps: { title: string; copy: string }[] };

// One concept logo (a leaf mark for a sample plant shop) evolving across five artboards — the
// process told through the work itself. Its palette is local to this section.
const G1 = "#2f7d5b";
const G2 = "#173b2c";
const G3 = "#f1f6ee";
const G4 = "#e9a23b";

function LeafMark({ className = "", light = false }: { className?: string; light?: boolean }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <path d="M18 82C18 44 44 18 82 18c0 38-26 64-64 64Z" fill={light ? G3 : G1} />
      <path d="M22 78 62 38" stroke={light ? G2 : "#fff"} strokeWidth="6" strokeLinecap="round" />
      <circle cx="70" cy="30" r="6" fill={G4} />
    </svg>
  );
}
function Artboard({ step }: { step: number }) {
  switch (step) {
    case 0:
      return (
        <div className="flex h-full flex-col justify-center gap-2 bg-[#fffdf7] p-4">
          {["Who: plant lovers, 25–45", "Feel: calm, natural", "Use: shopfront + social", "Avoid: clichéd leaf clip-art"].map((l) => (
            <p key={l} className="border-b border-dashed border-navy/15 pb-1 text-[10.5px] font-medium text-navy/75">
              {l}
            </p>
          ))}
        </div>
      );
    case 1:
      return (
        <div className="grid h-full grid-cols-2 grid-rows-2 gap-1.5 bg-white p-2.5">
          <span className="rounded-md" style={{ background: G1 }} />
          <span className="rounded-md" style={{ background: "repeating-linear-gradient(90deg, #c9d8c0 0 3px, #e6eee0 3px 7px)" }} />
          <span className="rounded-md" style={{ background: G4 }} />
          <span className="flex items-end rounded-md p-1.5 text-[16px] font-extrabold leading-none" style={{ background: G3, color: G2 }}>Aa</span>
        </div>
      );
    case 2:
      return (
        <div className="grid h-full grid-cols-2 place-items-center gap-2 bg-white p-3">
          <svg viewBox="0 0 60 60" className="h-12 w-12" aria-hidden="true">
            <path d="M30 10v40M30 30c-8-2-14-8-14-16 8 0 14 6 14 16Zm0 6c8-2 14-8 14-16-8 0-14 6-14 16Z" fill="none" stroke="#9aa3b5" strokeWidth="3" strokeLinejoin="round" />
          </svg>
          <svg viewBox="0 0 60 60" className="h-12 w-12" aria-hidden="true">
            <rect x="12" y="12" width="36" height="36" rx="8" fill="none" stroke="#9aa3b5" strokeWidth="3" />
            <path d="M22 38c0-8 6-14 16-14 0 8-6 14-16 14Z" fill="none" stroke="#9aa3b5" strokeWidth="3" />
          </svg>
          <svg viewBox="0 0 60 60" className="h-12 w-12" aria-hidden="true">
            <path d="M12 48c0-20 16-36 36-36 0 20-16 36-36 36Z" fill="none" stroke="#ff5e1a" strokeWidth="3" />
            <path d="M14 46 34 26" stroke="#ff5e1a" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <svg viewBox="0 0 60 60" className="h-12 w-12" aria-hidden="true">
            <path d="M14 46 L30 14 L46 46 Z" fill="none" stroke="#9aa3b5" strokeWidth="3" strokeLinejoin="round" />
          </svg>
        </div>
      );
    case 3:
      return (
        <div className="relative grid h-full place-items-center bg-white">
          <svg viewBox="0 0 100 100" className="absolute h-[86%] w-[86%]" aria-hidden="true">
            <circle cx="50" cy="50" r="46" fill="none" stroke="#ff5e1a" strokeOpacity="0.5" strokeDasharray="2 3" />
            <line x1="0" y1="48" x2="100" y2="48" stroke="#101b35" strokeOpacity="0.12" />
            <line x1="50" y1="0" x2="50" y2="100" stroke="#101b35" strokeOpacity="0.12" />
          </svg>
          <LeafMark className="h-[58%] w-[58%]" />
          <span className="absolute right-2 top-2 rounded bg-flame px-1 py-0.5 text-[8px] font-bold text-white">stroke 9 → 8</span>
        </div>
      );
    default:
      return (
        <div className="flex h-full flex-col items-center justify-center gap-3 p-3" style={{ background: G2 }}>
          <LeafMark light className="h-14 w-14" />
          <div className="flex gap-1">
            {["SVG", "PNG", "PDF"].map((f) => (
              <span key={f} className="rounded bg-white/15 px-1.5 py-0.5 text-[9px] font-bold text-white">
                {f}
              </span>
            ))}
          </div>
        </div>
      );
  }
}

export function GdProcess({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(GD_COPY["gd.process"], section);
  return (
    <section id="process" className="bg-white py-24 lg:py-32">
      <div className="wrap">
        <div className="mx-auto max-w-2xl text-center">
          <Reveal>
            <p className="section-label justify-center">{c.label}</p>
            <h2 className="mt-5 text-[clamp(2rem,3.6vw,3.2rem)] text-navy">
              <Accented text={c.heading} />
            </h2>
            <p className="mt-5 text-[15px] leading-relaxed text-steel">{c.text}</p>
          </Reveal>
        </div>

        <ol className="relative mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-5">
          <span aria-hidden="true" className="absolute left-[10%] right-[10%] top-[104px] hidden h-px bg-navy/12 lg:block" />
          {c.steps.map((s, i) => {
            return (
              <li key={i} className="relative">
                <Reveal delay={i * 0.08}>
                  <div
                    aria-hidden="true"
                    className={`relative mx-auto aspect-square w-full max-w-[220px] overflow-hidden rounded-2xl border shadow-[0_24px_40px_-32px_rgba(16,27,53,0.6)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 ${
                      i === c.steps.length - 1 ? "border-flame/50" : "border-navy/10"
                    }`}
                  >
                    <Artboard step={i} />
                  </div>
                  <div className="mx-auto mt-5 max-w-[240px] text-center">
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-flame">
                      {`${c.stepLabel} `}{i + 1}
                    </p>
                    <h3 className="mt-2 text-[17px] font-bold text-navy">{s.title}</h3>
                    <p className="mt-1.5 text-[13.5px] leading-relaxed text-steel">{s.copy}</p>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
