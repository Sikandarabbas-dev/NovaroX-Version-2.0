import "server-only";
import postgres from "postgres";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

type Db = PostgresJsDatabase<typeof schema>;

// One client per server instance (kept on globalThis so dev hot reloads don't leak pools).
// `prepare: false` is required by Supabase's transaction pooler (port 6543).
// (The key changed with `max_pipeline` so running dev servers pick up the new client on reload;
// the old pool's idle connections close by themselves.)
const globalForDb = globalThis as unknown as { __nxDb?: Db; __nxDbV2?: Db };

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super("DATABASE_URL is not set. See docs/cms.md → Environment variables.");
    this.name = "DatabaseNotConfiguredError";
  }
}

export function isDatabaseConfigured() {
  return Boolean(process.env.DATABASE_URL);
}

export function getDb(): Db {
  if (globalForDb.__nxDbV2) return globalForDb.__nxDbV2;
  const url = process.env.DATABASE_URL;
  if (!url) throw new DatabaseNotConfiguredError();
  const client = postgres(url, {
    prepare: false,
    // One query in flight per connection. postgres.js pipelines up to 100 queries on a connection
    // by default; Supabase's transaction pooler (Supavisor, port 6543) doesn't support that, so
    // concurrent queries (e.g. the dashboard's Promise.all) hung forever or were cancelled (57014).
    // Concurrency still comes from the pool (`max` connections).
    max_pipeline: 1,
    // Connections per server instance. Small, because every serverless instance opens its own
    // pool against the shared Supabase pooler.
    max: Number(process.env.DATABASE_POOL_MAX) || 5,
    idle_timeout: 20,
    connect_timeout: 10,
    onnotice: () => {},
  });
  const db = drizzle({ client, schema });
  globalForDb.__nxDbV2 = db;
  return db;
}

export class DatabaseTimeoutError extends Error {
  constructor(what: string) {
    super(`The database didn't answer in time while loading ${what}. Check the connection and try again.`);
    this.name = "DatabaseTimeoutError";
  }
}

/**
 * Bounds a page's database reads so a stuck connection shows an error (via the admin error
 * boundary) instead of an endless loading screen. The query itself isn't cancelled.
 */
export function withDbTimeout<T>(work: Promise<T>, what: string, ms = 20_000): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  return Promise.race([
    work,
    new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new DatabaseTimeoutError(what)), ms);
    }),
  ]).finally(() => clearTimeout(timer));
}

export { schema };
