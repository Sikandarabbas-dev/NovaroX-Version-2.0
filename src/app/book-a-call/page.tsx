import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ChevronRight, Clock, MessageSquare, Target, Video } from "lucide-react";
import { SiteHeader } from "@/components/sections/site-header";
import { SiteFooter } from "@/components/sections/site-footer";
import { BookingModeNote, CallBooking } from "@/components/booking/call-booking";
import { siteConfig } from "@/lib/site-config";
import { brandTitle } from "@/lib/site-title";

const title = "Book a 15-Minute Discovery Call | NovaroX";
const description =
  "Book a 15-minute discovery call with NovaroX to talk through your marketing, website, e-commerce, design or AI project before deciding on next steps.";
const path = siteConfig.bookingPath;

export const metadata: Metadata = {
  title: brandTitle(title),
  description,
  alternates: { canonical: path },
  openGraph: {
    type: "website",
    title,
    description,
    url: `${siteConfig.website}${path}`,
    siteName: siteConfig.name,
    images: [{ url: "/brand/novarox-logo.png", width: 978, height: 331, alt: "NovaroX" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/brand/novarox-logo.png"] },
};

const POINTS = [
  { icon: Target, title: "Your goals", copy: "What you want to achieve and what is getting in the way." },
  { icon: MessageSquare, title: "Honest advice", copy: "Whether we're a good fit, and what we would look at first." },
  { icon: Clock, title: "15 minutes", copy: "Short and focused. No preparation needed." },
];

export default function BookACallPage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <section className="relative isolate overflow-hidden bg-navy pb-32 text-white lg:pb-40">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_50%_60%_at_90%_0%,rgba(150,185,255,0.16),transparent_70%)]"
          />
          <div className="wrap pt-32 sm:pt-36 lg:pt-40">
            <nav aria-label="Breadcrumb">
              <ol className="flex items-center gap-1.5 text-[12px] font-medium text-white/55">
                <li>
                  <Link href="/" className="transition-colors hover:text-white">Home</Link>
                </li>
                <li aria-hidden="true"><ChevronRight size={13} className="text-white/30" /></li>
                <li>
                  <Link href="/contact" className="transition-colors hover:text-white">Contact</Link>
                </li>
                <li aria-hidden="true"><ChevronRight size={13} className="text-white/30" /></li>
                <li aria-current="page" className="text-white">Book a call</li>
              </ol>
            </nav>

            <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <p className="inline-flex items-center gap-2 rounded-full bg-flame px-3 py-1 text-[12px] font-semibold">
                  <Video size={14} aria-hidden="true" />
                  15-minute call
                </p>
                <h1 className="mt-5 text-[clamp(2.4rem,5vw,4.2rem)] font-bold leading-[1.03] tracking-[-0.045em]">
                  Book a 15-Minute Discovery Call
                </h1>
                <p className="mt-5 max-w-xl text-[17px] leading-[1.75] text-white/70">
                  A short conversation to understand your business, hear what you need, and tell you
                  honestly how NovaroX could help before you decide anything.
                </p>
                <div className="mt-5">
                  <BookingModeNote />
                </div>
              </div>
              <ul className="grid gap-3 lg:col-span-5">
                {POINTS.map(({ icon: Icon, title: t, copy }) => (
                  <li key={t} className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-flame">
                      <Icon size={18} />
                    </span>
                    <span>
                      <span className="block text-[15px] font-semibold">{t}</span>
                      <span className="mt-0.5 block text-[13.5px] text-white/60">{copy}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="relative bg-mist pb-20 lg:pb-28">
          <div className="wrap -mt-20 lg:-mt-28">
            <div className="mx-auto max-w-4xl">
              <CallBooking />
              <div className="mt-8 flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 text-[14px] font-semibold text-navy transition-colors hover:text-flame"
                >
                  <ArrowLeft size={16} />
                  Back to Contact
                </Link>
                <p className="text-[13.5px] text-steel">
                  Want to explain your project in writing instead?{" "}
                  <Link href="/contact#inquiry-form" className="font-semibold text-navy underline decoration-flame underline-offset-2">
                    Send a project inquiry
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter home={false} />
    </>
  );
}
