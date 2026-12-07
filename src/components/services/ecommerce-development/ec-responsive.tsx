"use client";

import { useEffect, useRef, useState } from "react";
import { Monitor, Smartphone, Tablet } from "lucide-react";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";
import { Reveal } from "@/components/ui/reveal";
import { BEAUTY_STORE } from "./ec-art";
import { DemoStore, STORE_WIDTH, ScaledFrame } from "./ec-store";
import { Accented } from "@/components/page-builder/accent";
import { EC_COPY } from "@/lib/copy/ecommerce-development";

const STORE = BEAUTY_STORE;

type Copy = { label: string; heading: string; text: string; points: { title: string; copy: string }[] };

export function EcResponsive({ section }: { section?: object } = {}) {
  const c = { ...EC_COPY["ec.responsive"].defaults, ...section } as Copy;
  const reduce = useMountedReducedMotion();
  const [picked, setPicked] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const [touched, setTouched] = useState(false);
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // One shopper session mirrored on all three screens: browse a category, add to cart.
  useEffect(() => {
    if (reduce || touched || !inView) return;
    const id = window.setInterval(() => {
      setTick((t) => t + 1);
    }, 2400);
    return () => window.clearInterval(id);
  }, [reduce, touched, inView]);

  const category = picked ?? STORE.categories[Math.floor(tick / 2) % STORE.categories.length];
  const visible = category === "All" ? STORE.products : STORE.products.filter((p) => p.category === category);
  const addedId = tick % 2 === 1 ? visible[0]?.id ?? null : null;
  const cartCount = 1 + Math.ceil(tick / 2);

  const store = (size: "desktop" | "tablet" | "mobile") => (
    <DemoStore store={STORE} size={size} cartCount={cartCount} addedId={addedId} category={category} uid={`rs-${size}`} />
  );

  return (
    <section id="responsive" className="bg-white py-24 lg:py-32">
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

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <span className="text-[12px] font-semibold text-steel">Browse the demo store:</span>
          <div role="group" aria-label="Demo store category" className="flex flex-wrap gap-1.5">
            {STORE.categories.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={c === category}
                onClick={() => {
                  setTouched(true);
                  setPicked(c);
                }}
                className={`rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
                  c === category ? "bg-navy text-white" : "border border-navy/12 text-navy/70 hover:text-navy"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div ref={ref} className="mt-8 rounded-[28px] bg-[linear-gradient(160deg,#f6f9ff,#eaf2ff)] p-4 sm:p-8">
          <div className="grid grid-cols-12 items-end gap-4 sm:gap-6">
            <figure className="col-span-12 lg:col-span-7">
              <div className="overflow-hidden rounded-2xl border-[6px] border-navy bg-navy shadow-[0_40px_80px_-45px_rgba(16,27,53,0.8)]">
                <ScaledFrame width={STORE_WIDTH.desktop} aspect={0.62} className="rounded-[10px]">
                  {store("desktop")}
                </ScaledFrame>
              </div>
              <figcaption className="mt-3 flex items-center gap-1.5 text-[11.5px] font-semibold text-steel">
                <Monitor size={13} aria-hidden="true" /> Desktop · 1200 px
              </figcaption>
            </figure>
            <figure className="col-span-7 sm:col-span-8 lg:col-span-3">
              <div className="overflow-hidden rounded-[22px] border-[7px] border-navy bg-navy shadow-[0_40px_80px_-45px_rgba(16,27,53,0.8)]">
                <ScaledFrame width={STORE_WIDTH.tablet} aspect={1.32} className="rounded-[15px]">
                  {store("tablet")}
                </ScaledFrame>
              </div>
              <figcaption className="mt-3 flex items-center gap-1.5 text-[11.5px] font-semibold text-steel">
                <Tablet size={13} aria-hidden="true" /> Tablet · 768 px
              </figcaption>
            </figure>
            <figure className="col-span-5 sm:col-span-4 lg:col-span-2">
              <div className="overflow-hidden rounded-[26px] border-[6px] border-navy bg-navy shadow-[0_40px_80px_-45px_rgba(16,27,53,0.8)]">
                <ScaledFrame width={STORE_WIDTH.mobile} aspect={2.05} className="rounded-[20px]">
                  {store("mobile")}
                </ScaledFrame>
              </div>
              <figcaption className="mt-3 flex items-center gap-1.5 text-[11.5px] font-semibold text-steel">
                <Smartphone size={13} aria-hidden="true" /> Mobile · 390 px
              </figcaption>
            </figure>
          </div>
        </div>
        <p className="mt-3 text-[11.5px] text-steel">
          Illustrative demo store designed by NovaroX — one storefront with a dedicated layout for each screen.
        </p>

        <ul className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-3">
          {c.points.map((p, i) => (
            <li key={i} className="border-t border-navy/15 pt-4">
              <h3 className="text-[15px] font-bold text-navy">{p.title}</h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-steel">{p.copy}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
