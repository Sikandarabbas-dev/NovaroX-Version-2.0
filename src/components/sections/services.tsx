import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SectionHead } from "@/components/ui/section-head";
import { InquiryCta } from "@/components/ui/inquiry-cta";
import { Accented } from "@/components/page-builder/accent";
import { copyOf } from "@/lib/copy";
import { HOME_COPY } from "@/lib/copy/home";

type Copy = {
  label: string;
  headingLines: string[];
  text: string;
  ctaLabel: string;
  linkLabel: string;
  services: { slug: string; index: string; title: string; tag: string; description: string; image: { src: string; alt: string } }[];
};

export function Services({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(HOME_COPY["home.services"], section);
  return (
    <section id="services" className="bg-white py-24 lg:py-32">
      <div className="wrap">
        <SectionHead
          instant
          strong
          label={c.label}
          title={c.headingLines.map((line, i) => (
            <Fragment key={i}>
              {i > 0 ? <br /> : null}
              <Accented text={line} as="span" className="text-flame" />
            </Fragment>
          ))}
          copy={
            <>
              <p>{c.text}</p>
              <InquiryCta className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-navy underline decoration-flame decoration-2 underline-offset-4 transition-colors hover:text-flame">
                {c.ctaLabel}
                <ArrowUpRight size={14} />
              </InquiryCta>
            </>
          }
        />

        <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-5 lg:mt-16 lg:grid-cols-3 lg:gap-6">
          {c.services.map((service) => (
            <article
              key={service.slug}
              className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-navy/10 bg-white transition-[border-color,box-shadow,transform] duration-500 hover:-translate-y-0.5 hover:border-navy/25 hover:shadow-[0_30px_70px_-35px_rgba(16,27,53,0.45)]"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-ice">
                <Image
                  src={service.image.src}
                  alt={service.image.alt}
                  fill
                  sizes="(max-width: 640px) 46vw, (max-width: 1024px) 46vw, 30vw"
                  className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/25 to-transparent"
                />
                <span className="absolute left-3 top-3 rounded-full bg-white/92 px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-navy backdrop-blur-sm">
                  {service.index}
                </span>
                <span className="absolute bottom-3 left-3 hidden text-[9px] font-semibold uppercase tracking-[0.16em] text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.55)] sm:block">
                  {service.tag}
                </span>
                <span className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white/15 text-white opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
                  <ArrowUpRight size={14} />
                </span>
              </div>

              <div className="flex flex-1 flex-col p-4 sm:p-5 lg:p-6">
                <h3 className="font-display text-[16px] font-bold leading-snug tracking-[-0.01em] text-navy sm:text-[18px] lg:text-[21px]">
                  {service.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-[12.5px] leading-relaxed text-steel sm:line-clamp-3 sm:text-[13.5px]">
                  {service.description}
                </p>
                <Link
                  href={`/services/${service.slug}`}
                  aria-label={`Learn more about ${service.title}`}
                  className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[11.5px] font-semibold text-navy after:absolute after:inset-0 after:content-[''] sm:text-[12.5px] lg:text-[13px]"
                >
                  {c.linkLabel}
                  <ArrowUpRight
                    size={13}
                    className="text-flame transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </Link>
              </div>

              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-flame transition-transform duration-500 group-hover:scale-x-100"
              />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
