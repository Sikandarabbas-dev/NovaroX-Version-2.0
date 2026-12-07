"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { ArrowUpRight, Calendar, Compass, MessageSquareHeart, Sparkles } from "lucide-react";
import { SOCIAL_PILLARS } from "@/lib/digital-marketing";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";
import { Reveal } from "@/components/ui/reveal";
import { InquiryCta } from "@/components/ui/inquiry-cta";
import { Accented } from "@/components/page-builder/accent";
import { DM_COPY } from "@/lib/copy/digital-marketing";
import { overlay } from "@/lib/copy/plain";

type Copy = {
  eyebrow: string;
  heading: string;
  text: string;
  pillars: { title: string; copy: string }[];
  ctaLabel: string;
  image: { src: string; alt: string };
  facts: { label: string; value: string }[];
  cardTag: string;
  cardText: string;
};

const EASE = [0.16, 1, 0.3, 1] as const;

const PILLAR_ICONS = [Compass, Calendar, Sparkles, MessageSquareHeart];

export function DmSocial({ section }: { section?: object } = {}) {
  const c = { ...DM_COPY["dm.social"].defaults, ...section } as Copy;
  const pillars = overlay(SOCIAL_PILLARS, c.pillars);
  const reduce = useMountedReducedMotion();

  return (
    <section
      id="social-media"
      className="relative scroll-mt-24 overflow-hidden bg-navy py-24 text-white lg:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-16 h-[440px] w-[440px] rounded-full bg-[radial-gradient(circle,rgba(150,185,255,0.12),transparent_65%)] blur-2xl"
      />

      <div className="wrap relative z-10 grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
        {/* Left: Editorial Creative Asset + Original Content-System Composition */}
        <div className="lg:col-span-6">
          <Reveal>
            <div className="relative">
              <div className="group relative overflow-hidden rounded-3xl border border-white/12 bg-ink shadow-[0_38px_95px_-45px_rgba(0,0,0,0.85)]">
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <Image
                    src={c.image.src}
                    alt={c.image.alt}
                    fill
                    quality={85}
                    sizes="(max-width: 1024px) 100vw, 48vw"
                    className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent"
                  />
                </div>

                <div className="grid grid-cols-3 gap-px border-t border-white/10 bg-white/10">
                  {c.facts.map((item, i) => (
                    <div key={i} className="bg-ink px-4 py-3.5">
                      <p className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-white/40">
                        {item.label}
                      </p>
                      <p className="mt-1 text-[12px] font-semibold text-white">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              <motion.div
                initial={reduce ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.65, delay: reduce ? 0 : 0.15, ease: EASE }}
                className="mt-4 rounded-2xl border border-white/12 bg-[#0b152d]/95 p-4 backdrop-blur-md sm:absolute sm:-bottom-6 sm:right-6 sm:mt-0 sm:max-w-[290px]"
              >
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.2em] text-flame">
                  {c.cardTag}
                </p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-white/75">{c.cardText}</p>
              </motion.div>
            </div>
          </Reveal>
        </div>

        {/* Right: Social Media Marketing Narrative & 4 Pillars */}
        <div className="lg:col-span-6 lg:pl-4">
          <p className="eyebrow text-white/50">
            <span className="h-1.5 w-1.5 rounded-full bg-flame" />
            {c.eyebrow}
          </p>
          <h2 className="mt-5 font-tech text-[clamp(2rem,3.5vw,3rem)] font-normal leading-[1.07] tracking-[-0.015em]">
            <Accented text={c.heading} className="text-peach" />
          </h2>
          <p className="mt-5 text-[15px] leading-relaxed text-white/65">{c.text}</p>

          <div className="mt-8 grid gap-3.5 sm:grid-cols-2">
            {pillars.map((pillar, idx) => {
              const Icon = PILLAR_ICONS[idx] ?? Sparkles;
              return (
                <Reveal key={pillar.index} delay={idx * 0.06}>
                  <div className="group h-full rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-flame/40 hover:bg-white/[0.06]">
                    <div className="flex items-center justify-between">
                      <span className="grid h-9 w-9 place-items-center rounded-lg border border-white/12 bg-white/[0.04] text-flame">
                        <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
                      </span>
                      <span className="text-[10.5px] font-bold tracking-[0.18em] text-white/35">
                        {pillar.index}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-[15px] font-semibold text-white">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-[12.5px] leading-relaxed text-white/55">
                      {pillar.copy}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>

          <InquiryCta className="mt-8 inline-flex items-center gap-2 text-[13px] font-semibold text-white underline decoration-flame decoration-2 underline-offset-4 transition-colors hover:text-flame">
            {c.ctaLabel}
            <ArrowUpRight size={15} />
          </InquiryCta>
        </div>
      </div>
    </section>
  );
}
