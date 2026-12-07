// Creates the first Super Admin. Run once, after `npm run db:migrate`:
//
//   $env:ADMIN_INITIAL_USERNAME = "siko"
//   $env:ADMIN_INITIAL_PASSWORD = "<a strong temporary password>"
//   npm run admin:bootstrap
//
// (or put both in .env.local, run it, then delete them). For a local-only weak temporary
// password while the site isn't live, add `-- --dev-temporary-password` (see below).
// The password is never stored in source
// code or the database seed: it is read from the environment, hashed with argon2id, and the user
// must change it at first sign-in. The script refuses to run if any user already exists, so it
// cannot be used to add accounts or reset a password later; do that from Admin → Users.
import postgres from "postgres";
import { hash } from "@node-rs/argon2";
import { checkPassword } from "../src/lib/auth/password-policy.ts";

const fail = (message) => {
  console.error(`[admin-bootstrap] ${message}`);
  process.exit(1);
};

const url = process.env.DATABASE_URL_DIRECT || process.env.DATABASE_URL;
const username = (process.env.ADMIN_INITIAL_USERNAME ?? "").trim().toLowerCase();
const password = process.env.ADMIN_INITIAL_PASSWORD ?? "";
const displayName = (process.env.ADMIN_INITIAL_DISPLAY_NAME ?? "").trim() || username;

if (!url) fail("DATABASE_URL is not set.");
if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
  fail("ADMIN_INITIAL_USERNAME must be 3–32 characters: a–z, 0–9, dot, dash or underscore.");
}
if (!password) fail("ADMIN_INITIAL_PASSWORD is not set.");
const problems = checkPassword(password, { username });

// --dev-temporary-password: local development only. Accepts a password that fails the policy
// (e.g. a short one typed while the site isn't live) as a ONE-TIME temporary password:
// - refused when NODE_ENV=production, on Vercel, or in CI;
// - the account must change it at first sign-in (must_change_password = true), and the new
//   password must pass the policy, which replaces the hash and so invalidates the temporary one;
// - the sign-in action refuses any password that fails the policy outside `next dev`, so it can
//   never work on `next start` or a deployment, even if this database is later used there.
const devTemporary = process.argv.includes("--dev-temporary-password");
if (problems.length && !devTemporary) {
  fail(`ADMIN_INITIAL_PASSWORD is too weak:\n  - ${problems.join("\n  - ")}`);
}
if (problems.length && devTemporary) {
  if (process.env.NODE_ENV === "production" || process.env.VERCEL || process.env.CI) {
    fail("--dev-temporary-password is for local development only (refused with NODE_ENV=production, VERCEL or CI).");
  }
  console.warn("[admin-bootstrap] Using a weak DEVELOPMENT-ONLY temporary password. It works only on `npm run dev`,");
  console.warn("[admin-bootstrap] only until you change it at first sign-in, and never in production.");
}

const sql = postgres(url, { max: 1, prepare: false, onnotice: () => {} });
try {
  const created = await sql.begin(async (tx) => {
    // Serialise concurrent runs, then refuse if anyone exists.
    await tx`lock table cms.users in exclusive mode`;
    const [{ count }] = await tx`select count(*)::int as count from cms.users`;
    if (count > 0) return null;
    const passwordHash = await hash(password);
    const [user] = await tx`
      insert into cms.users (username, display_name, role, password_hash, must_change_password)
      values (${username}, ${displayName}, 'super_admin', ${passwordHash}, true)
      returning id, username`;
    await tx`
      insert into cms.activity_log (user_id, actor_name, action, summary, subject_type, subject_id)
      values (${user.id}, ${displayName}, 'user.bootstrap',
              ${`First Super Admin “${username}” created by the bootstrap script`}, 'user', ${user.id})`;
    return user;
  });
  if (!created) {
    fail("Users already exist, so nothing was changed. Manage accounts from Admin → Users.");
  }
  console.log(`[admin-bootstrap] Super Admin “${created.username}” created.`);
  console.log("[admin-bootstrap] Sign in at /admin/login; you will be asked to set a new password.");
  console.log("[admin-bootstrap] Now delete ADMIN_INITIAL_PASSWORD from your environment / .env.local.");
} catch (error) {
  if (String(error?.message).includes("does not exist")) {
    fail("The CMS tables are missing. Run `npm run db:migrate` first.");
  }
  fail(error instanceof Error ? error.message : String(error));
} finally {
  await sql.end();
}
