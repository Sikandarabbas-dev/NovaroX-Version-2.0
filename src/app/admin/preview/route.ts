import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { connection, type NextRequest } from "next/server";
import { requireUser } from "@/lib/auth/dal";
import { can } from "@/lib/auth/roles";
import { getEntryForEdit } from "@/lib/cms/engine";
import { getCollection } from "@/lib/cms/registry";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// GET /admin/preview?entry=<id>: for signed-in users who may edit the item, turns on Draft Mode
// (an HTTP-only cookie that ends with the browser session) and opens the item's public page,
// which then shows the newest draft with a preview bar. Visitors never get this cookie.
export async function GET(request: NextRequest) {
  await connection(); // always per request, never prerendered
  const user = await requireUser();
  const id = request.nextUrl.searchParams.get("entry") ?? "";
  if (!UUID.test(id)) return new Response("Unknown item.", { status: 404 });

  const found = await getEntryForEdit(id);
  const def = found && getCollection(found.entry.collection);
  if (!found || !def) return new Response("Unknown item.", { status: 404 });
  if (!can(user.role, def.permissions.edit)) redirect("/admin?denied=1");

  const path = def.publicPath(found.entry.slug);
  if (!path) return new Response("This item has no public page to preview.", { status: 404 });

  (await draftMode()).enable();
  redirect(path);
}
