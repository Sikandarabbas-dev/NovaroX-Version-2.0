-- Supabase creates the API roles `anon`, `authenticated` and `service_role`, used by its public
-- Data API (PostgREST). The CMS never uses that API: the app connects as the database owner from
-- the server. Remove every privilege those roles could have on the private `cms` schema, now and
-- for tables created later. On a plain Postgres without these roles this does nothing.
ALTER TABLE cms.__migrations ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
DO $$
DECLARE r text;
BEGIN
  FOREACH r IN ARRAY ARRAY['anon', 'authenticated', 'service_role'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
      EXECUTE format('REVOKE ALL ON SCHEMA cms FROM %I', r);
      EXECUTE format('REVOKE ALL ON ALL TABLES IN SCHEMA cms FROM %I', r);
      EXECUTE format('REVOKE ALL ON ALL SEQUENCES IN SCHEMA cms FROM %I', r);
      EXECUTE format('REVOKE ALL ON ALL FUNCTIONS IN SCHEMA cms FROM %I', r);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA cms REVOKE ALL ON TABLES FROM %I', r);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA cms REVOKE ALL ON SEQUENCES FROM %I', r);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA cms REVOKE ALL ON FUNCTIONS FROM %I', r);
    END IF;
  END LOOP;
END $$;
