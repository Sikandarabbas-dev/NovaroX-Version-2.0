import { ArrowUpRight, Mail } from "lucide-react";
import { InquiryCta } from "@/components/ui/inquiry-cta";
import { Accented } from "@/components/page-builder/accent";
import { copyOf } from "@/lib/copy";
import { CTA_COPY } from "@/lib/copy/ctas";
import { BookingCallCta } from "./dm-booking-cta";

type Copy = { eyebrow: string; heading: string; text: string; primaryLabel: string; secondaryLabel: string };

export function DmFinalCta({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(CTA_COPY["dm.cta"], section);
  return (
    <section className="relative overflow-hidden border-t border-white/10 bg-ink py-24 text-white lg:py-32">
      <div
        aria-hidden="true"
        className="bg-grid pointer-events-none absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_50%,black,transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[480px] w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(255,94,26,0.18),rgba(120,165,255,0.08)_50%,transparent_72%)] blur-2xl"
      />
      <div
        aria-hidden="true"
        className="spin-slow pointer-events-none absolute left-1/2 top-1/2 h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/[0.08]"
      />

      <div className="wrap relative z-10 mx-auto max-w-3xl text-center">
        <p className="eyebrow justify-center text-white/50">
          <span className="h-1.5 w-1.5 rounded-full bg-flame" />
          {c.eyebrow}
        </p>

        <h2 className="mt-6 font-tech text-[clamp(2.35rem,4.8vw,4.1rem)] font-normal leading-[1.03] tracking-[-0.02em]">
          <Accented text={c.heading} className="text-peach" />
        </h2>

        <p className="mx-auto mt-6 max-w-xl text-[15.5px] leading-relaxed text-white/65">{c.text}</p>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <BookingCallCta className="btn-primary w-full sm:w-auto">
            {c.primaryLabel}
            <ArrowUpRight size={17} />
          </BookingCallCta>
          <InquiryCta className="btn-ghost-dark w-full sm:w-auto">
            <Mail size={15} />
            {c.secondaryLabel}
          </InquiryCta>
        </div>
      </div>
    </section>
  );
}
