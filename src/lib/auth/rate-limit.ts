import "server-only";
import { inArray, sql } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";

// Login throttling, stored in Postgres so it holds across serverless instances.
//
// Two keys per attempt: the username (stops guessing one account from many IPs) and the IP
// (stops spraying many usernames from one IP). After FREE_FAILURES failures inside WINDOW the
// key is locked for 1, 2, 4 … up to 30 minutes, doubling with each further failure. Unknown
// usernames are throttled exactly like real ones, so lockouts do not reveal which exist.

const WINDOW_MS = 60 * 60 * 1000;
const LIMITS = { user: 5, ip: 20 } as const;
const MAX_LOCK_MINUTES = 30;

export function throttleKeys(username: string, ipHash: string) {
  return { user: `u:${username.toLowerCase()}`, ip: `ip:${ipHash}` };
}

/** Milliseconds until the attempt is allowed again (0 = allowed now). */
export async function lockRemainingMs(keys: { user: string; ip: string }): Promise<number> {
  const rows = await getDb()
    .select()
    .from(schema.loginThrottle)
    .where(inArray(schema.loginThrottle.key, [keys.user, keys.ip]));
  const now = Date.now();
  return Math.max(0, ...rows.map((r) => (r.lockedUntil ? r.lockedUntil.getTime() - now : 0)));
}

/** Records a failure for both keys; returns true when this failure started a lockout. */
export async function recordFailure(keys: { user: string; ip: string }): Promise<boolean> {
  const db = getDb();
  let locked = false;
  for (const [kind, key] of [
    ["user", keys.user],
    ["ip", keys.ip],
  ] as const) {
    const limit = LIMITS[kind];
    // Failures older than the window reset the count. The lock length doubles per failure
    // beyond the limit: 1, 2, 4, 8, 16, 30 (cap) minutes.
    const [row] = await db
      .insert(schema.loginThrottle)
      .values({ key, failures: 1, lastFailureAt: sql`now()` })
      .onConflictDoUpdate({
        target: schema.loginThrottle.key,
        set: {
          failures: sql`case when ${schema.loginThrottle.lastFailureAt} < now() - make_interval(secs => ${WINDOW_MS / 1000}) then 1 else ${schema.loginThrottle.failures} + 1 end`,
          lastFailureAt: sql`now()`,
        },
      })
      .returning();
    if (row && row.failures >= limit) {
      const minutes = Math.min(MAX_LOCK_MINUTES, 2 ** (row.failures - limit));
      await db
        .update(schema.loginThrottle)
        .set({ lockedUntil: sql`now() + make_interval(mins => ${minutes})` })
        .where(sql`${schema.loginThrottle.key} = ${key}`);
      locked = true;
    }
  }
  return locked;
}

/** A successful login clears the username's counter (the IP counter decays on its own). */
export async function clearFailures(keys: { user: string }): Promise<void> {
  await getDb().delete(schema.loginThrottle).where(inArray(schema.loginThrottle.key, [keys.user]));
}
