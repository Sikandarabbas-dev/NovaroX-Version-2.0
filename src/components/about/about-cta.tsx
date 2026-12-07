import Link from "next/link";
import { ArrowUpRight, CalendarClock, Mail } from "lucide-react";
import { InquiryCta } from "@/components/ui/inquiry-cta";
import { siteConfig } from "@/lib/site-config";
import { getSiteSettings } from "@/lib/cms/public";
import { Accented } from "@/components/page-builder/accent";
import { copyOf } from "@/lib/copy";
import { CTA_COPY } from "@/lib/copy/ctas";

type Copy = { eyebrow: string; heading: string; text: string; primaryLabel: string; secondaryLabel: string };

export async function AboutCta({ section }: { section?: object } = {}) {
  const { email } = (await getSiteSettings()).data.contact;
  const c = copyOf<Copy>(CTA_COPY["about.cta"], section);
  return (
    <section className="relative isolate overflow-hidden bg-navy text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_50%_80%_at_100%_100%,rgba(255,94,26,0.16),transparent_65%)]"
      />
      <div
        aria-hidden="true"
        className="bg-grid pointer-events-none absolute inset-0 -z-10 opacity-40 [mask-image:linear-gradient(90deg,transparent,black)]"
      />
      <div className="wrap grid gap-10 py-20 lg:grid-cols-12 lg:items-end lg:gap-10 lg:py-28">
        <div className="lg:col-span-7">
          <p className="section-label !text-white/55">{c.eyebrow}</p>
          <h2 className="mt-5 text-[clamp(2.3rem,4.6vw,4rem)] font-bold leading-[1.03] tracking-[-0.04em]">
            <Accented text={c.heading} as="span" className="text-flame" />
          </h2>
          <p className="mt-6 max-w-lg text-[16px] leading-[1.75] text-white/65">{c.text}</p>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-5 lg:items-end">
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <InquiryCta className="btn-primary">
              <Mail size={16} />
              {c.primaryLabel}
            </InquiryCta>
            <Link href={siteConfig.bookingPath} className="btn-ghost-dark">
              <CalendarClock size={16} />
              {c.secondaryLabel}
            </Link>
          </div>
          <a
            href={`mailto:${email}?subject=Project%20enquiry`}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-white/55 transition-colors hover:text-white"
          >
            Or email {email}
            <ArrowUpRight size={13} />
          </a>
        </div>
      </div>
    </section>
  );
}
