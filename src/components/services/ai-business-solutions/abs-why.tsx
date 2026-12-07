import Image from "next/image";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { Inline } from "@/components/page-builder/generic-sections";
import { ABS_COPY } from "@/lib/copy/ai-business-solutions";
import { copyOf } from "@/lib/copy";

type Copy = {
  label: string;
  heading: string;
  text: string;
  reasons: { title: string; copy: string }[];
  image: { src: string; alt: string };
  caption: string;
};

export function AbsWhy({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(ABS_COPY["abs.why"], section);
  return (
    <section id="why-novarox" className="bg-white py-24 lg:py-32">
      <div className="wrap grid gap-14 lg:grid-cols-12 lg:gap-16">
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
          <ol className="mt-10 divide-y divide-navy/10 border-y border-navy/10">
            {c.reasons.map((w, i) => (
              <li key={i} className="group grid grid-cols-[44px_1fr] gap-x-4 py-4 sm:grid-cols-[44px_220px_1fr]">
                <span aria-hidden="true" className="text-[12px] font-bold text-steel/50 transition-colors group-hover:text-flame">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="text-[15px] font-bold text-navy">{w.title}</h3>
                <p className="col-start-2 text-[13.5px] leading-relaxed text-steel sm:col-start-3">{w.copy}</p>
              </li>
            ))}
          </ol>
        </div>
        <Reveal delay={0.1} className="lg:col-span-5">
          <figure className="relative aspect-[4/5] overflow-hidden rounded-[26px] bg-mist lg:sticky lg:top-28">
            <Image
              src={c.image.src}
              alt={c.image.alt}
              fill
              sizes="(max-width: 1024px) 92vw, 460px"
              className="object-cover"
            />
            <figcaption className="absolute bottom-4 left-4 right-4 rounded-2xl bg-white/92 p-4 text-[13px] leading-relaxed text-navy backdrop-blur">{c.caption}</figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
