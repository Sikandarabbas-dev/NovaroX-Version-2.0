import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { InquiryCta } from "@/components/ui/inquiry-cta";
import { Reveal } from "@/components/ui/reveal";
import { SERVICE_LINKS, SERVICE_ORDER } from "@/lib/industries";
import { Accented } from "@/components/page-builder/accent";
import { copyOf } from "@/lib/copy";
import { CTA_COPY } from "@/lib/copy/ctas";

type Copy = {
  eyebrow: string;
  heading: string;
  text: string;
  primaryLabel: string;
  secondaryLabel: string;
  secondaryHref: string;
  servicesTitle: string;
};

export function IndFinalCta({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(CTA_COPY["ind.cta"], section);
  return (
    <section id="start" className="relative overflow-hidden bg-navy py-24 text-white lg:py-36">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-flame/50 to-transparent" />
      <div className="wrap">
        <Reveal>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/45">{c.eyebrow}</p>
          <h2 className="mt-6 max-w-[16ch] text-[clamp(2.6rem,6.4vw,5.8rem)] font-bold leading-[0.98] tracking-[-0.045em] [&_em]:not-italic [&_em]:text-flame">
            <Accented text={c.heading} />
          </h2>
        </Reveal>
        <Reveal delay={0.08} className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <p className="max-w-xl text-[16px] leading-relaxed text-white/65">{c.text}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <InquiryCta className="btn-primary">
                {c.primaryLabel}
                <ArrowUpRight size={17} />
              </InquiryCta>
              <Link href={c.secondaryHref} className="btn-ghost-dark">
                {c.secondaryLabel}
              </Link>
            </div>
          </div>
          <nav aria-label="NovaroX services" className="lg:col-span-5 lg:col-start-8">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/45">{c.servicesTitle}</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 border-t border-white/10">
              {SERVICE_ORDER.map((key) => (
                <li key={key} className="border-b border-white/10">
                  <Link href={SERVICE_LINKS[key].href} className="flex items-center justify-between gap-2 py-3 text-[13.5px] font-semibold text-white/80 transition-colors hover:text-white">
                    {SERVICE_LINKS[key].label}
                    <ArrowUpRight size={14} aria-hidden="true" className="shrink-0 text-white/35" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </Reveal>
      </div>
    </section>
  );
}
