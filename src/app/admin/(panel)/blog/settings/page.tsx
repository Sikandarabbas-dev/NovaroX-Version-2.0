import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requirePermission } from "@/lib/auth/dal";
import { loadForEdit } from "@/lib/cms/admin-load";
import { blogSettingsFields, blogSettingsSeed, BLOG_SETTINGS_SLUG } from "@/lib/cms/collections/blog";
import { PageHeader } from "@/components/admin/page-header";
import { EntryForm } from "@/components/admin/content/entry-form";

export const metadata: Metadata = { title: "Blog settings" };

export default async function BlogSettingsPage() {
  const user = await requirePermission("content.edit");
  const loaded = await loadForEdit({
    user,
    collection: "blog_settings",
    slug: BLOG_SETTINGS_SLUG,
    fields: blogSettingsFields,
    fallback: blogSettingsSeed(),
  });
  if (!loaded) notFound();

  return (
    <div className="space-y-6">
      <Link href="/admin/blog" className="inline-flex items-center gap-1.5 text-[13px] text-[var(--adm-muted)] hover:text-white">
        <ArrowLeft size={14} aria-hidden="true" /> All articles
      </Link>
      <PageHeader
        eyebrow="Blog"
        title="Categories & author"
        description="Categories appear as filters on the blog page and on article cards. A category's ID is stored in articles, so rename the label rather than the ID. The author box appears under every article."
      />
      <EntryForm
        initialState={loaded.state}
        initialData={loaded.data}
        canPublish={loaded.canPublish}
        publicPath={loaded.publicPath}
        fields={blogSettingsFields}
      />
    </div>
  );
}
