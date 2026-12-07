import Link from "next/link";
import { ArrowDown, ArrowRight, CalendarClock, FileText } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { InquiryCta } from "@/components/ui/inquiry-cta";
import { Accented } from "@/components/page-builder/accent";
import { copyOf } from "@/lib/copy";
import { HERO_COPY } from "@/lib/copy/heroes";

type Copy = {
  eyebrow: string;
  heading: string;
  text: string;
  topics: string[];
  inquiryTitle: string;
  inquiryText: string;
  callTitle: string;
  callText: string;
};

export function ContactHero({ section }: { section?: object } = {}) {
  const c = copyOf<Copy>(HERO_COPY["contact.hero"], section);
  return (
    <section className="relative isolate overflow-hidden bg-navy text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_50%_60%_at_90%_0%,rgba(150,185,255,0.16),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="bg-grid pointer-events-none absolute inset-0 -z-10 opacity-50 [mask-image:linear-gradient(180deg,black,transparent)]"
      />

      <div className="wrap grid gap-12 pb-16 pt-36 sm:pt-40 lg:grid-cols-12 lg:items-end lg:gap-10 lg:pb-20 lg:pt-44">
        <div className="lg:col-span-7">
          <p className="dm-rise section-label !text-white/55">{c.eyebrow}</p>
          <h1
            className="dm-rise mt-6 max-w-[15ch] text-[clamp(2.6rem,5.6vw,4.8rem)] font-bold leading-[1.02] tracking-[-0.045em]"
            style={{ animationDelay: "0.05s" }}
          >
            <Accented text={c.heading} as="span" className="text-flame" />
          </h1>
          <p className="dm-rise mt-6 max-w-xl text-[17px] leading-[1.75] text-white/70" style={{ animationDelay: "0.1s" }}>
            {c.text}
          </p>
          <ul className="dm-rise mt-5 flex max-w-2xl flex-wrap gap-2" style={{ animationDelay: "0.15s" }}>
            {c.topics.map((topic, i) => (
              <li key={i}className="rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-[13px] text-white/80">
                {topic}
              </li>
            ))}
          </ul>
        </div>

        {/* Two separate paths: a written project inquiry, or a short call. */}
        <div className="dm-rise grid gap-3 lg:col-span-5" style={{ animationDelay: "0.2s" }}>
          <InquiryCta className="group flex items-center gap-4 rounded-2xl bg-flame p-5 text-white transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-[#ff7440]">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/15">
              <FileText size={19} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[16px] font-semibold">{c.inquiryTitle}</span>
              <span className="mt-0.5 block text-[13px] text-white/80">{c.inquiryText}</span>
            </span>
            <ArrowDown size={18} className="shrink-0 transition-transform duration-300 group-hover:translate-y-0.5" />
          </InquiryCta>
          <Link
            href={siteConfig.bookingPath}
            className="group flex items-center gap-4 rounded-2xl border border-white/15 bg-white/[0.04] p-5 text-white transition-[border-color,background-color,transform] duration-300 hover:-translate-y-0.5 hover:border-white/35 hover:bg-white/[0.07]"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10 text-flame">
              <CalendarClock size={19} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[16px] font-semibold">{c.callTitle}</span>
              <span className="mt-0.5 block text-[13px] text-white/60">{c.callText}</span>
            </span>
            <ArrowRight size={18} className="shrink-0 transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
