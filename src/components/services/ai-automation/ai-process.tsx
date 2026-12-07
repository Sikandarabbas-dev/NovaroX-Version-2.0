import Image from "next/image";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { AI_COPY } from "@/lib/copy/ai-automation";
import { copyOf } from "@/lib/copy";

type Copy = {
  label: string;
  heading: string;
  text: string;
  image: { src: string; alt: string };
  imageCaption: string;
  outputLabel: string;
  steps: { title: string; copy: string; output: string }[];
};

export function AiProcess({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(AI_COPY["ai.process"], section);
  return (
    <section id="process" className="bg-white py-24 lg:py-32">
      <div className="wrap grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <Reveal>
              <p className="section-label">{c.label}</p>
              <h2 className="mt-5 text-[clamp(2rem,3.6vw,3.2rem)] text-navy">
                <Accented text={c.heading} />
              </h2>
              <p className="mt-6 text-[15px] leading-relaxed text-steel">{c.text}</p>
            </Reveal>
            <Reveal delay={0.08} className="mt-8">
              <figure className="relative aspect-[3/2] overflow-hidden rounded-[22px] bg-mist">
                <Image
                  src={c.image.src}
                  alt={c.image.alt}
                  fill
                  sizes="(max-width: 1024px) 92vw, 460px"
                  className="object-cover"
                />
                <figcaption className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-navy">
                  {c.imageCaption}
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </div>

        <ol className="lg:col-span-7">
          {c.steps.map((step, i) => (
            <li key={i} className="relative pb-10 pl-16 last:pb-0">
              {i < c.steps.length - 1 ? (
                <span
                  aria-hidden="true"
                  className={`absolute bottom-0 left-[19.5px] top-10 w-px ${i === 0 ? "bg-flame/60" : "bg-navy/12"}`}
                />
              ) : null}
              <Reveal delay={i * 0.04}>
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-0 grid h-10 w-10 place-items-center rounded-full text-[13px] font-bold ${
                    i === 0 ? "bg-flame text-white" : "border border-navy/15 bg-white text-navy"
                  }`}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
                  <h3 className="text-[19px] font-bold tracking-[-0.01em] text-navy">{step.title}</h3>
                  <span className="rounded-full bg-ice px-3 py-1 text-[11.5px] font-semibold text-navy">
                    {`${c.outputLabel} `}
                    {step.output}
                  </span>
                </div>
                <p className="mt-2 max-w-xl text-[14.5px] leading-relaxed text-steel">{step.copy}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
