// Activity types = the first segment of an action id (`auth.login` → `auth`). Each type keeps
// the same chart colour everywhere (colour follows the entity, never its rank). Later phases
// add content types (blog, media, …) in the next free series slots.

export const ACTIVITY_TYPES: Record<string, { label: string; color: string }> = {
  auth: { label: "Sign-ins & security", color: "var(--series-1)" },
  user: { label: "User management", color: "var(--series-2)" },
  account: { label: "Account changes", color: "var(--series-3)" },
  content: { label: "Content", color: "var(--series-4)" },
  media: { label: "Media", color: "var(--series-5)" },
  inquiry: { label: "Inquiries", color: "var(--series-6)" },
};

export const OTHER_TYPE = { label: "Other", color: "#6b7385" };

export function activityTypeOf(action: string): string {
  return action.split(".")[0] ?? action;
}

export function typeMeta(type: string) {
  return ACTIVITY_TYPES[type] ?? { ...OTHER_TYPE, label: type };
}
