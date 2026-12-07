import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, History, KeyRound, ShieldX, UserPlus } from "lucide-react";
import { requirePermission } from "@/lib/auth/dal";
import { withDbTimeout } from "@/lib/db";
import { can, OWNER_ONLY, ROLE_LABELS } from "@/lib/auth/roles";
import { getContentQueue, getDashboardData, getRecentActivity, parseRange, RANGES } from "@/lib/admin/dashboard-data";
import { editPathOf, getCollection } from "@/lib/cms/registry";
import { DuePublisher } from "@/components/admin/content/due-publisher";
import { typeMeta } from "@/lib/admin/activity-types";
import { formatDateTime, formatDayKey, formatLongDate, karachiHour } from "@/lib/admin/time";
import { PageHeader } from "@/components/admin/page-header";
import { MetricCard } from "@/components/admin/metric-card";
import { AreaChart, Donut, StackedBars } from "@/components/admin/charts";
import { ActivityFeed } from "@/components/admin/activity-feed";

export const metadata: Metadata = { title: "Dashboard" };

function greeting(hour: number) {
  if (hour < 5) return "Working late";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function pctChange(now: number, prev: number): number | null {
  if (prev === 0) return now === 0 ? 0 : null;
  return Math.round(((now - prev) / prev) * 100);
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePermission("dashboard.view");
  const sp = await searchParams;
  const range = parseRange(sp.range);
  // Authors see only their own activity; Editors and Super Admins see everyone's.
  const scope = can(user.role, "activity.view_all") ? undefined : user.id;
  const canEdit = can(user.role, "content.edit");
  const [data, recent, queue] = await withDbTimeout(
    Promise.all([getDashboardData(range, scope), getRecentActivity(50, scope), canEdit ? getContentQueue() : null]),
    "the dashboard",
  );
  const now = new Date();
  const firstName = user.displayName.split(" ")[0];
  const rangeLabel = `last ${data.days} days`;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={formatLongDate(now)}
        title={
          <>
            {greeting(karachiHour(now))}, <span className="bg-[linear-gradient(90deg,#b4aaff,#7dd3fc)] bg-clip-text text-transparent">{firstName}</span>
          </>
        }
        description={
          <>
            Signed in as {ROLE_LABELS[user.role]}
            {user.lastLoginAt ? <> · this sign-in {formatDateTime(user.lastLoginAt)} (Pakistan time)</> : null}.
          </>
        }
        actions={
          <>
            {!OWNER_ONLY && can(user.role, "users.manage") ? (
              <Link href="/admin/users#new-user" className="adm-btn adm-btn-primary">
                <UserPlus size={16} aria-hidden="true" />
                Add user
              </Link>
            ) : null}
            <Link href="/admin/activity" className="adm-btn adm-btn-ghost">
              <History size={16} aria-hidden="true" />
              Activity log
            </Link>
            <Link href="/admin/account/password" className="adm-btn adm-btn-ghost">
              <KeyRound size={16} aria-hidden="true" />
              Change password
            </Link>
          </>
        }
      />

      {sp.notice === "credentials-updated" ? (
        <p role="status" className="flex items-center gap-2.5 rounded-xl border border-[rgb(52_211_153/0.3)] bg-[rgb(52_211_153/0.08)] px-4 py-3 text-[14px] text-[#a7f3d0]">
          <CheckCircle2 size={17} aria-hidden="true" />
          Password changed. Every other device has been signed out.
        </p>
      ) : null}
      {sp.denied ? (
        <p role="alert" className="flex items-center gap-2.5 rounded-xl border border-[rgb(248_113_113/0.3)] bg-[rgb(248_113_113/0.08)] px-4 py-3 text-[14px] text-[#fecaca]">
          <ShieldX size={17} aria-hidden="true" />
          Your role doesn&rsquo;t have access to that page.
        </p>
      ) : null}

      {/* One filter row; it scopes every number and chart below. */}
      <nav aria-label="Date range" className="flex flex-wrap items-center gap-3">
        <span className="text-[12.5px] font-semibold text-[var(--adm-faint)]">Showing</span>
        <div className="inline-flex rounded-xl border border-[var(--adm-line)] bg-white/[0.02] p-1">
          {(Object.keys(RANGES) as (keyof typeof RANGES)[]).map((key) => (
            <Link
              key={key}
              href={`/admin?range=${key}`}
              scroll={false}
              aria-current={key === range ? "true" : undefined}
              className={`rounded-lg px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
                key === range ? "bg-[rgb(139_124_255/0.2)] text-white" : "text-[var(--adm-muted)] hover:text-white"
              }`}
            >
              Last {RANGES[key]} days
            </Link>
          ))}
        </div>
        <span className="text-[12.5px] text-[var(--adm-faint)]">All counts come from the admin database and activity log.</span>
      </nav>

      <section aria-label="Key figures" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          index={0}
          label="Active team accounts"
          value={data.users.total}
          icon="users"
          accent="#8b7cff"
          detail={
            Object.entries(data.users.byRole)
              .map(([role, n]) => `${n} ${ROLE_LABELS[role as keyof typeof ROLE_LABELS] ?? role}`)
              .join(" · ") || "No active accounts"
          }
        />
        <MetricCard
          index={1}
          label="Signed-in sessions"
          value={data.activeSessions}
          icon="sessions"
          accent="#38bdf8"
          detail="Active in the last 12 hours"
        />
        <MetricCard
          index={2}
          label={scope ? "Your recorded actions" : "Recorded actions"}
          value={data.events.now}
          icon="activity"
          accent="#34d399"
          delta={{ pct: pctChange(data.events.now, data.events.prev), caption: `vs previous ${data.days} days` }}
        />
        <MetricCard
          index={3}
          label="Failed sign-ins"
          value={data.failedSignIns}
          icon="shield"
          accent="#fbbf24"
          detail={`Wrong passwords and lockouts, ${rangeLabel}`}
        />
      </section>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <section className="adm-card p-5 sm:p-6" aria-labelledby="chart-activity">
          <h2 id="chart-activity" className="text-[15px] font-semibold text-white">
            Admin activity per day
          </h2>
          <p className="mt-1 text-[13px] text-[var(--adm-muted)]">Every recorded action, {rangeLabel} (Pakistan time).</p>
          <div className="mt-5">
            <AreaChart
              seriesName="Actions"
              data={data.activityPerDay.map((d) => ({ key: d.day, label: formatDayKey(d.day), value: d.value }))}
              emptyMessage="No activity in this period yet."
            />
          </div>
        </section>

        <section className="adm-card p-5 sm:p-6" aria-labelledby="chart-types">
          <h2 id="chart-types" className="text-[15px] font-semibold text-white">
            Activity by type
          </h2>
          <p className="mt-1 text-[13px] text-[var(--adm-muted)]">Share of recorded actions, {rangeLabel}.</p>
          <div className="mt-5">
            <Donut
              totalLabel="actions"
              emptyMessage="Nothing recorded in this period yet."
              data={data.byType.map((t) => ({ key: t.type, label: typeMeta(t.type).label, value: t.value, color: typeMeta(t.type).color }))}
            />
          </div>
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <section className="adm-card p-5 sm:p-6" aria-labelledby="chart-signins">
          <h2 id="chart-signins" className="text-[15px] font-semibold text-white">
            Sign-in attempts
          </h2>
          <p className="mt-1 mb-4 text-[13px] text-[var(--adm-muted)]">Successful and failed sign-ins per day, {rangeLabel}.</p>
          <StackedBars
            title="Sign-in attempts"
            emptyMessage="No sign-in attempts in this period."
            series={[
              { key: "ok", label: "Successful", color: "var(--series-1)" },
              { key: "failed", label: "Failed", color: "var(--series-2)" },
            ]}
            data={data.signInsPerDay.map((d) => ({
              key: d.day,
              label: formatDayKey(d.day),
              values: { ok: d.ok, failed: d.failed },
            }))}
          />
        </section>

        <section className="adm-card p-5 sm:p-6" aria-labelledby="feed-title">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 id="feed-title" className="text-[15px] font-semibold text-white">
              Live activity
            </h2>
            <span className="flex items-center gap-2 text-[12px] text-[var(--adm-muted)]">
              <span className="adm-live-dot" aria-hidden="true" />
              Updates every 30 s
            </span>
          </div>
          <ActivityFeed
            items={recent.map((r) => ({ id: r.id, at: r.at.toISOString(), action: r.action, summary: r.summary, actorName: r.actorName }))}
          />
        </section>
      </div>

      {queue ? (
        <section className="adm-card p-5 sm:p-6" aria-labelledby="queue-title">
          <h2 id="queue-title" className="text-[15px] font-semibold text-white">
            Waiting to go live
          </h2>
          <p className="mt-1 text-[13px] text-[var(--adm-muted)]">Content with unpublished changes or a scheduled publish time (Pakistan time).</p>
          {queue.overdue > 0 && can(user.role, "content.publish") ? (
            <div className="mt-3">
              <DuePublisher />
            </div>
          ) : null}
          {queue.items.length === 0 ? (
            <p className="mt-5 rounded-xl border border-dashed border-[var(--adm-line-strong)] p-6 text-center text-[13px] text-[var(--adm-muted)]">
              Everything is published. Drafts and scheduled changes will appear here.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-[var(--adm-line)]">
              {queue.items.map((item) => {
                const def = getCollection(item.collection);
                return (
                  <li key={item.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <Link href={def ? editPathOf(def, item.slug) : "/admin"} className="font-semibold text-white hover:underline">
                        {item.title}
                      </Link>
                      <p className="text-[12.5px] text-[var(--adm-muted)]">
                        {def?.label ?? item.collection} · last change {formatDateTime(item.updatedAt)}
                      </p>
                    </div>
                    {item.scheduledAt ? (
                      <span className="adm-chip shrink-0 border-[rgb(251_191_36/0.35)] text-[#fde68a]">Goes live {formatDateTime(item.scheduledAt)}</span>
                    ) : (
                      <span className="adm-chip shrink-0 border-[rgb(139_124_255/0.45)] text-[#c4bcff]">● Unpublished changes</span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      ) : null}
    </div>
  );
}
