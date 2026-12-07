import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { ABS_COPY } from "@/lib/copy/ai-business-solutions";
import { copyOf } from "@/lib/copy";

type Copy = { label: string; heading: string; text: string; checkpointLabel: string; phases: { title: string; copy: string; gate: string }[] };

// Five phases as a stage-gate track: each phase ends in a checkpoint the business signs off.
export function AbsProcess({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(ABS_COPY["abs.process"], section);
  return (
    <section id="process" className="border-t border-navy/10 bg-mist py-24 lg:py-32">
      <div className="wrap">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7">
            <p className="section-label">{c.label}</p>
            <h2 className="mt-5 text-[clamp(2rem,3.6vw,3.2rem)] text-navy">
              <Accented text={c.heading} />
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-5">
            <p className="text-[15px] leading-relaxed text-steel">{c.text}</p>
          </Reveal>
        </div>

        <Reveal className="group mt-14">
          <ol className="grid gap-4 lg:grid-cols-5 lg:gap-0">
            {c.phases.map((s, i) => (
              <li key={i} className="relative flex gap-4 lg:flex-col lg:gap-0 lg:pr-5">
                {/* Track segment */}
                <div aria-hidden="true" className="relative flex flex-col items-center lg:flex-row">
                  <span className="z-10 grid h-11 w-11 shrink-0 place-items-center rounded-full bg-navy text-[13px] font-bold text-white">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className={`h-full w-[3px] overflow-hidden bg-navy/10 lg:h-[3px] lg:w-full ${i === c.phases.length - 1 ? "invisible" : ""}`}>
                    <span
                      className="block h-full w-full origin-top scale-y-0 bg-flame transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-data-[revealed=true]:scale-100 motion-reduce:scale-100 lg:origin-left lg:scale-x-0 lg:scale-y-100"
                      style={{ transitionDelay: `${0.2 + i * 0.25}s` }}
                    />
                  </span>
                </div>
                <div className="pb-6 lg:pb-0 lg:pt-6">
                  <h3 className="text-[17px] font-bold leading-snug text-navy">{s.title}</h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-steel">{s.copy}</p>
                  <p className="mt-4 inline-flex items-center gap-2 rounded-lg border border-navy/10 bg-white px-2.5 py-1.5 text-[11.5px] font-semibold text-navy">
                    <span aria-hidden="true" className="h-2 w-2 rotate-45 bg-flame" />
                    {`${c.checkpointLabel} `}
                    {s.gate}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
