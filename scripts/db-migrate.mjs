// Applies the SQL migrations in ./drizzle to the database. Runs before `next build`.
//
//   npm run db:migrate
//
// Uses DATABASE_URL_DIRECT (Supabase session/direct connection) when set, else DATABASE_URL.
// With neither set it skips (and says so) so the public site still builds without a database;
// the admin panel then shows a "database not configured" notice instead of working.
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";

const url = process.env.DATABASE_URL_DIRECT || process.env.DATABASE_URL;
if (!url) {
  console.warn("[db-migrate] DATABASE_URL is not set: skipping migrations (admin panel disabled).");
  process.exit(0);
}

const client = postgres(url, { max: 1, prepare: false, onnotice: () => {} });
try {
  await migrate(drizzle({ client }), {
    migrationsFolder: "./drizzle",
    migrationsSchema: "cms",
    migrationsTable: "__migrations",
  });
  console.log("[db-migrate] migrations applied.");
} catch (error) {
  const cause = error instanceof Error && error.cause instanceof Error ? ` (${error.cause.message})` : "";
  console.error("[db-migrate] failed:", error instanceof Error ? error.message : error, cause);
  process.exitCode = 1;
} finally {
  await client.end();
}
