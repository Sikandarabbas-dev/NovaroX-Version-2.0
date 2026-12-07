import { readFile } from "node:fs/promises";
import path from "node:path";
import type { NextRequest } from "next/server";
import { sniffImage } from "@/lib/media/sniff";
import { localMedia, OBJECT_PATH } from "@/lib/media/storage";

// Serves files of the local media driver (development/test only; 404 on Vercel or when
// CMS_LOCAL_MEDIA_DIR is unset). In production images come from the Supabase public bucket.
export async function GET(_request: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const dir = localMedia.dir();
  const objectPath = (await ctx.params).path.join("/");
  if (!dir || !OBJECT_PATH.test(objectPath)) return new Response("Not found.", { status: 404 });
  let bytes: Uint8Array<ArrayBuffer>;
  try {
    bytes = new Uint8Array(await readFile(path.join(dir, ...objectPath.split("/"))));
  } catch {
    return new Response("Not found.", { status: 404 });
  }
  const found = sniffImage(bytes);
  if (!found) return new Response("Not found.", { status: 404 });
  return new Response(bytes, {
    headers: {
      "Content-Type": found.mime,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
