"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCw } from "lucide-react";

// Error boundary for every admin page: a failed or timed-out load shows this card (inside the
// admin shell) instead of a blank screen. Details stay in the server log; in production Next.js
// replaces server error messages with a generic one plus a digest to find the log entry.

export default function AdminError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const e = error as { message?: string; digest?: string } | undefined;
  const timedOut = e?.message?.includes("didn't answer in time");

  return (
    <section role="alert" className="adm-card mx-auto mt-6 max-w-2xl border-[rgb(248_113_113/0.35)] p-6">
      <div className="flex items-start gap-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[var(--adm-line)] bg-white/[0.03] text-[#fca5a5]">
          <AlertTriangle size={19} aria-hidden="true" />
        </span>
        <div className="min-w-0 space-y-3 text-[14px] text-[var(--adm-muted)]">
          <h1 className="text-[17px] font-semibold text-white">This page couldn&rsquo;t load</h1>
          <p>
            {timedOut
              ? e?.message
              : "Something went wrong while loading this admin page. Your content is safe; nothing was changed."}
          </p>
          {e?.digest ? (
            <p className="text-[12.5px] text-[var(--adm-faint)]">
              Error reference: <code className="text-[var(--adm-muted)]">{e.digest}</code> (in the server log).
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2.5 pt-1">
            <button type="button" onClick={() => retry()} className="adm-btn adm-btn-primary">
              <RotateCw size={16} aria-hidden="true" />
              Try again
            </button>
            <Link href="/admin/activity" className="adm-btn adm-btn-ghost">
              Activity log
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
