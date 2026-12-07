import { BarChart3, Boxes, FileText, LayoutPanelLeft, MessagesSquare, Search, ShoppingBag, Sparkles } from "lucide-react";
import { SOLUTION_AREAS, type SolutionArea } from "@/lib/ai-business-solutions";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { ABS_COPY } from "@/lib/copy/ai-business-solutions";
import { copyOf } from "@/lib/copy";
import { overlay } from "@/lib/copy/plain";

type Copy = { label: string; heading: string; text: string; areas: { title: string; copy: string }[]; note: string };

const ICONS = { apps: LayoutPanelLeft, data: BarChart3, assistants: MessagesSquare, cx: ShoppingBag, integration: Boxes };

// Small concept demos; the sparkline draws itself when its tile is revealed.
function Demo({ id }: { id: SolutionArea["id"] }) {
  switch (id) {
    case "apps":
      return (
        <div className="flex h-full overflow-hidden rounded-xl border border-navy/10 bg-white">
          <div className="hidden w-[26%] space-y-1.5 border-r border-navy/[0.07] bg-mist/70 p-2.5 sm:block">
            {["Clients", "Projects", "Documents", "Reports"].map((n, i) => (
              <p key={n} className={`rounded-md px-2 py-1 text-[10px] font-semibold ${i === 2 ? "bg-white text-navy shadow-sm" : "text-navy/50"}`}>
                {n}
              </p>
            ))}
          </div>
          <div className="flex-1 space-y-2 p-3">
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-navy">
              <FileText size={12} /> Project brief — Riverside site
            </p>
            <div className="rounded-lg border border-flame/30 bg-flame/[0.05] p-2.5">
              <p className="flex items-center gap-1 text-[9.5px] font-bold uppercase tracking-[0.12em] text-flame">
                <Sparkles size={11} /> AI summary
              </p>
              <p className="mt-1 text-[11px] leading-snug text-navy">
                Scope confirmed for phase 1. Two open risks: permit timing and a revised budget line.
              </p>
            </div>
            {[92, 80, 86].map((w) => (
              <span key={w} className="block h-1.5 rounded-full bg-navy/[0.07]" style={{ width: `${w}%` }} />
            ))}
          </div>
        </div>
      );
    case "data":
      return (
        <div className="flex h-full flex-col justify-between rounded-xl border border-navy/10 bg-white p-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-steel">Weekly orders</p>
          <svg viewBox="0 0 200 70" className="h-20 w-full" aria-hidden="true">
            <path
              d="M0 55 L25 48 L50 52 L75 36 L100 40 L125 22 L150 30 L175 14 L200 18"
              fill="none"
              stroke="#ff5e1a"
              strokeWidth="2.5"
              strokeLinejoin="round"
              className="[stroke-dasharray:320] [stroke-dashoffset:320] transition-[stroke-dashoffset] duration-[1600ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-data-[revealed=true]:[stroke-dashoffset:0] motion-reduce:[stroke-dashoffset:0]"
            />
            <circle cx="175" cy="14" r="4" fill="#ff5e1a" />
          </svg>
          <p className="text-[11px] leading-snug text-navy">
            <span className="font-bold">AI note:</span> orders rose for 3 straight weeks — mostly repeat customers.
          </p>
        </div>
      );
    case "assistants":
      return (
        <div className="flex h-full flex-col justify-center gap-2 rounded-xl border border-navy/10 bg-white p-3">
          <p className="self-end rounded-2xl rounded-br-md bg-navy px-3 py-1.5 text-[11px] text-white">How many leave days do new staff get?</p>
          <div className="self-start rounded-2xl rounded-bl-md border border-navy/10 bg-mist px-3 py-1.5 text-[11px] text-navy">
            New staff get 18 days a year, pro-rated in the first year.
            <span className="mt-1 flex items-center gap-1 text-[9.5px] font-semibold text-flame">
              <FileText size={10} /> HR policy, section 4.2
            </span>
          </div>
        </div>
      );
    case "cx":
      return (
        <div className="flex h-full flex-col justify-center rounded-xl border border-navy/10 bg-white p-3">
          <p className="flex items-center gap-2 rounded-lg border border-navy/15 px-2.5 py-1.5 text-[11px] text-navy">
            <Search size={12} className="text-steel" /> something for a small balcony
          </p>
          <ul className="mt-1.5 space-y-1 rounded-lg bg-mist p-1.5">
            {["Folding bistro set", "Vertical herb planter", "Solar string lights"].map((r, i) => (
              <li key={r} className={`rounded-md px-2 py-1 text-[10.5px] font-semibold ${i === 0 ? "bg-white text-navy shadow-sm" : "text-navy/60"}`}>
                {r}
              </li>
            ))}
          </ul>
        </div>
      );
    default:
      return (
        <div className="relative flex h-full items-center justify-center rounded-xl border border-navy/10 bg-white">
          <svg viewBox="0 0 200 110" className="absolute inset-0 h-full w-full" aria-hidden="true">
            {[[30, 22], [170, 22], [30, 88], [170, 88]].map(([x, y]) => (
              <line key={`${x}-${y}`} x1="100" y1="55" x2={x} y2={y} stroke="#101b35" strokeOpacity="0.15" strokeDasharray="3 4" />
            ))}
          </svg>
          {[["CRM", "left-[6%] top-[8%]"], ["ERP", "right-[6%] top-[8%]"], ["Docs", "bottom-[8%] left-[6%]"], ["Data", "bottom-[8%] right-[6%]"]].map(([l, pos]) => (
            <span key={l} className={`absolute rounded-md border border-navy/10 bg-mist px-2 py-0.5 text-[10px] font-bold text-navy ${pos}`}>
              {l}
            </span>
          ))}
          <span className="relative grid h-11 w-11 place-items-center rounded-xl bg-flame text-white shadow-lg">
            <Sparkles size={18} />
          </span>
        </div>
      );
  }
}

const SPANS: Record<SolutionArea["id"], string> = {
  apps: "lg:col-span-4",
  data: "lg:col-span-2",
  assistants: "lg:col-span-2",
  cx: "lg:col-span-2",
  integration: "lg:col-span-2",
};

export function AbsSolutions({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(ABS_COPY["abs.solutions"], section);
  const areas = overlay(SOLUTION_AREAS, c.areas);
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

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {areas.map((a, i) => {
            const Icon = ICONS[a.id];
            return (
              <Reveal
                key={a.id}
                delay={(i % 3) * 0.06}
                className={`group flex flex-col rounded-[22px] border border-navy/10 bg-mist/60 p-4 transition-colors duration-500 hover:border-navy/20 hover:bg-mist ${SPANS[a.id]} ${i === 0 ? "sm:col-span-2" : ""}`}
              >
                <div aria-hidden="true" className={i === 0 ? "h-[190px]" : "h-[150px]"}>
                  <Demo id={a.id} />
                </div>
                <div className="mt-4 flex items-start gap-3 px-1 pb-1">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-navy text-white">
                    <Icon size={16} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-[16px] font-bold leading-snug text-navy">{a.title}</h3>
                    <p className="mt-1 text-[13.5px] leading-relaxed text-steel">{a.copy}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
        <p className="mt-4 text-[11.5px] text-steel">{c.note}</p>
      </div>
    </section>
  );
}
