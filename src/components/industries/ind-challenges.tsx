import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SERVICE_LINKS, type ServiceKey } from "@/lib/industries";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { copyOf } from "@/lib/copy";
import { INDUSTRIES_COPY } from "@/lib/copy/industries";

type Copy = {
  label: string;
  heading: string;
  text: string;
  challenges: { title: string; copy: string; service: ServiceKey }[];
};

export function IndChallenges({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(INDUSTRIES_COPY["ind.challenges"], section);
  return (
    <section id="challenges" className="relative bg-navy py-24 text-white lg:py-32">
      <div className="wrap grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <Reveal className="lg:sticky lg:top-32">
            <p className="section-label text-white/55">{c.label}</p>
            <h2 className="mt-5 text-[clamp(2.1rem,4vw,3.4rem)] font-bold leading-[1.04] tracking-[-0.04em]">
              <Accented text={c.heading} as="span" className="text-flame" />
            </h2>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-white/60">{c.text}</p>
          </Reveal>
        </div>

        <ol className="lg:col-span-7">
          {c.challenges.map((ch, i) => {
            const service = SERVICE_LINKS[ch.service] ?? SERVICE_LINKS.wd;
            return (
              <li key={i} className="border-t border-white/12 last:border-b">
                <Reveal delay={i * 0.04} y={16} className="group grid grid-cols-[40px_1fr] gap-x-4 py-6 sm:grid-cols-[48px_1fr_auto] sm:items-center">
                  <span aria-hidden="true" className="text-[12px] font-bold tabular-nums text-white/35 transition-colors group-hover:text-flame">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="text-[20px] font-bold tracking-[-0.02em] transition-transform duration-300 group-hover:translate-x-1 sm:text-[22px]">
                      {ch.title}
                    </h3>
                    <p className="mt-1 text-[14px] leading-relaxed text-white/60">{ch.copy}</p>
                  </div>
                  <Link
                    href={service.href}
                    className="col-start-2 mt-3 inline-flex items-center gap-1.5 justify-self-start text-[12.5px] font-semibold text-white/75 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white sm:col-start-3 sm:mt-0 sm:justify-self-end"
                  >
                    {service.label}
                    <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
