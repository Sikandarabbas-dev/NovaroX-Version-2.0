import Link from "next/link";
import { ArrowUpRight, Bot, Code2, Megaphone, PenTool, ShoppingBag, Sparkles } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { copyOf } from "@/lib/copy";
import { ABOUT_COPY } from "@/lib/copy/about";

const ICONS = { megaphone: Megaphone, code: Code2, bag: ShoppingBag, bot: Bot, pen: PenTool, sparkles: Sparkles };

type Copy = {
  label: string;
  heading: string;
  text: string;
  linkPrefix: string;
  services: { icon: keyof typeof ICONS; title: string; href: string; copy: string }[];
};

export function AboutServices({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(ABOUT_COPY["about.services"], section);
  return (
    <section id="services" className="relative bg-white py-24 lg:py-32">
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

        <ul className="mt-12 grid gap-px overflow-hidden rounded-[24px] border border-navy/10 bg-navy/10 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3">
          {c.services.map(({ icon, title, href, copy }, index) => {
            const Icon = ICONS[icon] ?? Sparkles;
            return (
              <li key={index} className="bg-white">
                <Reveal delay={(index % 3) * 0.06} className="h-full">
                  <Link
                    href={href}
                    className="group flex h-full flex-col p-7 transition-colors duration-300 hover:bg-mist sm:p-8"
                  >
                    <div className="flex items-start justify-between">
                      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-ice text-navy transition-colors duration-300 group-hover:bg-flame group-hover:text-white">
                        <Icon size={20} strokeWidth={1.8} />
                      </span>
                      <ArrowUpRight
                        size={18}
                        aria-hidden="true"
                        className="text-steel/40 transition-[color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-flame"
                      />
                    </div>
                    <h3 className="mt-6 text-[19px] font-bold tracking-[-0.02em] text-navy">{title}</h3>
                    <p className="mt-2 text-[14.5px] leading-relaxed text-steel">{copy}</p>
                    <span className="mt-auto pt-6 text-[13px] font-semibold text-navy">
                      {`${c.linkPrefix} `}
                      {title}
                    </span>
                  </Link>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
