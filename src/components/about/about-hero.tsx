import { ArrowDown, ArrowUpRight } from "lucide-react";
import { InquiryCta } from "@/components/ui/inquiry-cta";
import { siteConfig } from "@/lib/site-config";
import { Accented } from "@/components/page-builder/accent";
import { copyOf } from "@/lib/copy";
import { HERO_COPY } from "@/lib/copy/heroes";

const FACTS = [
  { label: "Established", value: String(siteConfig.founded) },
  { label: "Based in", value: siteConfig.address.line },
  { label: "Working with", value: "Clients worldwide" },
  { label: "Disciplines", value: "Six services, one team" },
];

type Copy = { eyebrow: string; heading: string; text: string; primaryLabel: string; secondaryLabel: string };

// Static, restrained background: a soft light from the top-right and a faint masked grid.
export function AboutHero({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(HERO_COPY["about.hero"], section);
  return (
    <section className="relative isolate overflow-hidden bg-navy text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_55%_60%_at_85%_0%,rgba(150,185,255,0.18),transparent_70%),radial-gradient(ellipse_40%_45%_at_0%_100%,rgba(255,94,26,0.08),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="bg-grid pointer-events-none absolute inset-0 -z-10 opacity-60 [mask-image:linear-gradient(115deg,transparent_35%,black_80%)]"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 600 600"
        className="pointer-events-none absolute -right-24 top-24 -z-10 hidden h-[560px] w-[560px] text-white/[0.07] lg:block"
        fill="none"
        stroke="currentColor"
      >
        <circle cx="300" cy="300" r="290" />
        <circle cx="300" cy="300" r="210" />
        <circle cx="300" cy="300" r="130" />
        <path d="M10 300h580M300 10v580" strokeDasharray="2 8" />
      </svg>

      <div className="wrap pb-16 pt-36 sm:pt-40 lg:pb-20 lg:pt-44">
        <p className="dm-rise section-label !text-white/55">{c.eyebrow}</p>
        <h1
          className="dm-rise mt-6 max-w-[16ch] text-[clamp(2.6rem,6vw,5.2rem)] font-bold leading-[1.02] tracking-[-0.045em]"
          style={{ animationDelay: "0.05s" }}
        >
          <Accented text={c.heading} as="span" className="text-flame" />
        </h1>

        <div className="dm-rise mt-8 grid gap-8 lg:grid-cols-12 lg:items-end" style={{ animationDelay: "0.1s" }}>
          <p className="max-w-2xl text-[17px] leading-[1.75] text-white/70 lg:col-span-7">{c.text}</p>
          <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
            <a href="#team" className="btn-ghost-dark group">
              {c.secondaryLabel}
              <ArrowDown size={16} className="transition-transform duration-300 group-hover:translate-y-0.5" />
            </a>
            <InquiryCta className="btn-primary">
              {c.primaryLabel}
              <ArrowUpRight size={17} />
            </InquiryCta>
          </div>
        </div>

        <dl className="dm-rise mt-14 grid grid-cols-2 border-t border-white/12 lg:grid-cols-4" style={{ animationDelay: "0.15s" }}>
          {FACTS.map((fact, i) => (
            <div
              key={fact.label}
              className={`py-6 pr-4 ${i % 2 === 1 ? "pl-4 sm:pl-6" : ""} ${i > 0 ? "lg:border-l lg:border-white/12 lg:pl-6" : ""} ${
                i % 2 === 1 ? "border-l border-white/12" : ""
              } ${i > 1 ? "border-t border-white/12 lg:border-t-0" : ""}`}
            >
              <dt className="text-[12px] font-medium uppercase tracking-[0.16em] text-white/45">{fact.label}</dt>
              <dd className="mt-2 text-[17px] font-semibold tracking-[-0.01em] text-white">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
