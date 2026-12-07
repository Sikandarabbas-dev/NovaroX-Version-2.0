import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { InquiryCta } from "@/components/ui/inquiry-cta";
import { Accented } from "@/components/page-builder/accent";
import { copyOf } from "@/lib/copy";
import { HERO_COPY } from "@/lib/copy/heroes";

// The hero artwork. Swap this one constant for a higher-resolution, licensed version of the
// eagle (see docs/image-credits.md); the composition below is driven by its aspect ratio.
const EAGLE = {
  src: "/images/hero-eagle.png",
  width: 624,
  height: 748,
  alt: "An eagle formed from luminous white, blue and gold light particles and flowing light strands, wings sweeping across a black sky",
};

// Full-screen, near-black hero. The eagle is a full-bleed background layer (not a boxed image):
// it runs up behind the transparent Home header and down to the bottom edge, and its edges are
// masked into the black so there is no visible rectangle. Copy stays on the left over a soft
// dark wash so it remains readable over the light strands.
type Copy = { eyebrow: string; heading: string; text: string; primaryLabel: string; secondaryLabel: string };

export function Hero({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(HERO_COPY["home.hero"], section);
  return (
    <section
      id="top"
      data-header-hero
      className="hero-section relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-[#03050a] text-white lg:min-h-[max(100svh,640px)]"
    >
      <div className="pointer-events-none absolute inset-0 -z-10">
        {/* .hero-eagle positions and animates the whole eagle; the art and the rear-wing
            extension move together inside it. */}
        <div className="hero-eagle absolute left-1/2 top-[-4%] h-[64%] aspect-[624/748] -translate-x-[38%] sm:top-[-6%] sm:h-[78%] md:h-[96%] md:-translate-x-[22%]">
          <div className="hero-eagle-art absolute inset-0">
            <Image
              src={EAGLE.src}
              alt={EAGLE.alt}
              fill
              priority
              fetchPriority="high"
              quality={92}
              sizes="(max-width: 768px) 90vw, (max-width: 1280px) 75vw, 1200px"
              className="object-cover"
            />
          </div>
          {/* Desktop: the rear wing and tail strands carried on past the right edge. Built from the
              same artwork (its own back-wing region, offset and blended in with screen), so the
              particles, strands and colours match; nothing is stretched. */}
          <div aria-hidden="true" className="hero-eagle-ext absolute hidden lg:block">
            <Image
              src={EAGLE.src}
              alt=""
              fill
              loading="eager"
              quality={92}
              // Same sizes (and so the same URL) as the main layer: the browser reuses that
              // download instead of fetching a second, lazily loaded copy of the artwork.
              sizes="(max-width: 768px) 90vw, (max-width: 1280px) 75vw, 1200px"
              className="object-cover"
            />
          </div>
          {/* Desktop: fine light strands and sparkle points trailing off the rear wing toward the
              right edge (vector, generated once; see docs/image-credits.md). */}
          <div aria-hidden="true" className="hero-eagle-strands absolute hidden lg:block" />
        </div>
      </div>

      {/* Edge blending + readability: a top fade for the transparent header, a left wash behind
          the copy, and a bottom fade into the next section. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(3,5,10,0.45)_0%,transparent_14%,transparent_88%,#03050a_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 hidden bg-[linear-gradient(90deg,rgba(3,5,10,0.85)_0%,rgba(3,5,10,0.55)_24%,rgba(3,5,10,0.12)_36%,transparent_44%)] lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,transparent_30%,rgba(3,5,10,0.78)_56%,rgba(3,5,10,0.95)_100%)] md:bg-[linear-gradient(180deg,transparent_46%,rgba(3,5,10,0.8)_64%,rgba(3,5,10,0.95)_100%)] lg:hidden"
      />

      <div className="wrap flex flex-1 flex-col justify-end pb-14 pt-[46svh] sm:pb-16 md:pt-[52svh] lg:justify-center lg:pb-20 lg:pt-32">
        <div className="max-w-[34rem]">
          <p className="dm-rise flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-white/60">
            <span aria-hidden="true" className="h-px w-8 bg-flame" />
            {c.eyebrow}
          </p>

          <h1
            className="dm-rise mt-5 max-w-[15ch] text-[length:var(--hero-font)] font-semibold leading-[1.06] tracking-[-0.035em]"
            style={{ animationDelay: "0.05s" }}
          >
            <Accented text={c.heading} as="span" className="text-flame" />
          </h1>

          <p
            className="dm-rise mt-5 max-w-[30rem] text-[15px] leading-[1.7] text-white/70 sm:text-[15.5px]"
            style={{ animationDelay: "0.1s" }}
          >
            {c.text}
          </p>

          <div className="dm-rise mt-8 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: "0.15s" }}>
            <InquiryCta className="btn-primary">
              {c.primaryLabel}
              <ArrowUpRight size={17} />
            </InquiryCta>
            <a href="#services" className="btn-ghost-dark group">
              {c.secondaryLabel}
              <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-0.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
