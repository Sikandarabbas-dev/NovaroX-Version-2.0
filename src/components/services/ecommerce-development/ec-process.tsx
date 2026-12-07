import { Check, PackageCheck } from "lucide-react";
import { EC_PROCESS } from "@/lib/ecommerce-development";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { EC_COPY } from "@/lib/copy/ecommerce-development";
import { copyOf } from "@/lib/copy";
import { overlay } from "@/lib/copy/plain";

type Copy = {
  label: string;
  heading: string;
  text: string;
  trackingLabel: string;
  trackingName: string;
  badge: string;
  outputLabel: string;
  stages: { title: string; copy: string; output: string }[];
};

export function EcProcess({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(EC_COPY["ec.process"], section);
  const stages = overlay(EC_PROCESS, c.stages);
  const last = stages.length - 1;
  return (
    <section id="process" className="bg-[#fbf8f4] py-24 lg:py-32">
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

        <Reveal y={16} className="mt-14">
          <div className="rounded-3xl border border-navy/10 bg-white p-5 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-navy/[0.07] pb-5">
              <p className="text-[13px] font-bold text-navy">
                {`${c.trackingLabel} `}
                <span className="text-steel">{c.trackingName}</span>
              </p>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-flame/10 px-3 py-1 text-[11.5px] font-bold text-flame">
                <PackageCheck size={14} aria-hidden="true" />
                {` ${c.badge}`}
              </span>
            </div>

            <ol className="relative mt-8 grid gap-8 lg:grid-cols-6 lg:gap-5">
              {/* Track line: vertical on small screens, horizontal on large. */}
              <span aria-hidden="true" className="absolute bottom-4 left-[15px] top-4 w-[2px] bg-navy/10 lg:bottom-auto lg:left-4 lg:right-4 lg:top-[15px] lg:h-[2px] lg:w-auto">
                <span className="ec-track-fill absolute inset-0 origin-top bg-flame lg:origin-left" />
              </span>
              {stages.map((s, i) => (
                <li key={s.index} className="relative flex gap-4 lg:block">
                  <span
                    className={`ec-track-dot relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 text-[11px] font-bold ${
                      i === last ? "border-flame bg-flame text-white" : "border-flame bg-white text-flame"
                    }`}
                    style={{ transitionDelay: `${0.2 + i * 0.18}s` }}
                  >
                    {i === last ? <Check size={14} aria-hidden="true" /> : s.index}
                  </span>
                  <div className="lg:mt-5">
                    <h3 className="text-[15.5px] font-bold leading-snug text-navy">{s.title}</h3>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-steel">{s.copy}</p>
                    <p className="mt-3 inline-flex rounded-md bg-mist px-2 py-1 text-[11px] font-semibold text-navy/70">
                      {`${c.outputLabel} `}
                      {s.output}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
