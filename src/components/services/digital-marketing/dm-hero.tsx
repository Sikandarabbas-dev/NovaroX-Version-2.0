import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, ChevronRight, Globe2, Sparkles } from "lucide-react";
import { Accented } from "@/components/page-builder/accent";
import { copyOf } from "@/lib/copy";
import { HERO_COPY } from "@/lib/copy/heroes";
import { BookingCallCta } from "./dm-booking-cta";

const ORBIT_CHANNELS = [
  { label: "Google Ads", tag: "Search Intent", x: 64, y: 68, accent: "#FF5E1A" },
  { label: "Meta Ads", tag: "Paid Social", x: 356, y: 74, accent: "#9DC0FF" },
  { label: "SEO", tag: "Organic Growth", x: 54, y: 318, accent: "#9DC0FF" },
  { label: "TikTok Ads", tag: "Short-Form Video", x: 364, y: 312, accent: "#FF5E1A" },
];

const rise = (y: number, delay: number, duration: number) =>
  ({ "--rise-y": `${y}px`, animationDelay: `${delay}s`, animationDuration: `${duration}s` }) as CSSProperties;

type Copy = {
  eyebrow: string;
  heading: string;
  text: string;
  primaryLabel: string;
  secondaryLabel: string;
  location: string;
  tagline: string;
};

// Server component: entrance and signal animations are CSS / native SVG (see .dm-rise,
// .dm-pop and .dm-pulse in globals.css), so the hero ships no animation JavaScript.
export function DmHero({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(HERO_COPY["dm.hero"], section);
  return (
    <>
      <section
        id="top"
        className="relative isolate overflow-hidden border-b border-white/10 bg-navy text-white"
      >
      <div
        aria-hidden="true"
        className="bg-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_80%_70%_at_60%_35%,black,transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-24 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(255,94,26,0.16),transparent_65%)] blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-44 -left-24 h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(150,185,255,0.12),transparent_65%)] blur-2xl"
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
              Digital Marketing
            </li>
          </ol>
        </nav>

        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <p className="dm-rise eyebrow text-white/55" style={rise(10, 0, 0.55)}>
              <span className="h-1.5 w-1.5 rounded-full bg-flame" />
              {c.eyebrow}
            </p>

            <h1
              style={rise(14, 0.05, 0.65)}
              className="dm-rise mt-6 font-tech text-[clamp(2.65rem,5.2vw,4.7rem)] font-normal leading-[1.01] tracking-[-0.018em]"
            >
              <Accented text={c.heading} className="text-peach" />
            </h1>

            <p
              style={rise(12, 0.1, 0.65)}
              className="dm-rise mt-6 max-w-xl text-[15.5px] leading-relaxed text-white/65"
            >
              {c.text}
            </p>

            <div
              style={rise(10, 0.14, 0.6)}
              className="dm-rise mt-8 flex flex-col gap-3 sm:flex-row"
            >
              <BookingCallCta className="btn-primary">
                {c.primaryLabel}
                <ArrowUpRight size={17} />
              </BookingCallCta>
              <a href="#services-overview" className="btn-ghost-dark">
                {c.secondaryLabel}
                <ArrowDown size={15} />
              </a>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-6 text-[12px] text-white/50">
              <span className="inline-flex items-center gap-2">
                <Globe2 size={14} className="text-flame" />
                {c.location}
              </span>
              <span className="inline-flex items-center gap-2">
                <Sparkles size={14} className="text-ice/80" />
                {c.tagline}
              </span>
            </div>
          </div>

          {/* Interactive / Animated SVG Growth Signal System */}
          <div className="relative lg:col-span-5">
            <div
              className="dm-pop relative mx-auto max-w-[440px] rounded-3xl border border-white/10 bg-[#081024]/90 p-5 shadow-[0_36px_90px_-35px_rgba(0,0,0,0.85)] backdrop-blur-md sm:p-6"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/45">
                <span>Connected Channel System</span>
                <span className="inline-flex items-center gap-1.5 text-flame">
                  <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-flame" />
                  Live Architecture
                </span>
              </div>

              <div className="relative mt-4 aspect-square w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-[radial-gradient(circle_at_50%_50%,rgba(120,165,255,0.1),rgba(7,14,31,0.9)_70%)]">
                <svg
                  viewBox="0 0 420 400"
                  className="h-full w-full"
                  role="img"
                  aria-label="Animated digital marketing system diagram connecting Google Ads, Meta Ads, SEO, and TikTok Ads to a central conversion core"
                >
                  <defs>
                    <linearGradient id="dm-hero-beam-orange" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FF5E1A" stopOpacity="0.85" />
                      <stop offset="100%" stopColor="#EAF2FF" stopOpacity="0.25" />
                    </linearGradient>
                    <linearGradient id="dm-hero-beam-ice" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#9DC0FF" stopOpacity="0.7" />
                      <stop offset="100%" stopColor="#FF5E1A" stopOpacity="0.3" />
                    </linearGradient>
                  </defs>

                  {/* Concentric orbits */}
                  <circle
                    cx="210"
                    cy="195"
                    r="142"
                    fill="none"
                    stroke="rgba(234,242,255,0.09)"
                    strokeDasharray="4 6"
                    className="spin-slow origin-[210px_195px]"
                  />
                  <circle
                    cx="210"
                    cy="195"
                    r="96"
                    fill="none"
                    stroke="rgba(255,94,26,0.18)"
                    strokeWidth="1"
                  />
                  <circle
                    cx="210"
                    cy="195"
                    r="54"
                    fill="rgba(16,27,53,0.9)"
                    stroke="rgba(255,94,26,0.45)"
                    strokeWidth="1.5"
                  />

                  {/* Connecting animated data paths */}
                  {ORBIT_CHANNELS.map((node, index) => {
                    const path = `M ${node.x} ${node.y} Q 210 ${index < 2 ? 140 : 250} 210 195`;
                    return (
                      <g key={node.label}>
                        <path
                          d={path}
                          fill="none"
                          stroke={
                            node.accent === "#FF5E1A"
                              ? "url(#dm-hero-beam-orange)"
                              : "url(#dm-hero-beam-ice)"
                          }
                          strokeWidth="1.5"
                          strokeDasharray="5 5"
                        />
                        {/* Signal travelling to the core — native SVG animation, no JS per frame. */}
                        <circle className="dm-pulse" r="3.2" cx={node.x} cy={node.y} fill={node.accent} opacity="0.2">
                          <animateMotion
                            path={`M0 0 L${210 - node.x} ${195 - node.y}`}
                            dur={`${2.6 + index * 0.35}s`}
                            begin={`${index * 0.5}s`}
                            repeatCount="indefinite"
                            calcMode="spline"
                            keyTimes="0;1"
                            keySplines="0.42 0 0.58 1"
                          />
                          <animate
                            attributeName="opacity"
                            values="0.15;1;0.15"
                            keyTimes="0;0.5;1"
                            dur={`${2.6 + index * 0.35}s`}
                            begin={`${index * 0.5}s`}
                            repeatCount="indefinite"
                            calcMode="spline"
                            keySplines="0.42 0 0.58 1;0.42 0 0.58 1"
                          />
                        </circle>
                      </g>
                    );
                  })}

                  {/* Center conversion hub */}
                  <text
                    x="210"
                    y="188"
                    textAnchor="middle"
                    fill="#FF5E1A"
                    fontSize="9"
                    fontWeight="700"
                    letterSpacing="2"
                  >
                    STRATEGY
                  </text>
                  <text
                    x="210"
                    y="207"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="13"
                    fontWeight="600"
                  >
                    Growth Core
                  </text>
                </svg>

                {/* Floating semantic labels over SVG nodes */}
                <div className="pointer-events-none absolute inset-0">
                  <div className="float-slow absolute left-3 top-3 rounded-xl border border-white/12 bg-navy/90 px-3 py-2 backdrop-blur-sm">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-flame">
                      Search
                    </p>
                    <p className="text-[11.5px] font-semibold text-white">Google Ads</p>
                  </div>
                  <div className="float-slower absolute right-3 top-3 rounded-xl border border-white/12 bg-navy/90 px-3 py-2 text-right backdrop-blur-sm">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#9DC0FF]">
                      Paid Social
                    </p>
                    <p className="text-[11.5px] font-semibold text-white">Meta Ads</p>
                  </div>
                  <div className="float-slower absolute bottom-3 left-3 rounded-xl border border-white/12 bg-navy/90 px-3 py-2 backdrop-blur-sm">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#9DC0FF]">
                      Organic
                    </p>
                    <p className="text-[11.5px] font-semibold text-white">Technical &amp; Local SEO</p>
                  </div>
                  <div className="float-slow absolute bottom-3 right-3 rounded-xl border border-white/12 bg-navy/90 px-3 py-2 text-right backdrop-blur-sm">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-flame">
                      Video
                    </p>
                    <p className="text-[11.5px] font-semibold text-white">TikTok &amp; Social</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-2.5 py-2.5">
                  <p className="text-[9.5px] uppercase tracking-[0.14em] text-white/40">Focus</p>
                  <p className="mt-0.5 text-[11.5px] font-semibold text-white">Buyer Intent</p>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-2.5 py-2.5">
                  <p className="text-[9.5px] uppercase tracking-[0.14em] text-white/40">Tracking</p>
                  <p className="mt-0.5 text-[11.5px] font-semibold text-white">Full Funnel</p>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-2.5 py-2.5">
                  <p className="text-[9.5px] uppercase tracking-[0.14em] text-white/40">Reach</p>
                  <p className="mt-0.5 text-[11.5px] font-semibold text-white">PK &amp; Global</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    </>
  );
}
