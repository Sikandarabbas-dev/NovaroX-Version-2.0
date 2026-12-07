// Headings in editable copy mark their highlighted words with **double asterisks**
// ("Grow your **business**."). Client-safe.

export type AccentPart = { text: string; accent: boolean };

/** "A **b** c" → [{A }, {b, accent}, { c}]. Empty parts are dropped (no stray SSR markers). */
export function accentParts(text: string): AccentPart[] {
  return String(text ?? "")
    .split(/\*\*(.+?)\*\*/)
    .map((part, i) => ({ text: part, accent: i % 2 === 1 }))
    .filter((p) => p.text !== "");
}
