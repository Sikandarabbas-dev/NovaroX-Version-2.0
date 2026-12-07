import type { Metadata } from "next";
import Link from "next/link";
import { and, asc, desc, eq, gte, lt, sql, type SQL } from "drizzle-orm";
import { ChevronRight, Filter } from "lucide-react";
import { getDb, schema } from "@/lib/db";
import { requireUser } from "@/lib/auth/dal";
import { can } from "@/lib/auth/roles";
import { ACTIVITY_TYPES, activityTypeOf, typeMeta } from "@/lib/admin/activity-types";
import { formatDateTime } from "@/lib/admin/time";
import { PageHeader } from "@/components/admin/page-header";

export const metadata: Metadata = { title: "Activity log" };

const PAGE_SIZE = 50;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");

export default async function ActivityPage({ searchParams }: { searchParams: Promise<SP> }) {
  const user = await requireUser();
  const viewAll = can(user.role, "activity.view_all");
  const sp = await searchParams;

  const type = one(sp.type);
  const actor = viewAll ? one(sp.actor) : user.id;
  const from = DAY.test(one(sp.from)) ? one(sp.from) : "";
  const to = DAY.test(one(sp.to)) ? one(sp.to) : "";
  const before = one(sp.before);
  const beforeDate = before && !Number.isNaN(Date.parse(before)) ? new Date(before) : null;

  const a = schema.activityLog;
  const where: (SQL | undefined)[] = [
    type ? sql`split_part(${a.action}, '.', 1) = ${type}` : undefined,
    actor && /^[0-9a-f-]{36}$/.test(actor) ? eq(a.userId, actor) : undefined,
    // Dates are Pakistan days (UTC+5).
    from ? gte(a.at, new Date(`${from}T00:00:00+05:00`)) : undefined,
    to ? lt(a.at, new Date(new Date(`${to}T00:00:00+05:00`).getTime() + 86400000)) : undefined,
    beforeDate ? lt(a.at, beforeDate) : undefined,
  ];

  const db = getDb();
  const [rows, people, types] = await Promise.all([
    db
      .select()
      .from(a)
      .where(and(...where))
      .orderBy(desc(a.at))
      .limit(PAGE_SIZE + 1),
    viewAll
      ? db.select({ id: schema.users.id, name: schema.users.displayName }).from(schema.users).orderBy(asc(schema.users.displayName))
      : Promise.resolve([]),
    db
      .selectDistinct({ type: sql<string>`split_part(${a.action}, '.', 1)` })
      .from(a)
      .where(viewAll ? undefined : eq(a.userId, user.id)),
  ]);

  const hasMore = rows.length > PAGE_SIZE;
  const shown = rows.slice(0, PAGE_SIZE);
  const typeOptions = Array.from(new Set([...Object.keys(ACTIVITY_TYPES), ...types.map((t) => t.type)]));
  const filtered = Boolean(type || (viewAll && actor) || from || to);

  const nextParams = new URLSearchParams();
  if (type) nextParams.set("type", type);
  if (viewAll && actor) nextParams.set("actor", actor);
  if (from) nextParams.set("from", from);
  if (to) nextParams.set("to", to);
  const last = shown.at(-1);
  if (last) nextParams.set("before", last.at.toISOString());

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administration"
        title="Activity log"
        description={
          viewAll
            ? "Every sign-in, account change and admin action, newest first. The log is append-only: nothing here can be edited or deleted from the admin."
            : "Your own sign-ins and actions, newest first."
        }
      />

      <form method="get" className="adm-card flex flex-wrap items-end gap-3 p-4" aria-label="Filter the activity log">
        <div className="min-w-[180px] flex-1 sm:flex-none">
          <label htmlFor="f-type" className="adm-label">
            Type
          </label>
          <select id="f-type" name="type" defaultValue={type} className="adm-input py-2">
            <option value="">All types</option>
            {typeOptions.map((t) => (
              <option key={t} value={t}>
                {typeMeta(t).label}
              </option>
            ))}
          </select>
        </div>
        {viewAll ? (
          <div className="min-w-[180px] flex-1 sm:flex-none">
            <label htmlFor="f-actor" className="adm-label">
              Person
            </label>
            <select id="f-actor" name="actor" defaultValue={actor} className="adm-input py-2">
              <option value="">Everyone</option>
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        ) : null}
        <div>
          <label htmlFor="f-from" className="adm-label">
            From
          </label>
          <input id="f-from" type="date" name="from" defaultValue={from} className="adm-input py-2" />
        </div>
        <div>
          <label htmlFor="f-to" className="adm-label">
            To
          </label>
          <input id="f-to" type="date" name="to" defaultValue={to} className="adm-input py-2" />
        </div>
        <button type="submit" className="adm-btn adm-btn-primary py-2.5">
          <Filter size={15} aria-hidden="true" />
          Apply
        </button>
        {filtered || beforeDate ? (
          <Link href="/admin/activity" className="adm-btn adm-btn-ghost py-2.5">
            Clear
          </Link>
        ) : null}
      </form>

      <div className="adm-card overflow-hidden">
        {shown.length === 0 ? (
          <p className="px-6 py-14 text-center text-[14px] text-[var(--adm-muted)]">
            {filtered ? "Nothing matches these filters." : "No activity recorded yet."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="adm-table min-w-[720px]">
              <caption className="sr-only">Activity log entries, newest first</caption>
              <thead>
                <tr>
                  <th scope="col" className="w-[170px]">
                    When (PKT)
                  </th>
                  <th scope="col" className="w-[190px]">
                    Type
                  </th>
                  <th scope="col">What happened</th>
                  <th scope="col" className="w-[160px]">
                    By
                  </th>
                </tr>
              </thead>
              <tbody>
                {shown.map((r) => {
                  const meta = typeMeta(activityTypeOf(r.action));
                  return (
                    <tr key={r.id}>
                      <td className="adm-num whitespace-nowrap text-[13px] text-[var(--adm-muted)]">
                        <time dateTime={r.at.toISOString()}>{formatDateTime(r.at)}</time>
                      </td>
                      <td>
                        <span className="inline-flex items-center gap-2 text-[13px] text-[var(--adm-muted)]">
                          <span aria-hidden="true" className="size-2 rounded-full" style={{ background: meta.color }} />
                          {meta.label}
                        </span>
                      </td>
                      <td className="text-[13.5px]">
                        {r.summary}
                        <span className="ml-2 font-mono text-[11px] text-[var(--adm-faint)]">{r.action}</span>
                      </td>
                      <td className="text-[13px] text-[var(--adm-muted)]">{r.actorName ?? "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {hasMore ? (
        <div className="flex justify-end">
          <Link href={`/admin/activity?${nextParams.toString()}`} className="adm-btn adm-btn-ghost">
            Older entries
            <ChevronRight size={15} aria-hidden="true" />
          </Link>
        </div>
      ) : null}
    </div>
  );
}
