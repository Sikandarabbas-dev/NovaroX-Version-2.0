import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock, CheckCircle2, ExternalLink, FilePen, Lock, PencilLine } from "lucide-react";
import { requirePermission } from "@/lib/auth/dal";
import { withDbTimeout } from "@/lib/db";
import { ensureSeeded, listEntriesWithHead } from "@/lib/cms/engine";
import { BUILTIN_PAGES, builtinPage, pagePath } from "@/lib/cms/collections/pages";
import { formatDateTime } from "@/lib/admin/time";
import { PageHeader } from "@/components/admin/page-header";
import { NewEntryForm } from "@/components/admin/content/entry-admin-actions";
import { createPageAction } from "./actions";

export const metadata: Metadata = { title: "Pages" };

type Row = Awaited<ReturnType<typeof listEntriesWithHead>>[number];

function statusOf(entry: Row["entry"]) {
  if (entry.scheduledVersionId) return { label: "Scheduled", tone: "border-[rgb(251_191_36/0.35)] text-[#fde68a]", Icon: CalendarClock };
  if (!entry.publishedVersionId) return { label: "Draft (not on the website)", tone: "border-[rgb(148_163_184/0.4)] text-[#cbd5e1]", Icon: FilePen };
  if (entry.draftVersionId) return { label: "Unpublished changes", tone: "border-[rgb(139_124_255/0.45)] text-[#c4bcff]", Icon: FilePen };
  return { label: "Published", tone: "border-[rgb(52_211_153/0.35)] text-[#a7f3d0]", Icon: CheckCircle2 };
}

type PageRowData = { title?: string; seo?: { title?: string; noindex?: boolean }; sections?: { hidden?: boolean }[] };

function PagesTable({ rows, caption }: { rows: Row[]; caption: string }) {
  return (
    <div className="adm-card overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-[13.5px]">
        <caption className="sr-only">{caption}</caption>
        <thead className="text-[12px] uppercase tracking-wide text-[var(--adm-faint)]">
          <tr className="border-b border-[var(--adm-line)]">
            <th scope="col" className="px-5 py-3 font-medium">Page</th>
            <th scope="col" className="px-3 py-3 font-medium">Sections</th>
            <th scope="col" className="px-3 py-3 font-medium">Status</th>
            <th scope="col" className="px-3 py-3 font-medium">Last change</th>
            <th scope="col" className="px-5 py-3 font-medium"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ entry, data }) => {
            const d = (data ?? {}) as PageRowData;
            const s = statusOf(entry);
            const builtin = builtinPage(entry.slug);
            const sections = d.sections ?? [];
            const hidden = sections.filter((x) => x.hidden).length;
            const path = pagePath(entry.slug);
            return (
              <tr key={entry.id} className="border-b border-[var(--adm-line)] last:border-0">
                <td className="px-5 py-3.5 align-top">
                  <Link href={`/admin/pages/${entry.slug}`} className="font-medium text-white hover:underline">
                    {builtin?.label ?? (d.title || entry.title)}
                  </Link>
                  {d.seo?.noindex ? <span className="ml-2 text-[11.5px] text-[#fde68a]">noindex</span> : null}
                  <div className="mt-0.5 font-mono text-[12px] text-[var(--adm-faint)]">{path}</div>
                </td>
                <td className="px-3 py-3.5 align-top text-[var(--adm-muted)]">
                  {sections.length}
                  {hidden ? <span className="text-[var(--adm-faint)]"> ({hidden} hidden)</span> : null}
                </td>
                <td className="px-3 py-3.5 align-top">
                  <span className={`adm-chip ${s.tone}`}>
                    <s.Icon size={13} aria-hidden="true" /> {s.label}
                  </span>
                  {entry.scheduledAt ? <div className="mt-1 text-[12px] text-[#fde68a]">{formatDateTime(entry.scheduledAt)} PKT</div> : null}
                </td>
                <td className="px-3 py-3.5 align-top text-[var(--adm-muted)]">{formatDateTime(entry.updatedAt)}</td>
                <td className="px-5 py-3.5 align-top">
                  <div className="flex justify-end gap-2">
                    <Link href={`/admin/pages/${entry.slug}`} className="adm-btn adm-btn-ghost px-3 py-1.5 text-[12.5px]">
                      <PencilLine size={13} aria-hidden="true" /> Edit
                    </Link>
                    {entry.publishedVersionId ? (
                      <a href={path} target="_blank" rel="noopener" className="adm-btn adm-btn-ghost px-3 py-1.5 text-[12.5px]">
                        <ExternalLink size={13} aria-hidden="true" /> View
                      </a>
                    ) : null}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default async function PagesListPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const user = await requirePermission("content.edit");
  const { notice } = await searchParams;
  const actor = { id: user.id, displayName: user.displayName };

  const rows = await withDbTimeout(
    (async () => {
      // First visit: the website's pages are imported exactly as they are today.
      await ensureSeeded("page", actor);
      return listEntriesWithHead("page");
    })(),
    "the pages",
  );
  const order = new Map(BUILTIN_PAGES.map((p, i) => [p.slug, i]));
  const builtins = rows.filter((r) => order.has(r.entry.slug)).sort((a, b) => order.get(a.entry.slug)! - order.get(b.entry.slug)!);
  const custom = rows.filter((r) => !order.has(r.entry.slug));

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Website"
        title="Pages"
        description="Edit each page's sections and SEO. Move, hide or show the designed sections, add new text, image, card, FAQ and call-to-action sections, or create new pages. Changes stay drafts until you publish."
      />
      {notice === "deleted" ? (
        <p role="status" className="rounded-xl border border-[rgb(52_211_153/0.35)] bg-[rgb(52_211_153/0.08)] px-4 py-3 text-[13.5px] text-[#a7f3d0]">
          Page deleted.
        </p>
      ) : null}

      <section aria-labelledby="builtin-pages" className="space-y-3">
        <h2 id="builtin-pages" className="flex items-center gap-2 text-[15px] font-semibold text-white">
          <Lock size={14} aria-hidden="true" className="text-[var(--adm-faint)]" /> Website pages
        </h2>
        <p className="text-[13px] text-[var(--adm-muted)]">These pages are part of the website&apos;s design, so they can be edited but not deleted or unpublished.</p>
        <PagesTable rows={builtins} caption="Website pages" />
      </section>

      <section aria-labelledby="custom-pages" className="space-y-3">
        <h2 id="custom-pages" className="text-[15px] font-semibold text-white">Your pages</h2>
        <NewEntryForm action={createPageAction} editPath="/admin/pages" noun="page" prefix="/" />
        {custom.length ? (
          <PagesTable rows={custom} caption="Pages you created" />
        ) : (
          <p className="adm-card p-6 text-[14px] text-[var(--adm-muted)]">No extra pages yet. New pages are built from the website&apos;s own section styles and appear at their own address once published.</p>
        )}
      </section>
    </div>
  );
}
