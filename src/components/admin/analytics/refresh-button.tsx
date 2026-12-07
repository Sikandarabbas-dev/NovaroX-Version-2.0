"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { refreshAnalyticsAction } from "@/app/admin/analytics-actions";

/** Drops the cached GA4 reports and re-renders the page with fresh data. */
export function RefreshButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  return (
    <div className="relative">
      <span role="status" className="absolute right-0 top-full mt-1.5 whitespace-nowrap text-[12px] text-[var(--adm-muted)]">
        {message}
      </span>
      <button
        type="button"
        className="adm-btn adm-btn-ghost"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            setMessage(null);
            const res = await refreshAnalyticsAction();
            if (!res.ok) setMessage(res.error);
            router.refresh();
          })
        }
      >
        <RefreshCw size={16} aria-hidden="true" className={pending ? "animate-spin" : ""} />
        {pending ? "Refreshing…" : "Refresh"}
      </button>
    </div>
  );
}

/** Re-renders the page every `seconds` while the tab is visible (for the realtime card). */
export function AutoRefresh({ seconds }: { seconds: number }) {
  const router = useRouter();
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, seconds * 1000);
    return () => window.clearInterval(id);
  }, [router, seconds]);
  return null;
}
