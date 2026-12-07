"use server";

import { randomInt } from "node:crypto";
import { refresh } from "next/cache";
import { and, count, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "@/lib/db";
import { logActivity } from "@/lib/activity";
import { AuthorizationError, assertPermission } from "@/lib/auth/dal";
import { hashPassword } from "@/lib/auth/password";
import { checkPassword } from "@/lib/auth/password-policy";
import { getRequestMeta } from "@/lib/auth/request-meta";
import { isAllowedRole, OWNER_ONLY, ROLE_LABELS, ROLES } from "@/lib/auth/roles";
import { destroyUserSessions } from "@/lib/auth/session";

// User management (Super Admin only). Every action re-checks the permission on the server, so
// calling these endpoints directly without a Super Admin session does nothing.

export type UserActionState = {
  ok?: string;
  error?: string;
  fieldErrors?: Record<string, string[]>;
  /** Shown once, right after creating a user or resetting a password. */
  tempPassword?: { username: string; password: string };
};

/** A random temporary password that always passes the password policy. */
function temporaryPassword(username: string) {
  const alphabet = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789-+=!?#";
  for (;;) {
    let p = "";
    for (let i = 0; i < 18; i++) p += alphabet[randomInt(alphabet.length)];
    if (checkPassword(p, { username }).length === 0) return p;
  }
}

async function guard() {
  try {
    return { actor: await assertPermission("users.manage") };
  } catch (error) {
    if (error instanceof AuthorizationError) return { error: error.message };
    throw error;
  }
}

async function activeSuperAdminCount() {
  const [{ value }] = await getDb()
    .select({ value: count() })
    .from(schema.users)
    .where(and(eq(schema.users.role, "super_admin"), isNull(schema.users.disabledAt)));
  return value;
}

const createSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9._-]{3,32}$/, "3–32 characters: a–z, 0–9, dot, dash or underscore."),
  displayName: z.string().trim().min(2, "Enter the person's name.").max(80),
  role: z.enum(ROLES),
});

export async function createUserAction(_prev: UserActionState, formData: FormData): Promise<UserActionState> {
  const g = await guard();
  if (!g.actor) return { error: g.error };
  if (OWNER_ONLY) return { error: "The admin is owner-only: new accounts can't be added." };

  const parsed = createSchema.safeParse({
    username: formData.get("username"),
    displayName: formData.get("displayName"),
    role: formData.get("role"),
  });
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors as Record<string, string[]> };
  }
  const { username, displayName, role } = parsed.data;
  const db = getDb();
  const [existing] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.username, username)).limit(1);
  if (existing) return { fieldErrors: { username: ["That username is taken."] } };

  const password = temporaryPassword(username);
  const [created] = await db
    .insert(schema.users)
    .values({ username, displayName, role, passwordHash: await hashPassword(password), mustChangePassword: true })
    .returning({ id: schema.users.id });
  const meta = await getRequestMeta();
  await logActivity({
    action: "user.create",
    summary: `${g.actor.displayName} added ${displayName} (${username}) as ${ROLE_LABELS[role]}`,
    actor: g.actor,
    subjectType: "user",
    subjectId: created.id,
    ipHash: meta.ipHash,
  });
  refresh();
  return { ok: `${displayName} can now sign in as “${username}”.`, tempPassword: { username, password } };
}

const manageSchema = z.discriminatedUnion("op", [
  z.object({
    op: z.literal("update"),
    id: z.uuid(),
    displayName: z.string().trim().min(2, "Enter the person's name.").max(80),
    role: z.enum(ROLES),
  }),
  z.object({ op: z.enum(["disable", "enable", "reset", "signout", "delete"]), id: z.uuid() }),
]);

export async function manageUserAction(_prev: UserActionState, formData: FormData): Promise<UserActionState> {
  const g = await guard();
  if (!g.actor) return { error: g.error };
  const actor = g.actor;

  const parsed = manageSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "That request wasn't valid. Reload the page and try again." };
  const input = parsed.data;
  if (input.op === "update" && !isAllowedRole(input.role)) {
    return { error: "The admin is owner-only: only the Super Admin role is available." };
  }

  const db = getDb();
  const [target] = await db.select().from(schema.users).where(eq(schema.users.id, input.id)).limit(1);
  if (!target) return { error: "That user no longer exists." };

  const self = target.id === actor.id;
  if (self && input.op !== "update") {
    return { error: "You can't do that to your own account. Ask another Super Admin." };
  }
  if (self && input.op === "update" && input.role !== target.role) {
    return { error: "You can't change your own role." };
  }

  const removesSuperAdmin =
    target.role === "super_admin" &&
    !target.disabledAt &&
    (input.op === "disable" || input.op === "delete" || (input.op === "update" && input.role !== "super_admin"));
  if (removesSuperAdmin && (await activeSuperAdminCount()) <= 1) {
    return { error: "This is the only active Super Admin. Make someone else a Super Admin first." };
  }

  const meta = await getRequestMeta();
  const log = (action: string, summary: string, extra?: Record<string, unknown>) =>
    logActivity({ action, summary, actor, subjectType: "user", subjectId: target.id, ipHash: meta.ipHash, meta: extra });
  let result: UserActionState;

  switch (input.op) {
    case "update": {
      await db
        .update(schema.users)
        .set({ displayName: input.displayName, role: input.role, updatedAt: new Date() })
        .where(eq(schema.users.id, target.id));
      const changes = [
        input.displayName !== target.displayName ? `name → “${input.displayName}”` : null,
        input.role !== target.role ? `role ${ROLE_LABELS[target.role]} → ${ROLE_LABELS[input.role]}` : null,
      ].filter(Boolean);
      if (changes.length) await log("user.update", `${actor.displayName} updated ${target.username}: ${changes.join(", ")}`);
      result = { ok: changes.length ? "Saved." : "No changes to save." };
      break;
    }
    case "disable": {
      await db.update(schema.users).set({ disabledAt: new Date(), updatedAt: new Date() }).where(eq(schema.users.id, target.id));
      await destroyUserSessions(target.id);
      await log("user.disable", `${actor.displayName} disabled ${target.username} and signed them out`);
      result = { ok: `${target.displayName} is disabled and signed out.` };
      break;
    }
    case "enable": {
      await db.update(schema.users).set({ disabledAt: null, updatedAt: new Date() }).where(eq(schema.users.id, target.id));
      await log("user.enable", `${actor.displayName} re-enabled ${target.username}`);
      result = { ok: `${target.displayName} can sign in again.` };
      break;
    }
    case "reset": {
      const password = temporaryPassword(target.username);
      await db
        .update(schema.users)
        .set({ passwordHash: await hashPassword(password), mustChangePassword: true, updatedAt: new Date() })
        .where(eq(schema.users.id, target.id));
      await destroyUserSessions(target.id);
      await log("user.password_reset", `${actor.displayName} reset the password for ${target.username}`);
      result = { ok: "Password reset. They must choose a new one at sign-in.", tempPassword: { username: target.username, password } };
      break;
    }
    case "signout": {
      await destroyUserSessions(target.id);
      await log("user.signout", `${actor.displayName} signed ${target.username} out of every device`);
      result = { ok: `${target.displayName} is signed out everywhere.` };
      break;
    }
    case "delete": {
      // Activity rows keep the actor's name; their user_id becomes null.
      await db.delete(schema.users).where(eq(schema.users.id, target.id));
      await log("user.delete", `${actor.displayName} deleted the account ${target.username} (${target.displayName})`);
      result = { ok: `${target.displayName}'s account was deleted.` };
      break;
    }
  }
  refresh();
  return result;
}
