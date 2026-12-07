import "server-only";
import { and, count, desc, eq, gt, gte, inArray, isNotNull, isNull, lt, lte, or, sql, type SQL } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { ADMIN_TZ, lastDayKeys } from "./time";

// Every number on the dashboard comes from these queries over real rows (users, sessions and
// the activity log). Nothing is estimated, sampled or invented; an empty database shows zeros
// and empty states.

export const RANGES = { "7d": 7, "30d": 30, "90d": 90 } as const;
export type RangeKey = keyof typeof RANGES;

export function parseRange(value: string | string[] | undefined): RangeKey {
  return typeof value === "string" && value in RANGES ? (value as RangeKey) : "30d";
}

const a = schema.activityLog;
// The zone is a constant inlined as a literal: as a bind parameter, the SELECT and GROUP BY
// copies would be different expressions to Postgres.
const dayExpr = sql<string>`to_char((${a.at} at time zone ${sql.raw(`'${ADMIN_TZ}'`)})::date, 'YYYY-MM-DD')`;
const typeExpr = sql<string>`split_part(${a.action}, '.', 1)`;

export async function getDashboardData(range: RangeKey, scopeUserId?: string) {
  const db = getDb();
  const days = RANGES[range];
  const now = new Date();
  const dayKeys = lastDayKeys(days, now);
  // Start of the first Karachi day in the range (Karachi is a fixed UTC+5).
  const since = new Date(`${dayKeys[0]}T00:00:00+05:00`);
  const prevSince = new Date(since.getTime() - days * 86400000);
  const scope: SQL | undefined = scopeUserId ? eq(a.userId, scopeUserId) : undefined;

  const [
    usersByRole,
    activeSessions,
    [{ value: eventsNow }],
    [{ value: eventsPrev }],
    [{ value: failedNow }],
    perDay,
    signInsPerDay,
    byType,
  ] = await Promise.all([
    db
      .select({ role: schema.users.role, value: count() })
      .from(schema.users)
      .where(isNull(schema.users.disabledAt))
      .groupBy(schema.users.role),
    db
      .select({ value: count() })
      .from(schema.sessions)
      .where(
        and(
          gt(schema.sessions.expiresAt, now),
          gt(schema.sessions.lastSeenAt, new Date(now.getTime() - 12 * 3600000)),
        ),
      ),
    db.select({ value: count() }).from(a).where(and(gte(a.at, since), scope)),
    db.select({ value: count() }).from(a).where(and(gte(a.at, prevSince), lt(a.at, since), scope)),
    db
      .select({ value: count() })
      .from(a)
      .where(and(gte(a.at, since), inArray(a.action, ["auth.login_failed", "auth.lockout"]), scope)),
    db
      .select({ day: dayExpr, value: count() })
      .from(a)
      .where(and(gte(a.at, since), scope))
      .groupBy(dayExpr),
    db
      .select({ day: dayExpr, action: a.action, value: count() })
      .from(a)
      .where(and(gte(a.at, since), inArray(a.action, ["auth.login", "auth.login_failed"]), scope))
      .groupBy(dayExpr, a.action),
    db
      .select({ type: typeExpr, value: count() })
      .from(a)
      .where(and(gte(a.at, since), scope))
      .groupBy(typeExpr)
      .orderBy(desc(count())),
  ]);

  const perDayMap = new Map(perDay.map((r) => [r.day, r.value]));
  const signIns = new Map<string, { ok: number; failed: number }>();
  for (const r of signInsPerDay) {
    const entry = signIns.get(r.day) ?? { ok: 0, failed: 0 };
    if (r.action === "auth.login") entry.ok += r.value;
    else entry.failed += r.value;
    signIns.set(r.day, entry);
  }

  return {
    range,
    days,
    users: {
      total: usersByRole.reduce((s, r) => s + r.value, 0),
      byRole: Object.fromEntries(usersByRole.map((r) => [r.role, r.value])) as Record<string, number>,
    },
    activeSessions: activeSessions[0]?.value ?? 0,
    events: { now: eventsNow, prev: eventsPrev },
    failedSignIns: failedNow,
    activityPerDay: dayKeys.map((day) => ({ day, value: perDayMap.get(day) ?? 0 })),
    signInsPerDay: dayKeys.map((day) => ({ day, ...(signIns.get(day) ?? { ok: 0, failed: 0 }) })),
    byType: byType.map((r) => ({ type: r.type, value: r.value })),
  };
}

export type DashboardData = Awaited<ReturnType<typeof getDashboardData>>;

export async function getRecentActivity(limit: number, scopeUserId?: string) {
  return getDb()
    .select({
      id: a.id,
      at: a.at,
      action: a.action,
      summary: a.summary,
      actorName: a.actorName,
    })
    .from(a)
    .where(scopeUserId ? eq(a.userId, scopeUserId) : undefined)
    .orderBy(desc(a.at))
    .limit(limit);
}

export type RecentActivity = Awaited<ReturnType<typeof getRecentActivity>>;

/** Content waiting to go live: items with unpublished changes or a scheduled publish. */
export async function getContentQueue(limit = 8) {
  const e = schema.entries;
  const db = getDb();
  const [items, [{ overdue }]] = await Promise.all([
    db
      .select({
        id: e.id,
        collection: e.collection,
        slug: e.slug,
        title: e.title,
        hasDraft: isNotNull(e.draftVersionId).mapWith(Boolean),
        scheduledAt: e.scheduledAt,
        updatedAt: e.updatedAt,
      })
      .from(e)
      .where(or(isNotNull(e.draftVersionId), isNotNull(e.scheduledVersionId)))
      .orderBy(sql`${e.scheduledAt} asc nulls last`, desc(e.updatedAt))
      .limit(limit),
    db
      .select({ overdue: count() })
      .from(e)
      .where(and(isNotNull(e.scheduledVersionId), lte(e.scheduledAt, new Date()))),
  ]);
  return { items, overdue };
}