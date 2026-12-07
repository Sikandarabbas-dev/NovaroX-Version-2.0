import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AlertTriangle, ExternalLink, Info, PlugZap, Radio, ShieldAlert } from "lucide-react";
import { requirePermission } from "@/lib/auth/dal";
import { gaMeasurementId, propertyUrl } from "@/lib/analytics/config";
import { getOverview, getRealtime, analyticsConfigState, type Failure } from "@/lib/analytics/reports";
import { parseRange, PRESETS, rangeQuery, todayIn, type Preset, type ResolvedRange } from "@/lib/analytics/range";
import { pctChange } from "@/lib/analytics/parse";
import { BROWSER_COLORS, CHANNEL_COLORS, DEVICE_COLORS, toSlices } from "@/lib/analytics/colors";
import { PageHeader } from "@/components/admin/page-header";
import { MetricCard } from "@/components/admin/metric-card";
import { BarList, Donut } from "@/components/admin/charts";
import { TrendCard } from "@/components/admin/analytics/trend-card";
import { AutoRefresh, RefreshButton } from "@/components/admin/analytics/refresh-button";

export const metadata: Metadata = { title: "Website Analytics" };

// Website Analytics: real Google Analytics 4 data via the GA4 Data API (server-side service
// account). Nothing here is estimated or invented: without credentials the page shows setup
// steps; on errors it says what went wrong. See docs/analytics.md.

function fmtTime(iso: string, timeZone: string) {
  const d = new Date(iso);
  try {
    return d.toLocaleString("en-GB", { timeZone, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  } catch {
    return d.toUTCString();
  }
}

/* ------------------------------------------------------------------------------------------ */
/* States                                                                                     */

const FAILURE_COPY: Record<Failure["code"], { title: string; icon: typeof AlertTriangle }> = {
  not_configured: { title: "Google Analytics isn’t connected yet", icon: PlugZap },
  invalid_config: { title: "The Google Analytics settings need fixing", icon: AlertTriangle },
  invalid_credentials: { title: "Google rejected the service account", icon: ShieldAlert },
  api_disabled: { title: "The Google Analytics Data API is turned off", icon: PlugZap },
  permission: { title: "No access to the GA4 property", icon: ShieldAlert },
  not_found: { title: "GA4 property not found", icon: AlertTriangle },
  quota: { title: "GA4 quota reached", icon: AlertTriangle },
  bad_request: { title: "Google Analytics rejected the request", icon: AlertTriangle },
  unavailable: { title: "Google Analytics is unavailable", icon: AlertTriangle },
};

function FailureCard({ failure, clientEmail }: { failure: Failure; clientEmail?: string }) {
  const copy = FAILURE_COPY[failure.code];
  const Icon = copy.icon;
  const setup = failure.code === "not_configured" || failure.code === "invalid_config";
  return (
    <section
      role={setup ? undefined : "alert"}
      className={`adm-card p-6 ${setup ? "" : "border-[rgb(248_113_113/0.35)]"}`}
      aria-labelledby="ga-state-title"
    >
      <div className="flex items-start gap-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[var(--adm-line)] bg-white/[0.03] text-[#fde68a]">
          <Icon size={19} aria-hidden="true" />
        </span>
        <div className="min-w-0 space-y-3 text-[14px] text-[var(--adm-muted)]">
          <h2 id="ga-state-title" className="text-[16px] font-semibold text-white">
            {copy.title}
          </h2>
          <p>{failure.message}</p>
          {failure.missing?.length ? (
            <p>
              Missing server environment variables:{" "}
              {failure.missing.map((m, i) => (
                <span key={m}>
                  {i ? ", " : ""}
                  <code className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[12.5px] text-white">{m}</code>
                </span>
              ))}
              .
            </p>
          ) : null}
          {failure.problems?.length ? (
            <ul className="list-disc space-y-1 pl-5">
              {failure.problems.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          ) : null}
          {failure.code === "permission" && clientEmail ? (
            <p>
              Service account to add as a Viewer:{" "}
              <code className="break-all rounded bg-white/[0.06] px-1.5 py-0.5 text-[12.5px] text-white">{clientEmail}</code>
            </p>
          ) : null}
          {setup ? (
            <ol className="list-decimal space-y-1.5 pl-5">
              <li>Create a GA4 property and a Web data stream for the website (gives the G- measurement ID).</li>
              <li>In Google Cloud, enable the Google Analytics Data API and create a service account with a JSON key.</li>
              <li>In GA4 → Admin → Property access management, add the service account’s email as a Viewer.</li>
              <li>
                Set <code className="text-white">NEXT_PUBLIC_GA_MEASUREMENT_ID</code>, <code className="text-white">GA4_PROPERTY_ID</code>,{" "}
                <code className="text-white">GA4_CLIENT_EMAIL</code> and <code className="text-white">GA4_PRIVATE_KEY</code> in{" "}
                <code className="text-white">.env.local</code> (and in Vercel), then restart the server.
              </li>
            </ol>
          ) : null}
          <p className="text-[12.5px] text-[var(--adm-faint)]">
            Step-by-step guide: <code>docs/analytics.md</code> in the project. The public website is unaffected.
          </p>
        </div>
      </div>
    </section>
  );
}

function SectionCard({ id, title, caption, children }: { id: string; title: string; caption: string; children: React.ReactNode }) {
  return (
    <section className="adm-card p-5 sm:p-6" aria-labelledby={id}>
      <h2 id={id} className="text-[15px] font-semibold text-white">
        {title}
      </h2>
      <p className="mb-4 mt-1 text-[13px] text-[var(--adm-muted)]">{caption}</p>
      {children}
    </section>
  );
}

function OverviewSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading Google Analytics data">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="adm-skeleton h-32" />
        ))}
      </div>
      <div className="adm-skeleton h-80" />
      <div className="grid gap-4 xl:grid-cols-2">
        <div className="adm-skeleton h-72" />
        <div className="adm-skeleton h-72" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Data sections (each awaits its own cached read inside Suspense)                            */

async function Overview({ range, clientEmail, propertyId }: { range: ResolvedRange; clientEmail: string; propertyId: string }) {
  const result = await getOverview(range.spec);
  if (!result.ok) return <FailureCard failure={result} clientEmail={clientEmail} />;
  const d = result.data;
  const caption = range.compareLabel;
  const channels = toSlices(d.channels, CHANNEL_COLORS, "Other channels");
  const devices = toSlices(d.devices, DEVICE_COLORS, "Other devices");
  const browsers = toSlices(d.browsers, BROWSER_COLORS, "Other browsers");
  const span = range.label.toLowerCase();

  return (
    <div className="space-y-4">
      <section aria-label="Key figures" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard index={0} label="Total users" value={d.totals.users} icon="users" accent="#8b7cff" delta={{ pct: pctChange(d.totals.users, d.previous.users), caption }} />
        <MetricCard index={1} label="New users" value={d.totals.newUsers} icon="newUsers" accent="#34d399" delta={{ pct: pctChange(d.totals.newUsers, d.previous.newUsers), caption }} />
        <MetricCard index={2} label="Sessions" value={d.totals.sessions} icon="sessions" accent="#38bdf8" delta={{ pct: pctChange(d.totals.sessions, d.previous.sessions), caption }} />
        <MetricCard index={3} label="Page views" value={d.totals.views} icon="views" accent="#fbbf24" delta={{ pct: pctChange(d.totals.views, d.previous.views), caption }} />
      </section>

      <TrendCard data={d.trend} period={range.granularity === "hour" ? "hour" : "day"} rangeLabel={range.label} />

      <div className="grid gap-4 xl:grid-cols-2">
        <SectionCard id="ga-countries" title="Top countries" caption={`Users by country, ${span}.`}>
          <BarList data={d.countries} labelHeading="Country" valueLabel="users" emptyMessage="No country data for this period." />
        </SectionCard>
        <SectionCard id="ga-cities" title="Top cities" caption={`Users by city, ${span}. GA leaves a city unknown when it can’t place it.`}>
          <BarList data={d.cities} labelHeading="City" valueLabel="users" emptyMessage="No city data for this period." />
        </SectionCard>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <SectionCard id="ga-pages" title="Top pages" caption={`Page views by page path, ${span}.`}>
          <BarList data={d.pages} labelHeading="Page" valueLabel="views" mono emptyMessage="No page views for this period." />
        </SectionCard>
        <SectionCard id="ga-landing" title="Landing pages" caption={`Where sessions started, ${span}.`}>
          <BarList data={d.landingPages} labelHeading="Landing page" valueLabel="sessions" mono emptyMessage="No sessions for this period." />
        </SectionCard>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <SectionCard id="ga-channels" title="Traffic sources" caption={`Sessions by channel, ${span}.${channels.otherNames.length ? ` Other: ${channels.otherNames.join(", ")}.` : ""}`}>
          <Donut data={channels.slices} totalLabel="sessions" emptyMessage="No sessions for this period." />
        </SectionCard>
        <SectionCard id="ga-sources" title="Top sources" caption={`Sessions by source (e.g. google, direct, a referring site), ${span}.`}>
          <BarList data={d.sources} labelHeading="Source" valueLabel="sessions" color="var(--series-3)" emptyMessage="No sessions for this period." />
        </SectionCard>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <SectionCard id="ga-devices" title="Device breakdown" caption={`Users by device category, ${span}.`}>
          <Donut data={devices.slices} totalLabel="users" emptyMessage="No device data for this period." />
        </SectionCard>
        <SectionCard id="ga-browsers" title="Browsers" caption={`Users by browser, ${span}.${browsers.otherNames.length ? ` Other: ${browsers.otherNames.slice(0, 6).join(", ")}${browsers.otherNames.length > 6 ? "…" : ""}.` : ""}`}>
          <Donut data={browsers.slices} totalLabel="users" emptyMessage="No browser data for this period." />
        </SectionCard>
      </div>

      <footer className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-[var(--adm-faint)]">
        <span>
          Data as of {fmtTime(d.fetchedAt, d.timeZone)} (property time zone: {d.timeZone}); refreshed from Google at most every 10 minutes.
        </span>
        {d.quota && (d.quota.dayRemaining !== null || d.quota.hourRemaining !== null) ? (
          <span>
            API quota left: {d.quota.hourRemaining?.toLocaleString("en-GB") ?? "–"} tokens this hour, {d.quota.dayRemaining?.toLocaleString("en-GB") ?? "–"} today.
          </span>
        ) : null}
        {d.partial ? (
          <span className="flex items-center gap-1.5">
            <Info size={13} aria-hidden="true" /> Google withheld or grouped some rows (thresholding / “(other)”), so lists may not add up to the totals.
          </span>
        ) : null}
        <a href={propertyUrl(propertyId)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-[var(--adm-muted)] hover:text-white">
          Full reports in Google Analytics <ExternalLink size={12} aria-hidden="true" />
        </a>
      </footer>
    </div>
  );
}

async function RealtimeCard({ clientEmail }: { clientEmail: string }) {
  const result = await getRealtime();
  if (!result.ok) {
    // The main section already explains configuration and access problems.
    return (
      <section className="adm-card p-5 text-[13px] text-[var(--adm-muted)]" aria-label="Realtime">
        <span className="font-semibold text-white">Realtime:</span> unavailable. {result.message}
        {result.code === "permission" ? <> (Service account: <code className="break-all">{clientEmail}</code>)</> : null}
      </section>
    );
  }
  const r = result.data;
  return (
    <section className="adm-card p-5 sm:p-6" aria-labelledby="ga-realtime-title">
      <AutoRefresh seconds={60} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <h2 id="ga-realtime-title" className="flex items-center gap-2 text-[15px] font-semibold text-white">
            <span className="adm-live-dot" aria-hidden="true" /> Realtime
          </h2>
          <p className="mt-1 text-[13px] text-[var(--adm-muted)]">Active users in the last 30 minutes.</p>
          <p className="adm-num mt-4 text-[44px] font-semibold leading-none text-white">{r.activeUsers.toLocaleString("en-GB")}</p>
          <p className="mt-3 text-[12px] text-[var(--adm-faint)]">
            {r.devices.length ? r.devices.map((x) => `${x.label} ${x.value}`).join(" · ") : "No device data right now."}
          </p>
          <p className="mt-2 flex items-center gap-1.5 text-[12px] text-[var(--adm-faint)]">
            <Radio size={12} aria-hidden="true" /> Updates about every minute.
          </p>
        </div>
        <div>
          <h3 className="mb-2 text-[13px] font-semibold text-[var(--adm-muted)]">Pages being viewed</h3>
          <BarList data={r.pages} labelHeading="Page title" valueLabel="active users" emptyMessage="Nobody on the site right now." />
        </div>
        <div>
          <h3 className="mb-2 text-[13px] font-semibold text-[var(--adm-muted)]">Where they are</h3>
          <BarList data={r.countries} labelHeading="Country" valueLabel="active users" color="var(--series-3)" emptyMessage="Nobody on the site right now." />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------------------------------ */

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requirePermission("analytics.view");
  const sp = await searchParams;
  const parsed = parseRange(sp);
  const range = parsed.range;
  const state = analyticsConfigState();
  const tracking = gaMeasurementId();
  const today = todayIn("Asia/Karachi");
  const customFrom = range.spec.kind === "custom" ? range.spec.start : "";
  const customTo = range.spec.kind === "custom" ? range.spec.end : "";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Overview"
        title="Website Analytics"
        description={
          <>
            Visitors to novaroxdigital.com from Google Analytics 4. Tracking on the public site:{" "}
            <span className={tracking ? "text-[#a7f3d0]" : "text-[#fde68a]"}>{tracking ? `on (${tracking}), after visitor consent` : "off (no measurement ID set)"}</span>.
          </>
        }
        actions={
          state.ok ? (
            <>
              <RefreshButton />
              <a href={propertyUrl(state.propertyId)} target="_blank" rel="noopener noreferrer" className="adm-btn adm-btn-ghost">
                <ExternalLink size={16} aria-hidden="true" />
                Open in Google Analytics
              </a>
            </>
          ) : undefined
        }
      />

      {state.ok ? (
        <>
          {/* One filter row; it scopes every number and chart below (realtime is always "now"). */}
          <nav aria-label="Date range" className="flex flex-wrap items-center gap-3">
            <span className="text-[12.5px] font-semibold text-[var(--adm-faint)]">Showing</span>
            <div className="inline-flex flex-wrap rounded-xl border border-[var(--adm-line)] bg-white/[0.02] p-1">
              {(Object.keys(PRESETS) as Preset[]).map((key) => {
                const current = range.spec.kind === "preset" && range.spec.preset === key;
                return (
                  <Link
                    key={key}
                    href={`/admin/analytics?${rangeQuery({ kind: "preset", preset: key })}`}
                    scroll={false}
                    aria-current={current ? "true" : undefined}
                    className={`rounded-lg px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
                      current ? "bg-[rgb(139_124_255/0.2)] text-white" : "text-[var(--adm-muted)] hover:text-white"
                    }`}
                  >
                    {key === "today" ? "Today" : `Last ${PRESETS[key].label}`}
                  </Link>
                );
              })}
            </div>
            <form method="get" action="/admin/analytics" className="flex flex-wrap items-center gap-2" aria-label="Custom range">
              <input type="hidden" name="range" value="custom" />
              <label className="sr-only" htmlFor="ga-from">
                Start date
              </label>
              <input id="ga-from" type="date" name="from" required max={today} defaultValue={customFrom} className="adm-input h-9 w-auto py-1 text-[13px]" />
              <span className="text-[12.5px] text-[var(--adm-faint)]" aria-hidden="true">
                to
              </span>
              <label className="sr-only" htmlFor="ga-to">
                End date
              </label>
              <input id="ga-to" type="date" name="to" required max={today} defaultValue={customTo} className="adm-input h-9 w-auto py-1 text-[13px]" />
              <button
                type="submit"
                aria-current={range.spec.kind === "custom" ? "true" : undefined}
                className={`adm-btn h-9 py-1 text-[13px] ${range.spec.kind === "custom" ? "adm-btn-primary" : "adm-btn-ghost"}`}
              >
                Apply
              </button>
            </form>
          </nav>
          {!parsed.ok ? (
            <p role="alert" className="flex items-center gap-2.5 rounded-xl border border-[rgb(251_191_36/0.3)] bg-[rgb(251_191_36/0.08)] px-4 py-3 text-[14px] text-[#fde68a]">
              <AlertTriangle size={17} aria-hidden="true" />
              {parsed.error} Showing the last 7 days instead.
            </p>
          ) : null}

          <Suspense fallback={<div className="adm-skeleton h-44" aria-busy="true" aria-label="Loading realtime data" />}>
            <RealtimeCard clientEmail={state.clientEmail} />
          </Suspense>
          <Suspense key={rangeQuery(range.spec)} fallback={<OverviewSkeleton />}>
            <Overview range={range} clientEmail={state.clientEmail} propertyId={state.propertyId} />
          </Suspense>
        </>
      ) : (
        <FailureCard failure={state} />
      )}
    </div>
  );
}
