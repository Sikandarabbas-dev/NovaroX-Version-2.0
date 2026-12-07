import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { Inline } from "@/components/page-builder/generic-sections";
import { copyOf } from "@/lib/copy";
import { WD_COPY } from "@/lib/copy/web-development";

type Copy = {
  label: string;
  heading: string;
  text: string;
  image: { src: string; alt: string };
  caption: string;
  reasons: { title: string; body: string }[];
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
};

export function WdWhy({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(WD_COPY["wd.why"], section);
  return (
    <section id="why-novarox" className="border-y border-navy/10 bg-mist py-24 lg:py-32">
      <div className="wrap grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <Reveal>
              <p className="section-label">{c.label}</p>
              <h2 className="mt-5 font-tech text-[clamp(2.3rem,4.4vw,3.8rem)] font-normal leading-[1.0] tracking-[-0.02em] text-navy">
                <Accented text={c.heading} className="text-peach" />
              </h2>
              <p className="mt-6 text-[15px] leading-relaxed text-steel">
                <Inline text={c.text} linkClassName="font-medium text-navy underline decoration-flame/60 underline-offset-4 hover:text-flame" />
              </p>
            </Reveal>

            <Reveal delay={0.1}>
              <figure className="relative mt-10 overflow-hidden rounded-2xl border border-navy/10 bg-navy">
                <Image
                  src={c.image.src}
                  alt={c.image.alt}
                  width={1400}
                  height={933}
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  quality={75}
                  loading="lazy"
                  className="aspect-[4/3] h-auto w-full object-cover opacity-90"
                />
                <figcaption className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-navy/85 px-4 py-3 text-[12px] text-white/80 backdrop-blur-sm">
                  <span className="inline-flex items-center gap-2">
                    <MapPin size={14} className="text-flame" aria-hidden="true" />
                    {c.caption}
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ol className="border-t border-navy/15">
            {c.reasons.map((item, i) => (
              <li key={i} className="border-b border-navy/15">
                <Reveal y={14} delay={0.03 * i} className="group grid grid-cols-[3.25rem_1fr] gap-4 py-7 sm:grid-cols-[4.5rem_1fr] sm:gap-6">
                  <span className="font-tech text-[2.4rem] leading-none text-navy/20 transition-colors duration-300 group-hover:text-flame sm:text-[3.1rem]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="text-[18px] font-semibold tracking-[-0.01em] text-navy">{item.title}</h3>
                    <p className="mt-1.5 max-w-lg text-[14px] leading-relaxed text-steel">{item.body}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>

          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-[13px] font-semibold">
            <Link href={c.primaryHref} className="inline-flex items-center gap-1.5 text-navy underline decoration-flame decoration-2 underline-offset-4 hover:text-flame">
              {c.primaryLabel}
              <ArrowUpRight size={14} />
            </Link>
            <Link href={c.secondaryHref} className="inline-flex items-center gap-1.5 text-navy underline decoration-flame decoration-2 underline-offset-4 hover:text-flame">
              {c.secondaryLabel}
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
