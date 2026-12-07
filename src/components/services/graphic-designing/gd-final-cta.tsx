import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { InquiryCta } from "@/components/ui/inquiry-cta";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { copyOf } from "@/lib/copy";
import { CTA_COPY } from "@/lib/copy/ctas";

const STRIPE = ["#ff5e1a", "#e8a33d", "#1f3d36", "#5b6ee1", "#b4475c", "#eaf2ff"];

type Copy = { eyebrow: string; heading: string; text: string; primaryLabel: string; secondaryLabel: string; secondaryHref: string };

export function GdFinalCta({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(CTA_COPY["gd.cta"], section);
  return (
    <section id="start" className="relative isolate overflow-hidden bg-navy text-white">
      {/* A palette strip that draws in from the left when the section is revealed. */}
      <Reveal y={0} className="flex h-2">
        {STRIPE.map((c) => (
          <span key={c} className="flex-1" style={{ background: c }} />
        ))}
      </Reveal>
      <div className="wrap py-24 text-center lg:py-32">
        <Reveal>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/45">{c.eyebrow}</p>
          <h2 className="mx-auto mt-6 max-w-4xl text-[clamp(2.4rem,5.2vw,4.6rem)]">
            <Accented text={c.heading} />
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-[16px] leading-relaxed text-white/65">{c.text}</p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <InquiryCta className="btn-primary">
              {c.primaryLabel}
              <ArrowUpRight size={17} />
            </InquiryCta>
            <Link href={c.secondaryHref} className="btn-ghost-dark">
              {c.secondaryLabel}
            </Link>
          </div>
          <p className="mt-10 text-[13px] text-white/45">
            Pair your design with:{" "}
            <Link href="/services/digital-marketing" className="text-white/75 underline decoration-white/25 underline-offset-4 hover:text-white">
              digital marketing
            </Link>
            ,{" "}
            <Link href="/services/web-development" className="text-white/75 underline decoration-white/25 underline-offset-4 hover:text-white">
              web development
            </Link>
            ,{" "}
            <Link href="/services/ecommerce-development" className="text-white/75 underline decoration-white/25 underline-offset-4 hover:text-white">
              e-commerce
            </Link>{" "}
            or{" "}
            <Link href="/services/ai-automation" className="text-white/75 underline decoration-white/25 underline-offset-4 hover:text-white">
              AI automation
            </Link>
            .
          </p>
        </Reveal>
      </div>
    </section>
  );
}
