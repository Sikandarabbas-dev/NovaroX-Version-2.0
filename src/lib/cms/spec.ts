// Declarative field specs for CMS content. One spec describes a content shape once; from it we
// derive the zod schemas (draft = shape + safety, publish = everything required), the default
// value for new items, and the admin form (components/admin/content/spec-fields.tsx).
// Client-safe: no server imports.
//
// Text is never HTML. "rich" text allows the inline markup **bold** and [text](link) only (see
// ./inline.ts and components/cms/inline-text.tsx); plain text is rendered as text.

import { z } from "zod";
import { containsHtml, isSafeHref, unsafeLinks } from "./inline";

type Base = {
  key: string;
  label: string;
  hint?: string;
  /** Must be filled in before Publish / Schedule. */
  required?: boolean;
};

export type TextSpec = Base & { kind: "text"; max?: number; multiline?: boolean; rich?: boolean; placeholder?: string };
/** A link target: /path, #anchor, https://…, mailto: or tel:. */
export type LinkSpec = Base & { kind: "link" };
/** An image: a /public path or a media-library file, with alt text. */
export type ImageSpec = Base & { kind: "image"; /** Alt text may be empty (decorative image). */ decorative?: boolean };
export type BoolSpec = Base & { kind: "bool" };
export type SelectSpec = Base & {
  kind: "select";
  options: readonly { value: string; label: string }[];
  /** Options are supplied at runtime (e.g. blog categories); stored values are checked as slugs. */
  dynamic?: boolean;
};
/** A calendar date, stored as YYYY-MM-DD. */
export type DateSpec = Base & { kind: "date" };
/** A list of short texts (one per line in the editor). */
export type StringsSpec = Base & {
  kind: "strings";
  itemMax?: number;
  maxItems?: number;
  rich?: boolean;
  /** Empty lines are meaningful and kept (e.g. an empty corner cell of a table). */
  keepEmpty?: boolean;
};
/** A list of objects. `fixed` lists keep their items (each is tied to a design element). */
export type ListSpec = Base & {
  kind: "list";
  fields: readonly FieldSpec[];
  itemLabel: string;
  /** Field shown as each item's title in the editor. */
  titleKey?: string;
  fixed?: boolean;
  minItems?: number;
  maxItems?: number;
};
export type GroupSpec = Base & { kind: "group"; fields: readonly FieldSpec[] };
/** One block type inside a "blocks" field. */
export type BlockType = {
  type: string;
  label: string;
  hint?: string;
  fields: readonly FieldSpec[];
  /** Content a new block of this type starts with, and fills fields missing from stored blocks. */
  defaults?: Readonly<Record<string, unknown>>;
};
/**
 * An ordered list of typed blocks: each item is `{ type, ...fields }` (plus `hidden` when
 * `hideable`). Used for article bodies and page sections.
 */
export type BlocksSpec = Base & {
  kind: "blocks";
  types: readonly BlockType[];
  maxItems?: number;
  /** Items can be hidden without deleting them. */
  hideable?: boolean;
  /** Block types that can appear only once (e.g. a page's built-in sections). */
  singletons?: readonly string[];
  /** Block types that can be hidden and moved but not deleted (they belong to the page's design). */
  permanent?: readonly string[];
};
/** A stored value the editor doesn't show (e.g. the id that links an item to its illustration). */
export type HiddenSpec = Base & { kind: "hidden" };

export type FieldSpec =
  | TextSpec
  | LinkSpec
  | ImageSpec
  | BoolSpec
  | SelectSpec
  | DateSpec
  | StringsSpec
  | ListSpec
  | GroupSpec
  | BlocksSpec
  | HiddenSpec;

export type ImageValue = { src: string; alt: string; mediaId?: string; width?: number; height?: number };

/* ------------------------------------------------------------------------------------------ */
/* Validation                                                                                  */

const NO_HTML = "HTML isn't allowed. Use **bold** and [text](link).";

export function isSafeLink(href: string) {
  return isSafeHref(href) || /^#[A-Za-z][\w-]*$/.test(href) || /^tel:\+?[\d\s()-]{5,20}$/.test(href);
}

/** /public paths and https media URLs only (no data:, javascript:, http:). */
export function isSafeImageSrc(src: string) {
  return /^\/(?!\/)[\w\-./%]+$/.test(src) || /^https:\/\/[^\s/$.?#][^\s"'<>]*$/i.test(src);
}

function textSchema(spec: TextSpec, strict: boolean) {
  const max = spec.max ?? (spec.multiline ? 4000 : 300);
  let s = z.string().max(max, `Keep this under ${max} characters.`);
  if (strict && spec.required) s = s.trim().min(1, `Add the ${spec.label.toLowerCase()}.`);
  let out = s.refine((t) => !containsHtml(t), NO_HTML);
  if (spec.rich) out = out.refine((t) => unsafeLinks(t).length === 0, "Links must start with /, https:// or mailto:");
  return out;
}

function fieldSchema(spec: FieldSpec, strict: boolean): z.ZodType {
  switch (spec.kind) {
    case "text":
      return textSchema(spec, strict);
    case "link": {
      const s = z
        .string()
        .max(500)
        .refine((h) => h === "" || isSafeLink(h), "Use a /page path, #section, https://, mailto: or tel: link.");
      return strict && spec.required ? s.refine((h) => h.trim() !== "", `Add the ${spec.label.toLowerCase()}.`) : s;
    }
    case "image": {
      const base = z.object({
        src: z
          .string()
          .max(1000)
          .refine((s) => s === "" || isSafeImageSrc(s), "Choose an image from the media library or use a /images/… path."),
        alt: z.string().max(300, "Keep the alt text under 300 characters.").refine((t) => !containsHtml(t), NO_HTML),
        mediaId: z.uuid().optional(),
        width: z.number().int().positive().max(20000).optional(),
        height: z.number().int().positive().max(20000).optional(),
      });
      if (!strict) return base;
      return base.superRefine((img, ctx) => {
        if (spec.required && !img.src) ctx.addIssue({ code: "custom", path: ["src"], message: "Choose an image." });
        if (img.src && !spec.decorative && !img.alt.trim()) {
          ctx.addIssue({ code: "custom", path: ["alt"], message: "Describe the image for people who can't see it." });
        }
      });
    }
    case "bool":
      return z.boolean();
    case "select":
      if (spec.dynamic) return z.string().regex(/^[a-z0-9-]{0,40}$/, "Choose an option from the list.");
      return z.enum(spec.options.map((o) => o.value) as [string, ...string[]]);
    case "date": {
      const s = z.string().refine((d) => d === "" || /^\d{4}-\d{2}-\d{2}$/.test(d), "Use a date (YYYY-MM-DD).");
      return strict && spec.required ? s.refine((d) => d !== "", `Add the ${spec.label.toLowerCase()}.`) : s;
    }
    case "blocks": {
      const variants = spec.types.map((t) =>
        objectSchema(t.fields, strict).extend({ type: z.literal(t.type), ...(spec.hideable ? { hidden: z.boolean().optional() } : {}) }),
      );
      const item =
        variants.length === 1
          ? variants[0]
          : z.discriminatedUnion("type", variants as unknown as [z.ZodObject, z.ZodObject, ...z.ZodObject[]]);
      let arr = z.array(item).max(spec.maxItems ?? 100, `Keep this to ${spec.maxItems ?? 100} blocks or fewer.`);
      if (strict && spec.required) arr = arr.min(1, `Add at least one block to ${spec.label.toLowerCase()}.`);
      return arr;
    }
    case "strings": {
      const item = textSchema({ kind: "text", key: "", label: "item", max: spec.itemMax ?? 300, rich: spec.rich, required: !spec.keepEmpty }, strict);
      let arr = z.array(item).max(spec.maxItems ?? 50, `Keep this to ${spec.maxItems ?? 50} items or fewer.`);
      if (strict && spec.required) arr = arr.min(1, `Add at least one ${spec.label.toLowerCase()} item.`);
      return arr;
    }
    case "list": {
      let arr = z.array(objectSchema(spec.fields, strict)).max(spec.maxItems ?? 60, `Keep this to ${spec.maxItems ?? 60} items or fewer.`);
      const min = spec.minItems ?? (spec.required ? 1 : 0);
      if (strict && min > 0) arr = arr.min(min, `Add at least ${min} ${spec.itemLabel.toLowerCase()}${min === 1 ? "" : "s"}.`);
      return arr;
    }
    case "group":
      return objectSchema(spec.fields, strict);
    case "hidden":
      // Values the editor doesn't show (ids tying copy to the design, numbers, flags).
      return z.union([z.string().max(200), z.number(), z.boolean(), z.null()]);
  }
}

export function objectSchema(fields: readonly FieldSpec[], strict: boolean) {
  // A field missing from stored data (it was added to the spec after the item was saved) takes its
  // default and is then validated like any value: optional fields pass, required ones still fail.
  // Without this, an item saved before a field existed couldn't be published until edited.
  return z.object(Object.fromEntries(fields.map((f) => [f.key, fieldSchema(f, strict).prefault(defaultFor(f) as never)])));
}

/* ------------------------------------------------------------------------------------------ */
/* Defaults                                                                                    */

export function defaultFor(spec: FieldSpec): unknown {
  switch (spec.kind) {
    case "text":
    case "link":
    case "hidden":
    case "date":
      return "";
    case "image":
      return { src: "", alt: "" };
    case "bool":
      return false;
    case "select":
      return spec.options[0]?.value ?? "";
    case "strings":
    case "list":
    case "blocks":
      return [];
    case "group":
      return defaultsOf(spec.fields);
  }
}

export function defaultsOf(fields: readonly FieldSpec[]): Record<string, unknown> {
  return Object.fromEntries(fields.map((f) => [f.key, defaultFor(f)]));
}

/**
 * Completes stored data with any field the spec gained since it was saved, taking values from
 * `fallback` (usually the code seed) when present, else the empty default. Lists keep their
 * stored items; each item is completed from the matching fallback item or the defaults.
 */
export function complete(fields: readonly FieldSpec[], value: unknown, fallback?: unknown): Record<string, unknown> {
  const v = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  const fb = (fallback && typeof fallback === "object" ? fallback : {}) as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const f of fields) {
    const has = Object.prototype.hasOwnProperty.call(v, f.key);
    const cur = has ? v[f.key] : fb[f.key] ?? defaultFor(f);
    if (f.kind === "group") out[f.key] = complete(f.fields, cur, fb[f.key]);
    else if (f.kind === "list" && Array.isArray(cur)) {
      const fbList = Array.isArray(fb[f.key]) ? (fb[f.key] as unknown[]) : [];
      out[f.key] = cur.map((item, i) => complete(f.fields, item, fbList[i]));
    } else if (f.kind === "blocks" && Array.isArray(cur)) {
      out[f.key] = cur.map((item) => completeBlock(f, item));
    } else if (f.kind === "image") out[f.key] = { ...(defaultFor(f) as object), ...((cur as object) ?? {}) };
    else out[f.key] = cur;
  }
  return out;
}

/** The text shown as a list item's title in the editor. */
export function itemTitle(spec: ListSpec, item: Record<string, unknown>, index: number) {
  const key = spec.titleKey ?? spec.fields.find((f) => f.kind === "text")?.key;
  const raw = key ? item[key] : "";
  const text = typeof raw === "string" ? raw.replace(/\*\*|\[|\]\([^)]*\)/g, "").trim() : "";
  return text || `${spec.itemLabel} ${index + 1}`;
}

export function blockType(spec: BlocksSpec, type: string) {
  return spec.types.find((t) => t.type === type);
}

/** A new block of a type, with empty fields. */
export function newBlock(spec: BlocksSpec, type: string): Record<string, unknown> {
  const t = blockType(spec, type);
  const fields = t ? (t.defaults ? complete(t.fields, structuredClone(t.defaults)) : defaultsOf(t.fields)) : {};
  return { type, ...fields, ...(spec.hideable ? { hidden: false } : {}) };
}

function completeBlock(spec: BlocksSpec, item: unknown): Record<string, unknown> {
  const v = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
  const t = blockType(spec, String(v.type));
  if (!t) return v;
  const out: Record<string, unknown> = { type: t.type, ...complete(t.fields, v, t.defaults) };
  if (spec.hideable) out.hidden = Boolean(v.hidden);
  return out;
}
