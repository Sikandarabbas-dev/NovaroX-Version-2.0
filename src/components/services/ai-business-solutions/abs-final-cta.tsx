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
  promptsTitle: string;
  prompts: string[];
};

export function AbsFinalCta({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(CTA_COPY["abs.cta"], section);
  return (
    <section id="start" className="relative isolate overflow-hidden bg-navy py-24 text-white lg:py-32">
      <div aria-hidden="true" className="bg-dots absolute inset-0 -z-10" />
      <div className="wrap grid items-center gap-14 lg:grid-cols-12">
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
            Related services:{" "}
            <Link href="/services/ai-automation" className="text-white/75 underline decoration-white/25 underline-offset-4 hover:text-white">
              AI automation
            </Link>
            ,{" "}
            <Link href="/services/web-development" className="text-white/75 underline decoration-white/25 underline-offset-4 hover:text-white">
              web development
            </Link>
            ,{" "}
            <Link href="/services/ecommerce-development" className="text-white/75 underline decoration-white/25 underline-offset-4 hover:text-white">
              e-commerce
            </Link>{" "}
            and{" "}
            <Link href="/services/digital-marketing" className="text-white/75 underline decoration-white/25 underline-offset-4 hover:text-white">
              digital marketing
            </Link>
            .
          </p>
        </Reveal>

        <Reveal delay={0.1} className="lg:col-span-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/45">{c.promptsTitle}</p>
          <ul className="mt-5 space-y-3">
            {c.prompts.map((p, i) => (
              <li
                key={i}
                className={`rounded-2xl border px-5 py-4 text-[14.5px] font-semibold leading-snug ${
                  i === 0 ? "border-flame/50 bg-flame/[0.08]" : "border-white/10 bg-white/[0.04]"
                } ${i === 1 ? "lg:ml-8" : ""} ${i === 2 ? "lg:ml-16" : ""}`}
              >
                {p}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
