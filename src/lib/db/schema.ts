// NovaroX CMS database schema (Drizzle). Every table lives in the private `cms` Postgres schema,
// which Supabase's public Data API does not expose; RLS is also enabled on every table with no
// policies, so the project's public `anon` key can never read them. The app itself connects
// as the database owner from the server only. See docs/cms-plan.md §1 and docs/cms.md.
//
// Change the schema here, then run `npm run db:generate` to write a new SQL migration into
// `drizzle/` (commit it) and `npm run db:migrate` to apply it.

import {
  boolean,
  index,
  integer,
  jsonb,
  pgSchema,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { ROLES } from "../auth/roles";

export const cms = pgSchema("cms");

export const roleEnum = cms.enum("role", ROLES);

export const users = cms
  .table(
    "users",
    {
      id: uuid("id").primaryKey().defaultRandom(),
      /** Lower-case login name. */
      username: text("username").notNull().unique(),
      displayName: text("display_name").notNull(),
      role: roleEnum("role").notNull(),
      /** argon2id PHC string (parameters are stored inside it). */
      passwordHash: text("password_hash").notNull(),
      mustChangePassword: boolean("must_change_password").notNull().default(true),
      passwordChangedAt: timestamp("password_changed_at", { withTimezone: true }),
      disabledAt: timestamp("disabled_at", { withTimezone: true }),
      lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    },
  )
  .enableRLS();

export const sessions = cms
  .table(
    "sessions",
    {
      /** SHA-256 (hex) of the random session token; the token itself is only in the cookie. */
      idHash: text("id_hash").primaryKey(),
      userId: uuid("user_id")
        .notNull()
        .references(() => users.id, { onDelete: "cascade" }),
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
      expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
      ipHash: text("ip_hash"),
      userAgent: text("user_agent"),
    },
    (t) => [index("sessions_user_idx").on(t.userId)],
  )
  .enableRLS();

/**
 * Brute-force protection. One row per throttle key: `u:<username>` or `ip:<hash>`.
 * Failures within the window count towards an exponential lockout.
 */
export const loginThrottle = cms
  .table("login_throttle", {
    key: text("key").primaryKey(),
    failures: integer("failures").notNull().default(0),
    lastFailureAt: timestamp("last_failure_at", { withTimezone: true }).notNull().defaultNow(),
    lockedUntil: timestamp("locked_until", { withTimezone: true }),
  })
  .enableRLS();

/**
 * Append-only audit trail. The app has no code path that edits or deletes rows here; it feeds
 * the Activity log page and every dashboard chart (no other analytics source is used).
 */
export const activityLog = cms
  .table(
    "activity_log",
    {
      id: uuid("id").primaryKey().defaultRandom(),
      at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
      /** Null for anonymous events such as a failed login. */
      userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
      /** Snapshot of the actor's name, kept if the user is later removed. */
      actorName: text("actor_name"),
      /** Dotted action id, e.g. `auth.login`, `user.create`. Its first segment is the type. */
      action: text("action").notNull(),
      summary: text("summary").notNull(),
      /** What the event is about (e.g. `user`), for filtering; content modules add their own. */
      subjectType: text("subject_type"),
      subjectId: text("subject_id"),
      meta: jsonb("meta").$type<Record<string, unknown>>(),
      ipHash: text("ip_hash"),
    },
    (t) => [
      index("activity_at_idx").on(t.at.desc()),
      index("activity_action_idx").on(t.action),
      index("activity_user_idx").on(t.userId),
    ],
  )
  .enableRLS();

export type UserRow = typeof users.$inferSelect;

// ---------------------------------------------------------------------------------------------
// Content engine (docs/cms-plan.md §3). Every module stores its items as `entries`; each save
// writes an immutable row in `entry_versions`. The public site only ever reads the version that
// `published_version_id` points to.

export const entryStatusEnum = cms.enum("entry_status", ["draft", "in_review", "scheduled", "published", "archived"]);
export const versionKindEnum = cms.enum("version_kind", ["autosave", "draft", "published", "restore", "import"]);

export const entries = cms
  .table(
    "entries",
    {
      id: uuid("id").primaryKey().defaultRandom(),
      /** Module id, e.g. `legal_page`, `blog_post`. */
      collection: text("collection").notNull(),
      slug: text("slug").notNull(),
      /** Denormalised from the latest version, for lists. */
      title: text("title").notNull(),
      status: entryStatusEnum("status").notNull().default("draft"),
      /** What the public site shows. Null = never published. */
      publishedVersionId: uuid("published_version_id"),
      /** Latest unpublished working copy. Null = no changes since the published version. */
      draftVersionId: uuid("draft_version_id"),
      /** Snapshot that goes live at `scheduled_at` (UTC). */
      scheduledVersionId: uuid("scheduled_version_id"),
      scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
      publishedAt: timestamp("published_at", { withTimezone: true }),
      createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
      updatedBy: uuid("updated_by").references(() => users.id, { onDelete: "set null" }),
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
      uniqueIndex("entries_collection_slug_uq").on(t.collection, t.slug),
      index("entries_scheduled_idx").on(t.scheduledAt),
      index("entries_collection_idx").on(t.collection, t.status),
    ],
  )
  .enableRLS();

export const entryVersions = cms
  .table(
    "entry_versions",
    {
      id: uuid("id").primaryKey().defaultRandom(),
      entryId: uuid("entry_id")
        .notNull()
        .references(() => entries.id, { onDelete: "cascade" }),
      /** 1, 2, 3 … per entry. */
      number: integer("number").notNull(),
      kind: versionKindEnum("kind").notNull(),
      data: jsonb("data").$type<Record<string, unknown>>().notNull(),
      createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
      createdByName: text("created_by_name"),
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      /** Last write time: autosaves by the same person update their own row in place. */
      updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
      note: text("note"),
    },
    (t) => [uniqueIndex("entry_versions_entry_number_uq").on(t.entryId, t.number)],
  )
  .enableRLS();

// ---------------------------------------------------------------------------------------------
// Media library. Files live in object storage (Supabase Storage in production); these rows hold
// the metadata. `media_usages` is rebuilt whenever an entry is saved and blocks deleting a file
// that any draft, scheduled or published version still uses.

export const storageEnum = cms.enum("media_storage", ["supabase", "local", "public"]);

export const mediaFolders = cms
  .table("media_folders", {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull().unique(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  })
  .enableRLS();

export type MediaCredit = {
  creator?: string;
  creatorUrl?: string;
  sourceUrl?: string;
  licence?: string;
  licenceUrl?: string;
};

export const media = cms
  .table(
    "media",
    {
      id: uuid("id").primaryKey().defaultRandom(),
      storage: storageEnum("storage").notNull(),
      /** Object path inside the bucket (or under /public for `public`). */
      path: text("path").notNull().unique(),
      url: text("url").notNull(),
      mime: text("mime").notNull(),
      bytes: integer("bytes").notNull(),
      width: integer("width").notNull(),
      height: integer("height").notNull(),
      alt: text("alt").notNull().default(""),
      caption: text("caption").notNull().default(""),
      credit: jsonb("credit").$type<MediaCredit>().notNull().default({}),
      originalName: text("original_name").notNull().default(""),
      folderId: uuid("folder_id").references(() => mediaFolders.id, { onDelete: "set null" }),
      uploadedBy: uuid("uploaded_by").references(() => users.id, { onDelete: "set null" }),
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [index("media_folder_idx").on(t.folderId), index("media_created_idx").on(t.createdAt.desc())],
  )
  .enableRLS();

export const mediaUsages = cms
  .table(
    "media_usages",
    {
      mediaId: uuid("media_id")
        .notNull()
        .references(() => media.id, { onDelete: "restrict" }),
      entryId: uuid("entry_id")
        .notNull()
        .references(() => entries.id, { onDelete: "cascade" }),
    },
    (t) => [primaryKey({ columns: [t.mediaId, t.entryId] })],
  )
  .enableRLS();

export type EntryRow = typeof entries.$inferSelect;
export type EntryVersionRow = typeof entryVersions.$inferSelect;
export type MediaRow = typeof media.$inferSelect;

// ---------------------------------------------------------------------------------------------
// Contact inquiries. Written by POST /api/inquiry (the Contact form and the call-request form, in
// parallel with the Web3Forms email, which stays the source of truth for delivery). Holds personal
// data: only the admin can read it, and an inquiry can be deleted on request.

export const inquiryStatusEnum = cms.enum("inquiry_status", ["new", "contacted", "qualified", "won", "lost", "spam"]);
export const inquirySourceEnum = cms.enum("inquiry_source", ["contact_form", "call_request"]);

export type InquiryNote = { at: string; by: string; text: string };

export const inquiries = cms
  .table(
    "inquiries",
    {
      id: uuid("id").primaryKey().defaultRandom(),
      createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
      source: inquirySourceEnum("source").notNull(),
      name: text("name").notNull(),
      email: text("email").notNull(),
      phone: text("phone").notNull().default(""),
      company: text("company").notNull().default(""),
      country: text("country").notNull().default(""),
      services: jsonb("services").$type<string[]>().notNull().default([]),
      budget: text("budget").notNull().default(""),
      timeline: text("timeline").notNull().default(""),
      message: text("message").notNull().default(""),
      /** Form-specific extras, e.g. a call request's preferred days, times and time zone. */
      details: jsonb("details").$type<Record<string, string>>().notNull().default({}),
      status: inquiryStatusEnum("status").notNull().default("new"),
      notes: jsonb("notes").$type<InquiryNote[]>().notNull().default([]),
      /** Hash of the sender's IP, only for rate limiting. */
      ipHash: text("ip_hash"),
      updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
      index("inquiries_created_idx").on(t.createdAt.desc()),
      index("inquiries_status_idx").on(t.status),
      index("inquiries_ip_idx").on(t.ipHash, t.createdAt),
    ],
  )
  .enableRLS();

export type InquiryRow = typeof inquiries.$inferSelect;
