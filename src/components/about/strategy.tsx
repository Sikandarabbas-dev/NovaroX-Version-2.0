import { Hammer, LineChart, Search, Target } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { copyOf } from "@/lib/copy";
import { ABOUT_COPY } from "@/lib/copy/about";

const ICONS = { search: Search, target: Target, hammer: Hammer, chart: LineChart };

type Copy = {
  label: string;
  heading: string;
  text: string;
  stepLabel: string;
  steps: { icon: keyof typeof ICONS; title: string; body: string }[];
};

// Four-step process. The connecting line fills and the step markers settle in once the block
// scrolls into view (CSS transitions driven by <Reveal>; static when motion is reduced).
export function Strategy({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(ABOUT_COPY["about.strategy"], section);
  return (
    <section id="approach" className="relative bg-mist py-24 lg:py-32">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <p className="section-label">{c.label}</p>
            <h2 className="mt-5 text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.06] tracking-[-0.035em] text-navy">
              <Accented text={c.heading} as="span" className="text-flame" />
            </h2>
          </div>
          <p className="max-w-md text-[15.5px] leading-relaxed text-steel lg:col-span-5 lg:ml-auto">{c.text}</p>
        </div>

        <Reveal className="relative mt-14 lg:mt-16">
          <div aria-hidden="true" className="absolute bottom-6 left-[23px] top-6 w-px bg-navy/10 lg:bottom-auto lg:left-6 lg:right-6 lg:top-[23px] lg:h-px lg:w-auto">
            <div className="ec-track-fill h-full w-full origin-top bg-flame lg:origin-left" />
          </div>
          <ol className="relative grid gap-8 lg:grid-cols-4 lg:gap-6">
            {c.steps.map(({ icon, title, body }, index) => {
              const Icon = ICONS[icon] ?? Search;
              return (
                <li key={index} className="group grid grid-cols-[48px_1fr] gap-5 lg:block">
                  <span
                    className="ec-track-dot relative grid h-12 w-12 place-items-center rounded-full border border-navy/10 bg-white text-navy shadow-[0_10px_24px_-14px_rgba(16,27,53,0.45)] transition-colors duration-300 group-hover:border-flame group-hover:bg-flame group-hover:text-white"
                    style={{ transitionDelay: `${0.25 + index * 0.25}s` }}
                  >
                    <Icon size={19} strokeWidth={1.8} />
                  </span>
                  <div className="lg:mt-7 lg:pr-4">
                    <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-flame">
                      {`${c.stepLabel} 0`}
                      {index + 1}
                    </p>
                    <h3 className="mt-2 text-[21px] font-bold tracking-[-0.025em] text-navy">{title}</h3>
                    <p className="mt-2.5 text-[15px] leading-[1.7] text-steel">{body}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
