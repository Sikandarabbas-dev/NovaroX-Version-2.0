"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { ArrowRight, CalendarClock, Check, Clock, Copy, Mail, MapPin, Phone } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { useSiteSettings } from "@/components/site/site-settings-context";
import { SocialLinks } from "@/components/ui/social-links";
import { Accented } from "@/components/page-builder/accent";
import { CONTACT_COPY, type ContactInfoCopy } from "@/lib/copy/contact";

type CopyState = "idle" | "copied" | "failed";

function Row({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <li className="flex items-start gap-4 py-5 first:pt-0">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-flame shadow-[0_8px_20px_-14px_rgba(16,27,53,0.5)] ring-1 ring-navy/8">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-steel/75">{label}</p>
        {children}
      </div>
    </li>
  );
}

export function ContactInfo({ section }: { section?: object } = {}) {
  const c = { ...CONTACT_COPY["contact.inquiry"].defaults, ...section } as ContactInfoCopy;
  const { contact } = useSiteSettings();
  const EMAIL = contact.email;
  const phone = contact.phones[0];
  const [copied, setCopied] = useState<CopyState>("idle");
  const timer = useRef<number | null>(null);

  const copyEmail = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("no clipboard");
      await navigator.clipboard.writeText(EMAIL);
      setCopied("copied");
    } catch {
      setCopied("failed");
    }
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied("idle"), 2000);
  };

  return (
    <aside aria-labelledby="direct-contact-heading" className="lg:col-span-5">
      <div className="lg:sticky lg:top-28">
        <p className="section-label">{c.label}</p>
        <h2
          id="direct-contact-heading"
          className="mt-5 text-[clamp(1.8rem,3vw,2.5rem)] font-bold leading-[1.08] tracking-[-0.035em] text-navy"
        >
          <Accented text={c.heading} as="span" className="text-flame" />
        </h2>
        <p className="mt-4 flex items-center gap-2 text-[14.5px] text-steel">
          <Clock size={15} className="text-flame" aria-hidden="true" />
          {contact.replyTime}
        </p>

        <ul className="mt-8 divide-y divide-navy/10">
          <Row icon={<Mail size={18} strokeWidth={1.9} />} label={c.emailLabel}>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-2">
              <a
                href={`mailto:${EMAIL}`}
                className="break-all text-[15px] font-semibold text-navy transition-colors hover:text-flame"
              >
                {EMAIL}
              </a>
              <button
                type="button"
                onClick={copyEmail}
                aria-label={copied === "copied" ? "Email address copied" : "Copy email address"}
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-navy/15 bg-white px-3 text-[12px] font-semibold text-steel transition-colors hover:border-flame hover:text-flame"
              >
                {copied === "copied" ? (
                  <>
                    <Check size={12} /> Copied
                  </>
                ) : copied === "failed" ? (
                  "Copy failed"
                ) : (
                  <>
                    <Copy size={12} /> Copy
                  </>
                )}
              </button>
              <span aria-live="polite" className="sr-only">
                {copied === "copied" ? "Email address copied to clipboard." : copied === "failed" ? "Could not copy the email address." : ""}
              </span>
            </div>
          </Row>

          {phone ? (
            <Row icon={<Phone size={18} strokeWidth={1.9} />} label={c.phoneLabel}>
              <a
                href={`tel:${phone.e164}`}
                className="mt-1 inline-block text-[15px] font-semibold text-navy transition-colors hover:text-flame"
              >
                {phone.label}
              </a>
            </Row>
          ) : null}

          <Row icon={<MapPin size={18} strokeWidth={1.9} />} label={c.locationLabel}>
            <p className="mt-1 text-[15px] font-semibold text-navy">{contact.addressLine}</p>
            <p className="mt-0.5 text-[13.5px] text-steel">{contact.serving}</p>
          </Row>
        </ul>

        <Link
          href={siteConfig.bookingPath}
          className="group mt-6 flex items-center gap-4 rounded-2xl bg-navy p-5 text-white transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_50px_-28px_rgba(16,27,53,0.9)]"
        >
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-flame">
            <CalendarClock size={19} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-semibold">{c.callTitle}</span>
            <span className="mt-0.5 block text-[13px] text-white/60">{c.callText}</span>
          </span>
          <ArrowRight size={17} className="shrink-0 text-white/70 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>

        <div className="mt-8">
          <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-steel/75">{c.followLabel}</p>
          <SocialLinks tone="light" className="mt-3" />
        </div>
      </div>
    </aside>
  );
}
