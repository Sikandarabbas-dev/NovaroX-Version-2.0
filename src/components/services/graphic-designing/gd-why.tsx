import Image from "next/image";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { Inline } from "@/components/page-builder/generic-sections";
import { GD_COPY } from "@/lib/copy/graphic-design";
import { copyOf } from "@/lib/copy";

type Copy = {
  label: string;
  heading: string;
  text: string;
  image: { src: string; alt: string };
  caption: string;
  reasons: { title: string; copy: string }[];
};

export function GdWhy({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(GD_COPY["gd.why"], section);
  return (
    <section id="why-novarox" className="border-t border-navy/10 bg-ice/50 py-24 lg:py-32">
      <div className="wrap grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-5">
          <figure className="relative aspect-[4/5] overflow-hidden rounded-[26px] bg-mist">
            <Image
              src={c.image.src}
              alt={c.image.alt}
              fill
              sizes="(max-width: 1024px) 92vw, 480px"
              className="object-cover"
            />
            <figcaption className="absolute bottom-4 left-4 right-4 rounded-2xl bg-white/92 p-4 text-[13px] leading-relaxed text-navy backdrop-blur">{c.caption}</figcaption>
          </figure>
        </Reveal>

        <div className="lg:col-span-7">
          <Reveal>
            <p className="section-label">{c.label}</p>
            <h2 className="mt-5 text-[clamp(2rem,3.4vw,3rem)] text-navy">
              <Accented text={c.heading} />
            </h2>
            <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-steel">
              <Inline text={c.text} linkClassName="font-semibold text-navy underline decoration-flame decoration-2 underline-offset-4 hover:text-flame" />
            </p>
          </Reveal>

          <dl className="mt-10 grid gap-x-10 gap-y-6 sm:grid-cols-2">
            {c.reasons.map((w, i) => (
              <Reveal key={i} delay={(i % 2) * 0.05}>
                <dt className="flex items-center gap-3 text-[15px] font-bold text-navy">
                  <span aria-hidden="true" className="h-2 w-2 rounded-full bg-flame" />
                  {w.title}
                </dt>
                <dd className="mt-1 pl-5 text-[13.5px] leading-relaxed text-steel">{w.copy}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
