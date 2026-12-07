import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { InquiryCta } from "@/components/ui/inquiry-cta";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { copyOf } from "@/lib/copy";
import { HOME_COPY } from "@/lib/copy/home";

type Copy = {
  label: string;
  heading: string;
  text: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  pillars: { title: string; body: string }[];
};

// Static background only: a soft top light and a faint grid. No looping or falling effects.
export function About({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(HOME_COPY["home.about"], section);
  return (
    <section id="about" className="relative isolate overflow-hidden bg-ink py-24 text-white lg:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_50%_at_20%_0%,rgba(150,185,255,0.13),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="bg-grid pointer-events-none absolute inset-0 -z-10 opacity-40 [mask-image:linear-gradient(180deg,transparent,black_30%,black_70%,transparent)]"
      />

      <div className="wrap grid gap-14 lg:grid-cols-12 lg:gap-12">
        <Reveal className="lg:col-span-5">
          <p className="section-label !text-white/50">{c.label}</p>
          <h2 className="mt-5 text-[clamp(2rem,3.4vw,3rem)] font-bold leading-[1.06] tracking-[-0.035em]">
            <Accented text={c.heading} as="span" className="text-flame" />
          </h2>
          <p className="mt-6 max-w-md text-[16px] leading-[1.75] text-white/65">{c.text}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href={c.primaryHref} className="btn-ghost-dark group">
              {c.primaryLabel}
              <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>
            <InquiryCta className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-white/80 underline decoration-flame decoration-2 underline-offset-[6px] transition-colors hover:text-white">
              {c.secondaryLabel}
              <ArrowUpRight size={15} />
            </InquiryCta>
          </div>
        </Reveal>

        <div className="grid gap-3 lg:col-span-6 lg:col-start-7">
          {c.pillars.map((pillar, index) => (
            <Reveal key={index} delay={index * 0.08}>
              <article className="group grid grid-cols-[3rem_1fr] gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-[border-color,background-color] duration-300 hover:border-white/20 hover:bg-white/[0.05] sm:grid-cols-[4rem_1fr] sm:p-7">
                <span className="text-[13px] font-semibold tabular-nums tracking-[0.12em] text-flame">
                  0{index + 1}
                </span>
                <div>
                  <h3 className="text-[18px] font-semibold tracking-[-0.015em] text-white">Our {pillar.title.toLowerCase()}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-white/60">{pillar.body}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
