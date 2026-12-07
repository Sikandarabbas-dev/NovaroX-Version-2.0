"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { ArrowDown, ArrowUpRight, ChevronRight, Globe2 } from "lucide-react";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";
import { PREVIEWS } from "@/lib/web-development";
import { InquiryCta } from "@/components/ui/inquiry-cta";
import { accentParts } from "@/components/page-builder/accent";
import { HERO_COPY } from "@/lib/copy/heroes";
import { BrowserFrame } from "./wd-browser";

const EASE = [0.16, 1, 0.3, 1] as const;
const REVEAL = "1.1s cubic-bezier(0.65,0,0.35,1)";

type Copy = {
  eyebrow: string;
  headingLines: string[];
  text: string;
  primaryLabel: string;
  secondaryLabel: string;
  location: string;
};

// Simplified markup of the previewed page (novaroxdigital.com).
const CODE = [
  { indent: 0, parts: [["kw", "<Header"], ["at", " cta"], ["st", '="Let’s talk"'], ["kw", " />"]] },
  { indent: 0, parts: [["kw", "<section"], ["at", " class"], ["st", '="hero"'], ["kw", ">"]] },
  { indent: 1, parts: [["kw", "<h1>"], ["tx", "Grow brand faster"], ["kw", "</h1>"]] },
  { indent: 1, parts: [["kw", "<p>"], ["tx", "Data-driven strategies…"], ["kw", "</p>"]] },
  { indent: 1, parts: [["kw", "<Button"], ["at", " href"], ["st", '="/contact"'], ["kw", " />"]] },
  { indent: 1, parts: [["kw", "<HeroImage"], ["at", " badges"], ["kw", " />"]] },
  { indent: 0, parts: [["kw", "</section>"]] },
] as const;

const TOKEN_CLASS: Record<string, string> = {
  kw: "text-[#ff9a6b]",
  at: "text-[#9dc0ff]",
  st: "text-[#b9e6a8]",
  tx: "text-white/75",
};

/** Real screenshot revealed top-to-bottom over a matching wireframe. */
function RevealShot({
  live,
  scan,
  wire,
  children,
}: {
  live: boolean;
  /** Play the scan line (only once the loop has rebuilt the page, not on first paint). */
  scan: boolean;
  wire: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#141414]">
      <div className="absolute inset-0 transition-opacity duration-700" style={{ opacity: live ? 0 : 1 }}>
        {wire}
      </div>
      <div
        className="absolute inset-0"
        style={{ clipPath: live ? "inset(0 0 0 0)" : "inset(0 0 100% 0)", transition: `clip-path ${REVEAL}` }}
      >
        {children}
      </div>
      {scan ? (
        <span
          key="scan"
          aria-hidden="true"
          className="wd-scan pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-flame shadow-[0_0_14px_2px_rgba(255,94,26,0.55)]"
        />
      ) : null}
    </div>
  );
}

function DesktopWire() {
  const line = "rounded-full border border-dashed border-white/20";
  return (
    <div className="relative h-full p-[4%]">
      <div className={`h-[9%] w-full ${line}`} />
      <div className="mt-[9%] grid h-[62%] grid-cols-2 gap-[6%]">
        <div className="flex flex-col justify-center gap-[7%]">
          <div className="h-[13%] w-[85%] rounded-md border border-dashed border-white/25" />
          <div className="h-[13%] w-[55%] rounded-md border border-dashed border-flame/40" />
          <div className="h-[4%] w-[80%] rounded-full bg-white/10" />
          <div className="h-[4%] w-[65%] rounded-full bg-white/10" />
          <div className="flex gap-[5%]">
            <div className="h-6 w-[34%] rounded-full border border-dashed border-flame/45" />
            <div className="h-6 w-[30%] rounded-full border border-dashed border-white/25" />
          </div>
        </div>
        <div className="relative rounded-xl border border-dashed border-white/20">
          <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden="true">
            <path d="M0 0 L100 100 M100 0 L0 100" stroke="rgba(255,255,255,0.12)" strokeWidth="0.4" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function MobileWire() {
  return (
    <div className="flex h-full flex-col gap-2 p-2">
      <div className="h-5 rounded-full border border-dashed border-white/20" />
      <div className="h-[38%] rounded-lg border border-dashed border-white/20" />
      <div className="mx-auto h-3 w-3/4 rounded border border-dashed border-white/25" />
      <div className="mx-auto h-3 w-1/2 rounded border border-dashed border-flame/40" />
      <div className="mx-auto h-1.5 w-2/3 rounded-full bg-white/10" />
    </div>
  );
}

export function WdHero({ section }: { section?: object } = {}) {
  const c = { ...HERO_COPY["wd.hero"].defaults, ...section } as Copy;
  const lines = c.headingLines.map(accentParts);
  const reduce = useMountedReducedMotion();
  // The real site is shown first (so it paints immediately), then the loop rebuilds it:
  // real page (held) → wireframe → real page …
  const [live, setLive] = useState(true);
  const [cycled, setCycled] = useState(false);

  useEffect(() => {
    if (reduce) return;
    let next = false;
    const step = () => {
      const now = next;
      setLive(now);
      if (!now) setCycled(true);
      next = !now;
      id = window.setTimeout(step, now ? 6500 : 1700);
    };
    let id = window.setTimeout(step, 4200);
    return () => window.clearTimeout(id);
  }, [reduce]);

  const showLive = reduce || live;
  const scan = cycled && showLive;

  return (
    <section id="top" className="relative isolate overflow-hidden border-b border-white/10 bg-navy text-white">
      {/* Clean deep-navy background with one restrained pool of light behind the composition. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_78%_55%,rgba(234,242,255,0.07),transparent_70%)]"
      />

      <div className="wrap relative z-10 pb-16 pt-28 sm:pt-32 lg:pb-24 lg:pt-36">
        <nav aria-label="Breadcrumb" className="mb-8">
          <ol className="flex flex-wrap items-center gap-1.5 text-[11.5px] font-medium text-white/45">
            <li>
              <Link href="/" className="transition-colors hover:text-white">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight size={13} className="text-white/25" />
            </li>
            <li>
              <Link href="/#services" className="transition-colors hover:text-white">
                Services
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight size={13} className="text-white/25" />
            </li>
            <li aria-current="page" className="text-white/80">
              Web Development
            </li>
          </ol>
        </nav>

        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <p className="inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-white/60">
              <span className="text-flame">&lt;/&gt;</span>
              {c.eyebrow}
            </p>

            <h1 className="mt-6 font-tech text-[clamp(2.5rem,5vw,4.5rem)] font-normal leading-[1.02] tracking-[-0.018em]">
              {lines.map((line, li) => (
                <span key={li} className="block overflow-hidden pb-[0.06em]">
                  <motion.span
                    className="block"
                    initial={reduce ? false : { y: "105%" }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.8, delay: 0.05 + li * 0.09, ease: EASE }}
                  >
                    {line.map((part, pi) =>
                      part.accent ? (
                        <em key={pi} className="text-peach">
                          {part.text}
                        </em>
                      ) : (
                        <span key={pi}>{part.text}</span>
                      )
                    )}
                  </motion.span>
                  {li < lines.length - 1 ? " " : null}
                </span>
              ))}
            </h1>

            <motion.p
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3, ease: EASE }}
              className="mt-6 max-w-xl text-[15.5px] leading-relaxed text-white/65"
            >
              {c.text}
            </motion.p>

            <motion.div
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.38, ease: EASE }}
              className="mt-8 flex flex-col gap-3 sm:flex-row"
            >
              <InquiryCta className="btn-primary">
                {c.primaryLabel}
                <ArrowUpRight size={17} />
              </InquiryCta>
              <a href="#capabilities" className="btn-ghost-dark">
                {c.secondaryLabel}
                <ArrowDown size={15} />
              </a>
            </motion.div>

            <p className="mt-10 flex items-start gap-2 border-t border-white/10 pt-6 text-[12.5px] leading-relaxed text-white/55">
              <Globe2 size={15} className="mt-0.5 shrink-0 text-flame" aria-hidden="true" />
              {c.location}
            </p>
          </div>

          {/* Layered browser composition */}
          <div className="relative lg:col-span-6">
            <div className="relative mx-auto aspect-[560/440] w-full max-w-[580px]">
              {/* Code editor (back layer) */}
              <motion.div
                aria-hidden="true"
                initial={reduce ? false : { opacity: 0, x: -20, y: 10 }}
                animate={{ opacity: 1, x: 0, y: 0 }}
                transition={{ duration: 0.9, delay: 0.15, ease: EASE }}
                className="absolute left-0 top-0 w-[62%]"
              >
                <div className={reduce ? "" : "float-slower"}>
                  <BrowserFrame route="src/app/page.tsx" tone="dark" bodyClassName="px-4 py-4">
                    <div className="space-y-[7px] font-mono text-[8.5px] leading-none sm:text-[10px]">
                      {CODE.map((line, i) => (
                        <motion.div
                          key={i}
                          className="flex whitespace-nowrap"
                          initial={reduce ? false : { opacity: 0, x: -6 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.35, delay: 0.5 + i * 0.17 }}
                        >
                          <span className="w-5 shrink-0 text-white/20">{i + 1}</span>
                          <span style={{ paddingLeft: `${line.indent * 12}px` }}>
                            {line.parts.map(([k, t], j) => (
                              <span key={j} className={TOKEN_CLASS[k]}>
                                {t}
                              </span>
                            ))}
                          </span>
                        </motion.div>
                      ))}
                      <div className="flex">
                        <span className="w-5 shrink-0 text-white/20">{CODE.length + 1}</span>
                        <span className="wd-caret inline-block h-[10px] w-[6px] bg-flame" />
                      </div>
                    </div>
                  </BrowserFrame>
                </div>
              </motion.div>

              {/* Real website (front layer) */}
              <motion.div
                initial={reduce ? false : { y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.3, ease: EASE }}
                className="absolute bottom-[4%] right-0 w-[84%]"
              >
                <div className={reduce ? "" : "float-slow"}>
                  <BrowserFrame route={PREVIEWS.hero.route} bodyClassName="relative aspect-[16/10]">
                    <RevealShot live={showLive} scan={scan} wire={<DesktopWire />}>
                      <Image
                        src={PREVIEWS.hero.src}
                        alt={PREVIEWS.hero.alt}
                        fill
                        priority
                        sizes="(max-width: 1024px) 84vw, 500px"
                        className="object-cover object-top"
                      />
                    </RevealShot>
                  </BrowserFrame>
                </div>
              </motion.div>

              {/* Same website on a phone */}
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.5, ease: EASE }}
                className="absolute bottom-0 left-[3%] w-[22%] max-w-[118px]"
              >
                <div className="rounded-[20px] border border-white/15 bg-ink p-[5px] shadow-[0_30px_60px_-28px_rgba(0,0,0,0.85)]">
                  <div className="relative aspect-[390/780] overflow-hidden rounded-[15px]">
                    <RevealShot live={showLive} scan={scan} wire={<MobileWire />}>
                      <Image
                        src={PREVIEWS.heroMobile.src}
                        alt={PREVIEWS.heroMobile.alt}
                        fill
                        loading="eager"
                        sizes="118px"
                        className="object-cover object-top"
                      />
                    </RevealShot>
                  </div>
                </div>
              </motion.div>

              <span
                aria-hidden="true"
                className="float-slow absolute right-2 top-[8%] hidden items-center rounded-full border border-navy/10 bg-white px-3 py-1.5 font-mono text-[10px] text-steel shadow-sm sm:inline-flex"
              >
                <span className={`mr-1.5 ${showLive ? "text-[#2f8a4c]" : "text-flame"}`}>●</span>
                {showLive ? "deployed" : "building…"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
