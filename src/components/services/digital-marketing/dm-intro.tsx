import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { copyOf } from "@/lib/copy";
import { DM_COPY } from "@/lib/copy/digital-marketing";

type Copy = {
  label: string;
  heading: string;
  paragraphs: string[];
  points: { label: string; copy: string }[];
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  image: { src: string; alt: string };
  cardTag: string;
  cardMeta: string;
  cardText: string;
};

export function DmIntro({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(DM_COPY["dm.intro"], section);
  return (
    <section className="relative overflow-hidden bg-white py-24 lg:py-32">
      <div className="wrap grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-6">
          <Reveal>
            <p className="section-label">{c.label}</p>
            <h2 className="mt-5 font-tech text-[clamp(2rem,3.6vw,3.15rem)] font-normal leading-[1.06] tracking-[-0.015em] text-navy">
              <Accented text={c.heading} className="text-peach" />
            </h2>

            <div className="mt-7 space-y-4 text-[15px] leading-relaxed text-steel">
              {c.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            <div className="mt-8 space-y-4 border-t border-navy/10 pt-7">
              {c.points.map((point, i) => (
                <div key={i} className="flex gap-3.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-flame"
                  />
                  <div>
                    <h3 className="font-display text-[14.5px] font-semibold text-navy">
                      {point.label}
                    </h3>
                    <p className="mt-1 text-[13.5px] leading-relaxed text-steel">{point.copy}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Link
                href={c.primaryHref}
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-navy underline decoration-flame decoration-2 underline-offset-4 transition-colors hover:text-flame"
              >
                {c.primaryLabel}
                <ArrowUpRight size={14} />
              </Link>
              <Link
                href={c.secondaryHref}
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-steel transition-colors hover:text-navy"
              >
                {c.secondaryLabel}
                <ArrowUpRight size={14} className="text-flame" />
              </Link>
            </div>
          </Reveal>
        </div>

        <div className="lg:col-span-6">
          <Reveal delay={0.1}>
            <div className="relative overflow-hidden rounded-2xl border border-navy/10 bg-ink shadow-[0_36px_90px_-50px_rgba(16,27,53,0.55)]">
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <Image
                  src={c.image.src}
                  alt={c.image.alt}
                  fill
                  quality={85}
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  className="object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent"
                />
              </div>

              <div className="relative border-t border-white/10 bg-ink px-6 py-5 text-white sm:px-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-flame">
                    {c.cardTag}
                  </p>
                  <span className="text-[11px] text-white/45">{c.cardMeta}</span>
                </div>
                <p className="mt-2 font-tech text-[clamp(1.25rem,1.8vw,1.65rem)] leading-snug text-white">
                  <Accented text={c.cardText} className="not-italic text-peach" />
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
