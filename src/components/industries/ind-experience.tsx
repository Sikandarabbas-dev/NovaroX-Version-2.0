import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CLIENT_LOGOS } from "@/lib/content";
import { SECTOR_EXPERIENCE } from "@/lib/industries";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { copyOf } from "@/lib/copy";
import { INDUSTRIES_COPY } from "@/lib/copy/industries";

const logoFor = (name: string) => {
  const logo = CLIENT_LOGOS.find((c) => c.name === name);
  if (!logo) throw new Error(`Unknown client logo: ${name}`);
  return logo;
};

// Verified experience only: sectors represented on NovaroX's existing client list. No project
// details or results are shown because none have been approved for publication.
type Copy = {
  label: string;
  heading: string;
  text: string;
  sectors: { sector: string; clients: string[] }[];
  noteText: string;
  linkLabel: string;
  linkHref: string;
};

export function IndExperience({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(INDUSTRIES_COPY["ind.experience"], section);
  // The logos stay with their sector in the code list; only the sector names are editable.
  const sectors = SECTOR_EXPERIENCE.map((s, i) => ({ ...s, sector: c.sectors[i]?.sector || s.sector }));
  return (
    <section id="experience" className="bg-white py-24 lg:py-32">
      <div className="wrap">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7">
            <p className="section-label">{c.label}</p>
            <h2 className="mt-5 text-[clamp(2.1rem,4vw,3.4rem)] font-bold leading-[1.04] tracking-[-0.04em] text-navy">
              <Accented text={c.heading} as="span" className="text-flame" />
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-5">
            <p className="text-[15px] leading-relaxed text-steel">{c.text}</p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-px overflow-hidden rounded-[24px] border border-navy/10 bg-navy/10 sm:grid-cols-2 lg:grid-cols-4">
          {sectors.map((s, i) => (
            <Reveal key={i} delay={i * 0.06} y={18} className="flex flex-col bg-white p-7">
              <h3 className="text-[15px] font-bold text-navy">{s.sector}</h3>
              <p className="mt-0.5 text-[12px] text-steel/70">
                {s.clients.length} {s.clients.length === 1 ? "organisation" : "organisations"}
              </p>
              <ul className="mt-6 flex flex-col gap-5">
                {s.clients.map((name) => {
                  const logo = logoFor(name);
                  return (
                    <li key={name} className="flex h-14 items-center">
                      <Image
                        src={logo.logo}
                        alt={name}
                        width={420}
                        height={140}
                        sizes="180px"
                        className="h-full w-auto max-w-[170px] object-contain"
                      />
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-8 flex flex-col gap-3 rounded-[20px] bg-mist px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[14px] text-navy">{c.noteText}</p>
          <Link
            href={c.linkHref}
            className="inline-flex shrink-0 items-center gap-1.5 text-[13.5px] font-semibold text-navy underline decoration-flame decoration-2 underline-offset-[6px] hover:text-flame"
          >
            {c.linkLabel}
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
