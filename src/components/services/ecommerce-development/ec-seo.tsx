import Link from "next/link";
import { ArrowUpRight, Check, Search } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { EC_COPY } from "@/lib/copy/ecommerce-development";
import { copyOf } from "@/lib/copy";

type Copy = {
  label: string;
  heading: string;
  text: string;
  points: { title: string; copy: string }[];
  includedTitle: string;
  includedText: string;
  ongoingTitle: string;
  ongoingText: string;
  ongoingLinkLabel: string;
  ongoingLinkHref: string;
  disclaimer: string;
};

const SCHEMA = [
  ["{", ""],
  ['  "@type"', ': "Product",'],
  ['  "name"', ': "Terracotta Vase",'],
  ['  "image"', ': "…/terracotta-vase.webp",'],
  ['  "offers"', ": {"],
  ['    "price"', ': "4800",'],
  ['    "priceCurrency"', ': "PKR",'],
  ['    "availability"', ': "InStock"'],
  ["  }", ""],
  ["}", ""],
];

export function EcSeo({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(EC_COPY["ec.seo"], section);
  return (
    <section id="ecommerce-seo" className="border-t border-navy/10 bg-white py-24 lg:py-32">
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

        <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Anatomy of an indexable product page */}
          <div className="lg:col-span-6" aria-hidden="true">
            <div className="rounded-3xl bg-mist p-5 sm:p-7">
              <div className="flex items-center gap-2 rounded-full border border-navy/10 bg-white px-4 py-2.5 text-[12.5px] text-navy/55">
                <Search size={14} /> terracotta vase online
              </div>
              <div className="mt-4 rounded-2xl bg-white p-4 shadow-sm">
                <p className="text-[11.5px] text-navy/55">yourstore.com › ceramics › terracotta-vase</p>
                <p className="mt-1 text-[16px] font-bold text-[#1f3f99]">Terracotta Vase — Handmade Ceramics | yourstore</p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-navy/65">
                  Wheel-thrown terracotta vase, finished by hand. Three finishes, delivery across Pakistan.
                </p>
                <p className="mt-2 text-[12px] text-navy/60">
                  <span className="font-semibold text-navy">Rs 4,800</span> · In stock
                </p>
              </div>
              <div className="mt-4 overflow-hidden rounded-2xl bg-navy p-4 text-[11.5px] leading-[1.7] text-white/80">
                <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">Product structured data</p>
                {SCHEMA.map(([k, v], i) => (
                  <p key={i} className="whitespace-pre">
                    <span className="text-[#9dc0ff]">{k}</span>
                    <span className="text-[#ffb489]">{v}</span>
                  </p>
                ))}
              </div>
              <p className="mt-3 text-[11px] text-steel">Illustrative example for a demo product.</p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {c.points.map((p, i) => (
                <li key={i} className="flex gap-3">
                  <Check size={16} className="mt-0.5 shrink-0 text-flame" aria-hidden="true" />
                  <div>
                    <h3 className="text-[14.5px] font-bold text-navy">{p.title}</h3>
                    <p className="mt-0.5 text-[13px] leading-relaxed text-steel">{p.copy}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-10 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-navy/10 p-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-flame">{c.includedTitle}</p>
                <p className="mt-2 text-[13.5px] leading-relaxed text-steel">{c.includedText}</p>
              </div>
              <div className="rounded-2xl border border-navy/10 bg-mist p-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-steel">{c.ongoingTitle}</p>
                <p className="mt-2 text-[13.5px] leading-relaxed text-steel">{c.ongoingText}</p>
                <Link
                  href={c.ongoingLinkHref}
                  className="mt-3 inline-flex items-center gap-1 text-[13px] font-semibold text-navy underline decoration-flame decoration-2 underline-offset-4 hover:text-flame"
                >
                  {`${c.ongoingLinkLabel} `}
                  <ArrowUpRight size={13} aria-hidden="true" />
                </Link>
              </div>
            </div>
            <p className="mt-5 text-[12.5px] leading-relaxed text-steel">{c.disclaimer}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
