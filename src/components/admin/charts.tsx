"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";

// Small in-house SVG charts for the admin dashboard (no chart library). Conventions, per the
// data-viz checklist: 2px lines, thin bars with 4px rounded data-ends and a 2px surface gap,
// recessive grid, one y-axis, crosshair + tooltip on the area chart and per-mark tooltips on
// bars/segments, the same readout on keyboard focus, and a table view for every chart.

const EASE = [0.16, 1, 0.3, 1] as const;

function useWidth<T extends HTMLElement>(fallback: number) {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(240, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/** A "nice" axis maximum and tick step for counts. */
function niceScale(max: number, ticks = 4) {
  if (max <= 0) return { max: ticks, step: 1 };
  const raw = max / ticks;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag;
  const stepInt = Math.max(1, Math.ceil(step));
  return { max: stepInt * Math.ceil(max / stepInt), step: stepInt };
}

function Tooltip({ x, y, width, children }: { x: number; y: number; width: number; children: React.ReactNode }) {
  const left = Math.min(Math.max(x, 70), width - 70);
  return (
    <div
      role="presentation"
      className="pointer-events-none absolute z-10 -translate-x-1/2 whitespace-nowrap -translate-y-full rounded-xl border border-[var(--adm-line-strong)] bg-[#0b1020]/95 px-3 py-2 text-[12.5px] shadow-xl backdrop-blur"
      style={{ left, top: y - 10 }}
    >
      {children}
    </div>
  );
}

function TableView({ caption, head, rows }: { caption: string; head: string[]; rows: (string | number)[][] }) {
  return (
    <details className="group mt-3">
      <summary className="cursor-pointer select-none text-[12.5px] font-semibold text-[var(--adm-muted)] hover:text-white">
        Show as table
      </summary>
      <div className="mt-2 max-h-64 overflow-auto rounded-xl border border-[var(--adm-line)]">
        <table className="adm-table adm-num">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              {head.map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                {r.map((c, j) => (
                  <td key={j}>{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

export function EmptyChart({ height, message }: { height: number; message: string }) {
  return (
    <div
      className="flex items-center justify-center rounded-xl border border-dashed border-[var(--adm-line-strong)] px-6 text-center text-[13.5px] text-[var(--adm-muted)]"
      style={{ height }}
    >
      {message}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */

export type Point = { key: string; label: string; value: number };

export function AreaChart({
  data,
  seriesName,
  height = 230,
  emptyMessage,
  period = "day",
}: {
  data: Point[];
  seriesName: string;
  height?: number;
  emptyMessage: string;
  /** What one point is: a day (default) or an hour. */
  period?: "day" | "hour";
}) {
  const [ref, width] = useWidth<HTMLDivElement>(640);
  const [active, setActive] = useState<number | null>(null);
  const reduced = useMountedReducedMotion();
  const gradientId = useId();

  const pad = { l: 36, r: 12, t: 14, b: 28 };
  const innerW = width - pad.l - pad.r;
  const innerH = height - pad.t - pad.b;
  const { max, step } = niceScale(Math.max(...data.map((d) => d.value), 0));
  const x = (i: number) => pad.l + (data.length <= 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
  const y = (v: number) => pad.t + innerH - (v / max) * innerH;

  const { line, area } = useMemo(() => {
    const pts = data.map((d, i) => [x(i), y(d.value)] as const);
    const l = pts.map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`).join("");
    const a = `${l}L${x(data.length - 1).toFixed(1)} ${pad.t + innerH}L${x(0).toFixed(1)} ${pad.t + innerH}Z`;
    return { line: l, area: a };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, width, max]);

  if (data.every((d) => d.value === 0)) return <EmptyChart height={height} message={emptyMessage} />;

  const ticks = Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step);
  const labelIdx = [0, Math.floor((data.length - 1) / 2), data.length - 1];

  function pick(clientX: number, rect: DOMRect) {
    const rel = ((clientX - rect.left) / rect.width) * width;
    const i = Math.round(((rel - pad.l) / innerW) * (data.length - 1));
    setActive(Math.min(data.length - 1, Math.max(0, i)));
  }

  const a = active !== null ? data[active] : null;

  return (
    <div>
      <div ref={ref} className="relative">
        <svg
          width={width}
          height={height}
          className="block touch-pan-y outline-none"
          role="img"
          aria-label={`${seriesName}: area chart, ${data.length} ${period}s. Use left and right arrow keys for values.`}
          tabIndex={0}
          onPointerMove={(e) => pick(e.clientX, e.currentTarget.getBoundingClientRect())}
          onPointerLeave={() => setActive(null)}
          onFocus={() => setActive(data.length - 1)}
          onBlur={() => setActive(null)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") setActive((i) => Math.max(0, (i ?? data.length - 1) - 1));
            if (e.key === "ArrowRight") setActive((i) => Math.min(data.length - 1, (i ?? 0) + 1));
          }}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="var(--series-1)" stopOpacity="0.32" />
              <stop offset="1" stopColor="var(--series-1)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={width - pad.r} y1={y(t)} y2={y(t)} stroke={t === 0 ? "var(--viz-axis)" : "var(--viz-grid)"} strokeWidth="1" />
              <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" className="adm-num fill-[var(--adm-faint)] text-[11px]">
                {t >= 1000 ? `${+(t / 1000).toFixed(1)}k` : t}
              </text>
            </g>
          ))}
          {labelIdx.map((i) => (
            <text
              key={i}
              x={x(i)}
              y={height - 8}
              textAnchor={i === 0 ? "start" : i === data.length - 1 ? "end" : "middle"}
              className="fill-[var(--adm-faint)] text-[11px]"
            >
              {data[i]?.label}
            </text>
          ))}
          <motion.path
            d={area}
            fill={`url(#${gradientId})`}
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
          />
          <motion.path
            d={line}
            fill="none"
            stroke="var(--series-1)"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
            initial={reduced ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.1, ease: EASE }}
          />
          {a && active !== null ? (
            <g pointerEvents="none">
              <line x1={x(active)} x2={x(active)} y1={pad.t} y2={pad.t + innerH} stroke="var(--adm-line-strong)" strokeWidth="1" />
              <circle cx={x(active)} cy={y(a.value)} r="5" fill="var(--series-1)" stroke="var(--adm-panel)" strokeWidth="2" />
            </g>
          ) : null}
        </svg>
        {a && active !== null ? (
          <Tooltip x={x(active)} y={y(a.value)} width={width}>
            <p className="adm-num text-[15px] font-bold text-white">{fmt(a.value)}</p>
            <p className="flex items-center gap-1.5 text-[var(--adm-muted)]">
              <span aria-hidden="true" className="h-[2px] w-3 rounded bg-[var(--series-1)]" />
              {seriesName} · {a.label}
            </p>
          </Tooltip>
        ) : null}
        <p className="sr-only" aria-live="polite">
          {a ? `${a.label}: ${a.value}` : ""}
        </p>
      </div>
      <TableView caption={seriesName} head={[period === "hour" ? "Hour" : "Day", seriesName]} rows={data.map((d) => [d.label, fmt(d.value)])} />
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */

export type Series = { key: string; label: string; color: string };
export type StackRow = { key: string; label: string; values: Record<string, number> };

export function StackedBars({
  data,
  series,
  height = 230,
  emptyMessage,
  title,
}: {
  data: StackRow[];
  series: Series[];
  height?: number;
  emptyMessage: string;
  title: string;
}) {
  const [ref, width] = useWidth<HTMLDivElement>(640);
  const [active, setActive] = useState<number | null>(null);
  const reduced = useMountedReducedMotion();

  const totals = data.map((d) => series.reduce((s, se) => s + (d.values[se.key] ?? 0), 0));
  if (totals.every((t) => t === 0)) {
    return (
      <div>
        <Legend series={series} />
        <EmptyChart height={height} message={emptyMessage} />
      </div>
    );
  }

  const pad = { l: 36, r: 8, t: 10, b: 28 };
  const innerW = width - pad.l - pad.r;
  const innerH = height - pad.t - pad.b;
  const { max, step } = niceScale(Math.max(...totals));
  const slot = innerW / data.length;
  const barW = Math.max(3, Math.min(28, slot * 0.62));
  const yv = (v: number) => (v / max) * innerH;
  const ticks = Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step);
  const labelIdx = [0, Math.floor((data.length - 1) / 2), data.length - 1];
  const a = active !== null ? data[active] : null;

  return (
    <div>
      <Legend series={series} />
      <div ref={ref} className="relative mt-3">
        <svg width={width} height={height} className="block" role="img" aria-label={`${title}: stacked bar chart`}>
          {ticks.map((t) => (
            <g key={t}>
              <line
                x1={pad.l}
                x2={width - pad.r}
                y1={pad.t + innerH - yv(t)}
                y2={pad.t + innerH - yv(t)}
                stroke={t === 0 ? "var(--viz-axis)" : "var(--viz-grid)"}
              />
              <text x={pad.l - 8} y={pad.t + innerH - yv(t) + 4} textAnchor="end" className="adm-num fill-[var(--adm-faint)] text-[11px]">
                {t}
              </text>
            </g>
          ))}
          {labelIdx.map((i) => (
            <text
              key={i}
              x={pad.l + slot * i + slot / 2}
              y={height - 8}
              textAnchor={i === 0 ? "start" : i === data.length - 1 ? "end" : "middle"}
              className="fill-[var(--adm-faint)] text-[11px]"
            >
              {data[i]?.label}
            </text>
          ))}
          {data.map((d, i) => {
            const cx = pad.l + slot * i + slot / 2;
            let base = pad.t + innerH;
            const visible = series.filter((s) => (d.values[s.key] ?? 0) > 0);
            return (
              <g key={d.key} opacity={active === null || active === i ? 1 : 0.45}>
                {visible.map((s, si) => {
                  const h = yv(d.values[s.key] ?? 0);
                  const gap = si > 0 ? 2 : 0;
                  const top = base - h;
                  const isTop = si === visible.length - 1;
                  const r = Math.min(4, barW / 2, h);
                  const yTop = top;
                  const pathD = isTop
                    ? `M${cx - barW / 2} ${base - gap}V${yTop + r}Q${cx - barW / 2} ${yTop} ${cx - barW / 2 + r} ${yTop}H${cx + barW / 2 - r}Q${cx + barW / 2} ${yTop} ${cx + barW / 2} ${yTop + r}V${base - gap}Z`
                    : `M${cx - barW / 2} ${base - gap}V${yTop}H${cx + barW / 2}V${base - gap}Z`;
                  base = top;
                  return (
                    <motion.path
                      key={s.key}
                      d={pathD}
                      fill={s.color}
                      initial={reduced ? false : { opacity: 0, scaleY: 0 }}
                      animate={{ opacity: 1, scaleY: 1 }}
                      style={{ transformOrigin: `${cx}px ${pad.t + innerH}px` }}
                      transition={{ duration: 0.7, ease: EASE, delay: reduced ? 0 : Math.min(0.5, i * 0.012) }}
                    />
                  );
                })}
                {/* Hit target: the whole column, bigger than the mark. */}
                <rect
                  x={pad.l + slot * i}
                  y={pad.t}
                  width={slot}
                  height={innerH}
                  fill="transparent"
                  tabIndex={0}
                  role="img"
                  aria-label={`${d.label}: ${series.map((s) => `${s.label} ${d.values[s.key] ?? 0}`).join(", ")}`}
                  onPointerEnter={() => setActive(i)}
                  onPointerLeave={() => setActive(null)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  className="outline-none"
                />
              </g>
            );
          })}
        </svg>
        {a && active !== null ? (
          <Tooltip x={pad.l + slot * active + slot / 2} y={pad.t + innerH - yv(totals[active] ?? 0)} width={width}>
            <p className="mb-1 font-semibold text-[var(--adm-muted)]">{a.label}</p>
            {series.map((s) => (
              <p key={s.key} className="flex items-center gap-2">
                <span aria-hidden="true" className="h-[2px] w-3 rounded" style={{ background: s.color }} />
                <span className="adm-num font-bold text-white">{a.values[s.key] ?? 0}</span>
                <span className="text-[var(--adm-muted)]">{s.label}</span>
              </p>
            ))}
          </Tooltip>
        ) : null}
      </div>
      <TableView
        caption={title}
        head={["Day", ...series.map((s) => s.label)]}
        rows={data.map((d) => [d.label, ...series.map((s) => d.values[s.key] ?? 0)])}
      />
    </div>
  );
}

function Legend({ series }: { series: Series[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-[var(--adm-muted)]">
      {series.map((s) => (
        <li key={s.key} className="flex items-center gap-2">
          <span aria-hidden="true" className="size-2.5 rounded-[3px]" style={{ background: s.color }} />
          {s.label}
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------------------------------ */

export type Slice = { key: string; label: string; value: number; color: string };

export function Donut({ data, totalLabel, emptyMessage }: { data: Slice[]; totalLabel: string; emptyMessage: string }) {
  const [active, setActive] = useState<string | null>(null);
  const reduced = useMountedReducedMotion();
  const total = data.reduce((s, d) => s + d.value, 0);
  if (total === 0) return <EmptyChart height={220} message={emptyMessage} />;

  const size = 188;
  const r = 74;
  const stroke = 22;
  const c = 2 * Math.PI * r;
  const gap = data.length > 1 ? 3 : 0; // surface gap between segments, in px of arc
  // Cumulative arc start of each slice.
  const starts = data.map((_, i) => data.slice(0, i).reduce((s, d) => s + (d.value / total) * c, 0));
  const current = data.find((d) => d.key === active);

  return (
    // Container query: legend beside the ring only when the card itself is wide enough.
    <div className="@container">
    <div className="flex flex-col items-center gap-6 @[26rem]:flex-row">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${totalLabel}: ${total}, donut chart`}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--viz-grid)" strokeWidth={stroke} />
          {data.map((d, i) => {
            const len = (d.value / total) * c;
            const dash = Math.max(0.5, len - gap);
            return (
              <motion.circle
                key={d.key}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={d.color}
                strokeWidth={active === d.key ? stroke + 4 : stroke}
                strokeDasharray={`${dash} ${c - dash}`}
                strokeDashoffset={-starts[i]}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
                opacity={active && active !== d.key ? 0.4 : 1}
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: active && active !== d.key ? 0.4 : 1 }}
                transition={{ duration: 0.6, ease: EASE }}
                onPointerEnter={() => setActive(d.key)}
                onPointerLeave={() => setActive(null)}
              />
            );
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="adm-num text-[26px] font-bold leading-none text-white">{fmt(current ? current.value : total)}</span>
          <span className="mt-1 max-w-[110px] text-[11.5px] leading-tight text-[var(--adm-muted)]">
            {current ? current.label : totalLabel}
          </span>
        </div>
      </div>
      <ul className="w-full min-w-0 space-y-1.5">
        {data.map((d) => (
          <li key={d.key}>
            <button
              type="button"
              onPointerEnter={() => setActive(d.key)}
              onPointerLeave={() => setActive(null)}
              onFocus={() => setActive(d.key)}
              onBlur={() => setActive(null)}
              className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-1.5 text-left text-[13px] transition-colors ${
                active === d.key ? "bg-white/[0.05]" : ""
              }`}
            >
              <span aria-hidden="true" className="size-2.5 shrink-0 rounded-[3px]" style={{ background: d.color }} />
              <span className="min-w-0 flex-1 truncate text-[var(--adm-muted)]">{d.label}</span>
              <span className="adm-num font-bold text-white">{fmt(d.value)}</span>
              <span className="adm-num w-10 text-right text-[var(--adm-faint)]">{Math.round((d.value / total) * 100)}%</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
    </div>
  );
}

const fmt = (n: number) => n.toLocaleString("en-GB");

/* ------------------------------------------------------------------------------------------ */

export type BarItem = { key: string; label: string; value: number };

/**
 * A ranked list with a thin magnitude bar under each label (one hue: it encodes size, not
 * identity). Values and shares are printed, so nothing depends on hover; rows highlight on hover
 * and focus, and a table view carries the same data.
 */
export function BarList({
  data,
  valueLabel,
  labelHeading,
  emptyMessage,
  color = "var(--series-1)",
  mono = false,
}: {
  data: BarItem[];
  valueLabel: string;
  labelHeading: string;
  emptyMessage: string;
  color?: string;
  /** Monospace-style labels for paths and URLs. */
  mono?: boolean;
}) {
  const reduced = useMountedReducedMotion();
  const max = Math.max(0, ...data.map((d) => d.value));
  const total = data.reduce((s, d) => s + d.value, 0);
  if (max === 0) return <EmptyChart height={160} message={emptyMessage} />;
  return (
    <div>
      <ol className="space-y-1">
        {data.map((d, i) => (
          <li
            key={d.key}
            tabIndex={0}
            aria-label={`${d.label}: ${fmt(d.value)} ${valueLabel}`}
            className="group rounded-lg px-2 py-1.5 outline-none transition-colors hover:bg-white/[0.04] focus-visible:bg-white/[0.06] focus-visible:ring-2 focus-visible:ring-[var(--adm-accent,#8b7cff)]"
          >
            <div className="flex items-baseline gap-3 text-[13px]">
              <span className={`min-w-0 flex-1 truncate text-[var(--adm-text)] ${mono ? "font-mono text-[12.5px]" : ""}`} title={d.label}>
                {d.label}
              </span>
              <span className="adm-num font-semibold text-white">{fmt(d.value)}</span>
              <span className="adm-num w-10 text-right text-[12px] text-[var(--adm-faint)]">
                {total ? `${Math.round((d.value / total) * 100)}%` : ""}
              </span>
            </div>
            <div className="mt-1.5 h-[6px] rounded-full bg-[var(--viz-grid)]" aria-hidden="true">
              <motion.div
                className="h-full rounded-full"
                style={{ background: color, width: `${Math.max(1.5, (d.value / max) * 100)}%`, transformOrigin: "left" }}
                initial={reduced ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.7, ease: EASE, delay: reduced ? 0 : i * 0.03 }}
              />
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-2 px-2 text-[11.5px] text-[var(--adm-faint)]">Shares are of the rows listed.</p>
      <TableView caption={`${labelHeading} by ${valueLabel}`} head={[labelHeading, valueLabel]} rows={data.map((d) => [d.label, fmt(d.value)])} />
    </div>
  );
}
