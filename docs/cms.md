# NovaroX admin / CMS — setup and operations

The admin lives at `/admin`. The full design and the remaining phases are in [cms-plan.md](cms-plan.md). This file covers what exists **now (Phases 1–2)** and how to run it.

## What Phase 1 includes

- **Sign-in** at `/admin/login`.
  - Username and password, hashed with argon2id.
  - Database sessions in an HTTP-only cookie: `__Host-nx_session` in production, `nx_session` in local dev.
  - Sessions expire after 12 h idle or 7 days, whichever comes first.
- **Forced password change.** Any account on a temporary password must set its own before anything else works. This is enforced on the server, not just in the UI.
- **Brute-force protection.**
  - 5 failed attempts per username, or 20 per IP, within an hour trigger a lockout.
  - The lockout lasts 1 minute and doubles with each further failure (2, 4, 8 …), capped at 30 minutes.
  - Unknown usernames are throttled and timed exactly like real ones.
- **Owner-only mode (current setting):** `OWNER_ONLY = true` in [`src/lib/auth/roles.ts`](../src/lib/auth/roles.ts).
  - Only Super Admin accounts can sign in or keep a session. The DAL treats any other role as signed out on every page, action and route.
  - The Users page can't add accounts or assign other roles. There is no public sign-up.
  - The Editor and Author roles below stay defined so a team can be enabled later by setting `OWNER_ONLY = false`. Discuss that change first.
- **Roles:** Super Admin, Editor and Author.
  - Super Admin: everything, including Users and Website Analytics.
  - Editor: all content (edit, publish, schedule, restore), media management, full activity log.
  - Author: uploads media and edits their own uploads; sees only their own activity. Blog drafting arrives in Phase 3.
- **Dashboard.** Every figure is counted from the database:
  - Accounts, active sessions, recorded actions, failed sign-ins.
  - Charts: activity per day, activity by type, sign-in attempts per day.
  - A live activity feed that refreshes every 30 s.
  - "Waiting to go live": content with unpublished changes or a scheduled time.
  - Visitor and traffic numbers live on **Website Analytics** (`/admin/analytics`), read from Google Analytics 4 once it's connected. See [analytics.md](analytics.md).
- **Users** (Super Admin): add users, edit name and role, reset password, sign out everywhere, disable or enable, delete.
  - New and reset accounts get a random temporary password, shown once.
  - You can't change your own role, disable yourself or delete yourself.
  - You can't remove the last active Super Admin.
- **Activity log:** append-only, filterable by type, person and date (Pakistan time), with paging.

## What Phase 2 includes

### Content engine (draft / publish / schedule / history)

Used by every content module. The first one is **Legal pages** (`/admin/legal`: Privacy Policy, Terms & Conditions, Disclaimer).

- **Versions.** Every save writes a version; nothing is overwritten. An item points at its *published* version (what the website shows), its *draft* (unpublished changes) and, if set, its *scheduled* version.
- **Editor toolbar:** status, "Draft saved 2 min ago", Save draft (also Ctrl/Cmd + S), Preview, Publish now, Schedule, Discard, History.
  - **Autosave** 3 seconds after you stop typing. Consecutive autosaves by one person update one version, so history isn't flooded.
  - **Unsaved-changes warning** when leaving the page.
  - **Conflicts:** if someone else saved while you were editing, saving stops with a "Reload" prompt instead of overwriting their work.
  - **Validation:** drafts may be incomplete but never contain HTML or unsafe links. Publish and Schedule require every field. Errors show next to the fields.
- **Preview** opens the real public page with your draft and a "Preview" bar. It uses Next.js Draft Mode, turned on only by the signed-in `/admin/preview` route; visitors never see drafts. "Exit preview" turns it off.
- **Schedule** a draft for a date and time in Pakistan time (PKT). The snapshot is fixed when you schedule; later edits are not included unless you schedule again.
- **History:** list of versions with who and when, Compare (field-by-field differences with the editor) and Restore (copies the old version into a new draft; nothing goes live until you publish).
- **First open:** the content that exists in the code (`src/lib/legal.ts`) is imported as version 1, published. Until then, and whenever no database is configured, the website shows the code version, exactly as before.
- The website caches published pages and refreshes exactly the affected pages (and the sitemap) on publish.

### Scheduled publishing in production

Vercel Hobby runs crons only once a day, so scheduled items are published by **three** mechanisms:

1. **External scheduler every 5 minutes (set this up):** [cron-job.org](https://cron-job.org) (free) or a GitHub Actions schedule calling
   `GET https://<your-domain>/api/cron/publish` with the header `Authorization: Bearer <CRON_SECRET>`.
2. **Vercel Cron once a day** (`vercel.json`, 00:00 UTC = 05:00 PKT) as a backstop. Vercel sends the same header automatically when `CRON_SECRET` is set.
3. **Dashboard safety net:** opening the dashboard publishes anything overdue.

Without `CRON_SECRET` the endpoint answers 503 and does nothing. A wrong or missing secret gets 401. Running it twice at once never publishes an item twice.

### Media library (`/admin/media`)

- Upload by drag and drop or file picker: JPEG, PNG, WebP, AVIF or GIF, up to 8 MB. **SVG is refused** (it can carry scripts).
- The browser uploads straight to storage with a short-lived signed URL; the server then reads the stored bytes, identifies the real image type and pixel size, and deletes anything that isn't a valid image (a renamed file is refused).
- Details: alt text, caption, folder, and credit (creator, source, licence, links; https only). Cards without alt text are flagged.
- Search by name, alt text or caption; filter by folder; create, rename and delete folders (Editors and Super Admins; deleting a folder keeps its files as "Unfiled").
- **Usage protection:** an image used by any published, draft or scheduled content can't be deleted (checked by the app and by the database).
- Authors can edit and delete only their own uploads.

## Website management (Phase 3)

Every module below uses the content engine above, so they all share the same draft, preview, publish, schedule, history and restore workflow. Each one imports the content that is in the code the first time it is opened (version 1, published), so the website looks the same until you publish a change.

| Module | Admin | What you can do | Shown on |
| --- | --- | --- | --- |
| **Pages** | `/admin/pages` | For Home, About, Contact, Industries, Services and the six service pages: reorder, hide or show the designed sections; edit the text of every designed section (headings, intros, cards, lists, steps, FAQs, photos; the Team section is edited in Team); add generic sections (Text, Image and text, Cards, Questions and answers, Call to action) anywhere; set the SEO. Create, publish, unpublish and delete your own pages at `/<address>`. | The page itself; the sitemap |
| **Blog** | `/admin/blog` | Create, edit, publish, schedule, unpublish and delete articles (body blocks, featured image, category, tags, SEO, preparation note). Categories and author under "Categories & author". The seven original articles keep their slugs. | `/blogs`, `/blogs/<slug>`, sitemap |
| **Team** | `/admin/team` | Section heading; members (photo, name, role, responsibilities, bio, profile links), reorder | About page |
| **Site settings** | `/admin/settings` | Contact details, social links, header menu and services dropdown, header/footer buttons, footer text and links, default SEO and share image | Every page |
| **SEO** | `/admin/seo` | One overview of the search title, description, canonical and indexing of every page, article and legal page, with length and duplicate checks; each row links to its editor | — |
| **Legal pages** | `/admin/legal` | As in Phase 2 | `/privacy`, `/terms`, `/disclaimer` |
| **Inquiries** | `/admin/inquiries` | Contact-form and call-request submissions stored by `/api/inquiry` (same-site only, honeypot, 5 per 10 minutes per IP hash): search, filter, status (new → contacted → qualified → won/lost/spam), private notes. Web3Forms email stays the source of truth. | — |

**Pages: what stays fixed.** The designed sections (the eagle hero, illustrations, card fans, etc.) are part of the site's design: they can be moved and hidden, not deleted, and their text is editable only where the section exposes copy (`src/lib/copy/*`, listed in `docs/cms-status.md`). Generic sections use the site's own type, colours and buttons, so new content matches the rest of the site. Built-in pages can't be unpublished or deleted.

**Custom pages** live at `/<address>`. Addresses used by the site (`about`, `blogs`, `admin`, …) are refused. Unpublished or unknown addresses get a real 404 from `src/proxy.ts`.

## Security model

- [`src/lib/auth/dal.ts`](../src/lib/auth/dal.ts) is the only thing that decides who the user is.
  - Pages call `requireUser` / `requirePermission`.
  - Server actions and route handlers call `assertUser` / `assertPermission`. Content actions also check the item's collection permissions.
- [`src/proxy.ts`](../src/proxy.ts) only redirects visitors with no session cookie to the sign-in page. It is not a security boundary.
- Tested on 7 Dec 2026:
  - Replaying a genuine Super-Admin-only action with no cookie, a forged cookie, an Author with a pending password change, or an Author session: all refused, database unchanged.
  - `/admin/preview` with no or a forged session: redirected to sign-in, no Draft Mode cookie set.
  - `/api/cron/publish` without or with a wrong secret: 401.
  - Local upload route without a session: 401. Media path traversal: 404.
  - "Exit preview" only redirects to same-site paths.
  - Author: Legal pages refused and hidden; Media upload allowed, no folder management.
- `/admin` responses carry `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `nosniff`, `no-store`, `noindex` and `Referrer-Policy: same-origin` ([`next.config.ts`](../next.config.ts)). A nonce-based script CSP is planned for Phase 6.
- All tables live in the private `cms` schema with row-level security on and no policies. Migration `0001` also revokes Supabase's `anon` / `authenticated` / `service_role` API roles from that schema. The app connects as the database owner, from the server only.
- The Draft Mode cookie lasts until the browser closes and is regenerated with every build. A preview link can't be shared: the cookie is set only for the signed-in user who opens it.
- **Known trade-off:** anyone who knows a username can trigger its lockout for up to 30 minutes. That is the price of per-account brute-force protection. Another Super Admin can still sign in.

## Environment variables

Set these in Vercel → Project → Settings → Environment Variables, and in `.env.local` for local work. All are server-only: never prefix them with `NEXT_PUBLIC_`.

| Variable | Where to find it | Used for |
|---|---|---|
| `DATABASE_URL` | Supabase → Project Settings → Database → Connection string → **Transaction pooler** (port 6543) | The app |
| `DATABASE_URL_DIRECT` | Same page → **Session pooler** or direct connection (port 5432) | Migrations |
| `DATABASE_POOL_MAX` | Optional (default 5) | Connections per server instance |
| `ADMIN_INITIAL_USERNAME`, `ADMIN_INITIAL_DISPLAY_NAME`, `ADMIN_INITIAL_PASSWORD` | You choose; **only while bootstrapping** | First Super Admin |
| `CRON_SECRET` | You choose: a random string of 16+ characters | Scheduled publishing endpoint |
| `SUPABASE_URL` | Supabase → Project Settings → API → Project URL | Media storage |
| `SUPABASE_SERVICE_ROLE_KEY` | Same page → `service_role` secret | Media storage (server only; never expose it) |
| `SUPABASE_MEDIA_BUCKET` | Optional (default `media`) | Storage bucket name |
| `CMS_LOCAL_MEDIA_DIR` | A local folder; **development only**, ignored on Vercel | Uploads without Supabase |
| `GA4_PROPERTY_ID`, `GA4_CLIENT_EMAIL`, `GA4_PRIVATE_KEY` | GA4 property + Google Cloud service account ([analytics.md](analytics.md)) | Website Analytics (optional) |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | GA4 web data stream; **public by design** (the one exception to "server-only") | Consent-gated tracking tag (optional) |

Without `DATABASE_URL`, the public site builds and runs normally (legal pages come from the code), and `/admin` shows an "Admin not configured" page. Without the Supabase variables, the Media page lists files but uploads are switched off with a notice.

## First-time setup

1. Create a Supabase project. Copy both connection strings into `.env.local` (and into Vercel).
2. Apply the migrations:
   ```powershell
   npm run db:migrate
   ```
   `npm run build` also runs this first, so Vercel deployments migrate automatically. With no database configured it skips.
3. Create the first Super Admin. Pick a strong temporary password: 12+ characters, not common, not containing the username.
   ```powershell
   $env:ADMIN_INITIAL_USERNAME = "siko"
   $env:ADMIN_INITIAL_PASSWORD = "<strong temporary password>"
   npm run admin:bootstrap
   Remove-Item Env:ADMIN_INITIAL_PASSWORD
   ```
   The script refuses weak passwords and refuses to run once any user exists. If you put the password in `.env.local` instead, delete it afterwards.

   **Local development only** (site not live): a weak temporary password is accepted with the dev flag, passed inline and never written to a file:
   ```powershell
   $env:ADMIN_INITIAL_USERNAME = "siko"; $env:ADMIN_INITIAL_PASSWORD = "<temporary>"
   npm run admin:bootstrap -- --dev-temporary-password
   Remove-Item Env:ADMIN_INITIAL_PASSWORD, Env:ADMIN_INITIAL_USERNAME
   ```
   - The script refuses the flag when `NODE_ENV=production`, `VERCEL` or `CI` is set.
   - Sign-in refuses *any* password that fails the policy unless the server is `next dev` (not on Vercel) **and** the account still has to change its password. So it never works on `next start` or a deployment, even against the same database.
   - The forced change requires a strong password. Saving it replaces the hash, which invalidates the temporary one, and signs out every other session.
   - Before going live, make sure the owner has changed the password. The Users page shows "Temporary password" until then.
4. Sign in at `/admin/login`, then set your own password when prompted.
5. **Media:** in Supabase → Storage, create a bucket named `media` and mark it **Public**. Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
6. **Scheduling:** set `CRON_SECRET` in Vercel, redeploy, then create the 5-minute job at cron-job.org (see above).

## Changing the schema

Edit [`src/lib/db/schema.ts`](../src/lib/db/schema.ts), then run `npm run db:generate`. That writes a new SQL file into `drizzle/`; keep it with the code, then run `npm run db:migrate`.

## Adding a content module

1. Describe its data with two zod schemas (draft: shape and safety; publish: everything required) in `src/lib/cms/collections/<name>.ts`.
2. Register it in [`src/lib/cms/registry.ts`](../src/lib/cms/registry.ts): permissions, public path, cache tags, optional seed from the existing TS module.
3. Add a cached public reader in [`src/lib/cms/public.ts`](../src/lib/cms/public.ts) (fall back to the code content when there is no database).
4. Build the form: describe the fields as a spec (`src/lib/cms/spec.ts`; the zod schemas can be derived from it with `objectSchema`) and render it with `EntryForm` (`components/admin/content/entry-form.tsx`), which wires `useEntryEditor`, `EditorToolbar` and `HistoryDrawer`.

### Making a built-in section's copy editable

1. Move the text the component shows into a defaults object in `src/lib/copy/<page>.ts` and register it in `PAGE_COPY` (`src/lib/copy/index.ts`). The admin form is derived from its shape (`src/lib/cms/derive.ts`); list paths in `growable` let items be added and removed.
2. Give the component a `section?: object` prop and read its copy with `copyOf<Copy>(XX_COPY["type"], section)` (client components: `{ ...XX_COPY["type"].defaults, ...section }`, so they don't import every page's copy). Pass the section's data from the page's `builtins` map: `"type": (s) => <X section={s} />`.
3. Highlighted words in a heading are written `**like this**` in the copy and rendered with `<Accented text={…} as="span" className="…" />` (`components/page-builder/accent.tsx`), which keeps each section's own highlight element and classes. Such heading fields get a hint and are plain text (no links).
   Other text fields can highlight too: list their paths in the `accent` option (e.g. `accent: ["cardText"]`).
4. Keep behaviour out of the copy: buttons that open the inquiry form or the booking page, in-page jumps, illustrations, breadcrumbs and cross-links stay in the component; only their labels (and plain `…Href` links) are copy. List extra must-fill paths in `required`.
   - Lists from `src/lib/<service>.ts` whose items carry design data (ids, icons, previews, diagram spots): put only the text in the defaults and render `overlay(CODE_LIST, c.list)` (`src/lib/copy/plain.ts`), which lays the stored items over the code items by position and keeps the code length; don't mark such lists `growable`. `plain()` strips functions and components when a whole object is copied.
   - Never put arrays or objects in a `hidden` path: hidden fields only hold single values, so publishing fails. Leave design-only lists out of the copy and read them from code.
   - Running text with links: write `[text](/path)` in the copy and render `<Inline text={…} linkClassName="…" />` (`components/page-builder/generic-sections.tsx`) to keep the section's own link style.
   - Data shown on more than one page lives with one page: the industry profiles are edited on the Industries page (`ind.grid`), and `industryProfiles(page.data.sections)` merges them for the Industries hero, the solution map and the Home preview (Home reads the Industries page too).
5. Check the page still renders byte-identically (avoid adjacent text expressions like `<span/> {x}`: write ``{` ${x}`}``), and run `cms-pages.test.mjs` (every default must be publishable). Stored pages pick the new fields up from the defaults automatically.

## Tests

```powershell
$env:TEST_DATABASE_URL = "postgres://postgres:postgres@127.0.0.1:<port>/postgres"
npm test
```

- `scripts/test/engine.test.mjs`: the content engine against a real PostgreSQL. It **deletes and re-imports** the legal pages and writes activity rows, so point it only at a throwaway database (it refuses Supabase URLs). Without `TEST_DATABASE_URL` it is skipped.
- `scripts/test/sniff.test.mjs`: the upload image check, against every image in `/public` (no database needed).
- `scripts/test/cms-spec.test.mjs` and `cms-pages.test.mjs`: field specs, safety rules (no HTML, safe links), and that every seed (articles, settings, team, pages and their section copy) is publishable as imported (no database needed).

## Local testing without Supabase

Any PostgreSQL 15+ works. Phases 1–2 were tested against a throwaway embedded PostgreSQL (the `embedded-postgres` npm package, kept outside the repo) with `DATABASE_URL=postgres://postgres:postgres@127.0.0.1:<port>/postgres`. PGlite's socket server is **not** suitable: it fails on extended-protocol queries ("unnamed prepared statement does not exist"). For media, set `CMS_LOCAL_MEDIA_DIR` to a folder outside the repo.
