import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { requirePermission } from "@/lib/auth/dal";
import { can } from "@/lib/auth/roles";
import { ensureSeeded, getEntryBySlug, getEntryForEdit } from "@/lib/cms/engine";
import { editorStateFor } from "@/lib/cms/editor-state";
import { COLLECTIONS } from "@/lib/cms/registry";
import { LEGAL_SLUGS, legalSeed, type LegalPageData, type LegalSlug } from "@/lib/cms/collections/legal";
import { LegalEditor } from "@/components/admin/content/legal-editor";

export const metadata: Metadata = { title: "Edit legal page" };

const def = COLLECTIONS.legal_page;

// The legal pages are a fixed set, so the route's params are known at build time (the page
// itself still renders per request: it reads the session).
export function generateStaticParams() {
  return LEGAL_SLUGS.map((slug) => ({ slug }));
}

export default async function LegalEditPage({ params }: { params: Promise<{ slug: string }> }) {
  const user = await requirePermission(def.permissions.edit);
  const { slug } = await params;
  if (!(LEGAL_SLUGS as readonly string[]).includes(slug)) notFound();

  await ensureSeeded(def.id, { id: user.id, displayName: user.displayName });
  const entry = await getEntryBySlug(def.id, slug);
  const found = entry && (await getEntryForEdit(entry.id));
  if (!found) notFound();

  // Older stored data is completed with any field added since, from the code version.
  const data: LegalPageData = { ...legalSeed(slug as LegalSlug), ...((found.head?.data as Partial<LegalPageData>) ?? {}) };

  return (
    <div>
      <div className="mb-4">
        <Link href={def.adminPath} className="inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--adm-muted)] hover:text-white">
          <ChevronLeft size={15} aria-hidden="true" /> Legal pages
        </Link>
        <h1 className="mt-2 text-[clamp(1.5rem,2.6vw,2rem)] font-bold tracking-[-0.02em] text-white">{found.entry.title}</h1>
      </div>
      <LegalEditor
        initialState={await editorStateFor(found.entry)}
        initialData={data}
        canPublish={can(user.role, def.permissions.publish)}
        publicPath={def.publicPath(slug)}
      />
    </div>
  );
}
