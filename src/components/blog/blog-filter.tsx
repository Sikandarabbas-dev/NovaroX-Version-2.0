"use client";

import { useState } from "react";
import type { ArticleCard as Card, BlogCategoryId } from "@/lib/blog";
import { ArticleCard } from "./article-card";

type Props = {
  cards: Card[];
  categories: { id: BlogCategoryId; label: string; count: number }[];
};

// Client-side category filter. All articles are server-rendered in the initial HTML; the filter
// only hides cards, so there is no reload and no layout shift on first paint.
export function BlogFilter({ cards, categories }: Props) {
  const [active, setActive] = useState<BlogCategoryId | "all">("all");
  const visible = active === "all" ? cards : cards.filter((c) => c.category === active);
  const activeLabel = active === "all" ? "all categories" : categories.find((c) => c.id === active)?.label;

  const pill = (selected: boolean) =>
    `inline-flex h-10 items-center gap-2 rounded-full border px-4 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
      selected ? "border-navy bg-navy text-white" : "border-navy/15 bg-white text-navy hover:border-navy/40"
    }`;

  return (
    <div>
      <div role="group" aria-label="Filter articles by category" className="-mx-1 flex flex-wrap gap-2 px-1">
        <button type="button" aria-pressed={active === "all"} onClick={() => setActive("all")} className={pill(active === "all")}>
          All <span className="text-[11px] opacity-60">{cards.length}</span>
        </button>
        {categories.map((c) => (
          <button key={c.id} type="button" aria-pressed={active === c.id} onClick={() => setActive(c.id)} className={pill(active === c.id)}>
            {c.label} <span className="text-[11px] opacity-60">{c.count}</span>
          </button>
        ))}
      </div>

      <p aria-live="polite" className="sr-only">
        Showing {visible.length} {visible.length === 1 ? "article" : "articles"} in {activeLabel}
      </p>

      <ul id="latest-articles-list" className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((card) => (
          <li key={card.slug}>
            <ArticleCard card={card} />
          </li>
        ))}
      </ul>
    </div>
  );
}
