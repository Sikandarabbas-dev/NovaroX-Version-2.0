// Section types any page can use (and the only ones on custom pages). Each one is rendered by
// components/page-builder/generic-sections.tsx with the site's own typography, spacing and
// colours, so new sections look like the rest of the website. Client-safe.

import type { BlockType, FieldSpec } from "../spec";

const background: FieldSpec = {
  kind: "select",
  key: "background",
  label: "Background",
  options: [
    { value: "white", label: "White" },
    { value: "mist", label: "Light grey-blue" },
    { value: "navy", label: "Dark navy" },
  ],
};
const button = (key: string, label: string): FieldSpec => ({
  kind: "group",
  key,
  label,
  hint: "Leave the label empty to hide the button.",
  fields: [
    { kind: "text", key: "label", label: "Label", max: 40 },
    { kind: "link", key: "href", label: "Link", hint: "/contact, /contact#inquiry-form, /book-a-call, https://…" },
  ],
});
const heading: FieldSpec[] = [
  { kind: "text", key: "eyebrow", label: "Small label above the heading", max: 60 },
  { kind: "text", key: "heading", label: "Heading", required: true, max: 140 },
  { kind: "text", key: "headingAccent", label: "Heading, highlighted ending (optional)", max: 80, hint: "Shown after the heading in the accent colour." },
];

export const GENERIC_SECTIONS: BlockType[] = [
  {
    type: "text",
    label: "Text",
    hint: "A heading with paragraphs and an optional button.",
    fields: [
      ...heading,
      { kind: "strings", key: "paragraphs", label: "Paragraphs", rich: true, itemMax: 2000, maxItems: 12 },
      button("button", "Button"),
      {
        kind: "select",
        key: "align",
        label: "Alignment",
        options: [
          { value: "left", label: "Left" },
          { value: "center", label: "Centred" },
        ],
      },
      background,
    ],
  },
  {
    type: "media",
    label: "Image and text",
    hint: "A photo beside a heading, paragraphs and a button.",
    fields: [
      ...heading,
      { kind: "strings", key: "paragraphs", label: "Paragraphs", rich: true, itemMax: 2000, maxItems: 8 },
      { kind: "image", key: "image", label: "Image", required: true, hint: "Use a real photo you have the rights to." },
      {
        kind: "select",
        key: "imageSide",
        label: "Image position",
        options: [
          { value: "right", label: "Right of the text" },
          { value: "left", label: "Left of the text" },
        ],
      },
      button("button", "Button"),
      background,
    ],
  },
  {
    type: "cards",
    label: "Cards",
    hint: "A grid of short items, e.g. services, benefits or steps.",
    fields: [
      ...heading,
      { kind: "text", key: "intro", label: "Introduction", multiline: true, max: 500 },
      {
        kind: "select",
        key: "columns",
        label: "Cards per row (large screens)",
        options: [
          { value: "3", label: "3" },
          { value: "2", label: "2" },
          { value: "4", label: "4" },
        ],
      },
      {
        kind: "list",
        key: "cards",
        label: "Cards",
        itemLabel: "Card",
        titleKey: "title",
        minItems: 1,
        maxItems: 12,
        fields: [
          { kind: "image", key: "image", label: "Image (optional)" },
          { kind: "text", key: "title", label: "Title", required: true, max: 100 },
          { kind: "text", key: "text", label: "Text", multiline: true, rich: true, max: 600 },
          { kind: "text", key: "linkLabel", label: "Link label (optional)", max: 40 },
          { kind: "link", key: "href", label: "Link" },
        ],
      },
      background,
    ],
  },
  {
    type: "faq",
    label: "Questions and answers",
    hint: "An accordion of questions, like the FAQ sections elsewhere on the site.",
    fields: [
      ...heading,
      {
        kind: "list",
        key: "items",
        label: "Questions",
        itemLabel: "Question",
        titleKey: "question",
        minItems: 1,
        maxItems: 30,
        fields: [
          { kind: "text", key: "question", label: "Question", required: true, max: 200 },
          { kind: "text", key: "answer", label: "Answer", required: true, multiline: true, rich: true, max: 2000 },
        ],
      },
      background,
    ],
  },
  {
    type: "cta",
    label: "Call to action",
    hint: "A dark band with a heading, a sentence and up to two buttons.",
    fields: [
      { kind: "text", key: "eyebrow", label: "Small label above the heading", max: 60 },
      { kind: "text", key: "heading", label: "Heading", required: true, max: 140 },
      { kind: "text", key: "headingAccent", label: "Heading, highlighted ending (optional)", max: 80 },
      { kind: "text", key: "text", label: "Text", multiline: true, max: 400 },
      button("primary", "Main button"),
      button("secondary", "Second button"),
      { kind: "image", key: "backgroundImage", label: "Background photo (optional)", decorative: true, hint: "Shown dimmed behind the text." },
    ],
  },
];

export const GENERIC_SECTION_TYPES = GENERIC_SECTIONS.map((s) => s.type);

/** Starting content for a new generic section (placeholders the owner replaces before publishing). */
export const GENERIC_DEFAULTS: Record<string, Record<string, unknown>> = {
  text: { align: "left", background: "white", button: { label: "", href: "" } },
  media: { imageSide: "right", background: "white", button: { label: "", href: "" } },
  cards: { columns: "3", background: "mist", cards: [{ image: { src: "", alt: "" }, title: "", text: "", linkLabel: "", href: "" }] },
  faq: { background: "white", items: [{ question: "", answer: "" }] },
  cta: { primary: { label: "Send Your Query", href: "/contact#inquiry-form" }, secondary: { label: "Book a 15-Minute Call", href: "/book-a-call" } },
};
for (const s of GENERIC_SECTIONS) s.defaults = GENERIC_DEFAULTS[s.type];
