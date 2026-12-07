// Builds an editor field spec from a section's copy defaults (the text the section shows today,
// kept next to the page in src/lib/copy/*). The shape of the defaults decides the fields:
//   string            → text (multi-line when long, **bold**/[link](…) when the default uses them)
//   "href"/"…Href"    → link
//   { src, alt }      → image
//   string[]          → lines
//   object[]          → list (fixed length unless the path is listed in `growable`)
//   object            → group
// Keys that tie copy to the design (ids, icons, variants…) and non-text values are kept but not
// shown. Client-safe.

import type { FieldSpec } from "./spec";

export type CopyOptions = {
  /** Lists (by path, e.g. "faqs" or "steps.points") whose items can be added and removed. */
  growable?: readonly string[];
  /** Field labels by path ("heading", "points.label"); otherwise derived from the key. */
  labels?: Readonly<Record<string, string>>;
  hints?: Readonly<Record<string, string>>;
  /** Extra paths kept out of the editor (they belong to the design). */
  hidden?: readonly string[];
  /** Extra paths that can't be left empty when publishing (e.g. button labels). */
  required?: readonly string[];
  /** Extra paths (besides heading and title keys) whose **marked** words are highlighted, not bold. */
  accent?: readonly string[];
};

/** Headings mark their highlighted words with **double asterisks** (rendered in the accent style). */
export const ACCENT_HINT = "Wrap the highlighted words in **double asterisks**, e.g. Grow your **business**.";
const isHeadingKey = (k: string) => /^heading/.test(k) || k === "title";

const DESIGN_KEYS = new Set([
  "id", "icon", "key", "slug", "variant", "kind", "type", "tone", "color", "colour", "visual",
  "illustration", "layout", "index", "accent", "theme", "size", "align", "width", "height",
]);
const REQUIRED_KEYS = /^(heading|title|label|name|question|answer)$/;

const KNOWN_LABELS: Record<string, string> = {
  eyebrow: "Small label above the heading",
  heading: "Heading",
  headingLead: "Heading, first part",
  headingAccent: "Heading, highlighted part",
  headingTail: "Heading, last part",
  intro: "Introduction",
  paragraphs: "Paragraphs",
  body: "Text",
  copy: "Text",
  text: "Text",
  description: "Description",
  href: "Link",
  cta: "Button",
  ctaLabel: "Button label",
  ctaHref: "Button link",
  primary: "Main button",
  secondary: "Second button",
  image: "Image",
  caption: "Caption",
  note: "Note",
  primaryLabel: "Main button label",
  secondaryLabel: "Second button label",
  secondaryHref: "Second button link",
  headingLines: "Heading (one line per row)",
  location: "Location line",
  faqs: "Questions",
  question: "Question",
  answer: "Answer",
  q: "Question",
  a: "Answer",
};

export function humanize(key: string) {
  if (KNOWN_LABELS[key]) return KNOWN_LABELS[key];
  const words = key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .toLowerCase()
    .replace(/\bcta\b/g, "CTA")
    .replace(/\bseo\b/g, "SEO")
    .replace(/\bai\b/g, "AI")
    .trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

const singular = (label: string) =>
  label.endsWith("ies") ? `${label.slice(0, -3)}y` : label.endsWith("ses") ? label.slice(0, -2) : label.replace(/s$/, "");

const isImage = (v: unknown): v is { src: string; alt: string } =>
  !!v && typeof v === "object" && !Array.isArray(v) && typeof (v as { src?: unknown }).src === "string" && "alt" in (v as object);
const isLinkKey = (k: string) => k === "href" || /(Href|Url|Link)$/.test(k) || k === "url";
const isRich = (s: string) => s.includes("**") || /\]\(/.test(s);
const roundUp = (n: number) => Math.min(6000, Math.max(120, Math.ceil((n * 1.6) / 20) * 20));

/** All values found at `key` across the given objects. */
function valuesOf(items: readonly Record<string, unknown>[], key: string) {
  return items.map((i) => i[key]).filter((v) => v !== undefined);
}

function fieldFor(key: string, values: unknown[], opts: CopyOptions, path: string): FieldSpec {
  const label = opts.labels?.[path] ?? humanize(key);
  const hint = opts.hints?.[path];
  const first = values[0];
  const hidden: FieldSpec = { kind: "hidden", key, label };

  if (opts.hidden?.includes(path)) return hidden;
  if (typeof first === "string") {
    if (DESIGN_KEYS.has(key)) return hidden;
    if (isLinkKey(key)) return { kind: "link", key, label, hint };
    const strs = values as string[];
    const longest = Math.max(...strs.map((s) => s.length), 0);
    const accented = (isHeadingKey(key) || Boolean(opts.accent?.includes(path))) && strs.some((s) => s.includes("**"));
    return {
      kind: "text",
      key,
      label,
      hint: hint ?? (accented ? ACCENT_HINT : undefined),
      max: roundUp(longest),
      multiline: longest > 90 || strs.some((s) => s.includes("\n")),
      rich: !accented && strs.some(isRich),
      required: (REQUIRED_KEYS.test(key) || Boolean(opts.required?.includes(path))) && strs.every((s) => s.trim() !== ""),
    };
  }
  if (isImage(first)) return { kind: "image", key, label, hint, required: values.every((v) => isImage(v) && v.src !== "") };
  if (Array.isArray(first)) {
    const all = (values as unknown[][]).flat();
    if (all.length && all.every((x) => typeof x === "string")) {
      const longest = Math.max(...(all as string[]).map((s) => s.length), 0);
      const accented = isHeadingKey(key) && (all as string[]).some((s) => s.includes("**"));
      return {
        kind: "strings",
        key,
        label,
        hint: hint ?? (accented ? ACCENT_HINT : undefined),
        itemMax: roundUp(longest),
        rich: !accented && (all as string[]).some(isRich),
        maxItems: opts.growable?.includes(path) ? 40 : Math.max(...(values as unknown[][]).map((a) => a.length), 1) + 6,
      };
    }
    const objects = all.filter((x): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x));
    if (!objects.length) return hidden;
    const fields = deriveFromItems(objects, opts, path);
    const titleKey = ["title", "name", "label", "question", "q", "heading"].find((k) => fields.some((f) => f.key === k && f.kind === "text"));
    const growable = opts.growable?.includes(path) ?? false;
    return {
      kind: "list",
      key,
      label,
      hint: hint ?? (growable ? undefined : "Each item is tied to the section's design, so items can be edited and reordered but not added or removed."),
      itemLabel: singular(label),
      titleKey,
      fixed: !growable,
      maxItems: growable ? 40 : undefined,
      fields,
    };
  }
  if (first && typeof first === "object") {
    return { kind: "group", key, label, hint, fields: deriveFromItems(values as Record<string, unknown>[], opts, path) };
  }
  return hidden; // numbers, booleans, null: part of the design
}

function deriveFromItems(items: readonly Record<string, unknown>[], opts: CopyOptions, prefix: string): FieldSpec[] {
  const keys: string[] = [];
  for (const item of items) for (const k of Object.keys(item)) if (!keys.includes(k)) keys.push(k);
  return keys.map((k) => fieldFor(k, valuesOf(items, k), opts, prefix ? `${prefix}.${k}` : k));
}

/** Field spec for one section, from the copy it shows today. */
export function deriveFields(defaults: Record<string, unknown>, opts: CopyOptions = {}): FieldSpec[] {
  return deriveFromItems([defaults], opts, "");
}
