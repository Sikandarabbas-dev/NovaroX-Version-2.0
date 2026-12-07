import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ArticleCard as Card } from "@/lib/blog";

type Props = { card: Card; headingLevel?: "h2" | "h3"; sizes?: string };

// Whole card is one link target (title link stretched over the card) so there is a single tab stop.
export function ArticleCard({ card, headingLevel: H = "h3", sizes = "(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 400px" }: Props) {
  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative aspect-[16/10] overflow-hidden rounded-[20px] bg-mist">
        <Image
          src={card.cover.src}
          alt={card.cover.alt}
          fill
          sizes={sizes}
          className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035] motion-reduce:transition-none"
        />
      </div>
      <p className="mt-5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-steel">
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-flame" />
        {card.categoryLabel}
      </p>
      <H className="mt-2.5 text-[19px] font-bold leading-snug tracking-[-0.015em] text-navy">
        <Link
          href={card.href}
          className="after:absolute after:inset-0 after:rounded-[20px] after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-[#2563EB]"
        >
          {card.title}
        </Link>
      </H>
      <p className="mt-2.5 line-clamp-3 text-[14.5px] leading-relaxed text-steel">{card.excerpt}</p>
      <div className="mt-auto flex items-center justify-between gap-4 pt-5 text-[12.5px] text-steel/80">
        <span>
          <time dateTime={card.publishedAt}>{card.dateLabel}</time>
          <span aria-hidden="true"> · </span>
          {card.readingTime} min read
        </span>
        <span aria-hidden="true" className="inline-flex items-center gap-1 font-semibold text-navy transition-colors group-hover:text-flame">
          Read Article
          <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </article>
  );
}
