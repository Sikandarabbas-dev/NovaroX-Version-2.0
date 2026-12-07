import { writeFile } from "node:fs/promises";
import type { NextRequest } from "next/server";
import { AuthorizationError, assertPermission } from "@/lib/auth/dal";
import { MAX_UPLOAD_BYTES } from "@/lib/media/sniff";
import { localMedia, OBJECT_PATH } from "@/lib/media/storage";

// Development/test stand-in for Supabase's signed upload URL (local media driver only; it
// answers 404 on Vercel or when CMS_LOCAL_MEDIA_DIR is unset). The file is checked and
// recorded by finalizeUploadAction afterwards, exactly as with Supabase.
export async function PUT(request: NextRequest) {
  if (!localMedia.dir()) return new Response("Not found.", { status: 404 });
  try {
    await assertPermission("media.upload");
  } catch (error) {
    if (error instanceof AuthorizationError) return new Response(error.message, { status: 401 });
    throw error;
  }
  const objectPath = request.nextUrl.searchParams.get("path") ?? "";
  if (!OBJECT_PATH.test(objectPath)) return new Response("Invalid path.", { status: 400 });
  if (Number(request.headers.get("content-length") ?? 0) > MAX_UPLOAD_BYTES) {
    return new Response("File too large.", { status: 413 });
  }
  if (await localMedia.exists(objectPath)) return new Response("Already uploaded.", { status: 409 });
  const body = new Uint8Array(await request.arrayBuffer());
  if (body.byteLength > MAX_UPLOAD_BYTES) return new Response("File too large.", { status: 413 });
  await writeFile(await localMedia.ensureDir(objectPath), body, { flag: "wx" });
  return new Response(null, { status: 200 });
}
