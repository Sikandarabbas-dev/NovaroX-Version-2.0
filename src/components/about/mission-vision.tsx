import { Compass, Route, Target } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { copyOf } from "@/lib/copy";
import { ABOUT_COPY } from "@/lib/copy/about";

const ICONS = { target: Target, compass: Compass, route: Route };

type Copy = {
  label: string;
  heading: string;
  panels: { icon: keyof typeof ICONS; label: string; statement: string; detail: string }[];
};

export function MissionVision({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(ABOUT_COPY["about.mission"], section);
  return (
    <section id="mission-vision" className="relative bg-white py-24 lg:py-32">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <p className="section-label">{c.label}</p>
            <h2 className="mt-5 text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.06] tracking-[-0.035em] text-navy">
              <Accented text={c.heading} as="span" className="text-flame" />
            </h2>
          </div>
        </div>

        <div className="mt-12 grid gap-5 lg:mt-16 lg:grid-cols-3">
          {c.panels.map(({ icon, label, statement, detail }, index) => {
            const Icon = ICONS[icon] ?? Target;
            return (
              <Reveal key={index} delay={index * 0.08} className="h-full">
                <article className="group relative flex h-full flex-col rounded-[24px] border border-navy/10 bg-white p-7 transition-[transform,box-shadow,border-color] duration-500 hover:-translate-y-1 hover:border-navy/20 hover:shadow-[0_34px_70px_-45px_rgba(16,27,53,0.55)] sm:p-8">
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-8 top-0 h-[3px] origin-left scale-x-[0.25] rounded-b-full bg-flame transition-transform duration-500 group-hover:scale-x-100"
                  />
                  <div className="flex items-center justify-between">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-navy text-white">
                      <Icon size={20} strokeWidth={1.8} />
                    </span>
                    <span className="text-[34px] font-bold leading-none tracking-[-0.04em] text-navy/[0.08]">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-7 text-[13px] font-semibold uppercase tracking-[0.16em] text-flame">{label}</h3>
                  <p className="mt-3 text-[19px] font-semibold leading-[1.45] tracking-[-0.015em] text-navy">{statement}</p>
                  <div aria-hidden="true" className="min-h-6 flex-1" />
                  <p className="border-t border-navy/10 pt-5 text-[14.5px] leading-relaxed text-steel">
                    {detail}
                  </p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
