import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth/dal";
import { loadForEdit } from "@/lib/cms/admin-load";
import { SITE_SETTINGS_SLUG, siteSettingsFields, siteSettingsSeed } from "@/lib/cms/collections/site-settings";
import { PageHeader } from "@/components/admin/page-header";
import { EntryForm } from "@/components/admin/content/entry-form";

export const metadata: Metadata = { title: "Site settings" };

export default async function SiteSettingsPage() {
  const user = await requirePermission("content.edit");
  const loaded = await loadForEdit({
    user,
    collection: "site_settings",
    slug: SITE_SETTINGS_SLUG,
    fields: siteSettingsFields,
    fallback: siteSettingsSeed(),
  });
  if (!loaded) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Website"
        title="Site settings"
        description="Contact details, social links, header menu, services menu, footer, main buttons and default SEO. Changes are drafts until you publish; publishing updates every page of the website."
      />
      <EntryForm
        initialState={loaded.state}
        initialData={loaded.data}
        canPublish={loaded.canPublish}
        publicPath={loaded.publicPath}
        fields={siteSettingsFields}
        aside={["seo", "social"]}
      />
    </div>
  );
}
