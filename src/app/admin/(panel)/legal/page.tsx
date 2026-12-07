import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock, CheckCircle2, ExternalLink, PencilLine } from "lucide-react";
import { requirePermission } from "@/lib/auth/dal";
import { ensureSeeded, listEntries } from "@/lib/cms/engine";
import { COLLECTIONS } from "@/lib/cms/registry";
import { formatDateTime } from "@/lib/admin/time";
import { PageHeader } from "@/components/admin/page-header";

export const metadata: Metadata = { title: "Legal pages" };

const def = COLLECTIONS.legal_page;

export default async function LegalListPage() {
  const user = await requirePermission(def.permissions.edit);
  // First visit: the three pages are imported from the website's code as the published version.
  await ensureSeeded(def.id, { id: user.id, displayName: user.displayName });
  const entries = await listEntries(def.id);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Content"
        title="Legal pages"
        description="Privacy Policy, Terms & Conditions and Disclaimer. Changes are saved as drafts; the website keeps showing the published version until you publish."
      />
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {entries.map((e) => {
          const path = def.publicPath(e.slug);
          return (
            <li key={e.id} className="adm-card flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-[16px] font-semibold text-white">{e.title}</h2>
                {e.scheduledVersionId ? (
                  <span className="adm-chip shrink-0 border-[rgb(251_191_36/0.35)] text-[#fde68a]">
                    <CalendarClock size={13} aria-hidden="true" /> Scheduled
                  </span>
                ) : e.draftVersionId ? (
                  <span className="adm-chip shrink-0 border-[rgb(139_124_255/0.45)] text-[#c4bcff]">● Unpublished changes</span>
                ) : (
                  <span className="adm-chip shrink-0 border-[rgb(52_211_153/0.35)] text-[#a7f3d0]">
                    <CheckCircle2 size={13} aria-hidden="true" /> Published
                  </span>
                )}
              </div>
              <dl className="mt-3 space-y-1 text-[12.5px] text-[var(--adm-muted)]">
                <div className="flex gap-1.5">
                  <dt>Published:</dt>
                  <dd>{formatDateTime(e.publishedAt)}</dd>
                </div>
                <div className="flex gap-1.5">
                  <dt>Last change:</dt>
                  <dd>{formatDateTime(e.updatedAt)}</dd>
                </div>
                {e.scheduledAt ? (
                  <div className="flex gap-1.5 text-[#fde68a]">
                    <dt>Goes live:</dt>
                    <dd>{formatDateTime(e.scheduledAt)} PKT</dd>
                  </div>
                ) : null}
              </dl>
              <div className="mt-5 flex flex-wrap gap-2 pt-1">
                <Link href={`${def.adminPath}/${e.slug}`} className="adm-btn adm-btn-primary px-3.5 py-2 text-[13px]">
                  <PencilLine size={14} aria-hidden="true" /> Edit
                </Link>
                {path ? (
                  <a href={path} target="_blank" rel="noopener" className="adm-btn adm-btn-ghost px-3.5 py-2 text-[13px]">
                    <ExternalLink size={14} aria-hidden="true" /> View live
                  </a>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
