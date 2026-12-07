import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { INDUSTRY_PROFILES, SERVICE_LINKS, type IndustryProfile } from "@/lib/industries";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { copyOf } from "@/lib/copy";
import { INDUSTRIES_COPY } from "@/lib/copy/industries";

// Asymmetric editorial layout on large screens: column span and vertical offset per card.
const LAYOUT = [
  "lg:col-span-7",
  "lg:col-span-5 lg:mt-28",
  "lg:col-span-4",
  "lg:col-span-4 lg:mt-20",
  "lg:col-span-4 lg:mt-40",
  "lg:col-span-5",
  "lg:col-span-7 lg:mt-24",
  "lg:col-span-6",
  "lg:col-span-6 lg:mt-20",
];

const SIZES = {
  wide: "(max-width: 768px) 92vw, (max-width: 1024px) 46vw, 720px",
  tall: "(max-width: 768px) 92vw, (max-width: 1024px) 46vw, 520px",
};

type Copy = { label: string; heading: string; text: string; opportunitiesLabel: string; startLabel: string };

export function IndGrid({ section, profiles = INDUSTRY_PROFILES }: { section?: object; profiles?: IndustryProfile[] } = {}) {
  const c = copyOf<Copy>(INDUSTRIES_COPY["ind.grid"], section);
  return (
    <section id="industries" className="bg-white pb-24 pt-10 lg:pb-36 lg:pt-16">
      <div className="wrap">
        <div className="grid gap-8 border-t border-navy/10 pt-14 lg:grid-cols-12 lg:pt-20">
          <Reveal className="lg:col-span-6">
            <p className="section-label">{c.label}</p>
            <h2 className="mt-5 text-[clamp(2.2rem,4.4vw,3.8rem)] font-bold leading-[1.02] tracking-[-0.04em] text-navy">
              <Accented text={c.heading} as="span" className="text-flame" />
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-5 lg:col-start-8 lg:self-end">
            <p className="text-[15.5px] leading-relaxed text-steel">{c.text}</p>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-x-8 gap-y-16 md:grid-cols-2 lg:mt-20 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-20">
          {profiles.map((ind, i) => (
            <article key={ind.id} id={`industry-${ind.id}`} aria-labelledby={`industry-${ind.id}-title`} className={`group/card scroll-mt-28 ${LAYOUT[i]}`}>
              <Reveal y={36} className="group">
                <div
                  className={`relative overflow-hidden rounded-[24px] bg-mist transition-[clip-path] duration-[1.1s] ease-[cubic-bezier(0.16,1,0.3,1)] [clip-path:inset(14%_0_0_0_round_24px)] group-data-[revealed=true]:[clip-path:inset(0_0_0_0_round_24px)] motion-reduce:[clip-path:none] ${
                    ind.shape === "wide" ? "aspect-[4/3] lg:aspect-[3/2]" : "aspect-[4/3] lg:aspect-[4/5]"
                  }`}
                >
                  <Image
                    src={ind.image}
                    alt={ind.alt}
                    fill
                    sizes={SIZES[ind.shape]}
                    className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/card:scale-[1.04] motion-reduce:transition-none"
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold tabular-nums text-navy backdrop-blur-sm">
                    {String(i + 1).padStart(2, "0")} / {String(profiles.length).padStart(2, "0")}
                  </span>
                </div>

                <h3 id={`industry-${ind.id}-title`} className="mt-6 text-[22px] font-bold leading-tight tracking-[-0.02em] text-navy sm:text-[24px]">
                  {ind.name}
                </h3>
                <p className="mt-2 max-w-md text-[14.5px] leading-relaxed text-steel">{ind.summary}</p>

                <div className="mt-5 grid gap-5 border-t border-navy/10 pt-5 sm:grid-cols-2">
                  <div>
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-steel/70">{c.opportunitiesLabel}</p>
                    <ul className="mt-2.5 space-y-1.5">
                      {ind.opportunities.map((o, oi) => (
                        <li key={oi} className="flex gap-2.5 text-[13.5px] leading-snug text-navy">
                          <span aria-hidden="true" className="mt-[0.55em] h-px w-3 shrink-0 bg-flame" />
                          {o}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-steel/70">{c.startLabel}</p>
                    <ul className="mt-2.5 space-y-1.5">
                      {ind.services.map((key) => (
                        <li key={key}>
                          <Link
                            href={SERVICE_LINKS[key].href}
                            className="group/link text-[13.5px] font-semibold leading-snug text-navy transition-colors hover:text-flame"
                          >
                            {SERVICE_LINKS[key].label}
                            <ArrowRight size={13} aria-hidden="true" className="ml-1.5 inline-block align-[-2px] transition-transform group-hover/link:translate-x-0.5" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Reveal>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
