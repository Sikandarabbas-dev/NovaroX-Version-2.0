import type { Ranked } from "./parse";

// Fixed colours per entity (colour follows the channel / device / browser, never its rank), from
// the admin's validated five-hue series palette. Anything without a slot folds into "Other".

export const OTHER_COLOR = "#6b7385";

export const CHANNEL_COLORS: Record<string, string> = {
  "Organic Search": "var(--series-1)",
  Direct: "var(--series-2)",
  Referral: "var(--series-3)",
  "Organic Social": "var(--series-4)",
  Email: "var(--series-5)",
};

export const DEVICE_COLORS: Record<string, string> = {
  desktop: "var(--series-1)",
  mobile: "var(--series-2)",
  tablet: "var(--series-3)",
};

export const BROWSER_COLORS: Record<string, string> = {
  Chrome: "var(--series-1)",
  Safari: "var(--series-2)",
  Edge: "var(--series-3)",
  Firefox: "var(--series-4)",
  "Samsung Internet": "var(--series-5)",
};

const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Donut slices: entities with a colour slot keep it; the rest are summed into one "Other" slice. */
export function toSlices(items: Ranked[], colors: Record<string, string>, otherLabel = "Other") {
  const named = items
    .filter((d) => colors[d.label] && d.value > 0)
    .map((d) => ({ key: d.key, label: capitalise(d.label), value: d.value, color: colors[d.label] }));
  const rest = items.filter((d) => !colors[d.label]);
  const other = rest.reduce((s, d) => s + d.value, 0);
  return {
    slices: other > 0 ? [...named, { key: "__other", label: otherLabel, value: other, color: OTHER_COLOR }] : named,
    /** What "Other" contains, for the caption. */
    otherNames: rest.filter((d) => d.value > 0).map((d) => capitalise(d.label)),
  };
}
