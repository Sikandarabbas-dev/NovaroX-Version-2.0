import { defineConfig } from "drizzle-kit";

// Used by `npm run db:generate` (writes SQL migrations into ./drizzle). Applying migrations is
// done by scripts/db-migrate.mjs, which needs no build tooling at deploy time.
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  schemaFilter: ["cms"],
  migrations: { schema: "cms", table: "__migrations" },
  dbCredentials: {
    url: process.env.DATABASE_URL_DIRECT || process.env.DATABASE_URL || "",
  },
});
