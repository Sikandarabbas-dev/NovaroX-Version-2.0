"use client";

import { useEffect, useRef } from "react";
import { animate, motion } from "motion/react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Activity,
  Eye,
  MonitorSmartphone,
  ShieldAlert,
  UserPlus,
  Users,
  Minus,
  type LucideIcon,
} from "lucide-react";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";

const ICONS = {
  users: Users,
  newUsers: UserPlus,
  views: Eye,
  sessions: MonitorSmartphone,
  activity: Activity,
  shield: ShieldAlert,
} satisfies Record<
  string,
  LucideIcon
>;

function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useMountedReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced) {
      el.textContent = value.toLocaleString("en-GB");
      return;
    }
    const controls = animate(0, value, {
      duration: 1.1,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        el.textContent = Math.round(v).toLocaleString("en-GB");
      },
    });
    return () => controls.stop();
  }, [value, reduced]);
  // Server HTML already carries the real value, so nothing is wrong before hydration.
  return <span ref={ref}>{value.toLocaleString("en-GB")}</span>;
}

export function MetricCard({
  label,
  value,
  icon,
  accent,
  detail,
  delta,
  index = 0,
}: {
  label: string;
  value: number;
  icon: keyof typeof ICONS;
  /** CSS colour for the icon glow. */
  accent: string;
  detail?: React.ReactNode;
  /** Change vs the previous period, as a whole-number percentage; null when not comparable. */
  delta?: { pct: number | null; caption: string };
  index?: number;
}) {
  const Icon = ICONS[icon];
  const reduced = useMountedReducedMotion();
  const DeltaIcon = !delta || delta.pct === null || delta.pct === 0 ? Minus : delta.pct > 0 ? ArrowUpRight : ArrowDownRight;

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: reduced ? 0 : index * 0.06 }}
      className="adm-card group relative overflow-hidden p-5"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 size-36 rounded-full opacity-25 blur-2xl transition-opacity duration-500 group-hover:opacity-40"
        style={{ background: accent }}
      />
      <div className="relative flex items-start justify-between gap-3">
        <p className="text-[13px] font-semibold text-[var(--adm-muted)]">{label}</p>
        <span
          className="flex size-9 items-center justify-center rounded-xl border border-[var(--adm-line)] bg-white/[0.03]"
          style={{ color: accent }}
        >
          <Icon size={17} aria-hidden="true" />
        </span>
      </div>
      <p className="adm-num relative mt-3 text-[34px] font-semibold leading-none tracking-[-0.02em] text-white">
        <CountUp value={value} />
      </p>
      {delta ? (
        <p className="relative mt-3 flex items-center gap-1.5 text-[12.5px] text-[var(--adm-muted)]">
          <DeltaIcon size={14} aria-hidden="true" />
          {delta.pct === null ? (
            <span>Nothing to compare yet</span>
          ) : (
            <>
              <span className="adm-num font-semibold text-[var(--adm-text)]">{`${delta.pct > 0 ? "+" : ""}${delta.pct}%`}</span>
              <span className="text-[var(--adm-faint)]">{delta.caption}</span>
            </>
          )}
        </p>
      ) : detail ? (
        <div className="relative mt-3 text-[12.5px] text-[var(--adm-muted)]">{detail}</div>
      ) : null}
    </motion.div>
  );
}
