// CMS collection: legal pages (Privacy Policy, Terms & Conditions, Disclaimer).
// The data shape is the existing LegalDoc from src/lib/legal.ts plus the per-page dates and the
// "pending review" flag that used to be module constants. src/lib/legal.ts remains the seed
// (imported once into the database) and the fallback while no database is configured.

import { z } from "zod";
import {
  LEGAL_DOCS,
  LEGAL_DRAFT,
  LEGAL_EFFECTIVE_DATE,
  LEGAL_LAST_UPDATED,
  type LegalDoc,
} from "@/lib/legal";
import { containsHtml, unsafeLinks } from "../inline";

export const LEGAL_SLUGS = ["privacy", "terms", "disclaimer"] as const;
export type LegalSlug = (typeof LEGAL_SLUGS)[number];

export type LegalPageData = Omit<LegalDoc, "slug"> & {
  effectiveDate: string;
  /** ISO date (YYYY-MM-DD). */
  lastUpdated: string;
  /** While true: "Draft — pending review" banner, noindex, left out of the sitemap. */
  pendingReview: boolean;
};

function richText(max: number, strict: boolean) {
  let s = z.string().max(max, `Keep this under ${max} characters.`);
  if (strict) s = s.trim().min(1, "This can't be empty.");
  return s
    .refine((t) => !containsHtml(t), "HTML isn't allowed. Use [text](link) and **bold**.")
    .refine((t) => unsafeLinks(t).length === 0, {
      message: "Links must start with /, https:// or mailto:",
    });
}

function makeSchema(strict: boolean) {
  const block = z.discriminatedUnion("type", [
    z.object({ type: z.literal("p"), text: richText(4000, strict) }),
    z.object({
      type: z.literal("ul"),
      items: z.array(richText(1500, strict)).min(strict ? 1 : 0, "Add at least one list item."),
    }),
    z.object({ type: z.literal("note"), text: richText(2000, strict) }),
  ]);
  const section = z.object({
    id: strict
      ? z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lower-case letters, numbers and dashes (e.g. who-we-are).").max(60)
      : z.string().max(60),
    heading: strict ? z.string().trim().min(1, "Add a heading.").max(120) : z.string().max(120),
    blocks: z.array(block).min(strict ? 1 : 0, "Add at least one paragraph."),
  });
  return z
    .object({
      title: strict ? z.string().trim().min(2, "Add a title.").max(80) : z.string().max(80),
      seoTitle: strict ? z.string().trim().min(10, "Add an SEO title.").max(70, "Keep the SEO title under 70 characters.") : z.string().max(70),
      description: strict
        ? z.string().trim().min(50, "Write at least 50 characters.").max(170, "Keep the meta description under 170 characters.")
        : z.string().max(170),
      summary: richText(800, strict),
      effectiveDate: richText(200, strict),
      lastUpdated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use the format YYYY-MM-DD."),
      pendingReview: z.boolean(),
      sections: z.array(section).min(strict ? 1 : 0, "Add at least one section."),
    })
    .superRefine((doc, ctx) => {
      if (!strict) return;
      const seen = new Set<string>();
      doc.sections.forEach((s, i) => {
        if (seen.has(s.id)) {
          ctx.addIssue({ code: "custom", path: ["sections", i, "id"], message: "Two sections can't share the same anchor." });
        }
        seen.add(s.id);
      });
    });
}

/** Autosave / Save draft: shape and safety checks only, so half-finished work can be saved. */
export const legalDraftSchema = makeSchema(false);
/** Publish / Schedule: everything required. */
export const legalPublishSchema = makeSchema(true);

export const LEGAL_PATHS: Record<LegalSlug, string> = {
  privacy: "/privacy",
  terms: "/terms",
  disclaimer: "/disclaimer",
};

/** The content as it is in the code today: imported once, and the no-database fallback. */
export function legalSeed(slug: LegalSlug): LegalPageData {
  const { slug: _omit, ...doc } = LEGAL_DOCS[slug];
  void _omit;
  return {
    ...structuredClone(doc),
    effectiveDate: LEGAL_EFFECTIVE_DATE,
    lastUpdated: LEGAL_LAST_UPDATED,
    pendingReview: LEGAL_DRAFT,
  };
}
