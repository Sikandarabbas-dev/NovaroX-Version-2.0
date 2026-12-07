"use client";

import { useEffect, useRef } from "react";

/**
 * Pauses decorative looping animations in page sections that are off screen.
 *
 * Several service-page visuals loop forever (dashed SVG flows, floating cards, SMIL dots).
 * Browsers keep ticking those on the main thread even when nobody can see them, which
 * adds up on slower phones. This marks each `<section>` of its own page's `<main>` with
 * `data-offscreen` while it is out of view — CSS in globals.css pauses its CSS animations —
 * and pauses/resumes SVG (SMIL) animations directly.
 *
 * Scope matters: with client-side navigation Next keeps recently visited pages in the DOM
 * (hidden), so a document-wide query would also mark the hidden Home page's sections as off
 * screen, and nothing would clear them when the visitor came back — Home's animations stayed
 * paused until a full reload. So it only touches the <main> rendered just before it, and
 * removes every mark it made when its page is hidden or unmounted.
 */
export function PauseOffscreen() {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let main: Element | null = marker.current;
    while (main && main.tagName !== "MAIN") main = main.previousElementSibling;
    if (!main) return;

    const sections = main.querySelectorAll<HTMLElement>("section");
    const margin = { rootMargin: "200px 0px" };
    const sectionIo = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        const el = target as HTMLElement;
        if (isIntersecting) delete el.dataset.offscreen;
        else el.dataset.offscreen = "true";
      }
    }, margin);
    sections.forEach((s) => sectionIo.observe(s));

    // SVG animations are tracked per graphic, since one can sit below the fold of a
    // section whose top is visible (e.g. hero visuals on phones).
    const svgs = main.querySelectorAll<SVGSVGElement>("svg:has(animate, animateMotion, animateTransform)");
    const svgIo = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        const svg = target as SVGSVGElement;
        if (isIntersecting) svg.unpauseAnimations();
        else svg.pauseAnimations();
      }
    }); // no margin: resuming SMIL is instant, so it only needs to run while visible
    svgs.forEach((svg) => svgIo.observe(svg));

    return () => {
      sectionIo.disconnect();
      svgIo.disconnect();
      sections.forEach((s) => delete s.dataset.offscreen);
      svgs.forEach((svg) => svg.unpauseAnimations());
    };
  }, []);

  return <span ref={marker} hidden />;
}
