"use server";

import { AuthorizationError, assertPermission } from "@/lib/auth/dal";
import * as engine from "@/lib/cms/engine";
import { BLOG_SETTINGS_SLUG, newArticleData, SLUG_RE, type BlogSettings } from "@/lib/cms/collections/blog";
import type { ActionResult } from "@/lib/cms/editor-types";

/** Slugs that would clash with admin routes or are confusing as article URLs. */
const RESERVED = new Set(["settings", "new", "page", "category", "tag", "feed", "rss"]);

export async function createArticleAction(input: { title: string; slug: string }): Promise<ActionResult<{ slug: string }>> {
  try {
    const user = await assertPermission("content.edit");
    const title = String(input.title ?? "").trim();
    const slug = String(input.slug ?? "").trim();
    if (title.length < 3 || title.length > 140) return { ok: false, error: "Give the article a title (3–140 characters)." };
    if (!SLUG_RE.test(slug) || slug.length > 80) {
      return { ok: false, error: "The address can use lower-case letters, numbers and dashes (up to 80), e.g. seo-tips-for-shops." };
    }
    if (RESERVED.has(slug)) return { ok: false, error: "That address is reserved. Choose another." };

    const actor = { id: user.id, displayName: user.displayName };
    await engine.ensureSeeded("blog_settings", actor);
    const settingsEntry = await engine.getEntryBySlug("blog_settings", BLOG_SETTINGS_SLUG);
    const settings = settingsEntry ? await engine.getEntryForEdit(settingsEntry.id) : null;
    const firstCategory = (settings?.head?.data as BlogSettings | undefined)?.categories?.[0]?.id ?? "";
    const today = new Date(Date.now() + 5 * 3600_000).toISOString().slice(0, 10); // Pakistan date

    await engine.createEntry({ collection: "blog_post", slug, data: newArticleData(title, today, firstCategory), actor });
    return { ok: true, slug };
  } catch (error) {
    if (error instanceof AuthorizationError) return { ok: false, error: error.message };
    if (error instanceof engine.EngineError) return { ok: false, error: error.message, code: error.code };
    console.error("[blog] create failed", error);
    return { ok: false, error: "Something went wrong on the server. Try again." };
  }
}
