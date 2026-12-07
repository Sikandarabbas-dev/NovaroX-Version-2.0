"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import { Monitor, Smartphone, Tablet } from "lucide-react";
import { PREVIEWS } from "@/lib/web-development";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { WD_COPY } from "@/lib/copy/web-development";

type Copy = { label: string; heading: string; text: string; points: { title: string; copy: string }[] };

const STAGE_PAD = 24;

// `px` is the frame's layout width (matching the viewport each screenshot was captured at);
// CSS scale then fits the frame into the stage.
const DEVICES = [
  { id: "desktop", label: "Desktop", Icon: Monitor, px: 1180, aspect: 0.6, size: "1440 × 900", radius: "14px", sizes: "(max-width: 1280px) 92vw, 1180px" },
  { id: "tablet", label: "Tablet", Icon: Tablet, px: 768, aspect: 1.3, size: "768 × 1024", radius: "26px", sizes: "(max-width: 860px) 92vw, 768px" },
  { id: "mobile", label: "Mobile", Icon: Smartphone, px: 390, aspect: 2.1, size: "390 × 844", radius: "40px", sizes: "390px" },
] as const;

export function WdResponsive({ section }: { section?: object } = {}) {
  const c = { ...WD_COPY["wd.responsive"].defaults, ...section } as Copy;
  const reduce = useMountedReducedMotion();
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef, { amount: 0.4 });
  const device = DEVICES[active];
  const [stage, setStage] = useState({ w: 1180, h: 480 });

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setStage({ w: entry.contentRect.width, h: entry.contentRect.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale = Math.min(1, (stage.w - STAGE_PAD * 2) / device.px);
  const availH = stage.h - STAGE_PAD * 2;
  const frameHeight = Math.min(availH / scale, device.px * device.aspect);
  const frameTop = STAGE_PAD + (availH - frameHeight * scale) / 2;

  useEffect(() => {
    if (reduce || touched || !inView) return;
    const id = window.setInterval(() => setActive((i) => (i + 1) % DEVICES.length), 3200);
    return () => window.clearInterval(id);
  }, [reduce, touched, inView]);

  return (
    <section id="responsive" className="bg-mist py-24 lg:py-32">
      <div className="wrap">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7">
            <p className="section-label">{c.label}</p>
            <h2 className="mt-5 font-tech text-[clamp(2.3rem,4.6vw,4rem)] font-normal leading-[1.0] tracking-[-0.02em] text-navy">
              <Accented text={c.heading} className="text-peach" />
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-5">
            <p className="text-[15px] leading-relaxed text-steel">{c.text}</p>
          </Reveal>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4">
          <div role="group" aria-label="Preview screen size" className="inline-flex rounded-full border border-navy/10 bg-white p-1">
            {DEVICES.map((d, i) => (
              <button
                key={d.id}
                type="button"
                aria-pressed={i === active}
                onClick={() => {
                  setTouched(true);
                  setActive(i);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-semibold transition-colors sm:px-4 ${
                  i === active ? "bg-navy text-white" : "text-steel hover:text-navy"
                }`}
              >
                <d.Icon size={14} aria-hidden="true" />
                {d.label}
              </button>
            ))}
          </div>
          <p className="font-mono text-[11px] text-steel" aria-live="polite">
            viewport: {device.size}
          </p>
        </div>

        <div
          ref={stageRef}
          className="relative mt-6 h-[400px] overflow-hidden rounded-3xl border border-navy/10 bg-white/60 sm:h-[480px]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(16,27,53,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(16,27,53,0.05) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        >
          {/* The frame keeps a real device width; CSS scale fits it into the stage. */}
          <div
            className="absolute left-1/2 overflow-hidden border-[6px] border-navy bg-navy shadow-[0_40px_80px_-40px_rgba(16,27,53,0.7)] transition-[width,height,top,transform,border-radius] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{
              top: frameTop,
              width: device.px,
              height: frameHeight,
              borderRadius: device.radius,
              transform: `translateX(-50%) scale(${scale})`,
              transformOrigin: "top center",
            }}
          >
            <div
              className="relative h-full overflow-hidden bg-white"
              style={{ borderRadius: `calc(${device.radius} - 6px)` }}
            >
              {/* The same site captured at each real viewport width; all stay mounted for a cross-fade. */}
              {DEVICES.map((d, i) => {
                const shot = PREVIEWS.responsive[d.id];
                return (
                  <Image
                    key={d.id}
                    src={shot.src}
                    alt={shot.alt}
                    width={shot.width}
                    height={shot.height}
                    sizes={d.sizes}
                    aria-hidden={i !== active}
                    className={`absolute inset-x-0 top-0 h-full w-full object-cover object-top transition-opacity duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      i === active ? "opacity-100" : "opacity-0"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        <ul className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {c.points.map((p, i) => (
            <li key={i} className="border-t border-navy/15 pt-4">
              <h3 className="text-[15px] font-semibold text-navy">{p.title}</h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-steel">{p.copy}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
