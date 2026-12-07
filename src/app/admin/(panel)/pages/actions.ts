"use server";

import { AuthorizationError, assertPermission } from "@/lib/auth/dal";
import * as engine from "@/lib/cms/engine";
import { newCustomPageData, PAGE_SLUG_RE, RESERVED_PAGE_SLUGS } from "@/lib/cms/collections/pages";
import type { ActionResult } from "@/lib/cms/editor-types";

export async function createPageAction(input: { title: string; slug: string }): Promise<ActionResult<{ slug: string }>> {
  try {
    const user = await assertPermission("content.edit");
    const title = String(input.title ?? "").trim();
    const slug = String(input.slug ?? "").trim();
    if (title.length < 2 || title.length > 120) return { ok: false, error: "Give the page a title (2–120 characters)." };
    if (!PAGE_SLUG_RE.test(slug) || slug.length > 60) {
      return { ok: false, error: "The address can use lower-case letters, numbers and dashes (up to 60), e.g. careers." };
    }
    if (RESERVED_PAGE_SLUGS.has(slug)) return { ok: false, error: "That address is used by the website. Choose another." };

    const actor = { id: user.id, displayName: user.displayName };
    await engine.ensureSeeded("page", actor);
    await engine.createEntry({ collection: "page", slug, data: newCustomPageData(title) as unknown as Record<string, unknown>, actor });
    return { ok: true, slug };
  } catch (error) {
    if (error instanceof AuthorizationError) return { ok: false, error: error.message };
    if (error instanceof engine.EngineError) return { ok: false, error: error.message, code: error.code };
    console.error("[pages] create failed", error);
    return { ok: false, error: "Something went wrong on the server. Try again." };
  }
}
