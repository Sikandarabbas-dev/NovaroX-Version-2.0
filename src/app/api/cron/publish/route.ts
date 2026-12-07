import { timingSafeEqual, createHash } from "node:crypto";
import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import { publishDue } from "@/lib/cms/engine";
import { tagsForPublish } from "@/lib/cms/registry";
import { forgetSlugs } from "@/lib/cms/known-slugs";

// Publishes everything whose scheduled time has passed. Called by:
// - an external scheduler every 5 minutes (cron-job.org or GitHub Actions; see docs/cms.md),
// - Vercel Cron once a day as a backstop (vercel.json; Hobby allows daily crons only).
// Both send `Authorization: Bearer <CRON_SECRET>` (Vercel Cron adds it automatically when
// CRON_SECRET is set). Without CRON_SECRET the endpoint is disabled rather than open.

function authorized(header: string | null, secret: string) {
  const digest = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(digest(header ?? ""), digest(`Bearer ${secret}`));
}

async function run(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 16) {
    return Response.json({ ok: false, error: "CRON_SECRET is not configured." }, { status: 503 });
  }
  if (!authorized(request.headers.get("authorization"), secret)) {
    return Response.json({ ok: false, error: "Unauthorized." }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return Response.json({ ok: false, error: "DATABASE_URL is not configured." }, { status: 503 });
  }

  const published = await publishDue(new Date());
  const tags = new Set(published.flatMap((p) => tagsForPublish(p.collection, p.slug)));
  // expire: 0 — the next visitor gets the new version, never the old one.
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  // A newly live article must stop 404ing at once (the proxy's published-slug list).
  for (const collection of new Set(published.map((p) => p.collection))) forgetSlugs(collection);

  return Response.json(
    { ok: true, published: published.length, items: published.map((p) => `${p.collection}/${p.slug}`) },
    { headers: { "Cache-Control": "no-store" } },
  );
}

// Vercel Cron sends GET; external schedulers may use either.
export const GET = run;
export const POST = run;
