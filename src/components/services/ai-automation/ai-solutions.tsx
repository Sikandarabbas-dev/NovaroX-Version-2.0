import type { CSSProperties } from "react";
import { Blocks, CircleDot, FileText, Flag, Headphones, Sparkles, Target, Workflow, Zap } from "lucide-react";
import { AI_AREAS, type AutomationArea } from "@/lib/ai-automation";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { AI_COPY } from "@/lib/copy/ai-automation";
import { copyOf } from "@/lib/copy";
import { overlay } from "@/lib/copy/plain";

type Copy = { label: string; heading: string; text: string; areas: { title: string; copy: string; flow: string[] }[] };

const ICONS: Record<AutomationArea["id"], typeof Workflow> = {
  workflow: Workflow,
  support: Headphones,
  leads: Target,
  documents: FileText,
  integrations: Blocks,
};

// Bento spans on large screens: two featured cards, then three.
const SPANS = ["lg:col-span-3", "lg:col-span-3", "lg:col-span-2", "lg:col-span-2", "md:col-span-2 lg:col-span-2"];

// Each step's role in the flow: the first starts it, the last is the outcome, steps that mention
// AI are the AI stage, and everything else is an automated action.
function stepKind(step: string, j: number, last: number) {
  if (j === 0) return { label: "Trigger", Icon: Zap };
  if (j === last) return { label: "Result", Icon: Flag };
  if (/\bAI\b/.test(step)) return { label: "AI", Icon: Sparkles };
  return { label: "Action", Icon: CircleDot };
}

// One area as a small agent card: a vertical run of the area's flow, with a data point travelling
// down the rail and each step pinging as it passes (CSS transform/opacity only; static under
// reduced motion).
function AgentFlow({ flow, dark }: { flow: string[]; dark: boolean }) {
  const last = flow.length - 1;
  const dur = 1.25 * flow.length;
  return (
    <ol
      className={`relative space-y-2.5 rounded-2xl p-4 ${dark ? "bg-white/[0.06]" : "bg-mist"}`}
      style={{ "--dur": `${dur}s` } as CSSProperties}
    >
      <span aria-hidden="true" className={`absolute bottom-[30px] left-[31px] top-[30px] w-px ${dark ? "bg-white/15" : "bg-navy/12"}`} />
      <span aria-hidden="true" className="ai-packet pointer-events-none absolute bottom-[30px] left-[28px] top-[30px] w-[7px]">
        <span className="-mt-[3.5px] block h-[7px] w-[7px] rounded-full bg-flame shadow-[0_0_0_4px_rgba(255,94,26,0.18)]" />
      </span>
      {flow.map((step, j) => {
        const { label, Icon } = stepKind(step, j, last);
        const ai = label === "AI";
        const result = j === last;
        return (
          <li key={j} className="relative flex items-center gap-3">
            <span
              className={`relative grid h-[30px] w-[30px] shrink-0 place-items-center rounded-full border ${
                result
                  ? "border-flame bg-flame text-white"
                  : ai
                    ? "border-flame/40 bg-white text-flame"
                    : dark
                      ? "border-white/20 bg-navy text-white/80"
                      : "border-navy/15 bg-white text-navy/70"
              }`}
            >
              <Icon size={14} aria-hidden="true" />
              <span
                aria-hidden="true"
                className="ai-ping absolute -inset-[5px] rounded-full ring-2 ring-flame/60"
                style={{ animationDelay: `${last ? (0.8 * dur * j) / last : 0}s` }}
              />
            </span>
            <span className="min-w-0">
              <span className={`block text-[9.5px] font-bold uppercase tracking-[0.16em] ${ai || result ? "text-flame" : dark ? "text-white/45" : "text-steel/70"}`}>
                {label}
              </span>
              <span className={`block text-[13px] font-semibold leading-snug ${dark ? "text-white" : "text-navy"}`}>{step}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function AiSolutions({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(AI_COPY["ai.solutions"], section);
  const areas = overlay(AI_AREAS, c.areas);
  return (
    <section id="solutions" className="bg-white py-24 lg:py-32">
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

        <ol className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-6 lg:gap-5">
          {areas.map((area, i) => {
            const Icon = ICONS[area.id] ?? Workflow;
            const dark = i === 0;
            return (
              <li key={area.id} className={`flex ${SPANS[i] ?? "lg:col-span-2"}`}>
                <Reveal delay={(i % 3) * 0.06} className="flex w-full">
                  <article
                    className={`group flex w-full flex-col gap-6 rounded-3xl border p-6 transition-[transform,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 sm:p-7 ${
                      dark
                        ? "border-navy bg-navy text-white shadow-[0_40px_70px_-45px_rgba(16,27,53,0.9)]"
                        : "border-navy/10 bg-white hover:border-flame/40 hover:shadow-[0_30px_60px_-40px_rgba(16,27,53,0.45)]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <span
                        className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl transition-colors duration-300 ${
                          dark ? "bg-flame text-white" : "bg-ice text-navy group-hover:bg-flame group-hover:text-white"
                        }`}
                      >
                        <Icon size={19} aria-hidden="true" />
                      </span>
                      <span className={`text-[11px] font-bold ${dark ? "text-white/50" : "text-flame"}`}>{String(i + 1).padStart(2, "0")}</span>
                    </div>
                    <div>
                      <h3 className={`text-[19px] font-bold tracking-[-0.01em] ${dark ? "text-white" : "text-navy"}`}>{area.title}</h3>
                      <p className={`mt-2 text-[14px] leading-relaxed ${dark ? "text-white/70" : "text-steel"}`}>{area.copy}</p>
                    </div>
                    <div className="mt-auto">
                      <p className="sr-only">Example flow:</p>
                      <AgentFlow flow={area.flow} dark={dark} />
                    </div>
                  </article>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
