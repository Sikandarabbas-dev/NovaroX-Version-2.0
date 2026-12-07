"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { ChevronDown } from "lucide-react";
import type { TocEntry } from "@/lib/blog";

// Table of contents built from the article's H2/H3 headings. On large screens it is a sticky
// list with the current section highlighted; on small screens it collapses into <details>.
export function ArticleToc({ entries }: { entries: TocEntry[] }) {
  const [active, setActive] = useState<string>(entries[0]?.id ?? "");

  useEffect(() => {
    const headings = entries.map((e) => document.getElementById(e.id)).filter((el): el is HTMLElement => Boolean(el));
    if (!headings.length) return;
    const update = () => {
      // The active section is the last heading that has passed 30% of the viewport height.
      const line = window.innerHeight * 0.3;
      let current = headings[0].id;
      for (const h of headings) {
        if (h.getBoundingClientRect().top <= line) current = h.id;
        else break;
      }
      setActive(current);
    };
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [entries]);

  const list = (onNavigate?: (e: MouseEvent<HTMLAnchorElement>) => void) => (
    <ol className="space-y-0.5 border-l border-navy/10">
      {entries.map((e) => {
        const isActive = e.id === active;
        return (
          <li key={e.id}>
            <a
              href={`#${e.id}`}
              onClick={onNavigate}
              aria-current={isActive ? "location" : undefined}
              className={`-ml-px block border-l-2 py-1.5 text-[13.5px] leading-snug transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                e.level === 3 ? "pl-7" : "pl-4"
              } ${isActive ? "border-flame font-semibold text-navy" : "border-transparent text-steel hover:text-navy"}`}
            >
              {e.text}
            </a>
          </li>
        );
      })}
    </ol>
  );

  return (
    <>
      <details className="group rounded-2xl border border-navy/10 bg-mist lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 text-[14px] font-semibold text-navy [&::-webkit-details-marker]:hidden">
          On this page
          <ChevronDown size={18} aria-hidden="true" className="transition-transform group-open:rotate-180 motion-reduce:transition-none" />
        </summary>
        <nav aria-label="Table of contents" className="px-5 pb-5">
          {list((e) => {
            // Collapse the mobile panel after choosing a section.
            const d = e.currentTarget.closest("details");
            if (d) d.open = false;
          })}
        </nav>
      </details>

      <nav aria-label="Table of contents" className="hidden lg:block">
        <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.18em] text-steel/70">On this page</p>
        {list()}
      </nav>
    </>
  );
}
