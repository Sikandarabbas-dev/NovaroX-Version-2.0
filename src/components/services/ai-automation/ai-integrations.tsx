import { ArrowUpRight, Database, FileInput, Sparkles } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { AI_COPY } from "@/lib/copy/ai-automation";
import { Inline } from "@/components/page-builder/generic-sections";
import { copyOf } from "@/lib/copy";

type Copy = { label: string; heading: string; text: string; types: { title: string; copy: string }[]; note: string };

const FORM = [
  ["Full name", "Sara Khan"],
  ["Email", "sara@example.com"],
  ["Message", "Need a quote for 25 staff"],
];
const AI = [
  ["Intent", "Quote request"],
  ["Team size", "25"],
  ["Priority", "High"],
];
const CRM = [
  ["Contact", "Sara Khan"],
  ["Stage", "New lead"],
  ["Deal", "Office quote · 25 seats"],
  ["Owner", "Sales team"],
];

function Card({
  icon: Icon,
  label,
  rows,
  accent = false,
}: {
  icon: typeof Database;
  label: string;
  rows: string[][];
  accent?: boolean;
}) {
  return (
    <div className={`rounded-2xl border p-4 ${accent ? "border-flame/50 bg-flame/[0.08]" : "border-white/12 bg-white/[0.04]"}`}>
      <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-white/55">
        <Icon size={14} className={accent ? "text-flame" : "text-white/60"} />
        {label}
      </p>
      <dl className="mt-3 space-y-1.5">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-3 rounded-lg bg-white/[0.05] px-2.5 py-1.5 text-[12px]">
            <dt className="text-white/50">{k}</dt>
            <dd className="text-right font-semibold text-white">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Connector() {
  return (
    <span aria-hidden="true" className="relative mx-auto block h-8 w-px bg-white/15 lg:mx-0 lg:h-px lg:w-full">
      {/* The wrapper spans the line, so translating it by 100% carries the dot end to end. */}
      <span className="ai-travel absolute inset-0">
        <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-flame lg:left-0 lg:top-1/2" />
      </span>
    </span>
  );
}

export function AiIntegrations({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(AI_COPY["ai.integrations"], section);
  return (
    <section id="integrations" className="relative overflow-hidden bg-navy py-24 text-white lg:py-32">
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

        {/* One record moving through an integration */}
        <figure className="mt-14">
          <div className="grid items-center gap-2 lg:grid-cols-[1fr_72px_1fr_72px_1fr] lg:gap-0">
            <Card icon={FileInput} label="Website form" rows={FORM} />
            <Connector />
            <Card icon={Sparkles} label="AI structures it" rows={AI} accent />
            <Connector />
            <Card icon={Database} label="CRM record" rows={CRM} />
          </div>
          <figcaption className="mt-4 text-[11.5px] text-white/45">
            Illustrative example: one inquiry becomes a structured CRM record with no manual entry.
          </figcaption>
        </figure>

        <ul className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
          {c.types.map((t, i) => (
            <li key={i} className="bg-navy p-6">
              <h3 className="text-[15px] font-bold">{t.title}</h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/60">{t.copy}</p>
            </li>
          ))}
        </ul>

        <p className="mt-8 text-[13px] text-white/55">
          <Inline text={c.note} linkClassName="font-semibold text-white underline decoration-flame decoration-2 underline-offset-4 hover:text-flame" />{" "}
          <ArrowUpRight size={12} className="inline" aria-hidden="true" />
        </p>
      </div>
    </section>
  );
}
