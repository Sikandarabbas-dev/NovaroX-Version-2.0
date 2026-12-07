import type { Metadata } from "next";
import { and, asc, desc, eq, ilike, inArray, isNull, or, type SQL } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { requirePermission } from "@/lib/auth/dal";
import { can } from "@/lib/auth/roles";
import { getCollection } from "@/lib/cms/registry";
import { getStorage } from "@/lib/media/storage";
import { PageHeader } from "@/components/admin/page-header";
import { MediaLibrary, type MediaItem } from "@/components/admin/media/media-library";

export const metadata: Metadata = { title: "Media" };

const PAGE_SIZE = 120;

export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePermission("media.upload");
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";
  const folder = typeof sp.folder === "string" ? sp.folder : "";
  const db = getDb();
  const m = schema.media;

  const folders = await db.select().from(schema.mediaFolders).orderBy(asc(schema.mediaFolders.name));
  const where: SQL[] = [];
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    where.push(or(ilike(m.originalName, like), ilike(m.alt, like), ilike(m.caption, like))!);
  }
  if (folder === "none") where.push(isNull(m.folderId));
  else if (folders.some((f) => f.id === folder)) where.push(eq(m.folderId, folder));

  const rows = await db
    .select({ item: m, uploaderName: schema.users.displayName })
    .from(m)
    .leftJoin(schema.users, eq(schema.users.id, m.uploadedBy))
    .where(where.length ? and(...where) : undefined)
    .orderBy(desc(m.createdAt))
    .limit(PAGE_SIZE + 1);

  const ids = rows.slice(0, PAGE_SIZE).map((r) => r.item.id);
  const usages = ids.length
    ? await db
        .select({ mediaId: schema.mediaUsages.mediaId, title: schema.entries.title, collection: schema.entries.collection, slug: schema.entries.slug })
        .from(schema.mediaUsages)
        .innerJoin(schema.entries, eq(schema.entries.id, schema.mediaUsages.entryId))
        .where(inArray(schema.mediaUsages.mediaId, ids))
    : [];

  const items: MediaItem[] = rows.slice(0, PAGE_SIZE).map(({ item, uploaderName }) => ({
    id: item.id,
    url: item.url,
    mime: item.mime,
    bytes: item.bytes,
    width: item.width,
    height: item.height,
    alt: item.alt,
    caption: item.caption,
    credit: item.credit,
    originalName: item.originalName,
    folderId: item.folderId,
    uploaderName: uploaderName ?? "Former user",
    mine: item.uploadedBy === user.id,
    createdAt: item.createdAt.toISOString(),
    usages: usages
      .filter((u) => u.mediaId === item.id)
      .map((u) => {
        const def = getCollection(u.collection);
        return { title: u.title, label: def?.singular ?? u.collection, href: def ? `${def.adminPath}/${u.slug}` : null };
      }),
  }));

  const storage = getStorage();

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Library"
        title="Media"
        description="Images for the website. Every image needs alt text describing it for people who can't see it, and a credit when it comes from someone else."
      />
      <MediaLibrary
        items={items}
        truncated={rows.length > PAGE_SIZE}
        folders={folders.map((f) => ({ id: f.id, name: f.name }))}
        filters={{ q, folder }}
        canManage={can(user.role, "media.manage")}
        storage={storage ? storage.kind : null}
      />
    </div>
  );
}
