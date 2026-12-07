import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock, CheckCircle2, ExternalLink, FilePen, PencilLine, Settings2, Star } from "lucide-react";
import { requirePermission } from "@/lib/auth/dal";
import { withDbTimeout } from "@/lib/db";
import { ensureSeeded, getEntryBySlug, getEntryForEdit, listEntriesWithHead } from "@/lib/cms/engine";
import { BLOG_SETTINGS_SLUG, type BlogSettings } from "@/lib/cms/collections/blog";
import { formatDateTime } from "@/lib/admin/time";
import { PageHeader } from "@/components/admin/page-header";
import { NewEntryForm } from "@/components/admin/content/entry-admin-actions";
import { createArticleAction } from "./actions";

export const metadata: Metadata = { title: "Blog" };

type Row = Awaited<ReturnType<typeof listEntriesWithHead>>[number];

function statusOf(entry: Row["entry"]) {
  if (entry.scheduledVersionId) return { label: "Scheduled", tone: "border-[rgb(251_191_36/0.35)] text-[#fde68a]", Icon: CalendarClock };
  if (!entry.publishedVersionId) return { label: "Draft (not on the website)", tone: "border-[rgb(148_163_184/0.4)] text-[#cbd5e1]", Icon: FilePen };
  if (entry.draftVersionId) return { label: "Unpublished changes", tone: "border-[rgb(139_124_255/0.45)] text-[#c4bcff]", Icon: FilePen };
  return { label: "Published", tone: "border-[rgb(52_211_153/0.35)] text-[#a7f3d0]", Icon: CheckCircle2 };
}

export default async function BlogListPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const user = await requirePermission("content.edit");
  const { notice } = await searchParams;
  const actor = { id: user.id, displayName: user.displayName };

  const { rows, categories } = await withDbTimeout(
    (async () => {
      // First visit: the existing articles and categories are imported as published versions.
      await ensureSeeded("blog_settings", actor);
      await ensureSeeded("blog_post", actor);
      const settingsEntry = await getEntryBySlug("blog_settings", BLOG_SETTINGS_SLUG);
      const settings = settingsEntry ? await getEntryForEdit(settingsEntry.id) : null;
      return {
        rows: await listEntriesWithHead("blog_post"),
        categories: ((settings?.head?.data as BlogSettings | undefined)?.categories ?? []) as BlogSettings["categories"],
      };
    })(),
    "the blog",
  );
  const labelOf = (id: unknown) => categories.find((c) => c.id === id)?.label ?? (id ? String(id) : "No category");
  // Newest first by the article's own published date, then creation order.
  const sorted = [...rows].sort((a, b) =>
    String((b.data as { dates?: { publishedAt?: string } } | null)?.dates?.publishedAt ?? "").localeCompare(
      String((a.data as { dates?: { publishedAt?: string } } | null)?.dates?.publishedAt ?? ""),
    ),
  );

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Content"
        title="Blog"
        description="NovaroX Insights articles. New articles start as drafts; nothing appears on the website until you publish."
      />
      {notice === "deleted" ? (
        <p role="status" className="rounded-xl border border-[rgb(52_211_153/0.35)] bg-[rgb(52_211_153/0.08)] px-4 py-3 text-[13.5px] text-[#a7f3d0]">
          Article deleted.
        </p>
      ) : null}
      <div className="flex flex-wrap items-start gap-3">
        <NewEntryForm action={createArticleAction} editPath="/admin/blog" noun="article" prefix="/blogs/" />
        <Link href="/admin/blog/settings" className="adm-btn adm-btn-ghost">
          <Settings2 size={16} aria-hidden="true" /> Categories & author
        </Link>
      </div>

      {sorted.length === 0 ? (
        <p className="adm-card p-6 text-[14px] text-[var(--adm-muted)]">No articles yet. Create the first one above.</p>
      ) : (
        <div className="adm-card overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[13.5px]">
            <caption className="sr-only">Articles</caption>
            <thead className="text-[12px] uppercase tracking-wide text-[var(--adm-faint)]">
              <tr className="border-b border-[var(--adm-line)]">
                <th scope="col" className="px-5 py-3 font-medium">
                  Article
                </th>
                <th scope="col" className="px-3 py-3 font-medium">
                  Category
                </th>
                <th scope="col" className="px-3 py-3 font-medium">
                  Status
                </th>
                <th scope="col" className="px-3 py-3 font-medium">
                  Last change
                </th>
                <th scope="col" className="px-5 py-3 font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {sorted.map(({ entry, data }) => {
                const d = (data ?? {}) as { title?: string; category?: string; dates?: { publishedAt?: string }; placement?: { featured?: boolean } };
                const s = statusOf(entry);
                return (
                  <tr key={entry.id} className="border-b border-[var(--adm-line)] last:border-0">
                    <td className="px-5 py-3.5 align-top">
                      <Link href={`/admin/blog/${entry.slug}`} className="font-medium text-white hover:underline">
                        {d.title || entry.title}
                      </Link>
                      {d.placement?.featured ? (
                        <span className="ml-2 inline-flex items-center gap-1 text-[11.5px] text-[#fde68a]">
                          <Star size={12} aria-hidden="true" /> Featured
                        </span>
                      ) : null}
                      <div className="mt-0.5 font-mono text-[12px] text-[var(--adm-faint)]">/blogs/{entry.slug}</div>
                    </td>
                    <td className="px-3 py-3.5 align-top text-[var(--adm-muted)]">{labelOf(d.category)}</td>
                    <td className="px-3 py-3.5 align-top">
                      <span className={`adm-chip ${s.tone}`}>
                        <s.Icon size={13} aria-hidden="true" /> {s.label}
                      </span>
                      {entry.scheduledAt ? <div className="mt-1 text-[12px] text-[#fde68a]">{formatDateTime(entry.scheduledAt)} PKT</div> : null}
                    </td>
                    <td className="px-3 py-3.5 align-top text-[var(--adm-muted)]">{formatDateTime(entry.updatedAt)}</td>
                    <td className="px-5 py-3.5 align-top">
                      <div className="flex justify-end gap-2">
                        <Link href={`/admin/blog/${entry.slug}`} className="adm-btn adm-btn-ghost px-3 py-1.5 text-[12.5px]">
                          <PencilLine size={13} aria-hidden="true" /> Edit
                        </Link>
                        {entry.publishedVersionId ? (
                          <a href={`/blogs/${entry.slug}`} target="_blank" rel="noopener" className="adm-btn adm-btn-ghost px-3 py-1.5 text-[12.5px]">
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
      )}
    </div>
  );
}
