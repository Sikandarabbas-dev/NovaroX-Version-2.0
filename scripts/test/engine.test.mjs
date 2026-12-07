// Integration tests for the content engine (src/lib/cms/engine.ts) against a real PostgreSQL.
//
//   $env:TEST_DATABASE_URL = "postgres://…/postgres"   # a throwaway database, never production
//   npm test
//
// The database must already be migrated (`DATABASE_URL=$env:TEST_DATABASE_URL npm run db:migrate`).
// The tests delete and recreate the legal_page entries and a test user in that database.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";

const url = process.env.TEST_DATABASE_URL;
if (!url) {
  console.log("TEST_DATABASE_URL is not set — skipping engine tests.");
  process.exit(0);
}
if (/supabase\.(co|com)|pooler\.supabase/.test(url)) {
  throw new Error("Refusing to run destructive tests against a Supabase database.");
}
process.env.DATABASE_URL = url;

const engine = await import("../../src/lib/cms/engine.ts");
const { getDb, schema } = await import("../../src/lib/db/index.ts");
const { eq, and, sql } = await import("drizzle-orm");

const db = getDb();
let actor;
let other;
let privacy;

async function entry(id) {
  const [row] = await db.select().from(schema.entries).where(eq(schema.entries.id, id));
  return row;
}
async function version(id) {
  const [row] = await db.select().from(schema.entryVersions).where(eq(schema.entryVersions.id, id));
  return row;
}
async function headData(id) {
  const { head } = await engine.getEntryForEdit(id);
  return structuredClone(head.data);
}
async function rejects(promise, code) {
  await assert.rejects(promise, (err) => {
    assert.equal(err.name, "EngineError");
    assert.equal(err.code, code, err.message);
    return true;
  });
}

before(async () => {
  await db.delete(schema.entries).where(eq(schema.entries.collection, "legal_page"));
  await db.delete(schema.users).where(sql`${schema.users.username} in ('engine-test-a', 'engine-test-b')`);
  const [a, b] = await db
    .insert(schema.users)
    .values([
      { username: "engine-test-a", displayName: "Engine Test A", role: "editor", passwordHash: "x", mustChangePassword: false },
      { username: "engine-test-b", displayName: "Engine Test B", role: "editor", passwordHash: "x", mustChangePassword: false },
    ])
    .returning();
  actor = { id: a.id, displayName: a.displayName };
  other = { id: b.id, displayName: b.displayName };
});

after(async () => {
  await db.$client.end();
});

test("seeding imports the existing pages once, as published", async () => {
  assert.equal(await engine.ensureSeeded("legal_page", actor), 3);
  assert.equal(await engine.ensureSeeded("legal_page", actor), 0);
  privacy = await engine.getEntryBySlug("legal_page", "privacy");
  assert.equal(privacy.status, "published");
  assert.ok(privacy.publishedVersionId);
  assert.equal(privacy.draftVersionId, null);
  assert.equal(privacy.title, "Privacy Policy");
});

test("saving identical data writes nothing", async () => {
  const data = await headData(privacy.id);
  const res = await engine.saveDraft({ entryId: privacy.id, data, actor, baseVersionId: privacy.publishedVersionId });
  assert.equal(res.changed, false);
  assert.equal((await entry(privacy.id)).draftVersionId, null);
});

test("a draft never touches the published version", async () => {
  const data = await headData(privacy.id);
  data.summary = "Edited summary for the engine test.";
  const res = await engine.saveDraft({ entryId: privacy.id, data, actor, baseVersionId: privacy.publishedVersionId });
  assert.equal(res.changed, true);
  const row = await entry(privacy.id);
  assert.equal(row.draftVersionId, res.versionId);
  assert.equal(row.publishedVersionId, privacy.publishedVersionId);
  const published = await version(privacy.publishedVersionId);
  assert.notEqual(published.data.summary, data.summary);
});

test("consecutive autosaves by one person reuse one version", async () => {
  const base = (await entry(privacy.id)).draftVersionId;
  const data = await headData(privacy.id);
  data.summary = "Autosave 1";
  const a1 = await engine.saveDraft({ entryId: privacy.id, data, actor, autosave: true, baseVersionId: base });
  data.summary = "Autosave 2";
  const a2 = await engine.saveDraft({ entryId: privacy.id, data, actor, autosave: true, baseVersionId: a1.versionId });
  assert.notEqual(a1.versionId, base, "the first autosave after a manual save is a new version");
  assert.equal(a2.versionId, a1.versionId);
  assert.equal((await version(a2.versionId)).data.summary, "Autosave 2");
});

test("a stale editor gets a conflict instead of overwriting someone else's save", async () => {
  const stale = (await entry(privacy.id)).draftVersionId;
  const data = await headData(privacy.id);
  data.summary = "Other person's change";
  await engine.saveDraft({ entryId: privacy.id, data, actor: other, baseVersionId: stale });
  data.summary = "My late change";
  await rejects(engine.saveDraft({ entryId: privacy.id, data, actor, baseVersionId: stale }), "conflict");
});

test("HTML and unsafe links are refused even in drafts", async () => {
  const base = (await entry(privacy.id)).draftVersionId;
  const html = await headData(privacy.id);
  html.summary = 'Hello <script>alert(1)</script>';
  await rejects(engine.saveDraft({ entryId: privacy.id, data: html, actor, baseVersionId: base }), "invalid");
  const js = await headData(privacy.id);
  js.sections[0].blocks[0].text = "Click [here](javascript:alert(1))";
  await rejects(engine.saveDraft({ entryId: privacy.id, data: js, actor, baseVersionId: base }), "invalid");
  const extra = await headData(privacy.id);
  extra.sections[0].blocks.push({ type: "html", html: "<b>x</b>" });
  await rejects(engine.saveDraft({ entryId: privacy.id, data: extra, actor, baseVersionId: base }), "invalid");
});

test("publishing validates everything and changes nothing when it fails", async () => {
  const before = await entry(privacy.id);
  const data = await headData(privacy.id);
  data.title = "";
  const saved = await engine.saveDraft({ entryId: privacy.id, data, actor, baseVersionId: before.draftVersionId });
  await assert.rejects(engine.publishEntry({ entryId: privacy.id, actor }), (err) => {
    assert.equal(err.code, "invalid");
    assert.ok(err.issues.some((i) => i.path === "title"));
    return true;
  });
  const after = await entry(privacy.id);
  assert.equal(after.publishedVersionId, before.publishedVersionId);
  assert.equal(after.draftVersionId, saved.versionId);
});

test("publish makes the draft live and clears it", async () => {
  const data = await headData(privacy.id);
  data.title = "Privacy Policy";
  data.summary = "Published by the engine test.";
  const saved = await engine.saveDraft({ entryId: privacy.id, data, actor, baseVersionId: (await entry(privacy.id)).draftVersionId });
  await rejects(engine.publishEntry({ entryId: privacy.id, actor, expectedVersionId: "00000000-0000-0000-0000-000000000000" }), "conflict");
  const res = await engine.publishEntry({ entryId: privacy.id, actor, expectedVersionId: saved.versionId });
  assert.deepEqual(res, { collection: "legal_page", slug: "privacy" });
  const row = await entry(privacy.id);
  assert.equal(row.publishedVersionId, saved.versionId);
  assert.equal(row.draftVersionId, null);
  assert.equal(row.status, "published");
  assert.equal((await version(saved.versionId)).kind, "published");
  await rejects(engine.publishEntry({ entryId: privacy.id, actor }), "state");
});

test("discard returns to the published version and keeps the draft in history", async () => {
  const live = (await entry(privacy.id)).publishedVersionId;
  const data = await headData(privacy.id);
  data.summary = "A change I will throw away.";
  const saved = await engine.saveDraft({ entryId: privacy.id, data, actor, baseVersionId: live });
  await engine.discardDraft({ entryId: privacy.id, actor });
  const row = await entry(privacy.id);
  assert.equal(row.draftVersionId, null);
  assert.equal(row.publishedVersionId, live);
  assert.ok(await version(saved.versionId), "discarded version stays in history");
});

test("restore copies an old version into a new draft", async () => {
  const versions = await engine.listVersions(privacy.id);
  const first = versions.at(-1);
  assert.equal(first.number, 1);
  assert.equal(first.kind, "import");
  const { versionId } = await engine.restoreVersion({ entryId: privacy.id, versionId: first.id, actor });
  const restored = await version(versionId);
  assert.equal(restored.kind, "restore");
  assert.equal(restored.note, "Restored from version 1");
  assert.equal(restored.number, versions[0].number + 1);
  assert.equal(engine.stableStringify(restored.data), engine.stableStringify((await version(first.id)).data));
  assert.equal((await entry(privacy.id)).draftVersionId, versionId);
  // A version from another entry can't be restored here.
  const terms = await engine.getEntryBySlug("legal_page", "terms");
  await rejects(engine.restoreVersion({ entryId: terms.id, versionId: first.id, actor }), "not_found");
});

test("scheduling: validated, future only, published exactly once by the scheduler", async () => {
  await rejects(engine.scheduleEntry({ entryId: privacy.id, actor, at: new Date(Date.now() - 1000) }), "invalid");
  const at = new Date(Date.now() + 2 * 60_000);
  await engine.scheduleEntry({ entryId: privacy.id, actor, at });
  const scheduled = await entry(privacy.id);
  assert.equal(scheduled.status, "scheduled");
  assert.equal(scheduled.scheduledVersionId, scheduled.draftVersionId);

  assert.deepEqual(await engine.publishDue(new Date()), [], "nothing is due yet");
  const later = new Date(at.getTime() + 60_000);
  // Two scheduler runs at once: the item must be published by exactly one of them.
  const [r1, r2] = await Promise.all([engine.publishDue(later), engine.publishDue(later)]);
  assert.equal(r1.length + r2.length, 1);
  const row = await entry(privacy.id);
  assert.equal(row.status, "published");
  assert.equal(row.publishedVersionId, scheduled.scheduledVersionId);
  assert.equal(row.scheduledVersionId, null);
  assert.equal(row.draftVersionId, null);
  assert.deepEqual(await engine.publishDue(later), []);
});

test("edits after scheduling don't change what goes live", async () => {
  const data = await headData(privacy.id);
  data.summary = "Scheduled snapshot";
  const snap = await engine.saveDraft({ entryId: privacy.id, data, actor, baseVersionId: (await entry(privacy.id)).publishedVersionId });
  await engine.scheduleEntry({ entryId: privacy.id, actor, at: new Date(Date.now() + 5 * 60_000) });
  data.summary = "Edited after scheduling";
  const newer = await engine.saveDraft({ entryId: privacy.id, data, actor, baseVersionId: snap.versionId });
  await engine.publishDue(new Date(Date.now() + 10 * 60_000));
  const row = await entry(privacy.id);
  assert.equal(row.publishedVersionId, snap.versionId);
  assert.equal(row.draftVersionId, newer.versionId, "the later edit is still a pending draft");
});

test("cancel schedule", async () => {
  await engine.scheduleEntry({ entryId: privacy.id, actor, at: new Date(Date.now() + 5 * 60_000) });
  await engine.cancelSchedule({ entryId: privacy.id, actor });
  const row = await entry(privacy.id);
  assert.equal(row.scheduledVersionId, null);
  assert.equal(row.status, "published");
  await rejects(engine.cancelSchedule({ entryId: privacy.id, actor }), "state");
});

test("collectMediaIds finds nested references only under mediaId", () => {
  const id1 = "11111111-1111-4111-8111-111111111111";
  const id2 = "22222222-2222-4222-8222-222222222222";
  const found = engine.collectMediaIds({ cover: { mediaId: id1 }, body: [{ image: { mediaId: id2 } }, { text: id1 }], mediaId: "not-a-uuid" });
  assert.deepEqual([...found].sort(), [id1, id2]);
});

test("every engine action is in the activity log", async () => {
  const rows = await db
    .select({ action: schema.activityLog.action })
    .from(schema.activityLog)
    .where(and(eq(schema.activityLog.subjectId, privacy.id)));
  const actions = new Set(rows.map((r) => r.action));
  for (const a of ["content.import", "content.save", "content.publish", "content.discard", "content.restore", "content.schedule", "content.publish_scheduled", "content.unschedule"]) {
    assert.ok(actions.has(a), `missing ${a}`);
  }
});
