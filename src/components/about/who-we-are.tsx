import { Bot, Compass, Megaphone, MonitorSmartphone, Palette } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { copyOf } from "@/lib/copy";
import { ABOUT_COPY } from "@/lib/copy/about";

const ICONS = { compass: Compass, megaphone: Megaphone, palette: Palette, monitor: MonitorSmartphone, bot: Bot };

type Copy = {
  label: string;
  heading: string;
  text: string;
  points: { title: string; body: string }[];
  systemTitle: string;
  systemText: string;
  system: { icon: keyof typeof ICONS; label: string; copy: string }[];
};

export function WhoWeAre({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(ABOUT_COPY["about.who"], section);
  return (
    <section id="who-we-are" className="relative bg-white py-24 lg:py-32">
      <div className="wrap">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <p className="section-label">{c.label}</p>
              <h2 className="mt-5 text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.06] tracking-[-0.035em] text-navy">
                <Accented text={c.heading} as="span" className="text-flame" />
              </h2>
              <p className="mt-6 max-w-md text-[16.5px] leading-[1.75] text-steel">{c.text}</p>
            </div>
          </div>

          <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:col-span-7">
            {c.points.map((point, index) => (
              <Reveal key={index} delay={(index % 2) * 0.08}>
                <div className="border-t-2 border-navy pt-6">
                  <h3 className="text-[19px] font-bold tracking-[-0.02em] text-navy">{point.title}</h3>
                  <p className="mt-3 text-[15px] leading-[1.75] text-steel">{point.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal className="mt-16 lg:mt-24">
          <div className="rounded-[28px] bg-mist p-6 sm:p-8 lg:p-10">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <h3 className="text-[20px] font-bold tracking-[-0.02em] text-navy">{c.systemTitle}</h3>
              <p className="max-w-sm text-[14px] leading-relaxed text-steel">{c.systemText}</p>
            </div>
            <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {c.system.map(({ icon, label, copy }, index) => {
                const Icon = ICONS[icon] ?? Compass;
                return (
                  <li
                    key={index}
                    className="group relative rounded-2xl border border-navy/8 bg-white p-5 transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-0.5 hover:border-navy/20 hover:shadow-[0_20px_44px_-30px_rgba(16,27,53,0.5)]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="grid h-10 w-10 place-items-center rounded-xl bg-ice text-navy transition-colors duration-300 group-hover:bg-flame group-hover:text-white">
                        <Icon size={18} strokeWidth={1.8} />
                      </span>
                      <span className="text-[12px] font-semibold tabular-nums text-steel/50">0{index + 1}</span>
                    </div>
                    <p className="mt-5 text-[16px] font-bold tracking-[-0.01em] text-navy">{label}</p>
                    <p className="mt-1 text-[13.5px] leading-snug text-steel">{copy}</p>
                  </li>
                );
              })}
            </ol>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
