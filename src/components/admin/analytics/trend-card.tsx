"use client";

import { useState } from "react";
import { AreaChart } from "@/components/admin/charts";
import type { TrendPoint } from "@/lib/analytics/parse";

// Visitor trend: one measure at a time on one axis (users, sessions and page views have
// different scales, so they are never stacked on a shared or second axis).

const MEASURES = [
  { key: "users", label: "Users" },
  { key: "sessions", label: "Sessions" },
  { key: "views", label: "Page views" },
] as const;
type MeasureKey = (typeof MEASURES)[number]["key"];

export function TrendCard({ data, period, rangeLabel }: { data: TrendPoint[]; period: "day" | "hour"; rangeLabel: string }) {
  const [measure, setMeasure] = useState<MeasureKey>("users");
  const current = MEASURES.find((m) => m.key === measure)!;
  return (
    <section className="adm-card p-5 sm:p-6" aria-labelledby="ga-trend-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="ga-trend-title" className="text-[15px] font-semibold text-white">
            Visitor trends
          </h2>
          <p className="mt-1 text-[13px] text-[var(--adm-muted)]">
            {current.label} per {period}, {rangeLabel.toLowerCase()}.
          </p>
        </div>
        <div role="group" aria-label="Measure" className="inline-flex rounded-xl border border-[var(--adm-line)] bg-white/[0.02] p-1">
          {MEASURES.map((m) => (
            <button
              key={m.key}
              type="button"
              aria-pressed={m.key === measure}
              onClick={() => setMeasure(m.key)}
              className={`rounded-lg px-3 py-1 text-[12.5px] font-semibold transition-colors ${
                m.key === measure ? "bg-[rgb(139_124_255/0.2)] text-white" : "text-[var(--adm-muted)] hover:text-white"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-5">
        <AreaChart
          key={measure}
          period={period}
          seriesName={current.label}
          data={data.map((d) => ({ key: d.key, label: d.label, value: d[measure] }))}
          emptyMessage="Google Analytics has no visits recorded for this period yet."
        />
      </div>
    </section>
  );
}
