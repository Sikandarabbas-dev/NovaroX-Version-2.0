import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, ChevronRight, Eye, Globe2, Layers, Palette, PenTool } from "lucide-react";
import { InquiryCta } from "@/components/ui/inquiry-cta";
import { Accented } from "@/components/page-builder/accent";
import { copyOf } from "@/lib/copy";
import { HERO_COPY } from "@/lib/copy/heroes";

const LAYERS = ["Logo mark", "Colour palette", "Headline type", "Photo"];
const SWATCHES = ["#E8A33D", "#1F3D36", "#C65D3B", "#F6EFE3"];

type Copy = {
  eyebrow: string;
  heading: string;
  text: string;
  primaryLabel: string;
  secondaryLabel: string;
  location: string;
  image: { src: string; alt: string };
};

export function GdHero({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(HERO_COPY["gd.hero"], section);
  return (
    <section id="top" className="relative isolate overflow-hidden border-b border-navy/10 bg-white text-navy">
      <div className="wrap relative pb-16 pt-28 sm:pt-32 lg:pb-24 lg:pt-36">
        <nav aria-label="Breadcrumb" className="mb-8">
          <ol className="flex flex-wrap items-center gap-1.5 text-[11.5px] font-medium text-steel/75">
            <li>
              <Link href="/" className="transition-colors hover:text-navy">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight size={13} className="text-steel/40" />
            </li>
            <li>
              <Link href="/#services" className="transition-colors hover:text-navy">
                Services
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight size={13} className="text-steel/40" />
            </li>
            <li aria-current="page" className="text-navy">
              Graphic Designing
            </li>
          </ol>
        </nav>

        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <p className="ec-rise inline-flex items-center gap-2 rounded-full bg-ice px-3 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.18em] text-steel">
              <Palette size={13} className="text-flame" aria-hidden="true" />
              {c.eyebrow}
            </p>
            <h1 className="ec-rise mt-6 text-[clamp(2.2rem,4.2vw,3.6rem)] text-navy" style={{ animationDelay: "0.05s" }}>
              <Accented text={c.heading} />
            </h1>
            <p className="ec-rise mt-6 max-w-xl text-[15.5px] leading-relaxed text-steel" style={{ animationDelay: "0.1s" }}>
              {c.text}
            </p>
            <div className="ec-rise mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap" style={{ animationDelay: "0.15s" }}>
              <InquiryCta className="btn-primary">
                {c.primaryLabel}
                <ArrowUpRight size={17} />
              </InquiryCta>
              <a href="#services" className="btn-ghost-light">
                {c.secondaryLabel}
                <ArrowDown size={16} aria-hidden="true" />
              </a>
            </div>
            <p className="mt-10 flex items-start gap-2 border-t border-navy/10 pt-6 text-[12.5px] leading-relaxed text-steel">
              <Globe2 size={15} className="mt-0.5 shrink-0 text-flame" aria-hidden="true" />
              {c.location}
            </p>
          </div>

          {/* An artboard mid-edit: rulers, a selected layer and a layers panel over a real photo. */}
          <figure className="relative lg:col-span-6">
            <div className="ec-pop relative rounded-[26px] border border-navy/10 bg-[#f4f2ee] p-3 pl-7 pt-7 sm:p-4 sm:pl-9 sm:pt-9">
              <span
                aria-hidden="true"
                className="absolute left-7 right-4 top-2 h-4 sm:left-9"
                style={{ background: "repeating-linear-gradient(90deg, rgba(16,27,53,0.25) 0 1px, transparent 1px 24px)" }}
              />
              <span
                aria-hidden="true"
                className="absolute bottom-4 left-2 top-7 w-4 sm:top-9"
                style={{ background: "repeating-linear-gradient(180deg, rgba(16,27,53,0.25) 0 1px, transparent 1px 24px)" }}
              />

              <div className="relative aspect-[4/3] overflow-hidden rounded-[16px] bg-mist">
                <Image
                  src={c.image.src}
                  alt={c.image.alt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 92vw, 680px"
                  className="object-cover"
                />

                {/* Selected layer: the brand palette, with transform handles */}
                <div aria-hidden="true" className="ec-rise absolute bottom-[7%] left-[6%] right-[30%] sm:right-[38%]" style={{ animationDelay: "0.55s" }}>
                  <div className="relative rounded-xl bg-white/95 p-2.5 shadow-[0_24px_40px_-24px_rgba(16,27,53,0.7)] outline outline-2 outline-offset-4 outline-flame">
                    <div className="flex gap-1.5">
                      {SWATCHES.map((hex) => (
                        <span key={hex} className="flex-1">
                          <span className="block h-9 rounded-md ring-1 ring-black/5 sm:h-11" style={{ background: hex }} />
                          <span className="mt-1 block text-[8.5px] font-semibold text-navy/60">{hex}</span>
                        </span>
                      ))}
                    </div>
                    {["-left-[9px] -top-[9px]", "-right-[9px] -top-[9px]", "-bottom-[9px] -left-[9px]", "-bottom-[9px] -right-[9px]"].map((pos) => (
                      <span key={pos} className={`absolute h-2.5 w-2.5 border-2 border-flame bg-white ${pos}`} />
                    ))}
                    <span className="absolute -top-8 left-0 rounded bg-flame px-1.5 py-0.5 text-[9px] font-bold text-white">W 312 · H 64</span>
                  </div>
                </div>

                {/* Artboard label */}
                <div aria-hidden="true" className="ec-rise absolute left-[6%] top-[7%] flex items-center gap-2 rounded-full bg-white/95 py-1.5 pl-1.5 pr-3 shadow-md" style={{ animationDelay: "0.4s" }}>
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-navy text-white">
                    <PenTool size={13} />
                  </span>
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-navy">Artboard 01</span>
                </div>
              </div>

              {/* Layers panel */}
              <div
                aria-hidden="true"
                className="ec-rise absolute -right-3 top-[18%] hidden w-[176px] rounded-2xl border border-navy/10 bg-white p-3 shadow-[0_30px_60px_-30px_rgba(16,27,53,0.55)] sm:block lg:-right-6"
                style={{ animationDelay: "0.7s" }}
              >
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-steel">
                  <Layers size={12} /> Layers
                </p>
                <ul className="mt-2 space-y-1">
                  {LAYERS.map((l) => (
                    <li
                      key={l}
                      className={`flex items-center justify-between rounded-lg px-2 py-1.5 text-[11px] font-semibold ${
                        l === "Colour palette" ? "bg-flame/10 text-flame" : "text-navy/75"
                      }`}
                    >
                      {l}
                      <Eye size={12} className="opacity-50" />
                    </li>
                  ))}
                </ul>
                <div className="mt-3 border-t border-navy/10 pt-2.5">
                  <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-steel">Type</p>
                  <p className="mt-1 text-[26px] font-extrabold leading-none text-navy">Aa</p>
                  <p className="mt-1 text-[10px] text-steel">Bold 800 · 32 / 36</p>
                </div>
              </div>
            </div>
            <figcaption className="mt-3 text-[11.5px] text-steel">
              Illustrative artboard showing how we build a design system — not a client project.
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
