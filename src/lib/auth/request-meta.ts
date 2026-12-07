import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";

// Client IP as reported by the platform (Vercel sets x-forwarded-for / x-real-ip itself and
// overwrites client-supplied values). Only a hash is ever stored.
export async function getRequestMeta() {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || h.get("x-real-ip") || "unknown";
  const userAgent = (h.get("user-agent") ?? "").slice(0, 300);
  return { ip, ipHash: hashIp(ip), userAgent };
}

export function hashIp(ip: string) {
  return createHash("sha256").update(`novarox-cms:${ip}`).digest("hex").slice(0, 32);
}
