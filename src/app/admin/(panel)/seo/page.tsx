import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, EyeOff, PencilLine, Settings2 } from "lucide-react";
import { requirePermission } from "@/lib/auth/dal";
import { withDbTimeout } from "@/lib/db";
import { ensureSeeded, listEntriesWithHead } from "@/lib/cms/engine";
import { BUILTIN_PAGES, builtinPage, pagePath } from "@/lib/cms/collections/pages";
import { LEGAL_PATHS, type LegalSlug } from "@/lib/cms/collections/legal";
import { PageHeader } from "@/components/admin/page-header";

export const metadata: Metadata = { title: "SEO" };

// One table with the search settings of every page, article and legal page, read from the
// current draft (or published version), with checks computed from that text only.

type Item = {
  group: "Pages" | "Blog articles" | "Legal pages";
  name: string;
  path: string;
  editHref: string;
  title: string;
  description: string;
  canonical: string;
  shareImage: boolean;
  noindex: boolean;
  noindexReason?: string;
  live: boolean;
};

function checks(item: Item, duplicateTitles: Set<string>) {
  const out: string[] = [];
  const t = item.title.trim();
  const d = item.description.trim();
  if (!t) out.push("No SEO title");
  else if (t.length > 60) out.push(`Title is ${t.length} characters (search results show about 60)`);
  if (t && duplicateTitles.has(t.toLowerCase())) out.push("Same title as another page");
  if (!d) out.push("No meta description");
  else if (d.length < 70) out.push(`Description is short (${d.length} characters)`);
  else if (d.length > 160) out.push(`Description is ${d.length} characters (may be cut off after about 160)`);
  return out;
}

export default async function SeoOverviewPage() {
  const user = await requirePermission("content.edit");
  const actor = { id: user.id, displayName: user.displayName };

  const [pages, posts, legal] = await withDbTimeout(
    (async () => {
      await ensureSeeded("page", actor);
      await ensureSeeded("blog_post", actor);
      await ensureSeeded("legal_page", actor);
      return Promise.all([listEntriesWithHead("page"), listEntriesWithHead("blog_post"), listEntriesWithHead("legal_page")]);
    })(),
    "the SEO overview",
  );

  const order = new Map(BUILTIN_PAGES.map((p, i) => [p.slug, i]));
  const items: Item[] = [
    ...[...pages]
      .sort((a, b) => (order.get(a.entry.slug) ?? 999) - (order.get(b.entry.slug) ?? 999))
      .map(({ entry, data }): Item => {
        const d = (data ?? {}) as { title?: string; seo?: { title?: string; description?: string; canonical?: string; noindex?: boolean; ogImage?: { src?: string } } };
        return {
          group: "Pages",
          name: builtinPage(entry.slug)?.label ?? (d.title || entry.title),
          path: pagePath(entry.slug),
          editHref: `/admin/pages/${entry.slug}`,
          title: d.seo?.title ?? "",
          description: d.seo?.description ?? "",
          canonical: d.seo?.canonical ?? "",
          shareImage: Boolean(d.seo?.ogImage?.src),
          noindex: Boolean(d.seo?.noindex),
          live: Boolean(entry.publishedVersionId),
        };
      }),
    ...posts.map(({ entry, data }): Item => {
      const d = (data ?? {}) as { title?: string; seo?: { seoTitle?: string; description?: string; canonical?: string; noindex?: boolean; ogImage?: { src?: string } } };
      return {
        group: "Blog articles",
        name: d.title || entry.title,
        path: `/blogs/${entry.slug}`,
        editHref: `/admin/blog/${entry.slug}`,
        title: d.seo?.seoTitle || d.title || "",
        description: d.seo?.description ?? "",
        canonical: d.seo?.canonical ?? "",
        shareImage: true, // articles fall back to their featured image
        noindex: Boolean(d.seo?.noindex),
        live: Boolean(entry.publishedVersionId),
      };
    }),
    ...legal.map(({ entry, data }): Item => {
      const d = (data ?? {}) as { title?: string; seoTitle?: string; description?: string; pendingReview?: boolean };
      return {
        group: "Legal pages",
        name: d.title || entry.title,
        path: LEGAL_PATHS[entry.slug as LegalSlug] ?? `/${entry.slug}`,
        editHref: `/admin/legal/${entry.slug}`,
        title: d.seoTitle ?? "",
        description: d.description ?? "",
        canonical: "",
        shareImage: false,
        noindex: Boolean(d.pendingReview),
        noindexReason: d.pendingReview ? "Pending legal review" : undefined,
        live: Boolean(entry.publishedVersionId),
      };
    }),
  ];

  const counts = new Map<string, number>();
  for (const i of items) if (i.title.trim()) counts.set(i.title.trim().toLowerCase(), (counts.get(i.title.trim().toLowerCase()) ?? 0) + 1);
  const duplicates = new Set([...counts].filter(([, n]) => n > 1).map(([t]) => t));
  const groups = ["Pages", "Blog articles", "Legal pages"] as const;
  const withIssues = items.filter((i) => checks(i, duplicates).length).length;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Website"
        title="SEO"
        description="Search titles, descriptions and indexing for every page, article and legal page, from their latest saved version. Edit an item to change them; changes go live when you publish it."
      />
      <div className="flex flex-wrap items-center gap-3 text-[13.5px] text-[var(--adm-muted)]">
        <span className="adm-chip border-[var(--adm-line)]">{items.length} items</span>
        <span className={`adm-chip ${withIssues ? "border-[rgb(251_191_36/0.35)] text-[#fde68a]" : "border-[rgb(52_211_153/0.35)] text-[#a7f3d0]"}`}>
          {withIssues ? `${withIssues} to review` : "No issues found"}
        </span>
        <Link href="/admin/settings" className="adm-btn adm-btn-ghost ml-auto">
          <Settings2 size={16} aria-hidden="true" /> Site-wide defaults
        </Link>
      </div>

      {groups.map((g) => {
        const rows = items.filter((i) => i.group === g);
        if (!rows.length) return null;
        return (
          <section key={g} aria-labelledby={`seo-${g}`} className="space-y-3">
            <h2 id={`seo-${g}`} className="text-[15px] font-semibold text-white">{g}</h2>
            <div className="adm-card overflow-x-auto">
              <table className="w-full min-w-[860px] text-left text-[13.5px]">
                <caption className="sr-only">{g}: SEO settings</caption>
                <thead className="text-[12px] uppercase tracking-wide text-[var(--adm-faint)]">
                  <tr className="border-b border-[var(--adm-line)]">
                    <th scope="col" className="px-5 py-3 font-medium">Item</th>
                    <th scope="col" className="px-3 py-3 font-medium">Search title and description</th>
                    <th scope="col" className="px-3 py-3 font-medium">Indexing</th>
                    <th scope="col" className="px-3 py-3 font-medium">Checks</th>
                    <th scope="col" className="px-5 py-3 font-medium"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((i) => {
                    const issues = checks(i, duplicates);
                    return (
                      <tr key={i.editHref} className="border-b border-[var(--adm-line)] last:border-0">
                        <td className="w-[22%] px-5 py-3.5 align-top">
                          <div className="font-medium text-white">{i.name}</div>
                          <div className="mt-0.5 font-mono text-[12px] text-[var(--adm-faint)]">{i.path}</div>
                          {!i.live ? <div className="mt-1 text-[12px] text-[#cbd5e1]">Not published</div> : null}
                        </td>
                        <td className="px-3 py-3.5 align-top">
                          <div className="text-[#c4bcff]">{i.title || <span className="text-[var(--adm-faint)]">(none)</span>}</div>
                          <div className="mt-1 line-clamp-2 text-[12.5px] text-[var(--adm-muted)]">{i.description || "(no description)"}</div>
                          {i.canonical ? <div className="mt-1 text-[12px] text-[var(--adm-faint)]">Canonical: {i.canonical}</div> : null}
                        </td>
                        <td className="px-3 py-3.5 align-top">
                          {i.noindex ? (
                            <span className="adm-chip border-[rgb(251_191_36/0.35)] text-[#fde68a]">
                              <EyeOff size={13} aria-hidden="true" /> {i.noindexReason ?? "noindex"}
                            </span>
                          ) : (
                            <span className="text-[var(--adm-muted)]">Indexable{i.canonical ? " (canonical elsewhere)" : ""}</span>
                          )}
                        </td>
                        <td className="px-3 py-3.5 align-top">
                          {issues.length ? (
                            <ul className="space-y-1 text-[12.5px] text-[#fde68a]">
                              {issues.map((x) => (
                                <li key={x} className="flex gap-1.5">
                                  <AlertTriangle size={13} className="mt-0.5 shrink-0" aria-hidden="true" /> {x}
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-[12.5px] text-[#a7f3d0]">
                              <CheckCircle2 size={13} aria-hidden="true" /> OK
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-right align-top">
                          <Link href={i.editHref} className="adm-btn adm-btn-ghost px-3 py-1.5 text-[12.5px]">
                            <PencilLine size={13} aria-hidden="true" /> Edit
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}
    </div>
  );
}
