"use client";

import { useEffect } from "react";

/**
 * Pauses decorative looping animations in page sections that are off screen.
 *
 * Several service-page visuals loop forever (dashed SVG flows, floating cards, SMIL dots).
 * Browsers keep ticking those on the main thread even when nobody can see them, which
 * adds up on slower phones. This marks each `<section>` inside `<main>` with
 * `data-offscreen` while it is out of view — CSS in globals.css pauses its CSS animations —
 * and pauses/resumes SVG (SMIL) animations directly. Renders nothing.
 */
export function PauseOffscreen() {
  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>("main section");
    if (!sections.length) return;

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
    const svgIo = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        const svg = target as SVGSVGElement;
        if (isIntersecting) svg.unpauseAnimations();
        else svg.pauseAnimations();
      }
    }); // no margin: resuming SMIL is instant, so it only needs to run while visible
    document
      .querySelectorAll<SVGSVGElement>("main svg:has(animate, animateMotion, animateTransform)")
      .forEach((svg) => svgIo.observe(svg));

    return () => {
      sectionIo.disconnect();
      svgIo.disconnect();
    };
  }, []);

  return null;
}
