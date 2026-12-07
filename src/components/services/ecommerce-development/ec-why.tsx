import { Check } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { EC_COPY } from "@/lib/copy/ecommerce-development";
import { Inline } from "@/components/page-builder/generic-sections";
import { copyOf } from "@/lib/copy";

type Copy = {
  label: string;
  heading: string;
  text: string;
  receiptTitle: string;
  receiptTag: string;
  reasons: { title: string; copy: string }[];
  footerLabel: string;
  footerValue: string;
};

export function EcWhy({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(EC_COPY["ec.why"], section);
  return (
    <section id="why-novarox" className="bg-white py-24 lg:py-32">
      <div className="wrap grid items-start gap-14 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-5 lg:sticky lg:top-32">
          <p className="section-label">{c.label}</p>
          <h2 className="mt-5 text-[clamp(2rem,3.6vw,3.2rem)] text-navy">
            <Accented text={c.heading} />
          </h2>
          <p className="mt-6 text-[15px] leading-relaxed text-steel">
            <Inline text={c.text} linkClassName="font-semibold text-navy underline decoration-flame decoration-2 underline-offset-4 hover:text-flame" />
          </p>
        </Reveal>

        <Reveal delay={0.08} className="lg:col-span-7">
          <div className="relative mx-auto max-w-[560px] rounded-t-3xl bg-[#fbf8f4] px-6 pb-10 pt-7 shadow-[0_40px_80px_-50px_rgba(16,27,53,0.5)] sm:px-9">
            <div className="flex items-baseline justify-between border-b border-dashed border-navy/20 pb-4">
              <p className="text-[18px] font-extrabold tracking-[-0.02em] text-navy">{c.receiptTitle}</p>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-steel">{c.receiptTag}</p>
            </div>
            <ul className="divide-y divide-dashed divide-navy/15">
              {c.reasons.map((w, i) => (
                <li key={i} className="flex gap-4 py-4">
                  <span className="mt-0.5 text-[11px] font-bold text-flame">{String(i + 1).padStart(2, "0")}</span>
                  <div className="flex-1">
                    <h3 className="text-[15px] font-bold text-navy">{w.title}</h3>
                    <p className="mt-0.5 text-[13.5px] leading-relaxed text-steel">{w.copy}</p>
                  </div>
                  <Check size={16} className="mt-1 shrink-0 text-[#2f8a4c]" aria-hidden="true" />
                </li>
              ))}
            </ul>
            <div className="mt-2 flex items-center justify-between border-t-2 border-navy pt-4">
              <p className="text-[14px] font-extrabold text-navy">{c.footerLabel}</p>
              <p className="text-right text-[13px] font-semibold text-navy">{c.footerValue}</p>
            </div>
            {/* torn receipt edge */}
            <span
              aria-hidden="true"
              className="absolute inset-x-0 -bottom-3 h-3"
              style={{
                background:
                  "linear-gradient(-45deg, transparent 6px, #fbf8f4 0) 0 0 / 12px 12px repeat-x, linear-gradient(45deg, transparent 6px, #fbf8f4 0) 0 0 / 12px 12px repeat-x",
              }}
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
