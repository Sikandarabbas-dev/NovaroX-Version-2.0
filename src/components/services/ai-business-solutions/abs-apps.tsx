"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { BarChart3, FileSearch, FileText, Inbox, Scale, Search, Sparkles, Tag, UserCheck, BookOpen } from "lucide-react";
import { APP_VIEWS, type AppView } from "@/lib/ai-business-solutions";
import { Reveal } from "@/components/ui/reveal";
import { Accented } from "@/components/page-builder/accent";
import { ABS_COPY } from "@/lib/copy/ai-business-solutions";
import { overlay } from "@/lib/copy/plain";

type Copy = {
  label: string;
  heading: string;
  text: string;
  windowLabel: string;
  views: { label: string; title: string; copy: string }[];
  note: string;
};

const ICONS: Record<AppView["id"], typeof Search> = {
  search: Search,
  documents: FileSearch,
  knowledge: BookOpen,
  processing: Inbox,
  analysis: BarChart3,
  decisions: Scale,
};

const chip = "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold";

function ViewBody({ id }: { id: AppView["id"] }) {
  switch (id) {
    case "search":
      return (
        <div className="space-y-2.5">
          <p className="flex items-center gap-2 rounded-xl border border-navy/15 bg-white px-3 py-2 text-[12.5px] text-navy">
            <Search size={14} className="text-steel" /> late delivery penalties in our supplier agreements
          </p>
          {[
            ["Supplier agreement — Northline.pdf", "…a penalty of 2% per week applies to deliveries more than 10 days late…", "Best match"],
            ["Logistics policy 2026.docx", "…late deliveries must be reported to procurement within 48 hours…", "Related"],
            ["Meeting notes — Q2 review", "…agreed to renegotiate penalty terms at renewal…", "Related"],
          ].map(([f, p, tag], i) => (
            <div key={f} className={`ec-rise rounded-xl border bg-white p-3 ${i === 0 ? "border-flame/40" : "border-navy/10"}`} style={{ animationDelay: `${i * 0.08}s` }}>
              <p className="flex items-center justify-between gap-2 text-[11.5px] font-bold text-navy">
                <span className="flex items-center gap-1.5 truncate">
                  <FileText size={12} className="shrink-0" /> {f}
                </span>
                <span className={`${chip} shrink-0 ${i === 0 ? "bg-flame/10 text-flame" : "bg-mist text-steel"}`}>{tag}</span>
              </p>
              <p className="mt-1 text-[11.5px] leading-snug text-steel">{p}</p>
            </div>
          ))}
        </div>
      );
    case "documents":
      return (
        <div className="grid gap-3 sm:grid-cols-[1fr_1.1fr]">
          <div className="ec-rise space-y-1.5 rounded-xl border border-navy/10 bg-white p-3">
            <p className="text-[11px] font-bold text-navy">Office lease — 14 pages</p>
            {[95, 88, 92, 70, 96, 84, 90, 62, 93, 78].map((w, i) => (
              <span key={i} className={`block h-1.5 rounded-full ${i === 3 || i === 7 ? "bg-flame/50" : "bg-navy/[0.07]"}`} style={{ width: `${w}%` }} />
            ))}
          </div>
          <div className="ec-rise space-y-1.5" style={{ animationDelay: "0.1s" }}>
            <p className={`${chip} bg-flame/10 text-flame`}>
              <Sparkles size={11} /> Extracted for review
            </p>
            {[["Start date", "1 July 2026"], ["Term", "3 years"], ["Monthly rent", "Rs 420,000"], ["Break clause", "After 18 months"], ["Notice", "90 days"]].map(([k, v]) => (
              <p key={k} className="flex justify-between rounded-lg bg-white px-2.5 py-1.5 text-[11.5px] shadow-sm">
                <span className="text-steel">{k}</span>
                <span className="font-semibold text-navy">{v}</span>
              </p>
            ))}
          </div>
        </div>
      );
    case "knowledge":
      return (
        <div className="flex flex-col gap-2.5">
          <p className="ec-rise self-end rounded-2xl rounded-br-md bg-navy px-3.5 py-2 text-[12px] text-white">
            Can I approve a refund over Rs 50,000 myself?
          </p>
          <div className="ec-rise max-w-[90%] self-start rounded-2xl rounded-bl-md border border-navy/10 bg-white px-3.5 py-2.5 text-[12px] leading-snug text-navy" style={{ animationDelay: "0.12s" }}>
            No — refunds above Rs 50,000 need approval from a finance manager. Raise the request in the finance portal with the order number and reason.
            <span className="mt-2 flex flex-wrap gap-1.5">
              <span className={`${chip} bg-ice text-navy`}>
                <FileText size={10} /> Refund policy §3
              </span>
              <span className={`${chip} bg-ice text-navy`}>
                <FileText size={10} /> Approval matrix
              </span>
            </span>
          </div>
          <p className="ec-rise text-[10.5px] text-steel" style={{ animationDelay: "0.2s" }}>
            Answers only from approved documents. If the answer isn&rsquo;t there, the assistant says so.
          </p>
        </div>
      );
    case "processing":
      return (
        <div className="space-y-2">
          {[
            ["Email · Hamza (Lahore office)", "Printer on floor 2 is down again, need it fixed before Monday.", ["IT request", "High", "Facilities"]],
            ["Form · New vendor", "Company profile, tax certificate and bank details attached.", ["Vendor onboarding", "Normal", "Finance"]],
            ["Email · Client", "Can we move Thursday's review to next week?", ["Scheduling", "Normal", "Account team"]],
          ].map(([from, text, tags], i) => (
            <div key={from as string} className="ec-rise grid gap-2 rounded-xl border border-navy/10 bg-white p-3 sm:grid-cols-[1.3fr_1fr]" style={{ animationDelay: `${i * 0.08}s` }}>
              <div>
                <p className="text-[10.5px] font-bold text-steel">{from as string}</p>
                <p className="text-[11.5px] leading-snug text-navy">{text as string}</p>
              </div>
              <div className="flex flex-wrap content-start gap-1">
                {(tags as string[]).map((t, k) => (
                  <span key={t} className={`${chip} ${k === 0 ? "bg-navy text-white" : "bg-mist text-navy"}`}>
                    {k === 0 ? <Tag size={10} /> : null} {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      );
    case "analysis":
      return (
        <div className="space-y-3">
          <p className="flex items-center gap-2 rounded-xl border border-navy/15 bg-white px-3 py-2 text-[12.5px] text-navy">
            <Sparkles size={14} className="text-flame" /> Compare returns by region for the last 6 months
          </p>
          <div className="ec-rise flex h-[120px] items-end gap-2 rounded-xl border border-navy/10 bg-white p-3">
            {[["N", 38], ["S", 62], ["E", 30], ["W", 88], ["C", 45]].map(([r, v]) => (
              <div key={r as string} className="flex flex-1 flex-col items-center gap-1">
                <span className={`w-full rounded-t-md ${r === "W" ? "bg-flame" : "bg-navy/20"}`} style={{ height: `${v}px` }} />
                <span className="text-[10px] font-semibold text-steel">{r as string}</span>
              </div>
            ))}
          </div>
          <p className="ec-rise text-[12px] leading-snug text-navy" style={{ animationDelay: "0.1s" }}>
            <span className="font-bold">West</span> has the most returns — over half are marked &ldquo;wrong size&rdquo;. Worth checking the size guide on those products.
          </p>
        </div>
      );
    default:
      return (
        <div className="space-y-2">
          <p className="text-[11.5px] font-semibold text-steel">Choosing a delivery partner for the new route</p>
          {[["Partner A", "Lowest cost", "Slower on weekends", 82], ["Partner B", "Fastest delivery", "Higher cost", 74], ["Partner C", "Best coverage", "New, little history", 61]].map(([n, pro, con, score], i) => (
            <div key={n as string} className={`ec-rise flex items-center gap-3 rounded-xl border bg-white p-2.5 ${i === 0 ? "border-flame/40" : "border-navy/10"}`} style={{ animationDelay: `${i * 0.08}s` }}>
              <span className="w-16 text-[12px] font-bold text-navy">{n as string}</span>
              <span className="flex-1 text-[11px] leading-snug">
                <span className="text-[#2f8a4c]">+ {pro as string}</span>
                <br />
                <span className="text-steel">− {con as string}</span>
              </span>
              <span className="text-[12px] font-bold text-navy">{score as number}</span>
            </div>
          ))}
          <p className={`${chip} ec-rise bg-ice text-navy`} style={{ animationDelay: "0.3s" }}>
            <UserCheck size={11} /> Recommendation shown — final decision by your team
          </p>
        </div>
      );
  }
}

export function AbsApps({ section }: { section?: object } = {}) {
  const c = { ...ABS_COPY["abs.apps"].defaults, ...section } as Copy;
  const views = overlay(APP_VIEWS, c.views);
  const [active, setActive] = useState(0);
  const baseId = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const view = views[active];

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const dir = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (i + dir + views.length) % views.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <section id="intelligent-applications" className="border-y border-navy/10 bg-ice/60 py-24 lg:py-32">
      <div className="wrap">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7">
            <p className="section-label">{c.label}</p>
            <h2 className="mt-5 text-[clamp(2rem,3.6vw,3.2rem)] text-navy">
              <Accented text={c.heading} />
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-5">
            <p className="text-[15px] leading-relaxed text-steel">{c.text}</p>
          </Reveal>
        </div>

        {/* Concept application window */}
        <div className="mt-12 overflow-hidden rounded-[26px] border border-navy/10 bg-white shadow-[0_40px_80px_-60px_rgba(16,27,53,0.55)]">
          <div className="flex items-center gap-2 border-b border-navy/[0.07] px-5 py-3">
            <span className="h-2.5 w-2.5 rounded-full bg-navy/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-navy/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-navy/15" />
            <span className="ml-3 text-[11.5px] font-semibold text-steel">{c.windowLabel}</span>
          </div>
          <div className="grid lg:grid-cols-[260px_1fr]">
            <div role="tablist" aria-label="Application capability" aria-orientation="vertical" className="flex gap-1 overflow-x-auto border-b border-navy/[0.07] p-3 lg:flex-col lg:overflow-visible lg:border-b-0 lg:border-r">
              {views.map((v, i) => {
                const Icon = ICONS[v.id];
                const on = i === active;
                return (
                  <button
                    key={v.id}
                    ref={(el) => {
                      tabs.current[i] = el;
                    }}
                    id={`${baseId}-tab-${i}`}
                    role="tab"
                    type="button"
                    aria-selected={on}
                    aria-controls={`${baseId}-panel`}
                    tabIndex={on ? 0 : -1}
                    onClick={() => setActive(i)}
                    onKeyDown={(e) => onKey(e, i)}
                    className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame/60 ${
                      on ? "bg-navy text-white" : "text-navy/65 hover:bg-mist hover:text-navy"
                    }`}
                  >
                    <Icon size={15} aria-hidden="true" className={on ? "text-flame" : ""} />
                    {v.label}
                  </button>
                );
              })}
            </div>

            <div id={`${baseId}-panel`} role="tabpanel" aria-labelledby={`${baseId}-tab-${active}`} className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
              <div>
                <h3 className="text-[20px] font-bold leading-snug text-navy">{view.title}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-steel">{view.copy}</p>
              </div>
              <div key={view.id} aria-hidden="true" className="min-h-[260px] rounded-2xl bg-mist/70 p-4">
                <ViewBody id={view.id} />
              </div>
            </div>
          </div>
        </div>
        <p className="mt-3 text-[11.5px] text-steel">{c.note}</p>
      </div>
    </section>
  );
}
