import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requirePermission } from "@/lib/auth/dal";
import { loadForEdit } from "@/lib/cms/admin-load";
import { builtinPage, builtinPageSeed, pageFields, pagePath, withBuiltinSections, type PageData } from "@/lib/cms/collections/pages";
import { PageHeader } from "@/components/admin/page-header";
import { PageEditor } from "@/components/admin/pages/page-editor";

export const metadata: Metadata = { title: "Edit page" };

export default async function PageEditPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await requirePermission("content.edit");
  const builtin = builtinPage(slug);
  const fields = pageFields(slug);
  const loaded = await loadForEdit({ user, collection: "page", slug, fields, fallback: builtin ? builtinPageSeed(builtin) : undefined });
  if (!loaded) notFound();
  const data = withBuiltinSections(slug, loaded.data as unknown as PageData) as unknown as Record<string, unknown>;
  const title = builtin?.label ?? String(data.title || slug);

  return (
    <div className="space-y-6">
      <Link href="/admin/pages" className="inline-flex items-center gap-1.5 text-[13px] text-[var(--adm-muted)] hover:text-white">
        <ArrowLeft size={14} aria-hidden="true" /> All pages
      </Link>
      <PageHeader
        eyebrow={`Page · ${pagePath(slug)}`}
        title={title}
        description={
          builtin
            ? "Reorder, hide or show the page's sections, edit the text sections expose, add new sections and set the SEO. Changes are drafts until you publish."
            : "Build the page from sections and set its SEO. Nothing appears on the website until you publish."
        }
      />
      <PageEditor
        initialState={loaded.state}
        initialData={data}
        canPublish={loaded.canPublish}
        publicPath={loaded.publicPath}
        fields={fields}
        custom={!builtin}
      />
    </div>
  );
}
