import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import type { ArticleCard } from "@/lib/blog";

export function BlogHero({ featured }: { featured: ArticleCard }) {
  return (
    <section id="top" className="relative overflow-hidden bg-navy pb-16 pt-28 text-white sm:pt-32 lg:pb-24 lg:pt-36">
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-flame/10 blur-3xl" />
      <div className="wrap relative">
        <nav aria-label="Breadcrumb" className="mb-10">
          <ol className="flex items-center gap-1.5 text-[11.5px] font-medium text-white/55">
            <li>
              <Link href="/" className="transition-colors hover:text-white">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight size={13} className="text-white/30" />
            </li>
            <li aria-current="page" className="text-white">
              Blogs
            </li>
          </ol>
        </nav>

        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="ec-rise section-label text-white/60">NovaroX Insights</p>
            <h1
              className="ec-rise mt-6 max-w-[16ch] text-[clamp(2.5rem,6.4vw,5.6rem)] font-bold leading-[0.99] tracking-[-0.045em]"
              style={{ animationDelay: "0.06s" }}
            >
              Insights That Help Businesses Move <span className="text-flame">Forward</span>
            </h1>
          </div>
          <p className="ec-rise max-w-md text-[16px] leading-relaxed text-white/70 lg:col-span-4" style={{ animationDelay: "0.12s" }}>
            Practical, sourced guides on marketing, websites, e-commerce, design and AI — written for
            business owners in Pakistan and around the world.
          </p>
        </div>

        <article className="ec-pop group relative mt-12 grid overflow-hidden rounded-[28px] bg-white text-navy lg:mt-16 lg:grid-cols-12" style={{ animationDelay: "0.18s" }}>
          <div className="relative aspect-[16/10] lg:col-span-7 lg:aspect-auto lg:min-h-[420px]">
            <Image
              src={featured.cover.src}
              alt={featured.cover.alt}
              fill
              priority
              sizes="(max-width: 1024px) 94vw, 730px"
              className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] motion-reduce:transition-none"
            />
          </div>
          <div className="flex flex-col p-7 sm:p-10 lg:col-span-5 lg:p-12">
            <p className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-steel">
              <span className="rounded-full bg-flame px-2.5 py-1 text-white">Featured</span>
              {featured.categoryLabel}
            </p>
            <h2 className="mt-5 text-[clamp(1.6rem,2.6vw,2.2rem)] font-bold leading-[1.1] tracking-[-0.03em]">
              <Link
                href={featured.href}
                className="after:absolute after:inset-0 after:rounded-[28px] after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-[#2563EB]"
              >
                {featured.title}
              </Link>
            </h2>
            <p className="mt-4 text-[15.5px] leading-relaxed text-steel">{featured.excerpt}</p>
            <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-8 text-[13px] text-steel/80">
              <span>
                <time dateTime={featured.publishedAt}>{featured.dateLabel}</time>
                <span aria-hidden="true"> · </span>
                {featured.readingTime} min read
              </span>
              <span aria-hidden="true" className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-navy transition-colors group-hover:text-flame">
                Read Article <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
