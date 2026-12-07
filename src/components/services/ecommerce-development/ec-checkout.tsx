"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, CircleDot, Lock, Mail, Minus, Package, Plus, Truck } from "lucide-react";
import { CHECKOUT_STEPS } from "@/lib/ecommerce-development";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";
import { Accented } from "@/components/page-builder/accent";
import { EC_COPY } from "@/lib/copy/ecommerce-development";
import { overlay } from "@/lib/copy/plain";
import { Reveal } from "@/components/ui/reveal";
import { EXTRA_PRODUCTS, ProductArt } from "./ec-art";

const ITEMS = [
  { product: EXTRA_PRODUCTS.smartwatch, qty: 1 },
  { product: EXTRA_PRODUCTS.earbuds, qty: 2 },
];

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-navy/12 bg-white px-3 py-2">
      <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-navy/45">{label}</p>
      <p className="mt-0.5 text-[12.5px] font-semibold text-navy">{value}</p>
    </div>
  );
}

function Totals() {
  return (
    <div className="space-y-1.5 border-t border-navy/10 pt-3 text-[12px]">
      <p className="flex justify-between text-navy/60">
        <span>Subtotal</span>
        <span>Rs 39,700</span>
      </p>
      <p className="flex justify-between text-navy/60">
        <span>Delivery</span>
        <span>Free</span>
      </p>
      <p className="flex justify-between text-[14px] font-extrabold text-navy">
        <span>Total</span>
        <span>Rs 39,700</span>
      </p>
    </div>
  );
}

function Screen({ step }: { step: string }) {
  if (step === "cart")
    return (
      <>
        <p className="text-[17px] font-extrabold tracking-[-0.02em]">Your cart</p>
        <ul className="mt-3 space-y-2.5">
          {ITEMS.map(({ product, qty }) => (
            <li key={product.id} className="flex items-center gap-3 rounded-2xl bg-white p-2">
              <ProductArt product={product} uid="co" className="h-14 w-14 shrink-0 rounded-xl" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-bold">{product.name}</p>
                <p className="text-[11.5px] text-navy/55">{product.price}</p>
              </div>
              <span className="flex items-center gap-2 rounded-full border border-navy/12 px-2 py-1 text-[11px] font-bold">
                <Minus size={11} aria-hidden="true" /> {qty} <Plus size={11} aria-hidden="true" />
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-auto">
          <Totals />
          <span className="mt-3 flex items-center justify-center rounded-full bg-navy py-3 text-[13px] font-bold text-white">
            Checkout
          </span>
        </div>
      </>
    );
  if (step === "details")
    return (
      <>
        <p className="text-[17px] font-extrabold tracking-[-0.02em]">Delivery details</p>
        <p className="mt-1 text-[11px] text-navy/50">Checking out as guest</p>
        <div className="mt-3 space-y-2">
          <Field label="Full name" value="Sara Ahmed" />
          <Field label="Phone" value="+92 3XX XXXXXXX" />
          <Field label="Address" value="House 12, Street 4" />
          <div className="grid grid-cols-2 gap-2">
            <Field label="City" value="Lahore" />
            <Field label="Postcode" value="54000" />
          </div>
        </div>
        <span className="mt-auto flex items-center justify-center rounded-full bg-navy py-3 text-[13px] font-bold text-white">
          Continue to payment
        </span>
      </>
    );
  if (step === "payment")
    return (
      <>
        <p className="text-[17px] font-extrabold tracking-[-0.02em]">Payment</p>
        <div className="mt-3 space-y-2">
          {["Card", "Digital wallet", "Cash on delivery"].map((m, i) => (
            <div
              key={m}
              className={`flex items-center gap-3 rounded-xl border px-3 py-3 text-[12.5px] font-semibold ${
                i === 0 ? "border-navy bg-white" : "border-navy/12 bg-white/70 text-navy/70"
              }`}
            >
              <CircleDot size={15} className={i === 0 ? "text-flame" : "text-navy/25"} aria-hidden="true" />
              {m}
            </div>
          ))}
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-[10.5px] text-navy/50">
          <Lock size={11} aria-hidden="true" /> Methods depend on your platform and market
        </p>
        <div className="mt-auto">
          <Totals />
          <span className="mt-3 flex items-center justify-center rounded-full bg-flame py-3 text-[13px] font-bold text-white">
            Place order
          </span>
        </div>
      </>
    );
  return (
    <>
      <p className="text-[17px] font-extrabold tracking-[-0.02em]">Order confirmation</p>
      <p className="mt-1 text-[11px] text-navy/50">Order #EXAMPLE-1042</p>
      <div className="mt-3 rounded-2xl bg-white p-3">
        {ITEMS.map(({ product, qty }) => (
          <p key={product.id} className="flex justify-between py-1 text-[12px]">
            <span className="font-semibold">
              {product.name} × {qty}
            </span>
          </p>
        ))}
      </div>
      <p className="mt-4 text-[10.5px] font-bold uppercase tracking-[0.14em] text-navy/45">What happens next</p>
      <ul className="mt-2 space-y-2 text-[12px] font-semibold">
        <li className="flex items-center gap-2.5">
          <Mail size={14} className="text-flame" aria-hidden="true" /> Confirmation email
        </li>
        <li className="flex items-center gap-2.5">
          <Package size={14} className="text-navy/50" aria-hidden="true" /> Packed & dispatched
        </li>
        <li className="flex items-center gap-2.5">
          <Truck size={14} className="text-navy/50" aria-hidden="true" /> Delivery updates
        </li>
      </ul>
    </>
  );
}

type Copy = { label: string; heading: string; text: string; steps: { label: string; title: string; copy: string }[] };

export function EcCheckout({ section }: { section?: object } = {}) {
  const c = { ...EC_COPY["ec.checkout"].defaults, ...section } as Copy;
  const steps = overlay(CHECKOUT_STEPS, c.steps);
  const reduce = useMountedReducedMotion();
  const [step, setStep] = useState(0);
  const [touched, setTouched] = useState(false);
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduce || touched || !inView) return;
    const id = window.setInterval(() => setStep((s) => (s + 1) % CHECKOUT_STEPS.length), 3000);
    return () => window.clearInterval(id);
  }, [reduce, touched, inView]);

  const current = steps[step];

  return (
    <section id="checkout" className="border-y border-navy/10 bg-ice/60 py-24 lg:py-32">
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

        <div ref={ref} className="mt-14 grid items-center gap-12 lg:grid-cols-12">
          <ol className="space-y-3 lg:col-span-6">
            {steps.map((s, i) => {
              const isOn = i === step;
              const done = i < step;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    aria-pressed={isOn}
                    onClick={() => {
                      setTouched(true);
                      setStep(i);
                    }}
                    className={`flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-all duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame/60 ${
                      isOn ? "border-navy/15 bg-white shadow-[0_24px_50px_-30px_rgba(16,27,53,0.45)]" : "border-transparent hover:bg-white/60"
                    }`}
                  >
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-[12px] font-bold transition-colors ${
                        isOn ? "bg-flame text-white" : done ? "bg-navy text-white" : "bg-navy/[0.08] text-navy/55"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span>
                      <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-steel/70">{s.label}</span>
                      <span className="mt-0.5 block text-[16px] font-bold text-navy">{s.title}</span>
                      <span className="mt-1 block text-[13.5px] leading-relaxed text-steel">{s.copy}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="lg:col-span-6">
            <div className="mx-auto w-full max-w-[300px]">
              <div className="rounded-[42px] border-[7px] border-navy bg-navy shadow-[0_50px_90px_-40px_rgba(16,27,53,0.7)]">
                <div className="relative flex aspect-[9/17.5] flex-col overflow-hidden rounded-[35px] bg-[#fbf8f4] px-4 pb-4 pt-9 text-navy">
                  <span aria-hidden="true" className="absolute left-1/2 top-2.5 h-[18px] w-[72px] -translate-x-1/2 rounded-full bg-navy" />
                  <div className="mb-3 flex items-center justify-between text-[11px] font-semibold text-navy/55" aria-hidden="true">
                    <ChevronLeft size={16} />
                    <span>gadgetry.</span>
                    <span className="flex gap-1">
                      {CHECKOUT_STEPS.map((s, i) => (
                        <span key={s.id} className={`h-1 rounded-full transition-all duration-500 ${i <= step ? "w-4 bg-flame" : "w-2 bg-navy/15"}`} />
                      ))}
                    </span>
                  </div>
                  <div key={current.id} className="ec-toast flex flex-1 flex-col">
                    <Screen step={current.id} />
                  </div>
                </div>
              </div>
              <p className="mt-4 text-center text-[11.5px] text-steel">
                Example checkout screens — no real order or payment is processed.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
