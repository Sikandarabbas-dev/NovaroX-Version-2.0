"use client";

import { useEffect, useRef, useState } from "react";
import { BarChart3, Boxes, LayoutGrid, Package, Search, ShoppingCart, Users } from "lucide-react";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";
import { Reveal } from "@/components/ui/reveal";
import { DEMO_PRODUCTS, ProductArt } from "./ec-art";
import { Accented } from "@/components/page-builder/accent";
import { EC_COPY } from "@/lib/copy/ecommerce-development";

type Copy = { label: string; heading: string; text: string; points: { title: string; copy: string }[] };

type Row = { id: string; status: "Active" | "Draft"; variants: { name: string; sku: string; stock: number }[] };

const ROWS: Row[] = [
  { id: "bowl", status: "Active", variants: [{ name: "Speckled / Small", sku: "BW-SP-S", stock: 18 }, { name: "Speckled / Medium", sku: "BW-SP-M", stock: 4 }, { name: "Speckled / Large", sku: "BW-SP-L", stock: 11 }] },
  { id: "mug", status: "Active", variants: [{ name: "Blue glaze", sku: "MG-BL", stock: 64 }, { name: "White glaze", sku: "MG-WH", stock: 37 }] },
  { id: "lamp", status: "Active", variants: [{ name: "Natural / UK plug", sku: "LP-NT-UK", stock: 6 }, { name: "Natural / EU plug", sku: "LP-NT-EU", stock: 0 }] },
  { id: "cushion", status: "Draft", variants: [{ name: "Oat / 45 cm", sku: "CS-OT-45", stock: 22 }, { name: "Clay / 45 cm", sku: "CS-CL-45", stock: 15 }] },
  { id: "candle", status: "Active", variants: [{ name: "Cedar / 200 g", sku: "CN-CD-200", stock: 3 }, { name: "Fig / 200 g", sku: "CN-FG-200", stock: 41 }] },
];

const P = Object.fromEntries(DEMO_PRODUCTS.map((p) => [p.id, p]));
const total = (r: Row) => r.variants.reduce((a, v) => a + v.stock, 0);
const stockTone = (n: number) => (n === 0 ? "text-[#c0392b]" : n < 8 ? "text-[#b7791f]" : "text-[#2f8a4c]");

export function EcCatalog({ section }: { section?: object } = {}) {
  const c = { ...EC_COPY["ec.catalog"].defaults, ...section } as Copy;
  const reduce = useMountedReducedMotion();
  const [selected, setSelected] = useState(0);
  const [touched, setTouched] = useState(false);
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduce || touched || !inView) return;
    const id = window.setInterval(() => setSelected((s) => (s + 1) % ROWS.length), 3000);
    return () => window.clearInterval(id);
  }, [reduce, touched, inView]);

  const row = ROWS[selected];
  const product = P[row.id];

  return (
    <section id="catalog" className="bg-white py-24 lg:py-32">
      <div className="wrap grid gap-14 lg:grid-cols-12 lg:gap-14">
        <div ref={ref} className="order-2 lg:order-1 lg:col-span-7">
          <div className="overflow-hidden rounded-[22px] border border-navy/10 bg-[#f7f8fb] shadow-[0_50px_100px_-55px_rgba(16,27,53,0.5)]">
            <div className="flex">
              {/* Admin sidebar */}
              <div className="hidden w-[150px] shrink-0 border-r border-navy/[0.07] bg-white p-4 sm:block" aria-hidden="true">
                <p className="text-[14px] font-extrabold tracking-[-0.03em] text-navy">
                  yourstore<span className="text-flame">.</span>
                </p>
                <ul className="mt-5 space-y-1 text-[12px] font-semibold text-navy/60">
                  {[
                    [LayoutGrid, "Overview"],
                    [ShoppingCart, "Orders"],
                    [Package, "Products"],
                    [Boxes, "Inventory"],
                    [Users, "Customers"],
                    [BarChart3, "Analytics"],
                  ].map(([Icon, label]) => {
                    const I = Icon as typeof Package;
                    const isOn = label === "Products";
                    return (
                      <li key={label as string} className={`flex items-center gap-2 rounded-lg px-2 py-1.5 ${isOn ? "bg-navy text-white" : ""}`}>
                        <I size={13} /> {label as string}
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="min-w-0 flex-1 p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[15px] font-bold text-navy">Products</p>
                  <span className="flex items-center gap-1.5 rounded-lg border border-navy/10 bg-white px-2.5 py-1.5 text-[11px] text-navy/45">
                    <Search size={12} aria-hidden="true" /> Search
                  </span>
                </div>

                <div className="mt-3 overflow-hidden rounded-xl border border-navy/[0.07] bg-white">
                  <div className="grid grid-cols-[1fr_44px_64px] sm:grid-cols-[1fr_64px_56px_70px] gap-2 border-b border-navy/[0.07] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-navy/40">
                    <span>Product</span>
                    <span className="hidden sm:block">Status</span>
                    <span className="text-right">Stock</span>
                    <span className="text-right">Price</span>
                  </div>
                  <ul aria-label="Demo product list">
                    {ROWS.map((r, i) => {
                      const p = P[r.id];
                      const isOn = i === selected;
                      return (
                        <li key={r.id}>
                          <button
                            type="button"
                            aria-pressed={isOn}
                            onClick={() => {
                              setTouched(true);
                              setSelected(i);
                            }}
                            className={`grid w-full grid-cols-[1fr_44px_64px] sm:grid-cols-[1fr_64px_56px_70px] items-center gap-2 border-b border-navy/[0.05] px-3 py-2 text-left transition-colors last:border-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-flame/60 ${
                              isOn ? "bg-flame/[0.07]" : "hover:bg-mist"
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              <ProductArt product={p} uid="adm" className="h-8 w-8 shrink-0 rounded-md" />
                              <span className="truncate text-[12px] font-semibold text-navy">{p.name}</span>
                            </span>
                            <span
                              className={`hidden w-fit rounded-full px-2 py-0.5 text-[10px] font-bold sm:block ${
                                r.status === "Active" ? "bg-[#e6f4ea] text-[#2f8a4c]" : "bg-navy/[0.06] text-navy/55"
                              }`}
                            >
                              {r.status}
                            </span>
                            <span className={`text-right text-[12px] font-bold ${stockTone(total(r))}`}>{total(r)}</span>
                            <span className="text-right text-[12px] font-semibold text-navy">{p.price}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* Variant panel for the selected product */}
                <div key={row.id} className="ec-toast mt-3 rounded-xl border border-navy/[0.07] bg-white p-3.5">
                  <div className="flex items-center gap-3">
                    <ProductArt product={product} uid="adm-panel" className="h-11 w-11 shrink-0 rounded-lg" />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-bold text-navy">{product.name}</p>
                      <p className="text-[11px] text-steel">
                        {product.category} · {row.variants.length} variants
                      </p>
                    </div>
                  </div>
                  <ul className="mt-3 space-y-1.5">
                    {row.variants.map((v) => (
                      <li key={v.sku} className="flex items-center justify-between rounded-lg bg-mist px-2.5 py-1.5 text-[11.5px]">
                        <span className="font-semibold text-navy">{v.name}</span>
                        <span className="flex items-center gap-3">
                          <span className="text-navy/45">{v.sku}</span>
                          <span className={`w-20 whitespace-nowrap text-right font-bold ${stockTone(v.stock)}`}>
                            {v.stock === 0 ? "Sold out" : `${v.stock} in stock`}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
          <p className="mt-4 text-[11.5px] text-steel">Illustrative store admin with demo products — select a product to see its variants and stock.</p>
        </div>

        <div className="order-1 lg:order-2 lg:col-span-5">
          <Reveal>
            <p className="section-label">{c.label}</p>
            <h2 className="mt-5 text-[clamp(2rem,3.6vw,3.2rem)] text-navy">
              <Accented text={c.heading} />
            </h2>
            <p className="mt-6 text-[15px] leading-relaxed text-steel">{c.text}</p>
          </Reveal>
          <dl className="mt-9 grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {c.points.map((pt, i) => (
              <div key={i} className="border-t border-navy/10 pt-3">
                <dt className="text-[14px] font-bold text-navy">{pt.title}</dt>
                <dd className="mt-1 text-[13px] leading-relaxed text-steel">{pt.copy}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
