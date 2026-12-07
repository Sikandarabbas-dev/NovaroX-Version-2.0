"use server";

import { updateTag } from "next/cache";
import { AuthorizationError, assertPermission } from "@/lib/auth/dal";
import { GA4_TAG } from "@/lib/analytics/reports";

// "Refresh" on the Website Analytics page: drops the cached GA4 reports so the next render asks
// Google again. Limited to once per 30 seconds (per server instance) to protect the API quota.

const MIN_INTERVAL_MS = 30_000;
const g = globalThis as unknown as { __nxGa4Refresh?: number };

export async function refreshAnalyticsAction(): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await assertPermission("analytics.view");
  } catch (error) {
    if (error instanceof AuthorizationError) return { ok: false, error: error.message };
    throw error;
  }
  const last = g.__nxGa4Refresh ?? 0;
  const wait = last + MIN_INTERVAL_MS - Date.now();
  if (wait > 0) return { ok: false, error: `Just refreshed. Try again in ${Math.ceil(wait / 1000)} s.` };
  g.__nxGa4Refresh = Date.now();
  updateTag(GA4_TAG);
  return { ok: true };
}
