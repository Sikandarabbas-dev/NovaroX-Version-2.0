import "server-only";
import { getDb, schema } from "@/lib/db";

// Writes one row to the append-only activity log. Logging must never break the action it
// records, so failures are reported to the server log and swallowed.

export type ActivityInput = {
  action: string;
  summary: string;
  actor?: { id: string; displayName: string } | null;
  subjectType?: string;
  subjectId?: string;
  meta?: Record<string, unknown>;
  ipHash?: string;
};

export async function logActivity(input: ActivityInput): Promise<void> {
  try {
    await getDb()
      .insert(schema.activityLog)
      .values({
        action: input.action,
        summary: input.summary.slice(0, 500),
        userId: input.actor?.id ?? null,
        actorName: input.actor?.displayName ?? null,
        subjectType: input.subjectType ?? null,
        subjectId: input.subjectId ?? null,
        meta: input.meta ?? null,
        ipHash: input.ipHash ?? null,
      });
  } catch (error) {
    console.error("[activity] could not record", input.action, error);
  }
}
