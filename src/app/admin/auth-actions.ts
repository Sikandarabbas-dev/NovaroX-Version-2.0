"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, isDatabaseConfigured, schema } from "@/lib/db";
import { logActivity } from "@/lib/activity";
import { AuthorizationError, assertUser, getCurrentUser } from "@/lib/auth/dal";
import { burnPasswordCheck, hashPassword, verifyPassword } from "@/lib/auth/password";
import { checkPassword, PASSWORD_MAX_LENGTH } from "@/lib/auth/password-policy";
import { clearFailures, lockRemainingMs, recordFailure, throttleKeys } from "@/lib/auth/rate-limit";
import { getRequestMeta } from "@/lib/auth/request-meta";
import { isAllowedRole } from "@/lib/auth/roles";
import { createSession, destroyCurrentSession, destroyUserSessions } from "@/lib/auth/session";

export type FormState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
  values?: Record<string, string>;
};

const GENERIC_LOGIN_ERROR = "That username and password don't match. Check them and try again.";

function lockMessage(ms: number) {
  const minutes = Math.max(1, Math.round(ms / 60000));
  return `Too many attempts. Wait ${minutes} minute${minutes === 1 ? "" : "s"} and try again.`;
}

const loginSchema = z.object({
  username: z.string().trim().toLowerCase().min(1).max(64),
  password: z.string().min(1).max(PASSWORD_MAX_LENGTH),
});

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!isDatabaseConfigured()) return { error: "The admin database is not configured." };

  const parsed = loginSchema.safeParse({
    username: formData.get("username"),
    password: formData.get("password"),
  });
  const username = String(formData.get("username") ?? "").slice(0, 64);
  if (!parsed.success) {
    return { error: "Enter your username and password.", values: { username } };
  }

  const meta = await getRequestMeta();
  const keys = throttleKeys(parsed.data.username, meta.ipHash);
  const remaining = await lockRemainingMs(keys);
  if (remaining > 0) return { error: lockMessage(remaining), values: { username } };

  const db = getDb();
  const [user] = await db
    .select()
    .from(schema.users)
    .where(eq(schema.users.username, parsed.data.username))
    .limit(1);

  let ok = false;
  if (user) {
    ok = await verifyPassword(user.passwordHash, parsed.data.password);
  } else {
    await burnPasswordCheck(parsed.data.password);
  }

  // Owner-only mode: accounts with any other role can't sign in.
  const roleRefused = Boolean(user) && !isAllowedRole(user!.role);
  // A password that fails the policy can only be a development-only temporary one (see
  // scripts/admin-bootstrap.mjs --dev-temporary-password). It never works outside `next dev`
  // (so not on `next start` or Vercel), and even in development only until it is changed.
  const weakRefused =
    ok && checkPassword(parsed.data.password, { username: parsed.data.username }).length > 0 &&
    (process.env.NODE_ENV !== "development" || Boolean(process.env.VERCEL) || !user!.mustChangePassword);

  if (!ok || !user || user.disabledAt || roleRefused || weakRefused) {
    const locked = await recordFailure(keys);
    const reason = user?.disabledAt ? "disabled" : roleRefused ? "owner_only" : weakRefused ? "weak_password_blocked" : undefined;
    await logActivity({
      action: locked ? "auth.lockout" : "auth.login_failed",
      summary: locked
        ? `Sign-in locked after repeated failures for “${parsed.data.username}”`
        : `Failed sign-in for “${parsed.data.username}”`,
      subjectType: "user",
      subjectId: user?.id,
      ipHash: meta.ipHash,
      meta: reason ? { reason } : undefined,
    });
    if (locked) return { error: lockMessage(await lockRemainingMs(keys)), values: { username } };
    return { error: GENERIC_LOGIN_ERROR, values: { username } };
  }

  await clearFailures(keys);
  await createSession(user.id, meta);
  await db.update(schema.users).set({ lastLoginAt: new Date() }).where(eq(schema.users.id, user.id));
  await logActivity({
    action: "auth.login",
    summary: `${user.displayName} signed in`,
    actor: user,
    subjectType: "user",
    subjectId: user.id,
    ipHash: meta.ipHash,
  });

  redirect(user.mustChangePassword ? "/admin/account/password" : "/admin");
}

export async function logoutAction(): Promise<void> {
  const user = await getCurrentUser();
  await destroyCurrentSession();
  if (user) {
    await logActivity({
      action: "auth.logout",
      summary: `${user.displayName} signed out`,
      actor: user,
      subjectType: "user",
      subjectId: user.id,
    });
  }
  redirect("/admin/login");
}

const passwordSchema = z.object({
  current: z.string().min(1, "Enter your current password.").max(PASSWORD_MAX_LENGTH),
  next: z.string().max(PASSWORD_MAX_LENGTH),
  confirm: z.string().max(PASSWORD_MAX_LENGTH),
});

export async function changePasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  let user;
  try {
    user = await assertUser({ allowPendingPasswordChange: true });
  } catch (error) {
    if (error instanceof AuthorizationError) return { error: error.message };
    throw error;
  }

  const parsed = passwordSchema.safeParse({
    current: formData.get("current"),
    next: formData.get("next"),
    confirm: formData.get("confirm"),
  });
  if (!parsed.success) return { error: "Fill in all three fields." };
  const { current, next, confirm } = parsed.data;

  const fieldErrors: Record<string, string[]> = {};
  const problems = checkPassword(next, { username: user.username });
  if (problems.length) fieldErrors.next = problems;
  if (next !== confirm) fieldErrors.confirm = ["The two new passwords don't match."];
  if (next && next === current) fieldErrors.next = ["Choose a password you haven't used here before."];
  if (Object.keys(fieldErrors).length) return { fieldErrors };

  const meta = await getRequestMeta();
  // Wrong current passwords count towards the same lockout as sign-in failures.
  const keys = throttleKeys(user.username, meta.ipHash);
  const remaining = await lockRemainingMs(keys);
  if (remaining > 0) return { error: lockMessage(remaining) };

  const db = getDb();
  const [row] = await db.select().from(schema.users).where(eq(schema.users.id, user.id)).limit(1);
  if (!row || !(await verifyPassword(row.passwordHash, current))) {
    const locked = await recordFailure(keys);
    await logActivity({
      action: "account.password_change_failed",
      summary: `${user.displayName} entered a wrong current password`,
      actor: user,
      subjectType: "user",
      subjectId: user.id,
      ipHash: meta.ipHash,
    });
    if (locked) return { error: lockMessage(await lockRemainingMs(keys)) };
    return { fieldErrors: { current: ["That isn't your current password."] } };
  }

  await db
    .update(schema.users)
    .set({
      passwordHash: await hashPassword(next),
      mustChangePassword: false,
      passwordChangedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(schema.users.id, user.id));
  await clearFailures(keys);
  // Sign out every other device, then rotate this session.
  await destroyUserSessions(user.id);
  await createSession(user.id, meta);
  await logActivity({
    action: "account.password_changed",
    summary: `${user.displayName} changed their password`,
    actor: user,
    subjectType: "user",
    subjectId: user.id,
    ipHash: meta.ipHash,
  });

  redirect("/admin?notice=credentials-updated");
}
