import "server-only";
import { and, count, desc, eq, gte, ilike, or, sql, type SQL } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "@/lib/db";
import type { InquiryNote, InquiryRow } from "@/lib/db/schema";

// Contact inquiries: validation of what the public forms send, storage, and the queries behind
// the admin inbox. Free text is stored as plain text and only ever rendered as text.

import { INQUIRY_STATUSES, type InquiryStatus } from "./inquiry-status";
export { INQUIRY_STATUSES, STATUS_LABELS, type InquiryStatus } from "./inquiry-status";

/** Max inquiries one IP (hash) may submit in the window before further ones are dropped. */
export const RATE_LIMIT = { max: 5, windowMinutes: 10 };

// The forms send "Not provided" / "Not specified" for empty optional fields (for the email);
// those are stored as empty strings.
const optional = (max: number) =>
  z
    .string()
    .max(max)
    .optional()
    .transform((s) => {
      const t = (s ?? "").trim();
      return /^not (provided|specified)$/i.test(t) ? "" : t;
    });

export const inquiryInput = z.object({
  source: z.enum(["contact_form", "call_request"]).default("contact_form"),
  name: z.string().trim().min(1).max(120),
  email: z.email().max(200),
  phone: optional(60),
  company: optional(160),
  country: optional(80),
  /** Comma-separated in the form payload. */
  services: optional(600).transform((s) =>
    s
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean)
      .slice(0, 12),
  ),
  budget: optional(80),
  timeline: optional(80),
  message: optional(5000),
  details: z.record(z.string().max(40), z.string().max(600)).optional().default({}),
});
export type InquiryInput = z.output<typeof inquiryInput>;

/** Number of inquiries from this IP hash inside the rate-limit window. */
export async function recentFromIp(ipHash: string) {
  const since = new Date(Date.now() - RATE_LIMIT.windowMinutes * 60_000);
  const [{ n }] = await getDb()
    .select({ n: count() })
    .from(schema.inquiries)
    .where(and(eq(schema.inquiries.ipHash, ipHash), gte(schema.inquiries.createdAt, since)));
  return n;
}

/** A call request asked for a slot that another stored request already holds. */
export class SlotTakenError extends Error {
  constructor() {
    super("slot taken");
    this.name = "SlotTakenError";
  }
}

// A requested call slot stays taken unless the inquiry is marked lost or spam in the admin inbox.
const holdsSlot = sql`${schema.inquiries.source} = 'call_request' and ${schema.inquiries.status} not in ('lost', 'spam')`;

/** Start times (ISO, UTC) of call slots that are already requested, from `since` on. */
export async function takenSlots(since: Date) {
  const slot = sql<string>`${schema.inquiries.details} ->> 'slotStart'`;
  const rows = await getDb()
    .select({ slot })
    .from(schema.inquiries)
    .where(and(holdsSlot, sql`${slot} >= ${since.toISOString()}`));
  return rows.map((r) => r.slot).filter(Boolean);
}

/**
 * Stores a submission and returns its id once the database has committed it. A call request with
 * a `slotStart` is stored only if no other request holds that slot: a transaction-scoped advisory
 * lock per slot makes the check and the insert atomic, so two visitors can't take the same slot.
 */
export async function storeInquiry(input: InquiryInput, ipHash: string | null) {
  const slotStart = input.source === "call_request" ? input.details.slotStart : undefined;
  if (!slotStart) return insertInquiry(getDb(), input, ipHash);
  return getDb().transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${`nx-call-slot:${slotStart}`}))`);
    const [taken] = await tx
      .select({ id: schema.inquiries.id })
      .from(schema.inquiries)
      .where(and(holdsSlot, sql`${schema.inquiries.details} ->> 'slotStart' = ${slotStart}`))
      .limit(1);
    if (taken) throw new SlotTakenError();
    return insertInquiry(tx, input, ipHash);
  });
}

type Writer = Pick<ReturnType<typeof getDb>, "insert">;

async function insertInquiry(db: Writer, input: InquiryInput, ipHash: string | null) {
  const [row] = await db
    .insert(schema.inquiries)
    .values({
      source: input.source,
      name: input.name,
      email: input.email,
      phone: input.phone,
      company: input.company,
      country: input.country,
      services: input.services,
      budget: input.budget,
      timeline: input.timeline,
      message: input.message,
      details: Object.fromEntries(Object.entries(input.details).slice(0, 12)),
      ipHash,
    })
    .returning({ id: schema.inquiries.id });
  return row.id;
}

/* ------------------------------------------------------------------------------------------ */
/* Admin queries                                                                               */

export type InquiryFilter = { status?: InquiryStatus | "all" | "open"; q?: string; page?: number };
export const PAGE_SIZE = 25;

function whereOf(f: InquiryFilter): SQL | undefined {
  const i = schema.inquiries;
  const parts: (SQL | undefined)[] = [];
  if (f.status === "open") parts.push(sql`${i.status} in ('new','contacted','qualified')`);
  else if (f.status && f.status !== "all") parts.push(eq(i.status, f.status));
  const q = f.q?.trim().slice(0, 80);
  if (q) {
    const p = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    parts.push(or(ilike(i.name, p), ilike(i.email, p), ilike(i.company, p), ilike(i.message, p)));
  }
  const defined = parts.filter(Boolean) as SQL[];
  return defined.length ? and(...defined) : undefined;
}

export async function listInquiries(f: InquiryFilter) {
  const i = schema.inquiries;
  const page = Math.max(1, Math.min(1000, f.page ?? 1));
  const db = getDb();
  const rows = await db
    .select({
      id: i.id,
      createdAt: i.createdAt,
      source: i.source,
      name: i.name,
      email: i.email,
      company: i.company,
      services: i.services,
      status: i.status,
      message: i.message,
    })
    .from(i)
    .where(whereOf(f))
    .orderBy(desc(i.createdAt))
    .limit(PAGE_SIZE + 1)
    .offset((page - 1) * PAGE_SIZE);
  return { rows: rows.slice(0, PAGE_SIZE), more: rows.length > PAGE_SIZE, page };
}

export async function inquiryCounts() {
  const i = schema.inquiries;
  const rows = await getDb().select({ status: i.status, n: count() }).from(i).groupBy(i.status);
  const by = Object.fromEntries(INQUIRY_STATUSES.map((s) => [s, 0])) as Record<InquiryStatus, number>;
  for (const r of rows) by[r.status] = r.n;
  const all = Object.values(by).reduce((a, b) => a + b, 0);
  return { by, all, open: by.new + by.contacted + by.qualified };
}

export async function getInquiry(id: string): Promise<InquiryRow | null> {
  const [row] = await getDb().select().from(schema.inquiries).where(eq(schema.inquiries.id, id)).limit(1);
  return row ?? null;
}

export async function setInquiryStatus(id: string, status: InquiryStatus) {
  const [row] = await getDb()
    .update(schema.inquiries)
    .set({ status, updatedAt: new Date() })
    .where(eq(schema.inquiries.id, id))
    .returning({ id: schema.inquiries.id, name: schema.inquiries.name });
  return row ?? null;
}

export async function addInquiryNote(id: string, note: InquiryNote) {
  const [row] = await getDb()
    .update(schema.inquiries)
    .set({ notes: sql`${schema.inquiries.notes} || ${JSON.stringify([note])}::jsonb`, updatedAt: new Date() })
    .where(eq(schema.inquiries.id, id))
    .returning({ id: schema.inquiries.id, name: schema.inquiries.name });
  return row ?? null;
}

export async function deleteInquiry(id: string) {
  const [row] = await getDb()
    .delete(schema.inquiries)
    .where(eq(schema.inquiries.id, id))
    .returning({ id: schema.inquiries.id, name: schema.inquiries.name });
  return row ?? null;
}
