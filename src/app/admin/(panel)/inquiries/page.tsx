import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Inbox, Search } from "lucide-react";
import { requirePermission } from "@/lib/auth/dal";
import { withDbTimeout } from "@/lib/db";
import { inquiryCounts, listInquiries, type InquiryFilter } from "@/lib/inquiries";
import { INQUIRY_STATUSES, SOURCE_LABELS, STATUS_LABELS, STATUS_TONES, type InquiryStatus } from "@/lib/inquiry-status";
import { formatDateTime } from "@/lib/admin/time";
import { PageHeader } from "@/components/admin/page-header";

export const metadata: Metadata = { title: "Inquiries" };

const TABS: { key: NonNullable<InquiryFilter["status"]>; label: string }[] = [
  { key: "all", label: "All" },
  { key: "open", label: "Open" },
  ...INQUIRY_STATUSES.map((s) => ({ key: s, label: STATUS_LABELS[s] })),
];

function one(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function InquiriesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requirePermission("inquiries.manage");
  const sp = await searchParams;
  const rawStatus = one(sp.status) ?? "all";
  const status = (TABS.some((t) => t.key === rawStatus) ? rawStatus : "all") as InquiryFilter["status"];
  const q = (one(sp.q) ?? "").slice(0, 80);
  const page = Math.max(1, Number(one(sp.page)) || 1);

  const [counts, list] = await withDbTimeout(Promise.all([inquiryCounts(), listInquiries({ status, q, page })]), "the inquiries");
  const countOf = (key: string) => (key === "all" ? counts.all : key === "open" ? counts.open : counts.by[key as InquiryStatus]);
  const href = (patch: Record<string, string | number | undefined>) => {
    const params = new URLSearchParams();
    const next = { status, q, page: 1, ...patch };
    if (next.status && next.status !== "all") params.set("status", String(next.status));
    if (next.q) params.set("q", String(next.q));
    if (next.page && Number(next.page) > 1) params.set("page", String(next.page));
    const s = params.toString();
    return `/admin/inquiries${s ? `?${s}` : ""}`;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Inbox"
        title="Inquiries"
        description="Every Contact-form inquiry and call request sent from the website (stored alongside the email you already receive). Only you can see them."
      />

      {one(sp.notice) === "deleted" ? (
        <p role="status" className="flex items-center gap-2.5 rounded-xl border border-[rgb(52_211_153/0.3)] bg-[rgb(52_211_153/0.08)] px-4 py-3 text-[14px] text-[#a7f3d0]">
          <CheckCircle2 size={17} aria-hidden="true" /> Inquiry deleted.
        </p>
      ) : null}

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Filter by status" className="flex flex-wrap gap-1.5">
          {TABS.map((t) => (
            <Link
              key={t.key}
              href={href({ status: t.key })}
              aria-current={t.key === status ? "true" : undefined}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[13px] font-semibold transition-colors ${
                t.key === status
                  ? "border-[rgb(139_124_255/0.5)] bg-[rgb(139_124_255/0.16)] text-white"
                  : "border-[var(--adm-line)] text-[var(--adm-muted)] hover:text-white"
              }`}
            >
              {t.label}
              <span className="adm-num text-[11.5px] text-[var(--adm-faint)]">{countOf(t.key)}</span>
            </Link>
          ))}
        </nav>
        <form action="/admin/inquiries" className="flex gap-2" role="search">
          {status !== "all" ? <input type="hidden" name="status" value={status} /> : null}
          <div className="relative">
            <Search size={15} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--adm-faint)]" />
            <input name="q" defaultValue={q} aria-label="Search inquiries" placeholder="Name, email, company or message" className="adm-input w-full pl-9 sm:w-72" />
          </div>
          <button type="submit" className="adm-btn adm-btn-ghost">
            Search
          </button>
        </form>
      </div>

      {list.rows.length === 0 ? (
        <div className="adm-card flex flex-col items-center gap-3 p-10 text-center">
          <Inbox size={26} aria-hidden="true" className="text-[var(--adm-faint)]" />
          <p className="text-[14px] text-[var(--adm-muted)]">
            {counts.all === 0
              ? "No inquiries yet. New Contact-form inquiries and call requests will appear here."
              : q
                ? "No inquiries match that search."
                : "No inquiries with this status."}
          </p>
        </div>
      ) : (
        <div className="adm-card overflow-hidden">
          <table className="w-full text-left text-[13.5px]">
            <caption className="sr-only">Inquiries, newest first</caption>
            <thead className="border-b border-[var(--adm-line)] text-[11.5px] uppercase tracking-[0.1em] text-[var(--adm-faint)]">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">From</th>
                <th scope="col" className="hidden px-4 py-3 font-semibold md:table-cell">About</th>
                <th scope="col" className="hidden px-4 py-3 font-semibold sm:table-cell">Received (PKT)</th>
                <th scope="col" className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--adm-line)]">
              {list.rows.map((r) => (
                <tr key={r.id} className="hover:bg-white/[0.02]">
                  <td className="max-w-0 px-4 py-3">
                    <Link href={`/admin/inquiries/${r.id}`} className="block truncate font-semibold text-white hover:underline">
                      {r.name}
                    </Link>
                    <p className="truncate text-[12.5px] text-[var(--adm-muted)]">
                      {r.email}
                      {r.company ? ` · ${r.company}` : ""}
                    </p>
                    <p className="text-[12px] text-[var(--adm-faint)] sm:hidden">{formatDateTime(r.createdAt)}</p>
                  </td>
                  <td className="hidden max-w-0 px-4 py-3 md:table-cell">
                    <p className="truncate text-[var(--adm-muted)]">{r.services.length ? r.services.join(", ") : SOURCE_LABELS[r.source]}</p>
                    <p className="truncate text-[12.5px] text-[var(--adm-faint)]">{r.message || "—"}</p>
                  </td>
                  <td className="hidden whitespace-nowrap px-4 py-3 text-[var(--adm-muted)] sm:table-cell">{formatDateTime(r.createdAt)}</td>
                  <td className="px-4 py-3">
                    <span className={`adm-chip whitespace-nowrap ${STATUS_TONES[r.status]}`}>{STATUS_LABELS[r.status]}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {list.page > 1 || list.more ? (
        <nav aria-label="Pages" className="flex justify-between">
          {list.page > 1 ? (
            <Link href={href({ page: list.page - 1 })} className="adm-btn adm-btn-ghost">
              Newer
            </Link>
          ) : (
            <span />
          )}
          {list.more ? (
            <Link href={href({ page: list.page + 1 })} className="adm-btn adm-btn-ghost">
              Older
            </Link>
          ) : null}
        </nav>
      ) : null}
    </div>
  );
}
