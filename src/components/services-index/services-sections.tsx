import Link from "next/link";
import { ArrowUpRight, Bot, ChevronRight, Code2, Layers, Megaphone, PenTool, ShoppingBag, Sparkles } from "lucide-react";
import type { ServiceMenuEntry } from "@/lib/cms/collections/site-settings";

// The Services overview page (/services), in the style of the Industries hero and grids.

const ICONS: Record<string, typeof Megaphone> = {
  megaphone: Megaphone,
  code: Code2,
  bag: ShoppingBag,
  bot: Bot,
  pen: PenTool,
  sparkles: Sparkles,
  layers: Layers,
};

type HeroCopy = { eyebrow: string; heading: string; headingAccent: string; intro: string };

export function ServicesHero({ copy }: { copy: HeroCopy }) {
  return (
    <section id="top" className="relative overflow-hidden bg-white pb-14 pt-28 sm:pt-32 lg:pb-16 lg:pt-36">
      <div className="wrap">
        <nav aria-label="Breadcrumb" className="mb-10">
          <ol className="flex items-center gap-1.5 text-[11.5px] font-medium text-steel/70">
            <li>
              <Link href="/" className="transition-colors hover:text-navy">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight size={13} className="text-steel/40" />
            </li>
            <li aria-current="page" className="text-navy">
              Services
            </li>
          </ol>
        </nav>
        {copy.eyebrow ? <p className="ec-rise section-label">{copy.eyebrow}</p> : null}
        <h1
          className="ec-rise mt-6 max-w-[18ch] text-[clamp(2.5rem,6.4vw,5.8rem)] font-bold leading-[0.98] tracking-[-0.045em] text-navy"
          style={{ animationDelay: "0.06s" }}
        >
          {copy.heading}
          {copy.headingAccent ? (
            <>
              {" "}
              <span className="text-flame">{copy.headingAccent}</span>
            </>
          ) : null}
        </h1>
        {copy.intro ? (
          <p className="ec-rise mt-8 max-w-2xl text-[16.5px] leading-relaxed text-steel" style={{ animationDelay: "0.14s" }}>
            {copy.intro}
          </p>
        ) : null}
      </div>
    </section>
  );
}

export function ServicesList({ services, linkLabel }: { services: ServiceMenuEntry[]; linkLabel: string }) {
  const pages = services.filter((s) => s.href.startsWith("/"));
  return (
    <section aria-label="Services" className="bg-mist py-16 lg:py-24">
      <div className="wrap">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {pages.map((s) => {
            const Icon = ICONS[s.icon] ?? Layers;
            return (
              <li key={s.href}>
                <Link
                  href={s.href}
                  className="group flex h-full flex-col rounded-2xl border border-navy/10 bg-white p-7 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-flame/40 hover:shadow-[0_30px_70px_-45px_rgba(16,27,53,0.45)]"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-white transition-colors group-hover:bg-flame">
                    <Icon size={22} aria-hidden="true" />
                  </span>
                  <h2 className="mt-6 text-[20px] font-bold leading-snug tracking-[-0.02em] text-navy">{s.label}</h2>
                  {s.description ? <p className="mt-3 text-[14.5px] leading-relaxed text-steel">{s.description}</p> : null}
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-[13px] font-semibold text-navy transition-colors group-hover:text-flame">
                    {linkLabel}
                    <ArrowUpRight size={15} className="text-flame" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
