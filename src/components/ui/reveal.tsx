"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  once?: boolean;
};

// Progressive scroll reveal. The server HTML shows every Reveal normally, so text and images are
// visible as soon as the page paints and never wait for JavaScript. When the observer first sees
// an element:
//   - already on screen (or scrolled past) → data-revealed="true" straight away (it stays put;
//     nested reveal-driven details such as the e-commerce tracker still play);
//   - still below the viewport → data-revealed="false" (hidden off screen, no transition), then
//     "true" when it scrolls into view, which plays the fade/rise.
// With once={false} it hides again once it is back below the viewport, so it replays on revisit.
// One IntersectionObserver is shared by every Reveal on the page. Styles: `.reveal` in globals.css.
let observer: IntersectionObserver | null = null;

function getObserver() {
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          const first = el.dataset.revealed === undefined;
          if (entry.isIntersecting || (first && entry.boundingClientRect.top < window.innerHeight)) {
            el.dataset.revealed = "true";
            if (el.dataset.revealOnce === "true") observer?.unobserve(el);
          } else if (first || el.dataset.revealOnce !== "true") {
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
