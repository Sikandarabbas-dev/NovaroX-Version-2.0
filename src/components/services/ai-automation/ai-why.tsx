import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { AI_COPY } from "@/lib/copy/ai-automation";
import { Inline } from "@/components/page-builder/generic-sections";
import { copyOf } from "@/lib/copy";

type Copy = { label: string; heading: string; text: string; reasons: { title: string; copy: string }[] };

export function AiWhy({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(AI_COPY["ai.why"], section);
  return (
    <section id="why-novarox" className="border-t border-navy/10 bg-white py-24 lg:py-32">
      <div className="wrap">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7">
            <p className="section-label">{c.label}</p>
            <h2 className="mt-5 text-[clamp(2rem,3.6vw,3.2rem)] text-navy">
              <Accented text={c.heading} />
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-5">
            <p className="text-[15px] leading-relaxed text-steel">
              <Inline text={c.text} linkClassName="font-semibold text-navy underline decoration-flame decoration-2 underline-offset-4 hover:text-flame" />
            </p>
          </Reveal>
        </div>

        <ol className="mt-14 grid gap-x-12 sm:grid-cols-2 lg:grid-cols-3">
          {c.reasons.map((w, i) => (
            <li key={i} className="border-t border-navy/15 py-7">
              <Reveal delay={(i % 3) * 0.05}>
                <span aria-hidden="true" className="text-[clamp(2.2rem,3vw,2.8rem)] font-extrabold leading-none tracking-[-0.04em] text-navy/[0.12]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 text-[17px] font-bold text-navy">{w.title}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-steel">{w.copy}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
