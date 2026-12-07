"use server";

import { randomUUID } from "node:crypto";
import { refresh } from "next/cache";
import { count, desc, eq, ilike, or } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "@/lib/db";
import { logActivity } from "@/lib/activity";
import { AuthorizationError, assertPermission, type CurrentUser } from "@/lib/auth/dal";
import { can } from "@/lib/auth/roles";
import { containsHtml } from "@/lib/cms/inline";
import { ALLOWED_IMAGE_TYPES, EXTENSIONS, MAX_UPLOAD_BYTES, sniffImage, type ImageType } from "@/lib/media/sniff";
import { getStorage, OBJECT_PATH, signTicket, StorageNotConfiguredError, verifyTicket } from "@/lib/media/storage";
import type { ActionResult } from "@/lib/cms/editor-types";

// Media library actions. Uploading needs media.upload (every role); changing or deleting
// someone else's file needs media.manage (Editors, Super Admins). Authors can edit the details
// of, and delete, their own unused uploads.

function failure(error: unknown) {
  if (error instanceof AuthorizationError || error instanceof StorageNotConfiguredError || error instanceof UserError) {
    return { ok: false as const, error: error.message };
  }
  console.error("[media] action failed", error);
  return { ok: false as const, error: "Something went wrong on the server. Try again." };
}

class UserError extends Error {}

/** Postgres error code, also when Drizzle wraps the driver error. */
function pgCode(err: unknown): string | undefined {
  const e = err as { code?: string; cause?: { code?: string } } | null;
  return e?.code ?? e?.cause?.code;
}

function storageOrThrow() {
  const storage = getStorage();
  if (!storage) throw new StorageNotConfiguredError();
  return storage;
}

function actorOf(user: CurrentUser) {
  return { id: user.id, displayName: user.displayName };
}

const uploadRequest = z.object({
  name: z.string().max(255),
  size: z.number().int().positive(),
  type: z.string(),
});

export async function createUploadAction(
  input: z.input<typeof uploadRequest>,
): Promise<ActionResult<{ path: string; ticket: string; url: string; headers: Record<string, string> }>> {
  try {
    const user = await assertPermission("media.upload");
    const storage = storageOrThrow();
    const req = uploadRequest.parse(input);
    if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(req.type)) {
      throw new UserError(`“${req.name}” isn't a JPEG, PNG, WebP, AVIF or GIF image. (SVG isn't accepted: it can contain scripts.)`);
    }
    if (req.size > MAX_UPLOAD_BYTES) {
      throw new UserError(`“${req.name}” is ${(req.size / 1048576).toFixed(1)} MB. The limit is 8 MB; export a smaller version first.`);
    }
    const mime = req.type as ImageType;
    const now = new Date();
    const objectPath = `uploads/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${randomUUID()}.${EXTENSIONS[mime]}`;
    const upload = await storage.createUpload(objectPath, mime);
    const ticket = signTicket(objectPath, user.id, mime, Date.now() + 15 * 60_000);
    return { ok: true, path: objectPath, ticket, url: upload.url, headers: upload.headers };
  } catch (error) {
    return failure(error);
  }
}

const finalizeRequest = z.object({
  path: z.string().regex(OBJECT_PATH),
  ticket: z.string().max(200),
  type: z.string(),
  originalName: z.string().max(255),
  folderId: z.uuid().nullable(),
});

export async function finalizeUploadAction(input: z.input<typeof finalizeRequest>): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await assertPermission("media.upload");
    const storage = storageOrThrow();
    const req = finalizeRequest.parse(input);
    if (!verifyTicket(req.ticket, req.path, user.id, req.type)) {
      throw new UserError("This upload has expired or wasn't started by you. Upload the file again.");
    }
    const bytes = await storage.read(req.path);
    if (!bytes) throw new UserError("The file didn't arrive in storage. Upload it again.");
    const found = sniffImage(bytes);
    if (bytes.byteLength > MAX_UPLOAD_BYTES || !found || found.mime !== req.type) {
      await storage.remove(req.path).catch(() => {});
      throw new UserError(
        !found
          ? `“${req.originalName}” isn't a valid image file. It was removed.`
          : `“${req.originalName}” doesn't match its file type or is too large. It was removed.`,
      );
    }
    const [row] = await getDb()
      .insert(schema.media)
      .values({
        storage: storage.kind,
        path: req.path,
        url: storage.publicUrl(req.path),
        mime: found.mime,
        bytes: bytes.byteLength,
        width: found.width,
        height: found.height,
        originalName: req.originalName.replace(/[\u0000-\u001f]/g, "").slice(0, 255),
        folderId: req.folderId,
        uploadedBy: user.id,
      })
      .onConflictDoNothing()
      .returning({ id: schema.media.id });
    if (!row) throw new UserError("This file was already added.");
    await logActivity({
      action: "media.upload",
      summary: `${user.displayName} uploaded “${req.originalName}” (${found.width}×${found.height})`,
      actor: actorOf(user),
      subjectType: "media",
      subjectId: row.id,
    });
    refresh();
    return { ok: true, id: row.id };
  } catch (error) {
    return failure(error);
  }
}

const plain = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep this under ${max} characters.`)
    .refine((t) => !containsHtml(t), "HTML isn't allowed here.");
const httpsUrl = z
  .string()
  .trim()
  .max(500)
  .refine((u) => u === "" || /^https:\/\/[^\s]+$/i.test(u), "Use a full https:// link.");

const detailsRequest = z.object({
  id: z.uuid(),
  alt: plain(250),
  caption: plain(500),
  folderId: z.uuid().nullable(),
  credit: z.object({
    creator: plain(120),
    creatorUrl: httpsUrl,
    sourceUrl: httpsUrl,
    licence: plain(120),
    licenceUrl: httpsUrl,
  }),
});

/** Loads the item and checks the caller may change it (own upload, or media.manage). */
async function editable(id: string) {
  const user = await assertPermission("media.upload");
  const [item] = await getDb().select().from(schema.media).where(eq(schema.media.id, id)).limit(1);
  if (!item) throw new UserError("That file no longer exists.");
  if (item.uploadedBy !== user.id && !can(user.role, "media.manage")) {
    throw new AuthorizationError("You can only change files you uploaded.");
  }
  return { user, item };
}

export async function updateMediaAction(
  input: z.input<typeof detailsRequest>,
): Promise<ActionResult<object> & { fieldErrors?: Record<string, string> }> {
  const parsed = detailsRequest.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[i.path.join(".")] ??= i.message;
    return { ok: false, error: "Check the highlighted fields.", fieldErrors };
  }
  try {
    const { user, item } = await editable(parsed.data.id);
    const { alt, caption, folderId, credit } = parsed.data;
    const cleanCredit = Object.fromEntries(Object.entries(credit).filter(([, v]) => v !== ""));
    await getDb()
      .update(schema.media)
      .set({ alt, caption, folderId, credit: cleanCredit, updatedAt: new Date() })
      .where(eq(schema.media.id, item.id));
    await logActivity({
      action: "media.update",
      summary: `${user.displayName} updated the details of “${item.originalName || item.path}”`,
      actor: actorOf(user),
      subjectType: "media",
      subjectId: item.id,
    });
    refresh();
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function deleteMediaAction(id: string): Promise<ActionResult> {
  try {
    if (!z.uuid().safeParse(id).success) throw new UserError("That file no longer exists.");
    const { user, item } = await editable(id);
    const db = getDb();
    const [{ uses }] = await db.select({ uses: count() }).from(schema.mediaUsages).where(eq(schema.mediaUsages.mediaId, item.id));
    if (uses > 0) {
      throw new UserError(`This file is used by ${uses} item${uses === 1 ? "" : "s"}. Remove it from ${uses === 1 ? "that item" : "them"} first.`);
    }
    // The foreign key (ON DELETE RESTRICT) also refuses if a usage appears in the meantime.
    await db.delete(schema.media).where(eq(schema.media.id, item.id));
    const storage = getStorage();
    if (storage && storage.kind === item.storage) {
      await storage.remove(item.path).catch((err) => console.error("[media] file removal failed", item.path, err));
    }
    await logActivity({
      action: "media.delete",
      summary: `${user.displayName} deleted “${item.originalName || item.path}”`,
      actor: actorOf(user),
      subjectType: "media",
      subjectId: item.id,
    });
    refresh();
    return { ok: true };
  } catch (error) {
    // 23001 restrict_violation (ON DELETE RESTRICT), 23503 foreign_key_violation.
    if (pgCode(error) === "23001" || pgCode(error) === "23503") {
      return { ok: false, error: "This file is now used by an item. Remove it there first." };
    }
    return failure(error);
  }
}

const folderName = z.string().trim().min(1, "Enter a folder name.").max(60, "Keep it under 60 characters.");

export async function createFolderAction(name: string): Promise<ActionResult> {
  try {
    const user = await assertPermission("media.manage");
    const parsed = folderName.safeParse(name);
    if (!parsed.success) throw new UserError(parsed.error.issues[0].message);
    const [row] = await getDb().insert(schema.mediaFolders).values({ name: parsed.data }).onConflictDoNothing().returning();
    if (!row) throw new UserError("A folder with that name already exists.");
    await logActivity({ action: "media.folder_create", summary: `${user.displayName} created the media folder “${row.name}”`, actor: actorOf(user), subjectType: "media_folder", subjectId: row.id });
    refresh();
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function renameFolderAction(input: { id: string; name: string }): Promise<ActionResult> {
  try {
    const user = await assertPermission("media.manage");
    const parsed = folderName.safeParse(input.name);
    if (!parsed.success) throw new UserError(parsed.error.issues[0].message);
    if (!z.uuid().safeParse(input.id).success) throw new UserError("That folder no longer exists.");
    const rows = await getDb()
      .update(schema.mediaFolders)
      .set({ name: parsed.data })
      .where(eq(schema.mediaFolders.id, input.id))
      .returning()
      .catch((err: unknown) => {
        if (pgCode(err) === "23505") throw new UserError("A folder with that name already exists.");
        throw err;
      });
    if (!rows.length) throw new UserError("That folder no longer exists.");
    await logActivity({ action: "media.folder_rename", summary: `${user.displayName} renamed a media folder to “${parsed.data}”`, actor: actorOf(user), subjectType: "media_folder", subjectId: input.id });
    refresh();
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function deleteFolderAction(id: string): Promise<ActionResult> {
  try {
    const user = await assertPermission("media.manage");
    if (!z.uuid().safeParse(id).success) throw new UserError("That folder no longer exists.");
    // Files in the folder are kept and become "Unfiled" (ON DELETE SET NULL).
    const [row] = await getDb().delete(schema.mediaFolders).where(eq(schema.mediaFolders.id, id)).returning();
    if (!row) throw new UserError("That folder no longer exists.");
    await logActivity({ action: "media.folder_delete", summary: `${user.displayName} deleted the media folder “${row.name}” (its files were kept)`, actor: actorOf(user), subjectType: "media_folder", subjectId: id });
    refresh();
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export type PickerItem = { id: string; url: string; alt: string; width: number; height: number; name: string };

/** Newest images for the image picker in content editors (optionally filtered by name or alt). */
export async function listMediaForPickerAction(input: { q?: string; offset?: number }): Promise<ActionResult<{ items: PickerItem[]; more: boolean }>> {
  try {
    await assertPermission("media.upload");
    const q = String(input.q ?? "").trim().slice(0, 80);
    const offset = Math.max(0, Math.min(5000, Number(input.offset) || 0));
    const m = schema.media;
    const pattern = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    const rows = await getDb()
      .select({ id: m.id, url: m.url, alt: m.alt, width: m.width, height: m.height, name: m.originalName })
      .from(m)
      .where(q ? or(ilike(m.originalName, pattern), ilike(m.alt, pattern)) : undefined)
      .orderBy(desc(m.createdAt))
      .limit(41)
      .offset(offset);
    return { ok: true, items: rows.slice(0, 40), more: rows.length > 40 };
  } catch (error) {
    return failure(error);
  }
}
