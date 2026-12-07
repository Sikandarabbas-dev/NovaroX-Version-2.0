import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { copyOf } from "@/lib/copy";
import { INDUSTRIES_COPY } from "@/lib/copy/industries";

type Copy = { label: string; heading: string; steps: { title: string; copy: string }[] };

// Five steps set as large outlined numerals along a single rule.
export function IndProcess({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(INDUSTRIES_COPY["ind.process"], section);
  return (
    <section id="process" className="border-t border-navy/10 bg-mist py-24 lg:py-32">
      <div className="wrap">
        <Reveal className="max-w-2xl">
          <p className="section-label">{c.label}</p>
          <h2 className="mt-5 text-[clamp(2.1rem,4vw,3.4rem)] font-bold leading-[1.04] tracking-[-0.04em] text-navy">
            <Accented text={c.heading} as="span" className="text-flame" />
          </h2>
        </Reveal>

        <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:mt-20 lg:grid-cols-5 lg:gap-0">
          {c.steps.map((s, i) => (
            <li key={i} className="lg:border-l lg:border-navy/10 lg:px-6 lg:first:border-l-0 lg:first:pl-0">
              <Reveal delay={i * 0.08} y={20}>
                <span
                  aria-hidden="true"
                  className="block text-[64px] font-extrabold leading-none tracking-[-0.05em] text-transparent [-webkit-text-stroke:1.5px_var(--color-navy)] lg:text-[76px]"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-5 text-[17px] font-bold leading-snug text-navy">{s.title}</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-steel">{s.copy}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
