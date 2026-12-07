"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, ChevronRight, Globe2, Lock, ShoppingBag } from "lucide-react";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";
import { InquiryCta } from "@/components/ui/inquiry-cta";
import { Accented } from "@/components/page-builder/accent";
import { HERO_COPY } from "@/lib/copy/heroes";
import { FASHION_STORE, ProductArt } from "./ec-art";
import { DemoStore, STORE_WIDTH, ScaledFrame } from "./ec-store";

// Order in which the demo shopper adds products to the cart.
const SEQUENCE = ["handbag", "watch", "sunglasses", "jacket", "wallet", "backpack"];

type Copy = {
  eyebrow: string;
  heading: string;
  text: string;
  primaryLabel: string;
  secondaryLabel: string;
  secondaryHref: string;
  location: string;
};

export function EcHero({ section }: { section?: object } = {}) {
  const c = { ...HERO_COPY["ec.hero"].defaults, ...section } as Copy;
  const reduce = useMountedReducedMotion();
  const visualRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(false);

  // Only run the loop while the storefront is on screen.
  useEffect(() => {
    const el = visualRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduce || !visible) return;
    const id = window.setInterval(() => setStep((s) => s + 1), 2800);
    return () => window.clearInterval(id);
  }, [reduce, visible]);

  const shownStep = reduce ? 2 : step;
  const addedId = shownStep > 0 ? SEQUENCE[(shownStep - 1) % SEQUENCE.length] : null;
  const added = FASHION_STORE.products.find((p) => p.id === addedId) ?? null;
  const cartCount = shownStep === 0 ? 0 : ((shownStep - 1) % 6) + 1;

  return (
    <section
      id="top"
      className="relative isolate overflow-hidden border-b border-navy/10 bg-[linear-gradient(180deg,#f6f9ff_0%,#eaf2ff_100%)] text-navy"
    >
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
              E-Commerce Development
            </li>
          </ol>
        </nav>

        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <p className="ec-rise inline-flex items-center gap-2 rounded-full border border-navy/10 bg-white px-3 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.18em] text-steel">
              <ShoppingBag size={13} className="text-flame" aria-hidden="true" />
              {c.eyebrow}
            </p>

            <h1 className="ec-rise mt-6 text-[clamp(2.2rem,4vw,3.55rem)] text-navy" style={{ animationDelay: "0.05s" }}>
              <Accented text={c.heading} />
            </h1>

            <p className="ec-rise mt-6 max-w-xl text-[15.5px] leading-relaxed text-steel" style={{ animationDelay: "0.1s" }}>
              {c.text}
            </p>

            <div className="ec-rise mt-8 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: "0.15s" }}>
              <InquiryCta className="btn-primary">
                {c.primaryLabel}
                <ArrowUpRight size={17} />
              </InquiryCta>
              <Link href={c.secondaryHref} className="btn-ghost-light bg-white">
                {c.secondaryLabel}
              </Link>
            </div>

            <p className="mt-10 flex items-start gap-2 border-t border-navy/10 pt-6 text-[12.5px] leading-relaxed text-steel">
              <Globe2 size={15} className="mt-0.5 shrink-0 text-flame" aria-hidden="true" />
              {c.location}
            </p>
          </div>

          {/* Demo storefront with a live cart */}
          <div className="relative lg:col-span-6">
            <figure ref={visualRef} className="ec-pop relative mx-auto w-full max-w-[600px]">
              <div className="overflow-hidden rounded-[22px] border border-navy/10 bg-white shadow-[0_50px_100px_-50px_rgba(16,27,53,0.55)]">
                <div className="flex items-center gap-3 border-b border-navy/[0.07] px-4 py-2.5">
                  <span className="flex gap-1.5" aria-hidden="true">
                    <span className="h-2 w-2 rounded-full bg-navy/15" />
                    <span className="h-2 w-2 rounded-full bg-navy/15" />
                    <span className="h-2 w-2 rounded-full bg-navy/15" />
                  </span>
                  <span className="flex flex-1 items-center justify-center gap-1.5 text-[10.5px] font-medium text-steel/70">
                    <Lock size={9} aria-hidden="true" />
                    {FASHION_STORE.domain}
                  </span>
                  <span className="rounded-full bg-ice px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.12em] text-steel">
                    Demo
                  </span>
                </div>
                <ScaledFrame width={STORE_WIDTH.desktop} aspect={0.64}>
                  <DemoStore store={FASHION_STORE} size="desktop" cartCount={cartCount} addedId={addedId} uid="hero" eager />
                </ScaledFrame>
              </div>

              {/* "Added to cart" toast */}
              <div aria-hidden="true" className="absolute -bottom-6 right-3 sm:-right-4 sm:bottom-10">
                {added ? (
                  <div
                    key={shownStep}
                    className="ec-toast flex w-[230px] items-center gap-3 rounded-2xl border border-navy/10 bg-white p-2.5 shadow-[0_24px_50px_-24px_rgba(16,27,53,0.6)]"
                  >
                    <ProductArt product={added} uid="toast" className="h-12 w-12 shrink-0 rounded-xl" />
                    <div className="min-w-0">
                      <p className="flex items-center gap-1 text-[10.5px] font-bold text-flame">
                        <Check size={12} aria-hidden="true" /> Added to cart
                      </p>
                      <p className="truncate text-[12.5px] font-semibold text-navy">{added.name}</p>
                      <p className="text-[11.5px] text-steel">{added.price}</p>
                    </div>
                  </div>
                ) : null}
              </div>
              <figcaption className="sr-only">
                Illustrative online store designed by NovaroX, showing products, categories,
                search and a shopping cart.
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
