"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronRight, Minus, Plus, ShoppingBag, Truck } from "lucide-react";
import { CUSTOM_STORE_FEATURES } from "@/lib/ecommerce-development";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";
import { Reveal } from "@/components/ui/reveal";
import { DEMO_PRODUCTS, ProductArt } from "./ec-art";
import { ScaledFrame } from "./ec-store";
import { Accented } from "@/components/page-builder/accent";
import { EC_COPY } from "@/lib/copy/ecommerce-development";
import { overlay } from "@/lib/copy/plain";

type Copy = { label: string; heading: string; text: string; features: { title: string; copy: string }[] };

const BASE = DEMO_PRODUCTS[0];
// Each finish has its own product photo, as a real store would.
const FINISHES = [
  { name: "Terracotta", tone: "#c8643c", image: BASE.image, alt: BASE.alt },
  { name: "Sand", tone: "#d8cfc0", image: "/images/ecommerce/products/sand-ceramic-vase.webp", alt: "Matte sand-white ceramic vase on a marble plinth" },
  { name: "Ink", tone: "#2b2622", image: "/images/ecommerce/products/black-ceramic-vase.webp", alt: "Dark ink-black ceramic vase on a linen-covered table" },
];

/** Numbered marker that lights up when its feature is active. */
function Spot({ n, active, children, className = "" }: { n: number; active: boolean; children: ReactNode; className?: string }) {
  return (
    <div
      className={`relative rounded-xl transition-[box-shadow,opacity] duration-500 ${
        active ? "shadow-[0_0_0_3px_#ff5e1a]" : ""
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className={`absolute -left-3 -top-3 z-10 grid h-7 w-7 place-items-center rounded-full text-[12px] font-bold transition-all duration-500 ${
          active ? "scale-110 bg-flame text-white" : "bg-navy text-white"
        }`}
      >
        {n}
      </span>
      {children}
    </div>
  );
}

export function EcCustom({ section }: { section?: object } = {}) {
  const c = { ...EC_COPY["ec.custom"].defaults, ...section } as Copy;
  const features = overlay(CUSTOM_STORE_FEATURES, c.features);
  const reduce = useMountedReducedMotion();
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);
  const [finish, setFinish] = useState(0);
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Walk through the features until the visitor takes over.
  useEffect(() => {
    if (reduce || touched || !inView) return;
    const id = window.setInterval(() => {
      setActive((a) => {
        const next = (a + 1) % CUSTOM_STORE_FEATURES.length;
        if (CUSTOM_STORE_FEATURES[next].id === "variant") setFinish((f) => (f + 1) % FINISHES.length);
        return next;
      });
    }, 2600);
    return () => window.clearInterval(id);
  }, [reduce, touched, inView]);

  const pick = (i: number) => {
    setTouched(true);
    setActive(i);
  };
  const on = (id: string) => CUSTOM_STORE_FEATURES[active].id === id;
  const f = FINISHES[finish];
  const product = { ...BASE, tone: f.tone, image: f.image, alt: f.alt };

  return (
    <section id="custom-ecommerce" className="border-y border-navy/10 bg-[#fbf8f4] py-24 lg:py-32">
      <div className="wrap grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <Reveal>
            <p className="section-label">{c.label}</p>
            <h2 className="mt-5 text-[clamp(2rem,3.6vw,3.2rem)] text-navy">
              <Accented text={c.heading} />
            </h2>
            <p className="mt-6 text-[15px] leading-relaxed text-steel">{c.text}</p>
          </Reveal>

          <ol className="mt-10 border-t border-navy/10">
            {features.map((feat, i) => {
              const isOn = i === active;
              return (
                <li key={feat.id} className="border-b border-navy/10">
                  <button
                    type="button"
                    aria-pressed={isOn}
                    onClick={() => pick(i)}
                    onMouseEnter={() => pick(i)}
                    onFocus={() => pick(i)}
                    className="group flex w-full items-start gap-4 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-flame/60"
                  >
                    <span
                      className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold transition-colors ${
                        isOn ? "bg-flame text-white" : "bg-navy/[0.07] text-navy/60"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span>
                      <span className={`block text-[15px] font-bold transition-colors ${isOn ? "text-navy" : "text-navy/65 group-hover:text-navy"}`}>
                        {feat.title}
                      </span>
                      <span
                        className={`grid transition-[grid-template-rows] duration-500 ${isOn ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                      >
                        <span className="overflow-hidden text-[13.5px] leading-relaxed text-steel">
                          <span className="block pt-1.5">{feat.copy}</span>
                        </span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <div ref={ref} className="lg:col-span-7">
          <div className="lg:sticky lg:top-32">
            <div className="overflow-hidden rounded-[22px] border border-navy/10 bg-white shadow-[0_50px_100px_-55px_rgba(16,27,53,0.55)]">
              <ScaledFrame width={900} aspect={0.74}>
                <div className="h-full bg-white p-8 font-sans text-navy">
                  {/* Header */}
                  <Spot n={1} active={on("brand")} className="-mx-2 pl-6 pr-2 py-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[20px] font-extrabold tracking-[-0.04em]">
                        yourstore<span className="text-flame">.</span>
                      </span>
                      <span className="flex items-center gap-5 text-[13px] font-medium text-navy/65">
                        <span>Ceramics</span>
                        <span>Lighting</span>
                        <span>Textiles</span>
                        <span className="relative">
                          <ShoppingBag size={19} className="text-navy" aria-hidden="true" />
                          <span className="absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-flame px-1 text-[9.5px] font-bold text-white">
                            1
                          </span>
                        </span>
                      </span>
                    </div>
                  </Spot>

                  {/* Breadcrumb / catalog structure */}
                  <Spot n={2} active={on("nav")} className="-mx-2 mt-6 inline-block pl-6 pr-2 py-1">
                    <p className="flex items-center gap-1.5 text-[12px] font-medium text-navy/50">
                      Shop <ChevronRight size={12} aria-hidden="true" /> Ceramics <ChevronRight size={12} aria-hidden="true" /> Vases
                      <span className="ml-3 rounded bg-mist px-2 py-0.5 text-[11px] text-steel">/collections/ceramics/terracotta-vase</span>
                    </p>
                  </Spot>

                  <div className="mt-5 grid grid-cols-[1.05fr_1fr] gap-9">
                    {/* Gallery */}
                    <Spot n={3} active={on("gallery")}>
                      <ProductArt product={product} uid="pdp-main" sizes="(max-width: 768px) 55vw, 420px" className="block aspect-square w-full rounded-xl" />
                      <div className="mt-3 grid grid-cols-4 gap-2.5">
                        {/* Main view, a close-up, then the other two finishes. */}
                        {[
                          product,
                          product,
                          ...FINISHES.filter((_, j) => j !== finish).map((x) => ({ ...product, image: x.image, alt: x.alt })),
                        ].map((p, i) => (
                          <ProductArt
                            key={i}
                            product={p}
                            uid={`pdp-t${i}`}
                            detail={i === 1}
                            sizes="96px"
                            className={`block aspect-square w-full rounded-lg ${i === 0 ? "ring-2 ring-navy" : "opacity-80"}`}
                          />
                        ))}
                      </div>
                    </Spot>

                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-flame">Handmade ceramics</p>
                      <p className="mt-2 text-[30px] font-extrabold leading-tight tracking-[-0.035em]">{BASE.name}</p>
                      <p className="mt-2 text-[20px] font-bold">{BASE.price}</p>
                      <p className="mt-3 text-[13px] leading-relaxed text-navy/65">
                        Wheel-thrown and finished by hand. Each piece varies slightly in glaze and form.
                      </p>

                      {/* Variants */}
                      <Spot n={4} active={on("variant")} className="-mx-2 mt-5 pl-6 pr-2 py-2">
                        <p className="text-[12px] font-semibold">
                          Finish: <span className="font-medium text-navy/60">{f.name}</span>
                        </p>
                        <div className="mt-2.5 flex gap-2.5">
                          {FINISHES.map((fin, i) => (
                            <button
                              key={fin.name}
                              type="button"
                              aria-label={`Show ${fin.name} finish`}
                              aria-pressed={i === finish}
                              onClick={() => {
                                setTouched(true);
                                setFinish(i);
                                setActive(CUSTOM_STORE_FEATURES.findIndex((x) => x.id === "variant"));
                              }}
                              className={`h-9 w-9 rounded-full transition-shadow ${i === finish ? "ring-2 ring-navy ring-offset-2" : "ring-1 ring-navy/15"}`}
                              style={{ background: fin.tone }}
                            />
                          ))}
                        </div>
                        <div className="mt-4 flex gap-2">
                          {["Small", "Medium", "Large"].map((s, i) => (
                            <span
                              key={s}
                              className={`rounded-full px-4 py-2 text-[12px] font-semibold ${i === 1 ? "bg-navy text-white" : "border border-navy/15 text-navy/70"}`}
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </Spot>

                      {/* Cart */}
                      <Spot n={5} active={on("cart")} className="-mx-2 mt-5 pl-6 pr-2 py-2">
                        <div className="flex gap-3">
                          <span className="flex items-center gap-4 rounded-full border border-navy/15 px-4 py-3 text-[13px] font-bold">
                            <Minus size={14} aria-hidden="true" /> 1 <Plus size={14} aria-hidden="true" />
                          </span>
                          <span className="flex flex-1 items-center justify-center gap-2 rounded-full bg-flame py-3 text-[14px] font-bold text-white">
                            <ShoppingBag size={16} aria-hidden="true" /> Add to cart
                          </span>
                        </div>
                        <p className="mt-3 flex items-center gap-2 text-[12px] text-navy/60">
                          <Truck size={14} aria-hidden="true" /> Delivery in 3–5 working days
                        </p>
                      </Spot>

                      {/* Scalable structure */}
                      <Spot n={6} active={on("scale")} className="-mx-2 mt-5 pl-6 pr-2 py-2">
                        <div className="grid grid-cols-3 gap-2 text-center">
                          {[
                            ["Collections", "38"],
                            ["Products", "1,240"],
                            ["Variants", "3,960"],
                          ].map(([k, v]) => (
                            <div key={k} className="rounded-lg bg-mist px-2 py-2">
                              <p className="text-[15px] font-extrabold">{v}</p>
                              <p className="text-[10.5px] font-medium text-navy/55">{k}</p>
                            </div>
                          ))}
                        </div>
                      </Spot>
                    </div>
                  </div>
                </div>
              </ScaledFrame>
            </div>
            <p className="mt-4 text-[11.5px] text-steel">
              Illustrative product page for a demo store. Catalog figures show the kind of scale a
              well-structured store handles; they are not client data.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
