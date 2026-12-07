// Roles and permissions. Safe to import from client components (labels for the UI), but the
// checks that matter run on the server through `requirePermission` / `assertPermission` in ./dal.

export const ROLES = ["super_admin", "editor", "author"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  super_admin: "Super Admin",
  editor: "Editor",
  author: "Author",
};

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  super_admin: "Everything, including users, site settings, backups and the full activity log.",
  editor: "All content: edit, publish, schedule and restore. Inquiries. No user or settings access.",
  author: "Writes blog drafts and submits them for review. Cannot publish. Uploads media.",
};

export type Permission =
  | "dashboard.view"
  | "users.manage"
  | "activity.view_all"
  | "activity.view_own"
  /** Edit site content (pages, legal, services …). Blog drafting for Authors arrives with the blog. */
  | "content.edit"
  /** Publish, schedule, discard drafts and restore versions of site content. */
  | "content.publish"
  | "media.upload"
  /** Edit or delete any media item (Authors can edit the details of their own uploads). */
  | "media.manage"
  /** Read the Google Analytics (GA4) reports. */
  | "analytics.view"
  /** Read, update and delete contact inquiries (personal data). */
  | "inquiries.manage";

const MATRIX: Record<Role, readonly Permission[]> = {
  super_admin: [
    "dashboard.view",
    "users.manage",
    "activity.view_all",
    "activity.view_own",
    "content.edit",
    "content.publish",
    "media.upload",
    "media.manage",
    "analytics.view",
    "inquiries.manage",
  ],
  editor: [
    "dashboard.view",
    "activity.view_all",
    "activity.view_own",
    "content.edit",
    "content.publish",
    "media.upload",
    "media.manage",
    "inquiries.manage",
  ],
  author: ["dashboard.view", "activity.view_own", "media.upload"],
};

export function can(role: Role, permission: Permission): boolean {
  return isAllowedRole(role) && MATRIX[role].includes(permission);
}

/**
 * Owner-only mode: the admin belongs to the website owner alone. Only Super Admins can sign in
 * or keep a session, and no new accounts can be added from the Users page. The Editor and
 * Author roles stay defined (and in the database enum) so a team can be enabled later by
 * turning this off; nothing else changes.
 */
export const OWNER_ONLY = true;

/** The roles that may use the admin right now. */
export const ALLOWED_ROLES: readonly Role[] = OWNER_ONLY ? ["super_admin"] : ROLES;

export function isAllowedRole(role: Role): boolean {
  return ALLOWED_ROLES.includes(role);
}
