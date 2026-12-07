import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { InquiryCta } from "@/components/ui/inquiry-cta";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { copyOf } from "@/lib/copy";
import { CTA_COPY } from "@/lib/copy/ctas";
import { EXTRA_PRODUCTS, ProductArt } from "./ec-art";

const FAN = [EXTRA_PRODUCTS.coffeeBag, EXTRA_PRODUCTS.pinkBag, EXTRA_PRODUCTS.aloe];

type Copy = { eyebrow: string; heading: string; text: string; primaryLabel: string; secondaryLabel: string; secondaryHref: string };

export function EcFinalCta({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(CTA_COPY["ec.cta"], section);
  return (
    <section id="start" className="relative isolate overflow-hidden bg-navy py-24 text-white lg:py-32">
      <div className="wrap relative grid items-center gap-14 lg:grid-cols-12">
        <Reveal className="lg:col-span-7">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/45">{c.eyebrow}</p>
          <h2 className="mt-6 text-[clamp(2.4rem,5vw,4.4rem)]">
            <Accented text={c.heading} />
          </h2>
          <p className="mt-6 max-w-xl text-[16px] leading-relaxed text-white/65">{c.text}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <InquiryCta className="btn-primary">
              {c.primaryLabel}
              <ArrowUpRight size={17} />
            </InquiryCta>
            <Link href={c.secondaryHref} className="btn-ghost-dark">
              {c.secondaryLabel}
            </Link>
          </div>
          <p className="mt-8 text-[13px] text-white/45">
            Also from NovaroX:{" "}
            <Link href="/services/web-development" className="text-white/75 underline decoration-white/25 underline-offset-4 hover:text-white">
              web development
            </Link>{" "}
            and{" "}
            <Link href="/services/digital-marketing" className="text-white/75 underline decoration-white/25 underline-offset-4 hover:text-white">
              digital marketing
            </Link>
            .
          </p>
        </Reveal>

        <div className="relative hidden h-[340px] lg:col-span-5 lg:block" aria-hidden="true">
          {FAN.map((p, i) => (
            <div
              key={p.id}
              className="absolute top-1/2 w-[200px] overflow-hidden rounded-3xl bg-white shadow-[0_40px_70px_-35px_rgba(0,0,0,0.85)]"
              style={{
                left: `${8 + i * 26}%`,
                transform: `translateY(-50%) rotate(${(i - 1) * 8}deg) translateY(${i === 1 ? -18 : 6}px)`,
                zIndex: i === 1 ? 2 : 1,
              }}
            >
              <ProductArt product={p} uid="cta" className="block aspect-square w-full" />
              <div className="flex items-center justify-between px-4 py-3 text-navy">
                <p className="text-[12.5px] font-bold">{p.name}</p>
                <p className="text-[12px] font-semibold text-navy/60">{p.price}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
