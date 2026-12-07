import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { and, eq, ne } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";

// Database sessions. The cookie holds a random 256-bit token; the database holds only its
// SHA-256, so a leaked database cannot be replayed as cookies.
//
// Production cookie: `__Host-nx_session` — the __Host- prefix forces Secure, Path=/ and no
// Domain, so no subdomain can set or read it. Local http dev uses `nx_session` without Secure.

const PROD = process.env.NODE_ENV === "production";
export const SESSION_COOKIE = PROD ? "__Host-nx_session" : "nx_session";

/** Signed-out after this long without activity. */
export const SESSION_IDLE_MS = 12 * 60 * 60 * 1000;
/** Signed-out after this long regardless of activity. */
export const SESSION_ABSOLUTE_MS = 7 * 24 * 60 * 60 * 1000;
/** `last_seen_at` is only written when older than this, to avoid a write per request. */
const TOUCH_AFTER_MS = 5 * 60 * 1000;

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(
  userId: string,
  meta: { ipHash: string; userAgent: string },
): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_ABSOLUTE_MS);
  await getDb().insert(schema.sessions).values({
    idHash: hashToken(token),
    userId,
    expiresAt,
    ipHash: meta.ipHash,
    userAgent: meta.userAgent,
  });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: PROD,
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

/** Reads the cookie and returns the session's hashed id, or null. Does not validate it. */
export async function readSessionIdHash(): Promise<string | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || token.length > 100) return null;
  return hashToken(token);
}

export async function loadSession(idHash: string) {
  const db = getDb();
  const rows = await db
    .select({ session: schema.sessions, user: schema.users })
    .from(schema.sessions)
    .innerJoin(schema.users, eq(schema.sessions.userId, schema.users.id))
    .where(eq(schema.sessions.idHash, idHash))
    .limit(1);
  const row = rows[0];
  if (!row) return null;

  const now = Date.now();
  const expired =
    row.session.expiresAt.getTime() <= now ||
    now - row.session.lastSeenAt.getTime() > SESSION_IDLE_MS ||
    row.user.disabledAt !== null;
  if (expired) {
    await db.delete(schema.sessions).where(eq(schema.sessions.idHash, idHash));
    return null;
  }
  if (now - row.session.lastSeenAt.getTime() > TOUCH_AFTER_MS) {
    await db
      .update(schema.sessions)
      .set({ lastSeenAt: new Date(now) })
      .where(eq(schema.sessions.idHash, idHash));
  }
  return row;
}

/** Deletes the current session (row and cookie). */
export async function destroyCurrentSession(): Promise<void> {
  const idHash = await readSessionIdHash();
  if (idHash) {
    await getDb().delete(schema.sessions).where(eq(schema.sessions.idHash, idHash));
  }
  (await cookies()).delete({ name: SESSION_COOKIE, path: "/", secure: PROD });
}

/** Signs a user out everywhere, optionally keeping one session (the caller's). */
export async function destroyUserSessions(userId: string, keepIdHash?: string): Promise<void> {
  const db = getDb();
  await db
    .delete(schema.sessions)
    .where(
      keepIdHash
        ? and(eq(schema.sessions.userId, userId), ne(schema.sessions.idHash, keepIdHash))
        : eq(schema.sessions.userId, userId),
    );
}
