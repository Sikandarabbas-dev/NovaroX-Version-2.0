import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronRight, MapPin } from "lucide-react";
import { InquiryCta } from "@/components/ui/inquiry-cta";
import { INDUSTRY_PROFILES, type IndustryProfile } from "@/lib/industries";
import { Accented } from "@/components/page-builder/accent";
import { copyOf } from "@/lib/copy";
import { HERO_COPY } from "@/lib/copy/heroes";

type Copy = {
  eyebrow: string;
  heading: string;
  text: string;
  primaryLabel: string;
  location: string;
  image: { src: string; alt: string };
  captionTag: string;
  caption: string;
};

// Editorial hero: oversized type, one wide photograph and a numbered index of the industries.
export function IndHero({ section, profiles = INDUSTRY_PROFILES }: { section?: object; profiles?: IndustryProfile[] } = {}) {
  const c = copyOf<Copy>(HERO_COPY["ind.hero"], section);
  return (
    <section id="top" className="relative overflow-hidden bg-white pb-16 pt-28 sm:pt-32 lg:pb-20 lg:pt-36">
      <div className="wrap">
        <nav aria-label="Breadcrumb" className="mb-10">
          <ol className="flex items-center gap-1.5 text-[11.5px] font-medium text-steel/70">
            <li>
              <Link href="/" className="transition-colors hover:text-navy">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight size={13} className="text-steel/40" />
            </li>
            <li aria-current="page" className="text-navy">
              Industries
            </li>
          </ol>
        </nav>

        <p className="ec-rise section-label">{c.eyebrow}</p>
        <h1
          className="ec-rise mt-6 max-w-[15ch] text-[clamp(2.7rem,7.2vw,6.6rem)] font-bold leading-[0.98] tracking-[-0.045em] text-navy [&_em]:not-italic [&_em]:text-flame"
          style={{ animationDelay: "0.06s" }}
        >
          <Accented text={c.heading} />
        </h1>

        <div className="ec-rise mt-10 grid gap-8 lg:mt-12 lg:grid-cols-12 lg:items-end" style={{ animationDelay: "0.14s" }}>
          <p className="max-w-2xl text-[16.5px] leading-relaxed text-steel lg:col-span-7">{c.text}</p>
          <div className="flex flex-col gap-4 lg:col-span-4 lg:col-start-9 lg:items-end">
            <InquiryCta className="btn-primary">
              {c.primaryLabel}
              <ArrowUpRight size={17} />
            </InquiryCta>
            <p className="flex items-center gap-1.5 text-[12.5px] text-steel/80">
              <MapPin size={14} className="text-flame" aria-hidden="true" />
              {c.location}
            </p>
          </div>
        </div>
      </div>

      <div className="wrap mt-12 lg:mt-16">
        <figure className="ec-pop relative aspect-[4/3] overflow-hidden rounded-[28px] bg-mist sm:aspect-[16/9] lg:aspect-[21/9]">
          <Image
            src={c.image.src}
            alt={c.image.alt}
            fill
            priority
            sizes="(max-width: 1344px) 94vw, 1250px"
            className="object-cover"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-navy/55 via-navy/0 to-navy/0" />
          <figcaption className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-3 text-white sm:bottom-7 sm:left-7 sm:right-7">
            <span className="text-[12px] font-semibold uppercase tracking-[0.2em] text-white/80">{c.captionTag}</span>
            <span className="max-w-xs text-[13px] leading-snug text-white/85">{c.caption}</span>
          </figcaption>
        </figure>

        <nav aria-label="Industries on this page" className="mt-8">
          <ol className="grid grid-cols-1 gap-x-8 border-t border-navy/10 sm:grid-cols-2 lg:grid-cols-3">
            {profiles.map((ind, i) => (
              <li key={ind.id} className="border-b border-navy/10">
                <a
                  href={`#industry-${ind.id}`}
                  className="group flex items-baseline gap-3 py-3.5 text-[14.5px] font-semibold text-navy transition-colors hover:text-flame"
                >
                  <span className="text-[11px] font-bold tabular-nums text-steel/50 transition-colors group-hover:text-flame">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {ind.name}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}
