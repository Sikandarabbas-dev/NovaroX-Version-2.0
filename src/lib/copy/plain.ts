// Helpers for sections whose lists live in the content modules (src/lib/<service>.ts) and carry
// design-only values such as icon components. `plain` keeps the editable data for the CMS defaults;
// `overlay` puts the stored (edited) items back over the code items by position, so icons, ids and
// other design values stay with their item. Client-safe.

const isComponent = (v: unknown) =>
  typeof v === "function" || (!!v && typeof v === "object" && "$$typeof" in (v as object));

/** A deep copy without functions or React components (the copy defaults must be plain data). */
export function plain<T>(value: T): T {
  if (Array.isArray(value)) return value.filter((v) => !isComponent(v)).map((v) => plain(v)) as T;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) if (!isComponent(v)) out[k] = plain(v);
    return out as T;
  }
  return value;
}

/** The code list with each item's stored values laid over it (same length as the code list). */
export function overlay<T>(code: readonly T[], stored?: unknown): T[] {
  if (!Array.isArray(stored)) return [...code];
  return code.map((item, i) => {
    const s = stored[i];
    if (!s || typeof s !== "object" || !item || typeof item !== "object") return item;
    return { ...item, ...(s as object) } as T;
  });
}
