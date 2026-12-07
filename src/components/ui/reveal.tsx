"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  once?: boolean;
};

// One observer shared by every Reveal on the page (instead of an animation instance per
// element). The fade/rise itself is a CSS transition — see `.reveal` in globals.css, which
// also renders everything statically when the user prefers reduced motion.
let observer: IntersectionObserver | null = null;

function getObserver() {
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            el.dataset.revealed = "true";
            if (el.dataset.revealOnce === "true") observer?.unobserve(el);
          } else if (el.dataset.revealOnce !== "true") {
            el.dataset.revealed = "false";
          }
        }
      },
      // The huge top margin counts everything already scrolled past as "seen", so content
      // skipped over by a fast scroll or an anchor jump is never left hidden above the
      // viewport. Only the bottom inset decides when new content animates in.
      { rootMargin: "100000px 0px -80px 0px" }
    );
  }
  return observer;
}

export function Reveal({ children, className = "", delay = 0, y = 26, once = true }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = getObserver();
    io.observe(el);
    return () => io.unobserve(el);
  }, []);

  return (
    <div
      ref={ref}
      data-reveal-once={once ? "true" : "false"}
      className={`reveal ${className}`}
      style={{ "--reveal-y": `${y}px`, "--reveal-delay": `${delay}s` } as CSSProperties}
    >
      {children}
    </div>
  );
}
