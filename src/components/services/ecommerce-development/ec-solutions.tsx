import { Check, Plus, RefreshCw } from "lucide-react";
import { EC_SOLUTIONS } from "@/lib/ecommerce-development";
import { SectionHead } from "@/components/ui/section-head";
import { Reveal } from "@/components/ui/reveal";
import { EXTRA_PRODUCTS as X, ProductArt } from "./ec-art";
import { Accented } from "@/components/page-builder/accent";
import { EC_COPY } from "@/lib/copy/ecommerce-development";
import { overlay } from "@/lib/copy/plain";
import { Inline } from "@/components/page-builder/generic-sections";
import { copyOf } from "@/lib/copy";

type Copy = {
  label: string;
  heading: string;
  text: string;
  solutions: { title: string; description: string; points: string[] }[];
  note: string;
};

// Each card shows a different kind of store: jewellery brand, outdoor gear, trade supplies,
// gourmet food, a single audio product and a furniture store.
const GOURMET = [X.honey, X.oil, X.chocolate, X.coffee, X.matcha, X.spices];

function CustomVisual() {
  return (
    <div className="flex h-full items-center gap-4 p-5">
      <div className="w-[46%] overflow-hidden rounded-xl bg-white shadow-sm">
        <ProductArt product={X.necklace} uid="sol-custom" className="block aspect-square w-full" />
        <div className="space-y-1 p-2.5">
          <div className="h-1.5 w-3/4 rounded-full bg-navy/70" />
          <div className="h-1.5 w-1/3 rounded-full bg-flame" />
        </div>
      </div>
      <div className="flex-1 space-y-3">
        <p className="text-[28px] font-extrabold leading-none tracking-[-0.04em] text-navy">Aa</p>
        <div className="flex gap-1.5">
          {["#1b1a17", "#c9a24a", "#efe6d6", "#7a6a55"].map((c) => (
            <span key={c} className="h-6 w-6 rounded-md ring-1 ring-navy/10" style={{ background: c }} />
          ))}
        </div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-steel">Your brand system</p>
      </div>
    </div>
  );
}

function B2cVisual() {
  return (
    <div className="flex h-full items-end justify-center pt-5">
      <div className="w-[150px] rounded-t-[26px] border-[5px] border-b-0 border-navy bg-white p-2">
        <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-navy/15" />
        <ProductArt product={X.bottle} uid="sol-b2c" className="block aspect-square w-full rounded-xl" />
        <p className="mt-2 text-[10.5px] font-semibold text-navy">{X.bottle.name}</p>
        <div className="mt-1 flex items-center justify-between">
          <span className="text-[11px] font-bold text-navy">{X.bottle.price}</span>
          <span className="rounded-full bg-flame px-2 py-1 text-[9px] font-bold text-white">Add to cart</span>
        </div>
      </div>
    </div>
  );
}

function B2bVisual() {
  const rows = [
    ["SKU-1042", "Kraft Mailer Box", "500"],
    ["SKU-2210", "Tissue Paper Pack", "120"],
    ["SKU-3307", "Thank-You Cards", "250"],
  ];
  return (
    <div className="flex h-full flex-col justify-center p-5">
      <div className="overflow-hidden rounded-xl bg-white text-[10.5px] shadow-sm">
        <div className="flex items-center justify-between border-b border-navy/[0.07] px-3 py-2">
          <span className="font-bold text-navy">Quick order</span>
          <span className="inline-flex items-center gap-1 text-steel">
            <RefreshCw size={10} aria-hidden="true" /> Reorder
          </span>
        </div>
        {rows.map(([sku, name, qty]) => (
          <div key={sku} className="grid grid-cols-[64px_1fr_36px] items-center gap-2 border-b border-navy/[0.05] px-3 py-1.5 last:border-0">
            <span className="font-medium text-steel/70">{sku}</span>
            <span className="truncate font-semibold text-navy">{name}</span>
            <span className="rounded bg-mist px-1.5 py-0.5 text-center font-bold text-navy">{qty}</span>
          </div>
        ))}
      </div>
      <p className="mt-2 text-right text-[10px] font-semibold text-steel">Trade account · bulk pricing</p>
    </div>
  );
}

function CatalogVisual() {
  return (
    <div className="flex h-full flex-col justify-center p-5">
      <div className="mb-2.5 flex gap-1.5">
        {["All", "Pantry", "Drinks"].map((c, i) => (
          <span key={c} className={`rounded-full px-2.5 py-1 text-[9.5px] font-bold ${i === 1 ? "bg-navy text-white" : "bg-white text-navy/60"}`}>
            {c}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {GOURMET.map((p) => (
          <ProductArt key={p.id} product={p} uid="sol-cat" className="block aspect-square w-full rounded-lg" />
        ))}
      </div>
    </div>
  );
}

function SingleVisual() {
  return (
    <div className="flex h-full items-center gap-4 p-5">
      <ProductArt product={X.headphones} uid="sol-single" className="block aspect-square w-[52%] rounded-2xl" />
      <div className="flex-1">
        <p className="text-[13px] font-extrabold leading-tight text-navy">{X.headphones.name}</p>
        <p className="mt-1 text-[12px] font-bold text-navy">{X.headphones.price}</p>
        <div className="mt-2 flex gap-1.5">
          {["#22252c", "#d9d4cc", "#5d7fa6"].map((c, i) => (
            <span key={c} className={`h-4 w-4 rounded-full ${i === 0 ? "ring-2 ring-flame ring-offset-1" : ""}`} style={{ background: c }} />
          ))}
        </div>
        <span className="mt-3 inline-flex rounded-full bg-navy px-3 py-1.5 text-[10px] font-bold text-white">Buy now</span>
      </div>
    </div>
  );
}

function RedesignVisual() {
  return (
    <div className="grid h-full grid-cols-2 gap-2 p-5">
      <div className="rounded-xl bg-[#e9e9e9] p-2.5">
        <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-navy/40">Before</p>
        <div className="mt-2 h-3 rounded bg-[#c9c9c9]" />
        <div className="mt-2 grid grid-cols-3 gap-1">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="aspect-square rounded-sm bg-[#d4d4d4]" />
          ))}
        </div>
        <div className="mt-2 h-1.5 w-2/3 rounded bg-[#cfcfcf]" />
      </div>
      <div className="rounded-xl bg-white p-2.5 shadow-sm">
        <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-flame">After</p>
        <div className="mt-2 overflow-hidden rounded-md">
          <ProductArt product={X.armchair} uid="sol-redesign" className="block aspect-[2/1] w-full" />
        </div>
        <div className="mt-2 grid grid-cols-2 gap-1">
          <ProductArt product={X.plant} uid="sol-redesign" className="block aspect-square w-full rounded-sm" />
          <ProductArt product={X.wingchair} uid="sol-redesign" className="block aspect-square w-full rounded-sm" />
        </div>
      </div>
    </div>
  );
}

const VISUALS: Record<string, () => React.JSX.Element> = {
  custom: CustomVisual,
  b2c: B2cVisual,
  b2b: B2bVisual,
  catalog: CatalogVisual,
  single: SingleVisual,
  redesign: RedesignVisual,
};

const TINT: Record<string, string> = {
  custom: "bg-[#f4ede6]",
  b2c: "bg-ice",
  b2b: "bg-[#eef1f6]",
  catalog: "bg-[#f1f4ec]",
  single: "bg-[#f3eff8]",
  redesign: "bg-mist",
};

export function EcSolutions({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(EC_COPY["ec.solutions"], section);
  const solutions = overlay(EC_SOLUTIONS, c.solutions);
  return (
    <section id="solutions" className="bg-white py-24 lg:py-32">
      <div className="wrap">
        <SectionHead
          label={c.label}
          wide
          title={<Accented text={c.heading} />}
          copy={<p>{c.text}</p>}
        />

        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:mt-20 lg:grid-cols-3">
          {solutions.map((s, i) => {
            const Visual = VISUALS[s.id];
            return (
              <li key={s.id}>
                <Reveal delay={(i % 3) * 0.06} y={18} className="h-full">
                  <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-navy/10 bg-white transition-shadow duration-500 hover:shadow-[0_30px_60px_-35px_rgba(16,27,53,0.45)]">
                    <div className={`h-48 ${TINT[s.id]} transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]`} aria-hidden="true">
                      <Visual />
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <p className="text-[11px] font-bold text-flame">{s.index}</p>
                      <h3 className="mt-2 text-[19px] font-bold tracking-[-0.02em] text-navy">{s.title}</h3>
                      <p className="mt-2 text-[14px] leading-relaxed text-steel">{s.description}</p>
                      <ul className="mt-auto flex flex-wrap gap-x-4 gap-y-1.5 pt-5">
                        {s.points.map((pt, pi) => (
                          <li key={pi} className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-navy">
                            <Check size={13} className="text-flame" aria-hidden="true" />
                            {pt}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                </Reveal>
              </li>
            );
          })}
        </ul>
        <p className="mt-8 text-[13px] text-steel">
          <Plus size={13} className="mr-1 inline text-flame" aria-hidden="true" />
          <Inline text={c.note} linkClassName="font-semibold text-navy underline decoration-flame decoration-2 underline-offset-4 hover:text-flame" />
        </p>
      </div>
    </section>
  );
}
