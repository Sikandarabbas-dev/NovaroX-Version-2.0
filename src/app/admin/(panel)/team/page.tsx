import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth/dal";
import { loadForEdit } from "@/lib/cms/admin-load";
import { TEAM_SLUG, teamFields } from "@/lib/cms/collections/team";
import { PageHeader } from "@/components/admin/page-header";
import { EntryForm } from "@/components/admin/content/entry-form";

export const metadata: Metadata = { title: "Team" };

export default async function TeamPage() {
  const user = await requirePermission("content.edit");
  const loaded = await loadForEdit({ user, collection: "team", slug: TEAM_SLUG, fields: teamFields });
  if (!loaded) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Website"
        title="Team"
        description="The “Meet the team” section of the About page: photos, names, positions, focus areas, and optional bios and profile links. Changes are drafts until you publish."
      />
      <EntryForm
        initialState={loaded.state}
        initialData={loaded.data}
        canPublish={loaded.canPublish}
        publicPath={loaded.publicPath}
        fields={teamFields}
      />
    </div>
  );
}
