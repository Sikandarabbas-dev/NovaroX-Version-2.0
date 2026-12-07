import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Mail, Phone } from "lucide-react";
import { requirePermission } from "@/lib/auth/dal";
import { withDbTimeout } from "@/lib/db";
import { getInquiry } from "@/lib/inquiries";
import { SOURCE_LABELS, STATUS_LABELS, STATUS_TONES } from "@/lib/inquiry-status";
import { formatDateTime } from "@/lib/admin/time";
import { DeleteInquiry, NoteForm, StatusControl } from "@/components/admin/inquiries/inquiry-controls";

export const metadata: Metadata = { title: "Inquiry" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const DETAIL_LABELS: Record<string, string> = {
  preferredDays: "Preferred days",
  preferredTimes: "Preferred times",
  requestedTime: "Requested time (visitor)",
  novaroxTime: "Requested time (NovaroX)",
  timezone: "Time zone",
  slotStart: "Slot start (UTC)",
  slotEnd: "Slot end (UTC)",
};

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  if (value === "" || value === null || value === undefined) return null;
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-4">
      <dt className="text-[12.5px] font-semibold text-[var(--adm-faint)]">{label}</dt>
      <dd className="min-w-0 break-words text-[14px] text-white">{value}</dd>
    </div>
  );
}

export default async function InquiryPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("inquiries.manage");
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const inq = await withDbTimeout(getInquiry(id), "this inquiry");
  if (!inq) notFound();

  const phoneDigits = inq.phone.replace(/[^\d+]/g, "");
  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/inquiries" className="inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--adm-muted)] hover:text-white">
          <ChevronLeft size={15} aria-hidden="true" /> Inquiries
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-[clamp(1.5rem,2.6vw,2rem)] font-bold tracking-[-0.02em] text-white">{inq.name}</h1>
          <span className={`adm-chip ${STATUS_TONES[inq.status]}`}>{STATUS_LABELS[inq.status]}</span>
        </div>
        <p className="mt-1 text-[13px] text-[var(--adm-muted)]">
          {SOURCE_LABELS[inq.source]} · received {formatDateTime(inq.createdAt)} (Pakistan time)
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-6">
          <section className="adm-card p-5 sm:p-6" aria-labelledby="inq-details">
            <h2 id="inq-details" className="text-[15px] font-semibold text-white">
              Details
            </h2>
            <dl className="mt-2 divide-y divide-[var(--adm-line)]">
              <Row label="Email" value={<a className="underline decoration-white/30 underline-offset-2 hover:decoration-white" href={`mailto:${inq.email}`}>{inq.email}</a>} />
              <Row label="Phone" value={inq.phone} />
              <Row label="Company" value={inq.company} />
              <Row label="Country" value={inq.country} />
              <Row label="Services" value={inq.services.join(", ")} />
              <Row label="Budget" value={inq.budget} />
              <Row label="Timeline" value={inq.timeline} />
              {Object.entries(inq.details).map(([k, v]) => (
                <Row key={k} label={DETAIL_LABELS[k] ?? k} value={v} />
              ))}
            </dl>
          </section>

          <section className="adm-card p-5 sm:p-6" aria-labelledby="inq-message">
            <h2 id="inq-message" className="text-[15px] font-semibold text-white">
              {inq.source === "call_request" ? "What they'd like to discuss" : "Message"}
            </h2>
            <p className="mt-3 whitespace-pre-wrap break-words text-[14px] leading-relaxed text-[var(--adm-muted)]">{inq.message || "—"}</p>
          </section>

          <section className="adm-card p-5 sm:p-6" aria-labelledby="inq-notes">
            <h2 id="inq-notes" className="text-[15px] font-semibold text-white">
              Notes
            </h2>
            <p className="mt-1 text-[13px] text-[var(--adm-muted)]">Private follow-up notes. Visitors never see them.</p>
            {inq.notes.length ? (
              <ol className="mt-4 space-y-3">
                {[...inq.notes].reverse().map((n, i) => (
                  <li key={i} className="rounded-xl border border-[var(--adm-line)] p-3">
                    <p className="whitespace-pre-wrap break-words text-[13.5px] text-white">{n.text}</p>
                    <p className="mt-1.5 text-[12px] text-[var(--adm-faint)]">
                      {n.by} · {formatDateTime(new Date(n.at))}
                    </p>
                  </li>
                ))}
              </ol>
            ) : null}
            <div className="mt-4">
              <NoteForm id={inq.id} />
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="adm-card space-y-4 p-5 sm:p-6" aria-label="Follow-up">
            <StatusControl id={inq.id} status={inq.status} />
            <div className="flex flex-wrap gap-2">
              <a href={`mailto:${inq.email}?subject=${encodeURIComponent("Your inquiry to NovaroX")}`} className="adm-btn adm-btn-primary">
                <Mail size={15} aria-hidden="true" /> Reply by email
              </a>
              {phoneDigits.length >= 6 ? (
                <a href={`tel:${phoneDigits}`} className="adm-btn adm-btn-ghost">
                  <Phone size={15} aria-hidden="true" /> Call
                </a>
              ) : null}
            </div>
          </section>
          <section className="adm-card p-5 sm:p-6" aria-label="Delete">
            <p className="mb-3 text-[12.5px] text-[var(--adm-muted)]">Delete an inquiry when the person asks you to remove their data, or when it is spam you don&rsquo;t want to keep.</p>
            <DeleteInquiry id={inq.id} />
          </section>
        </aside>
      </div>
    </div>
  );
}
