CREATE TYPE "cms"."inquiry_source" AS ENUM('contact_form', 'call_request');--> statement-breakpoint
CREATE TYPE "cms"."inquiry_status" AS ENUM('new', 'contacted', 'qualified', 'won', 'lost', 'spam');--> statement-breakpoint
CREATE TABLE "cms"."inquiries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"source" "cms"."inquiry_source" NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text DEFAULT '' NOT NULL,
	"company" text DEFAULT '' NOT NULL,
	"country" text DEFAULT '' NOT NULL,
	"services" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"budget" text DEFAULT '' NOT NULL,
	"timeline" text DEFAULT '' NOT NULL,
	"message" text DEFAULT '' NOT NULL,
	"details" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"status" "cms"."inquiry_status" DEFAULT 'new' NOT NULL,
	"notes" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"ip_hash" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "cms"."inquiries" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE INDEX "inquiries_created_idx" ON "cms"."inquiries" USING btree ("created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "inquiries_status_idx" ON "cms"."inquiries" USING btree ("status");--> statement-breakpoint
CREATE INDEX "inquiries_ip_idx" ON "cms"."inquiries" USING btree ("ip_hash","created_at");--> statement-breakpoint
-- Belt and braces: the default privileges from 0001 already cover new tables; revoke explicitly too.
DO $$
DECLARE r text;
BEGIN
  FOREACH r IN ARRAY ARRAY['anon', 'authenticated', 'service_role'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
      EXECUTE format('REVOKE ALL ON TABLE cms.inquiries FROM %I', r);
    END IF;
  END LOOP;
END $$;
