"use client";

import { useEffect, useRef, useState } from "react";
import { publishDueAction } from "@/app/admin/content-actions";

/**
 * Rendered by the dashboard only when a scheduled item is overdue (for example, the external
 * scheduler isn't set up yet). Publishes what is due once, then the dashboard re-renders.
 */
export function DuePublisher() {
  const started = useRef(false);
  const [message, setMessage] = useState("Publishing scheduled content that is due…");
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    publishDueAction().then(
      (res) => setMessage(res.ok ? `Published ${res.published} scheduled item${res.published === 1 ? "" : "s"} that were due.` : res.error),
      () => setMessage("Couldn't publish the overdue items. The scheduler will retry."),
    );
  }, []);
  return (
    <p role="status" className="text-[12.5px] text-[#fde68a]">
      {message}
    </p>
  );
}
