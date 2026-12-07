"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Inbox } from "lucide-react";
import { activityTypeOf, typeMeta } from "@/lib/admin/activity-types";
import { formatDateTime, relativeTime } from "@/lib/admin/time";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";

type Item = { id: string; at: string; action: string; summary: string; actorName: string | null };

const REFRESH_MS = 30_000;

// Live feed: refreshes the server data every 30 s while the tab is visible (router.refresh, so
// it is the same real query, not a client-side stream), with type filter chips.
export function ActivityFeed({ items }: { items: Item[] }) {
  const router = useRouter();
  const [type, setType] = useState<string>("all");
  const [, startTransition] = useTransition();
  const [now, setNow] = useState<number | null>(null);
  const reduced = useMountedReducedMotion();

  useEffect(() => {
    const tick = () => {
      setNow(Date.now());
      if (document.visibilityState === "visible") startTransition(() => router.refresh());
    };
    const t0 = setTimeout(() => setNow(Date.now()), 0);
    const id = setInterval(tick, REFRESH_MS);
    return () => {
      clearTimeout(t0);
      clearInterval(id);
    };
  }, [router]);

  const types = Array.from(new Set(items.map((i) => activityTypeOf(i.action))));
  const shown = (type === "all" ? items : items.filter((i) => activityTypeOf(i.action) === type)).slice(0, 12);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter activity by type">
        {["all", ...types].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setType(t)}
            aria-pressed={type === t}
            className={`adm-chip transition-colors ${
              type === t ? "border-[var(--adm-accent)] bg-[rgb(139_124_255/0.14)] text-white" : "hover:text-white"
            }`}
          >
            {t !== "all" ? (
              <span aria-hidden="true" className="size-2 rounded-full" style={{ background: typeMeta(t).color }} />
            ) : null}
            {t === "all" ? "All" : typeMeta(t).label}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="mt-5 flex flex-col items-center rounded-xl border border-dashed border-[var(--adm-line-strong)] px-6 py-10 text-center text-[13.5px] text-[var(--adm-muted)]">
          <Inbox size={22} className="mb-2 text-[var(--adm-faint)]" aria-hidden="true" />
          No activity recorded yet.
        </div>
      ) : (
        <ol className="relative mt-5 space-y-1 before:absolute before:bottom-3 before:left-[11px] before:top-3 before:w-px before:bg-[var(--adm-line)]">
          <AnimatePresence initial={false}>
            {shown.map((item) => {
              const meta = typeMeta(activityTypeOf(item.action));
              const at = new Date(item.at);
              return (
                <motion.li
                  key={item.id}
                  layout={!reduced}
                  initial={reduced ? false : { opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="relative flex gap-3 rounded-xl py-2 pl-0 pr-2"
                >
                  <span
                    aria-hidden="true"
                    className="relative z-[1] mt-1 flex size-[23px] shrink-0 items-center justify-center rounded-full border-2 border-[var(--adm-panel)]"
                    style={{ background: meta.color }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[13.5px] leading-snug text-[var(--adm-text)]">{item.summary}</p>
                    <p className="mt-0.5 text-[12px] text-[var(--adm-faint)]">
                      <span className="text-[var(--adm-muted)]">{meta.label}</span> ·{" "}
                      <time dateTime={item.at} title={formatDateTime(at)}>
                        {now ? relativeTime(at, new Date(now)) : formatDateTime(at)}
                      </time>
                    </p>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ol>
      )}

      <Link
        href="/admin/activity"
        className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--adm-accent-2)] hover:text-white"
      >
        Full activity log
        <ArrowRight size={14} aria-hidden="true" />
      </Link>
    </div>
  );
}
