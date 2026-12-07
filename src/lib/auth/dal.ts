import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { isDatabaseConfigured } from "@/lib/db";
import { can, isAllowedRole, type Permission, type Role } from "./roles";
import { loadSession, readSessionIdHash } from "./session";

// Data Access Layer: the only place that decides who the current user is. Every admin page,
// server action and route handler calls one of these; the proxy's cookie check is only an
// optimistic redirect and is never relied on for security.

export type CurrentUser = {
  id: string;
  username: string;
  displayName: string;
  role: Role;
  mustChangePassword: boolean;
  lastLoginAt: Date | null;
  sessionIdHash: string;
};

/** The signed-in user for this request, or null. Memoised per request. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  if (!isDatabaseConfigured()) return null;
  const idHash = await readSessionIdHash();
  if (!idHash) return null;
  const row = await loadSession(idHash);
  if (!row) return null;
  // Owner-only mode: any other role is treated as signed out everywhere (pages, actions, routes).
  if (!isAllowedRole(row.user.role)) return null;
  return {
    id: row.user.id,
    username: row.user.username,
    displayName: row.user.displayName,
    role: row.user.role,
    mustChangePassword: row.user.mustChangePassword,
    lastLoginAt: row.user.lastLoginAt,
    sessionIdHash: idHash,
  };
});

/**
 * For pages: redirects to the login page when signed out, and to the password page while a
 * password change is required (unless this *is* the password page).
 */
export async function requireUser(options: { allowPendingPasswordChange?: boolean } = {}) {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  if (user.mustChangePassword && !options.allowPendingPasswordChange) {
    redirect("/admin/account/password");
  }
  return user;
}

/** For pages: as requireUser, and sends users without the permission back to the dashboard. */
export async function requirePermission(permission: Permission) {
  const user = await requireUser();
  if (!can(user.role, permission)) redirect("/admin?denied=1");
  return user;
}

export class AuthorizationError extends Error {
  constructor(message = "You don't have permission to do that.") {
    super(message);
    this.name = "AuthorizationError";
  }
}

/**
 * For server actions and route handlers: throws instead of redirecting, so a direct request
 * without a valid session (or with a lower role) can never reach the mutation.
 */
export async function assertUser(options: { allowPendingPasswordChange?: boolean } = {}) {
  const user = await getCurrentUser();
  if (!user) throw new AuthorizationError("Your session has ended. Sign in again.");
  if (user.mustChangePassword && !options.allowPendingPasswordChange) {
    throw new AuthorizationError("Change your password before continuing.");
  }
  return user;
}

export async function assertPermission(permission: Permission) {
  const user = await assertUser();
  if (!can(user.role, permission)) throw new AuthorizationError();
  return user;
}
