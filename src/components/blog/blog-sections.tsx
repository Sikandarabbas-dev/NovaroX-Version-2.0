import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { ArticleCard } from "@/lib/blog";
import { getSiteSettings } from "@/lib/cms/public";
import { Reveal } from "@/components/ui/reveal";
import { InquiryCta } from "@/components/ui/inquiry-cta";

// Editorial selection only. No popularity or readership claims are made.
export function EditorsPicks({ picks }: { picks: ArticleCard[] }) {
  return (
    <section aria-labelledby="editors-picks-title" className="bg-mist py-20 lg:py-28">
      <div className="wrap">
        <Reveal className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="section-label">Editor&rsquo;s Picks</p>
            <h2 id="editors-picks-title" className="mt-4 text-[clamp(1.9rem,3.6vw,3rem)] font-bold leading-[1.05] tracking-[-0.035em] text-navy">
              Good Places to Start
            </h2>
          </div>
          <p className="max-w-sm text-[14px] leading-relaxed text-steel">
            Chosen by our editors as useful first reads for owners planning their next digital step.
          </p>
        </Reveal>

        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {picks.map((p, i) => (
            <li key={p.slug}>
              <Reveal delay={i * 0.06} y={18} className="h-full">
                <article className="group relative flex h-full flex-col rounded-[22px] bg-white p-4 shadow-[0_1px_0_rgba(16,27,53,0.06)] transition-shadow hover:shadow-[0_18px_40px_-24px_rgba(16,27,53,0.35)]">
                  <div className="relative aspect-[16/10] overflow-hidden rounded-[14px] bg-ice">
                    <Image src={p.cover.src} alt={p.cover.alt} fill sizes="(max-width: 768px) 92vw, 400px" className="object-cover" />
                  </div>
                  <span aria-hidden="true" className="mt-4 text-[12px] font-bold tabular-nums text-flame">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-1.5 text-[16px] font-bold leading-snug text-navy">
                    <Link
                      href={p.href}
                      className="after:absolute after:inset-0 after:rounded-[22px] after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-[#2563EB]"
                    >
                      {p.title}
                    </Link>
                  </h3>
                  <p className="mt-auto pt-4 text-[12px] text-steel/80">
                    {p.categoryLabel} · {p.readingTime} min read
                  </p>
                </article>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// Integration-ready newsletter block. Subscriptions are NOT live: the form is rendered disabled
// with a clear "coming soon" state until an email provider is connected (see docs/blog.md).
export async function NewsletterSection() {
  const { linkedin } = (await getSiteSettings()).data.social;
  return (
    <section aria-labelledby="newsletter-title" className="bg-white py-20 lg:py-28">
      <div className="wrap">
        <Reveal className="relative overflow-hidden rounded-[28px] bg-ice px-7 py-12 sm:px-12 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-16 lg:py-16">
          <div className="lg:col-span-6">
            <p className="section-label">Newsletter</p>
            <h2 id="newsletter-title" className="mt-4 text-[clamp(1.8rem,3.2vw,2.6rem)] font-bold leading-[1.08] tracking-[-0.03em] text-navy">
              New Guides, Straight to Your Inbox
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-steel">
              We&rsquo;re preparing an occasional email with new NovaroX Insights articles. Sign-ups
              aren&rsquo;t open yet — in the meantime, follow us on{" "}
              <a
                href={linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#2563EB] underline decoration-[#2563EB]/45 underline-offset-[3px] hover:text-[#1D4ED8]"
              >
                LinkedIn
                <span className="sr-only"> (opens in a new tab)</span>
              </a>{" "}
              to hear about new articles.
            </p>
          </div>
          <form aria-describedby="newsletter-status" className="mt-8 lg:col-span-6 lg:mt-0" action="#" method="post">
            <fieldset disabled className="flex flex-col gap-3 sm:flex-row">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@company.com"
                className="h-13 min-w-0 flex-1 cursor-not-allowed rounded-full border border-navy/15 bg-white/70 px-5 text-[15px] text-navy placeholder:text-steel/60"
              />
              <button type="submit" className="h-13 cursor-not-allowed rounded-full bg-navy/40 px-7 text-[14px] font-semibold text-white">
                Coming Soon
              </button>
            </fieldset>
            <p id="newsletter-status" className="mt-3 px-2 text-[12.5px] text-steel">
              Subscriptions are not open yet. No email addresses are collected on this page.
            </p>
          </form>
        </Reveal>
      </div>
    </section>
  );
}

export function BlogFinalCta() {
  return (
    <section className="border-t border-navy/10 bg-white py-16 lg:py-20">
      <div className="wrap flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-[clamp(1.5rem,2.6vw,2.1rem)] font-bold leading-tight tracking-[-0.03em] text-navy">
            Have a Project in Mind?
          </h2>
          <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-steel">
            If an article raised a question about your own business, the NovaroX team is happy to talk it through.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <InquiryCta className="btn-primary">
            Start a Conversation
            <ArrowUpRight size={17} />
          </InquiryCta>
          <Link href="/#services" className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-navy underline decoration-flame decoration-2 underline-offset-[6px] hover:text-flame">
            Explore our services <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
