import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requirePermission } from "@/lib/auth/dal";
import { loadForEdit } from "@/lib/cms/admin-load";
import { blogPostFallback, blogPostFields, blogSettingsFields, blogSettingsSeed, BLOG_SETTINGS_SLUG, type BlogSettings } from "@/lib/cms/collections/blog";
import { PageHeader } from "@/components/admin/page-header";
import { BlogPostEditor } from "@/components/admin/blog/blog-post-editor";

export const metadata: Metadata = { title: "Edit article" };

export default async function BlogPostEditPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await requirePermission("content.edit");
  const settings = await loadForEdit({
    user,
    collection: "blog_settings",
    slug: BLOG_SETTINGS_SLUG,
    fields: blogSettingsFields,
    fallback: blogSettingsSeed(),
  });
  const categories = ((settings?.data as BlogSettings | undefined)?.categories ?? []).filter((c) => c.id);
  const fields = blogPostFields(categories);
  const loaded = await loadForEdit({ user, collection: "blog_post", slug, fields, fallback: blogPostFallback(slug) });
  if (!loaded) notFound();
  const title = String(loaded.data.title || slug);

  return (
    <div className="space-y-6">
      <Link href="/admin/blog" className="inline-flex items-center gap-1.5 text-[13px] text-[var(--adm-muted)] hover:text-white">
        <ArrowLeft size={14} aria-hidden="true" /> All articles
      </Link>
      <PageHeader eyebrow={`Blog · /blogs/${slug}`} title={title} description="Changes are drafts until you publish. Preview shows the draft exactly as visitors will see it." />
      <BlogPostEditor
        initialState={loaded.state}
        initialData={loaded.data}
        canPublish={loaded.canPublish}
        publicPath={loaded.publicPath}
        fields={fields}
      />
    </div>
  );
}
