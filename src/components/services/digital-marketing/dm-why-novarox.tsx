import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { WHY_NOVAROX } from "@/lib/digital-marketing";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { copyOf } from "@/lib/copy";
import { DM_COPY } from "@/lib/copy/digital-marketing";
import { overlay } from "@/lib/copy/plain";

type Copy = {
  label: string;
  heading: string;
  text: string;
  cardTag: string;
  cardText: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  reasons: { title: string; body: string }[];
};

export function DmWhyNovarox({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(DM_COPY["dm.why"], section);
  const reasons = overlay(WHY_NOVAROX, c.reasons);
  return (
    <section
      id="why-novarox"
      className="relative scroll-mt-24 border-y border-navy/10 bg-ice py-24 lg:py-32"
    >
      <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <p className="section-label">{c.label}</p>
            <h2 className="mt-5 font-tech text-[clamp(2rem,3.5vw,3.1rem)] font-normal leading-[1.06] tracking-[-0.015em] text-navy">
              <Accented text={c.heading} className="text-peach" />
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-steel">{c.text}</p>

            <div className="mt-8 rounded-2xl border border-navy/10 bg-white p-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-flame">
                {c.cardTag}
              </p>
              <p className="mt-2 font-tech text-[1.35rem] leading-snug text-navy">{c.cardText}</p>
              <div className="mt-5 flex flex-wrap gap-5 border-t border-navy/10 pt-4 text-[12.5px] font-semibold">
                <Link
                  href={c.primaryHref}
                  className="inline-flex items-center gap-1.5 text-navy underline decoration-flame decoration-2 underline-offset-4 transition-colors hover:text-flame"
                >
                  {c.primaryLabel}
                  <ArrowUpRight size={14} />
                </Link>
                <Link
                  href={c.secondaryHref}
                  className="inline-flex items-center gap-1.5 text-steel transition-colors hover:text-navy"
                >
                  {c.secondaryLabel}
                  <ArrowUpRight size={14} className="text-flame" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="divide-y divide-navy/12 border-y border-navy/12">
            {reasons.map((item, idx) => (
              <Reveal key={idx} delay={idx * 0.04}>
                <article className="group grid gap-3 py-7 sm:grid-cols-[72px_1fr] sm:gap-6 sm:py-8">
                  <span className="font-tech text-[2rem] leading-none text-peach/75 transition-colors group-hover:text-peach">
                    {item.index}
                  </span>
                  <div>
                    <h3 className="font-display text-[18px] font-bold tracking-[-0.01em] text-navy sm:text-[19px]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-[14px] leading-relaxed text-steel">{item.body}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
