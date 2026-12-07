import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { InquiryCta } from "@/components/ui/inquiry-cta";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { copyOf } from "@/lib/copy";
import { CTA_COPY } from "@/lib/copy/ctas";

type Copy = {
  eyebrow: string;
  heading: string;
  text: string;
  primaryLabel: string;
  secondaryLabel: string;
  secondaryHref: string;
  stepsTitle: string;
  steps: { title: string; copy: string }[];
};

export function AiFinalCta({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(CTA_COPY["ai.cta"], section);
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
            </Link>
            ,{" "}
            <Link href="/services/ecommerce-development" className="text-white/75 underline decoration-white/25 underline-offset-4 hover:text-white">
              e-commerce development
            </Link>{" "}
            and{" "}
            <Link href="/services/digital-marketing" className="text-white/75 underline decoration-white/25 underline-offset-4 hover:text-white">
              digital marketing
            </Link>
            .
          </p>
        </Reveal>

        <Reveal delay={0.1} className="lg:col-span-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/45">{c.stepsTitle}</p>
          <ol className="mt-5 space-y-3">
            {c.steps.map((s, i) => (
              <li key={i}className="flex gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <span
                  aria-hidden="true"
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[12px] font-bold ${
                    i === 0 ? "bg-flame text-white" : "border border-white/20 text-white/70"
                  }`}
                >
                  {i + 1}
                </span>
                <span>
                  <span className="block text-[15px] font-bold">{s.title}</span>
                  <span className="mt-1 block text-[13px] leading-relaxed text-white/60">{s.copy}</span>
                </span>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
