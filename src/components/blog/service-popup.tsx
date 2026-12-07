"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";

type Props = {
  slug: string;
  title: string;
  text: string;
  cta: string;
  href: string;
  /** Element whose scroll progress triggers the prompt (the article body). */
  targetId: string;
};

const TRIGGER = 0.5; // show once ~50% of the article has been read

// Small, non-modal service prompt. Shown at most once per article per browser session; closing
// it is remembered for the session. It never traps focus, blocks scrolling or covers the page
// centre, and it appears without motion when the user prefers reduced motion.
export function ServicePopup({ slug, title, text, cta, href, targetId }: Props) {
  const [open, setOpen] = useState(false);
  const key = `nx-insights-prompt:${slug}`;
  const shown = useRef(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(key)) return;
    } catch {
      // Storage unavailable (privacy mode): fall back to once per page view.
    }
    const target = document.getElementById(targetId);
    if (!target) return;

    const check = () => {
      if (shown.current) return;
      const rect = target.getBoundingClientRect();
      const total = rect.height - window.innerHeight * 0.5;
      const progress = total > 0 ? (window.innerHeight * 0.5 - rect.top) / total : 0;
      if (progress >= TRIGGER) {
        shown.current = true;
        setOpen(true);
        try {
          sessionStorage.setItem(key, "shown");
        } catch {}
        window.removeEventListener("scroll", onScroll);
      }
    };
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(check);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [key, targetId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function close() {
    setOpen(false);
    try {
      sessionStorage.setItem(key, "dismissed");
    } catch {}
  }

  if (!open) return null;

  return (
    <aside
      role="complementary"
      aria-labelledby="service-prompt-title"
      data-testid="service-popup"
      className="nx-prompt fixed inset-x-3 bottom-3 z-40 rounded-2xl border border-navy/10 bg-white p-4 shadow-[0_24px_60px_-20px_rgba(16,27,53,0.45)] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[340px] sm:p-5"
    >
      <button
        type="button"
        onClick={close}
        aria-label="Dismiss suggestion"
        className="absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full text-steel transition-colors hover:bg-mist hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#2563EB]"
      >
        <X size={16} aria-hidden="true" />
      </button>
      <p id="service-prompt-title" className="pr-8 text-[15px] font-bold leading-snug text-navy">
        {title}
      </p>
      <p className="mt-1.5 hidden text-[13px] leading-relaxed text-steel sm:block">{text}</p>
      <Link
        href={href}
        onClick={() => {
          try {
            sessionStorage.setItem(key, "clicked");
          } catch {}
        }}
        className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-navy px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-flame focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
      >
        {cta}
        <ArrowRight size={14} aria-hidden="true" />
      </Link>
      <style>{`
        .nx-prompt { animation: nx-prompt-in .5s cubic-bezier(0.16,1,0.3,1) both; }
        @keyframes nx-prompt-in { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
        @media (prefers-reduced-motion: reduce) { .nx-prompt { animation: none; } }
      `}</style>
    </aside>
  );
}
