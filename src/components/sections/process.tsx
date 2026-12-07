"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Code2, Compass, PenTool, Rocket, Search, TrendingUp } from "lucide-react";
import { PROCESS, type ProcessStep } from "@/lib/content";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";
import { Accented } from "@/components/page-builder/accent";
import { HOME_COPY } from "@/lib/copy/home";

type Copy = { eyebrow: string; heading: string; text: string; hint: string; steps: ProcessStep[] };

const EASE = [0.16, 1, 0.3, 1] as const;
const SPRING = { type: "spring", stiffness: 240, damping: 30, mass: 0.9 } as const;

// Each step keeps its icon (not editable), so the icon key always comes from the defaults.
const ICONS = {
  search: Search,
  compass: Compass,
  pen: PenTool,
  code: Code2,
  rocket: Rocket,
  trend: TrendingUp,
};

// Fan geometry (desktop). Cards always overlap left to right like a hand of cards, and each
// card's number, icon and title sit in its left strip, so every step stays identifiable.
// Idle: an even fan around the centre. Open: the card lifts to the front at full width, the cards
// after it slide right to clear it, and the row is re-centred.
const CARD_W = 264;
const STEP_X = 118; // idle strip
const STRIP = 112; // strip of each closed card while one is open
const GAP = 14; // space between the open card and the next one
const CENTER = (PROCESS.length - 1) / 2;
const LAST = PROCESS.length - 1;

function fanPose(index: number, active: number | null) {
  const offset = index - CENTER;
  if (active === null) {
    return { x: offset * STEP_X, y: offset * offset * 6, rotate: offset * 4.2, scale: 1, zIndex: index + 1 };
  }
  // Left edge of each card in a row that starts at 0.
  const leftEdge = (i: number) =>
    i <= active ? i * STRIP : active * STRIP + CARD_W + GAP + (i - active - 1) * STRIP;
  const total = leftEdge(LAST) + CARD_W;
  const x = leftEdge(index) + CARD_W / 2 - total / 2;
  if (index === active) return { x, y: -24, rotate: 0, scale: 1.05, zIndex: 20 };
  const distance = Math.abs(index - active);
  const side = index < active ? -1 : 1;
  return {
    x,
    y: 8 + distance * 7,
    rotate: side * (1.5 + distance * 1.2),
    scale: 0.95,
    zIndex: index + 1,
  };
}

function Deliverables({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Deliverables">
      {items.map((item, i) => (
        <li
          key={i}
          className="rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-1 text-[10.5px] font-semibold tracking-[0.02em] text-white/70"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

/** Shared glass surface: navy glass, refined border, soft orange light from the top-left. */
function CardSurface({ open }: { open: boolean }) {
  return (
    <>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 rounded-[inherit] border transition-[border-color,box-shadow] duration-500 ${
          open
            ? "border-flame/45 shadow-[0_0_0_1px_rgba(255,107,44,0.08),0_30px_70px_-28px_rgba(255,107,44,0.45)]"
            : "border-white/12 shadow-[0_28px_60px_-30px_rgba(0,0,0,0.85)]"
        }`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(120%_70%_at_0%_0%,rgba(255,107,44,0.2),transparent_62%)] transition-opacity duration-500 ${
          open ? "opacity-100" : "opacity-45"
        }`}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.35),transparent)]"
      />
    </>
  );
}

function FanCard({
  step,
  index,
  active,
  onPointerEnterCard,
  onToggle,
  onFocusCard,
}: {
  step: ProcessStep;
  index: number;
  active: number | null;
  onPointerEnterCard: (index: number, pointerType: string) => void;
  onToggle: (index: number) => void;
  onFocusCard: (index: number) => void;
}) {
  const Icon = ICONS[step.icon];
  const open = active === index;
  const pose = fanPose(index, active);
  const descId = `process-card-${step.index}`;

  return (
    <motion.li
      initial={false}
      animate={{ x: pose.x, y: pose.y, rotate: pose.rotate, scale: pose.scale }}
      transition={SPRING}
      style={{ zIndex: pose.zIndex }}
      onPointerEnter={(event) => onPointerEnterCard(index, event.pointerType)}
      className="absolute left-1/2 top-10 -ml-[132px] h-[340px] w-[264px] origin-bottom"
    >
      <div className="relative flex h-full flex-col overflow-hidden rounded-[22px] bg-[linear-gradient(165deg,rgba(32,49,92,0.92),rgba(13,22,46,0.96))] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.07)] backdrop-blur-md">
        <CardSurface open={open} />

        <div className="relative flex items-start justify-between">
          <span
            className={`text-[30px] font-bold leading-none tabular-nums tracking-[-0.04em] transition-colors duration-500 ${
              open ? "text-flame" : "text-white/85"
            }`}
          >
            {step.index}
          </span>
        </div>
        <span
          className={`relative mt-4 grid h-11 w-11 place-items-center rounded-xl ring-1 transition-[background-color,color,box-shadow] duration-500 ${
            open
              ? "bg-flame/15 text-flame ring-flame/35 shadow-[0_0_24px_-4px_rgba(255,107,44,0.55)]"
              : "bg-white/[0.06] text-white/75 ring-white/10"
          }`}
        >
          <Icon size={19} strokeWidth={1.8} />
        </span>

        <div className="mt-auto">
          <h3 className="text-[16px] font-semibold leading-tight tracking-[-0.015em] text-white">
            <button
              type="button"
              aria-expanded={open}
              aria-describedby={descId}
              onClick={() => onToggle(index)}
              onFocus={() => onFocusCard(index)}
              className="text-left after:absolute after:inset-0 after:rounded-[22px] after:content-[''] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-flame"
            >
              {step.title}
            </button>
          </h3>
          <div
            className={`transition-[opacity,transform] duration-500 ${
              open ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-1.5 opacity-0"
            }`}
          >
            <p id={descId} className="mt-2 text-[13px] leading-[1.6] text-white/70">
              {step.description}
            </p>
            <div className="mt-3.5">
              <Deliverables items={step.deliverables} />
            </div>
          </div>
        </div>
      </div>
    </motion.li>
  );
}

function DeckCard({
  step,
  open,
  onToggle,
}: {
  step: ProcessStep;
  open: boolean;
  onToggle: () => void;
}) {
  const Icon = ICONS[step.icon];
  const panelId = `process-deck-${step.index}`;
  return (
    <li className="relative -mt-3 first:mt-0">
      <div className="relative overflow-hidden rounded-2xl bg-[linear-gradient(165deg,rgba(32,49,92,0.94),rgba(13,22,46,0.97))] shadow-[inset_0_1px_0_rgba(255,255,255,0.07)]">
        <CardSurface open={open} />
        <h3 className="relative">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={onToggle}
            className="flex w-full items-center gap-3.5 px-4 pb-4 pt-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-flame sm:px-5"
          >
            <span
              className={`w-7 text-[15px] font-bold tabular-nums transition-colors duration-300 ${
                open ? "text-flame" : "text-white/55"
              }`}
            >
              {step.index}
            </span>
            <span
              className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ring-1 transition-colors duration-300 ${
                open ? "bg-flame/15 text-flame ring-flame/35" : "bg-white/[0.06] text-white/75 ring-white/10"
              }`}
            >
              <Icon size={17} strokeWidth={1.8} />
            </span>
            <span className="flex-1 text-[16px] font-semibold tracking-[-0.015em] text-white">
              {step.title}
            </span>
            <ChevronDown
              size={18}
              aria-hidden="true"
              className={`text-white/45 transition-transform duration-300 ${open ? "rotate-180 text-flame" : ""}`}
            />
          </button>
        </h3>
        <AnimatePresence initial={false}>
          {open ? (
            <motion.div
              id={panelId}
              key="panel"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="relative overflow-hidden"
            >
              <div className="px-4 pb-6 pl-[4.75rem] sm:px-5 sm:pl-[5rem]">
                <p className="text-[14px] leading-[1.65] text-white/70">{step.description}</p>
                <div className="mt-3.5">
                  <Deliverables items={step.deliverables} />
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </li>
  );
}

/** Reduced motion: every card open, nothing overlapping or moving. */
function StaticGrid({ steps }: { steps: ProcessStep[] }) {
  return (
    <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {steps.map((step) => {
        const Icon = ICONS[step.icon];
        return (
          <li
            key={step.index}
            className="relative overflow-hidden rounded-[22px] bg-[linear-gradient(165deg,rgba(32,49,92,0.92),rgba(13,22,46,0.96))] p-6"
          >
            <CardSurface open={false} />
            <div className="relative flex items-center gap-3.5">
              <span className="text-[26px] font-bold leading-none tabular-nums tracking-[-0.04em] text-flame">
                {step.index}
              </span>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/[0.06] text-white/80 ring-1 ring-white/10">
                <Icon size={18} strokeWidth={1.8} />
              </span>
            </div>
            <h3 className="relative mt-5 text-[17px] font-semibold tracking-[-0.015em] text-white">{step.title}</h3>
            <p className="relative mt-2 text-[13.5px] leading-[1.6] text-white/70">{step.description}</p>
            <div className="relative mt-4">
              <Deliverables items={step.deliverables} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function Process({ section }: { section?: object } = {}) {
  const c = { ...HOME_COPY["home.process"].defaults, ...section } as Copy;
  const steps = c.steps;
  const reduced = useMountedReducedMotion();
  const [active, setActive] = useState<number | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const deck = useRef<HTMLOListElement>(null);
  const lastPointer = useRef<string>("");

  // Close on Escape, or on a tap/click outside the cards.
  useEffect(() => {
    if (active === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
    };
    const onDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (stage.current?.contains(target) || deck.current?.contains(target)) return;
      setActive(null);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [active]);

  const toggle = (index: number) => {
    // A mouse has already opened the card on hover, so a click keeps it open; touch and
    // keyboard toggle it.
    if (lastPointer.current === "mouse") setActive(index);
    else setActive((current) => (current === index ? null : index));
    lastPointer.current = "";
  };

  return (
    <section id="process" className="relative isolate overflow-hidden bg-navy pb-24 text-white lg:pb-28">
      <div
        aria-hidden="true"
        className="bg-grid pointer-events-none absolute inset-0 -z-10 opacity-40 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_60%,black,transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-30%] left-1/2 -z-10 h-[70%] w-[80%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,107,44,0.16),transparent)]"
      />

      <div className="wrap relative pt-24 lg:pt-28">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow text-white/50">
              <span className="h-1.5 w-1.5 rounded-full bg-flame" />
              {c.eyebrow}
            </p>
            <h2 className="mt-5 max-w-2xl text-[clamp(1.9rem,3.2vw,2.75rem)] font-bold leading-[1.06] tracking-[-0.035em] text-white">
              <Accented text={c.heading} as="span" className="text-flame" />
            </h2>
          </div>
          <p className="max-w-xs text-[14px] leading-relaxed text-white/60 lg:pb-2">{c.text}</p>
        </div>

        {reduced ? (
          <div className="mt-14">
            <StaticGrid steps={steps} />
          </div>
        ) : (
          <>
            {/* Desktop: layered fan */}
            <div
              ref={stage}
              className="relative mx-auto mt-10 hidden h-[430px] max-w-[1000px] lg:block"
              onPointerDown={(event) => {
                lastPointer.current = event.pointerType;
              }}
              onPointerLeave={(event) => {
                if (event.pointerType === "mouse") setActive(null);
              }}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node)) setActive(null);
              }}
            >
              <ol aria-label="Our six-step process" className="relative h-full">
                {steps.map((step, index) => (
                  <FanCard
                    key={step.index}
                    step={step}
                    index={index}
                    active={active}
                    onPointerEnterCard={(i, pointerType) => {
                      if (pointerType === "mouse") setActive(i);
                    }}
                    onToggle={toggle}
                    onFocusCard={(i) => {
                      // Keyboard focus opens the card; pointer focus is handled by hover/tap.
                      if (!lastPointer.current) setActive(i);
                    }}
                  />
                ))}
              </ol>
            </div>
            <p className="mt-2 hidden text-center text-[12px] font-medium text-white/45 lg:block">
              {c.hint}
            </p>

            {/* Tablet / mobile: stacked deck, tap to open */}
            <ol ref={deck} aria-label="Our six-step process" className="mx-auto mt-12 max-w-2xl lg:hidden">
              {steps.map((step, index) => (
                <DeckCard
                  key={step.index}
                  step={step}
                  open={active === index}
                  onToggle={() => setActive((current) => (current === index ? null : index))}
                />
              ))}
            </ol>
          </>
        )}
      </div>
    </section>
  );
}
