CREATE TYPE "cms"."entry_status" AS ENUM('draft', 'in_review', 'scheduled', 'published', 'archived');--> statement-breakpoint
CREATE TYPE "cms"."media_storage" AS ENUM('supabase', 'local', 'public');--> statement-breakpoint
CREATE TYPE "cms"."version_kind" AS ENUM('autosave', 'draft', 'published', 'restore', 'import');--> statement-breakpoint
CREATE TABLE "cms"."entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"collection" text NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"status" "cms"."entry_status" DEFAULT 'draft' NOT NULL,
	"published_version_id" uuid,
	"draft_version_id" uuid,
	"scheduled_version_id" uuid,
	"scheduled_at" timestamp with time zone,
	"published_at" timestamp with time zone,
	"created_by" uuid,
	"updated_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "cms"."entries" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "cms"."entry_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entry_id" uuid NOT NULL,
	"number" integer NOT NULL,
	"kind" "cms"."version_kind" NOT NULL,
	"data" jsonb NOT NULL,
	"created_by" uuid,
	"created_by_name" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"note" text
);
--> statement-breakpoint
ALTER TABLE "cms"."entry_versions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "cms"."media" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"storage" "cms"."media_storage" NOT NULL,
	"path" text NOT NULL,
	"url" text NOT NULL,
	"mime" text NOT NULL,
	"bytes" integer NOT NULL,
	"width" integer NOT NULL,
	"height" integer NOT NULL,
	"alt" text DEFAULT '' NOT NULL,
	"caption" text DEFAULT '' NOT NULL,
	"credit" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"original_name" text DEFAULT '' NOT NULL,
	"folder_id" uuid,
	"uploaded_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "media_path_unique" UNIQUE("path")
);
--> statement-breakpoint
ALTER TABLE "cms"."media" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "cms"."media_folders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "media_folders_name_unique" UNIQUE("name")
);
--> statement-breakpoint
ALTER TABLE "cms"."media_folders" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "cms"."media_usages" (
	"media_id" uuid NOT NULL,
	"entry_id" uuid NOT NULL,
	CONSTRAINT "media_usages_media_id_entry_id_pk" PRIMARY KEY("media_id","entry_id")
);
--> statement-breakpoint
ALTER TABLE "cms"."media_usages" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "cms"."entries" ADD CONSTRAINT "entries_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cms"."entries" ADD CONSTRAINT "entries_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cms"."entry_versions" ADD CONSTRAINT "entry_versions_entry_id_entries_id_fk" FOREIGN KEY ("entry_id") REFERENCES "cms"."entries"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cms"."entry_versions" ADD CONSTRAINT "entry_versions_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cms"."media" ADD CONSTRAINT "media_folder_id_media_folders_id_fk" FOREIGN KEY ("folder_id") REFERENCES "cms"."media_folders"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cms"."media" ADD CONSTRAINT "media_uploaded_by_users_id_fk" FOREIGN KEY ("uploaded_by") REFERENCES "cms"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cms"."media_usages" ADD CONSTRAINT "media_usages_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "cms"."media"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cms"."media_usages" ADD CONSTRAINT "media_usages_entry_id_entries_id_fk" FOREIGN KEY ("entry_id") REFERENCES "cms"."entries"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "entries_collection_slug_uq" ON "cms"."entries" USING btree ("collection","slug");--> statement-breakpoint
CREATE INDEX "entries_scheduled_idx" ON "cms"."entries" USING btree ("scheduled_at");--> statement-breakpoint
CREATE INDEX "entries_collection_idx" ON "cms"."entries" USING btree ("collection","status");--> statement-breakpoint
CREATE UNIQUE INDEX "entry_versions_entry_number_uq" ON "cms"."entry_versions" USING btree ("entry_id","number");--> statement-breakpoint
CREATE INDEX "media_folder_idx" ON "cms"."media" USING btree ("folder_id");--> statement-breakpoint
CREATE INDEX "media_created_idx" ON "cms"."media" USING btree ("created_at" DESC NULLS LAST);