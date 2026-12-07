// Checks the CMS environment variables WITHOUT printing any secret.
//   npm run check:env              format checks only (no network)
//   npm run check:env -- --connect also connects read-only: `select 1` on both database URLs and
//                                  a look at the storage bucket. Never migrates or writes.
// Output shows only hosts, ports, the project ref and key prefixes.

const connect = process.argv.includes("--connect");
const results = [];
const ok = (m) => results.push(["OK  ", m]);
const warn = (m) => results.push(["WARN", m]);
const fail = (m) => results.push(["FAIL", m]);

const env = (k) => (process.env[k] ?? "").trim();

// --- SUPABASE_URL --------------------------------------------------------------------------
let projectRef = null;
const supabaseUrl = env("SUPABASE_URL");
if (!supabaseUrl) fail("SUPABASE_URL is empty.");
else {
  try {
    const u = new URL(supabaseUrl);
    const m = u.hostname.match(/^([a-z0-9]{20})\.supabase\.co$/);
    if (u.protocol !== "https:") fail("SUPABASE_URL must start with https://");
    else if (u.pathname !== "/" && u.pathname !== "") fail(`SUPABASE_URL must be the base URL only: remove "${u.pathname}".`);
    else if (!m) warn(`SUPABASE_URL host ${u.hostname} is not the usual <project-ref>.supabase.co form.`);
    else {
      projectRef = m[1];
      ok(`SUPABASE_URL: https://${u.hostname} (project ${projectRef})`);
    }
    if (supabaseUrl.endsWith("/")) warn("SUPABASE_URL has a trailing slash; it works, but remove it to keep it clean.");
  } catch {
    fail("SUPABASE_URL is not a valid URL.");
  }
}

// --- SUPABASE_SERVICE_ROLE_KEY -------------------------------------------------------------
const key = env("SUPABASE_SERVICE_ROLE_KEY");
if (!key) fail("SUPABASE_SERVICE_ROLE_KEY is empty.");
else if (key.startsWith("sb_secret_")) ok(`SUPABASE_SERVICE_ROLE_KEY: new secret key (sb_secret_…, ${key.length} chars)`);
else if (key.startsWith("sb_publishable_")) fail("SUPABASE_SERVICE_ROLE_KEY is a PUBLISHABLE key. Use the SECRET key (sb_secret_…).");
else if (/^eyJ[\w-]+\.[\w-]+\.[\w-]+$/.test(key)) warn("SUPABASE_SERVICE_ROLE_KEY is a legacy JWT key. It works, but the new sb_secret_ key is preferred.");
else fail("SUPABASE_SERVICE_ROLE_KEY doesn't look like a Supabase secret key.");
if (key && Object.keys(process.env).some((k) => k.startsWith("NEXT_PUBLIC_") && process.env[k]?.trim() === key)) {
  fail("The secret key is also set in a NEXT_PUBLIC_ variable, which would expose it to browsers. Remove that variable.");
}

// --- Database URLs -------------------------------------------------------------------------
function checkDb(name, expectPort, kind) {
  const raw = env(name);
  if (!raw) return fail(`${name} is empty.`);
  let u;
  try {
    u = new URL(raw);
  } catch {
    return fail(`${name} is not a valid URL. If the password contains @ : / ? # % or spaces, URL-encode it.`);
  }
  if (!/^postgres(ql)?:$/.test(u.protocol)) return fail(`${name} must start with postgresql:// or postgres://`);
  if (!u.password) fail(`${name} has no password (replace [YOUR-PASSWORD] with the database password).`);
  if (/\[YOUR-PASSWORD\]|YOUR-PASSWORD/i.test(decodeURIComponent(u.password))) fail(`${name} still contains the [YOUR-PASSWORD] placeholder.`);
  try {
    decodeURIComponent(u.password);
  } catch {
    fail(`${name}: the password has a stray % — URL-encode it (% → %25).`);
  }
  const port = Number(u.port || 5432);
  if (port !== expectPort) fail(`${name} uses port ${port}; expected ${expectPort} (${kind}).`);
  const user = decodeURIComponent(u.username);
  const host = u.hostname;
  const isPooler = host.endsWith(".pooler.supabase.com");
  const refFromUser = user.startsWith("postgres.") ? user.slice("postgres.".length) : null;
  const refFromHost = host.match(/^db\.([a-z0-9]{20})\.supabase\.co$/)?.[1] ?? null;
  const ref = refFromUser ?? refFromHost;
  if (kind === "transaction pooler" && !isPooler) warn(`${name} host ${host} is not a *.pooler.supabase.com host.`);
  if (isPooler && !refFromUser) fail(`${name}: pooler connections need the user "postgres.<project-ref>".`);
  if (projectRef && ref && ref !== projectRef) fail(`${name} points at project ${ref}, but SUPABASE_URL is project ${projectRef}.`);
  ok(`${name}: ${host}:${port} as ${user.replace(/\..*/, ".<ref>")} (${kind}${ref ? `, project ${ref}` : ""})`);
  return u;
}
const dbUrl = checkDb("DATABASE_URL", 6543, "transaction pooler");
const dbDirect = checkDb("DATABASE_URL_DIRECT", 5432, kindOfDirect());
function kindOfDirect() {
  try {
    return new URL(env("DATABASE_URL_DIRECT")).hostname.endsWith(".pooler.supabase.com") ? "session pooler" : "direct connection";
  } catch {
    return "direct connection";
  }
}

for (const k of Object.keys(process.env)) {
  if (/^NEXT_PUBLIC_.*(SUPABASE_SERVICE|SECRET|DATABASE|SERVICE_ROLE)/i.test(k)) {
    fail(`${k} looks like a secret in a NEXT_PUBLIC_ variable, which is sent to browsers. Rename or remove it.`);
  }
}

// --- Google Analytics 4 (optional; docs/analytics.md) --------------------------------------
{
  const mid = env("NEXT_PUBLIC_GA_MEASUREMENT_ID");
  if (!mid) warn("NEXT_PUBLIC_GA_MEASUREMENT_ID is empty: public-site tracking is off (optional).");
  else if (/^G-[A-Z0-9]{4,20}$/i.test(mid)) ok(`NEXT_PUBLIC_GA_MEASUREMENT_ID: ${mid.toUpperCase()}`);
  else fail("NEXT_PUBLIC_GA_MEASUREMENT_ID must look like G-XXXXXXXXXX.");

  const pid = env("GA4_PROPERTY_ID").replace(/^properties\//, "");
  const email = env("GA4_CLIENT_EMAIL");
  const pkey = env("GA4_PRIVATE_KEY").replace(/^"|"$/g, "").replace(/\\n/g, "\n");
  if (!pid && !email && !pkey) warn("GA4_PROPERTY_ID / GA4_CLIENT_EMAIL / GA4_PRIVATE_KEY are empty: admin Website Analytics is not connected (optional).");
  else {
    if (/^\d{5,15}$/.test(pid)) ok(`GA4_PROPERTY_ID: ${pid}`);
    else fail("GA4_PROPERTY_ID must be the numeric property ID (Admin → Property details), not the G- ID.");
    if (/^[^@\s]+@[^@\s]+\.gserviceaccount\.com$/.test(email)) ok(`GA4_CLIENT_EMAIL: …@${email.split("@")[1]}`);
    else fail("GA4_CLIENT_EMAIL must be the service account email (…gserviceaccount.com).");
    let keyOk = false;
    try {
      const { createPrivateKey } = await import("node:crypto");
      createPrivateKey(pkey);
      keyOk = true;
    } catch {}
    if (keyOk) ok("GA4_PRIVATE_KEY: a readable private key");
    else fail("GA4_PRIVATE_KEY isn't a readable private key. Paste private_key from the JSON key file, in double quotes.");
  }
  for (const k of Object.keys(process.env)) {
    if (/^NEXT_PUBLIC_.*(GA4_PRIVATE|PRIVATE_KEY|CLIENT_EMAIL)/i.test(k)) fail(`${k} would expose GA4 credentials to browsers. Remove it.`);
  }
}

// --- Optional read-only connection test ----------------------------------------------------
if (connect && !results.some(([s]) => s === "FAIL")) {
  const { default: postgres } = await import("postgres");
  for (const [name, u] of [["DATABASE_URL", dbUrl], ["DATABASE_URL_DIRECT", dbDirect]]) {
    if (!u) continue;
    const sql = postgres(env(name), { prepare: false, max: 1, connect_timeout: 10, onnotice: () => {} });
    try {
      const [{ v }] = await sql`select current_setting('server_version') as v`;
      const [{ n }] = await sql`select count(*)::int as n from information_schema.schemata where schema_name = 'cms'`;
      ok(`${name}: connected (PostgreSQL ${v}); cms schema ${n ? "exists" : "not created yet (migrations not run)"}`);
    } catch (e) {
      const msg = String(e?.code ?? e?.message ?? e).replace(/postgres(ql)?:\/\/\S+/g, "<url>");
      fail(`${name}: could not connect (${msg}).${name === "DATABASE_URL_DIRECT" && /ENOTFOUND|ENETUNREACH|EHOSTUNREACH|ETIMEDOUT/.test(msg) ? " Supabase direct connections are IPv6-only; if your network (or Vercel) has no IPv6, use the Session pooler URL (port 5432) instead." : ""}`);
    } finally {
      await sql.end({ timeout: 1 }).catch(() => {});
    }
  }
  if (projectRef && key) {
    const { createClient } = await import("@supabase/supabase-js");
    const bucket = env("SUPABASE_MEDIA_BUCKET") || "media";
    const client = createClient(supabaseUrl.replace(/\/+$/, ""), key, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await client.storage.getBucket(bucket);
    if (error) fail(`Storage: bucket "${bucket}" not reachable (${error.message}). Create it in Supabase → Storage, or check the key.`);
    else if (!data.public) fail(`Storage: bucket "${bucket}" exists but is PRIVATE. Make it Public so the website can show images.`);
    else ok(`Storage: bucket "${bucket}" exists and is public; the secret key works.`);
  }
} else if (connect) {
  warn("Skipped the connection test: fix the FAIL lines first.");
}

for (const [s, m] of results) console.log(`${s}  ${m}`);
const failed = results.filter(([s]) => s === "FAIL").length;
console.log(failed ? `\n${failed} problem(s) to fix.` : connect ? "\nConfiguration looks complete." : "\nFormat looks right. Run with -- --connect to test the connections (read-only).");
process.exit(failed ? 1 : 0);
