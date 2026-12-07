# NovaroX Admin / CMS — implementation plan

Status:
- **Phase 1 (foundation) done.** Database, sign-in, sessions, lockout, roles, Users, Activity log and the dashboard. See [cms.md](cms.md).
- **Phase 2 (content engine + media) done.** Versioned drafts, autosave, preview, publish, schedule (cron endpoint + Vercel daily backstop + dashboard safety net), history with compare and restore, and the media library. The pilot module is Legal pages: `/privacy`, `/terms`, `/disclaimer` and their sitemap entries now read from the CMS (falling back to `src/lib/legal.ts` without a database).
- Phases 3–6 not started. Every other public page still reads its content from the TypeScript modules in `src/lib`.

## 0. What the repository has today

| Area | Today | Effect on the CMS |
|---|---|---|
| Stack | Next 16.5 App Router, `cacheComponents` + `partialPrefetching`, React 19.3, Tailwind v4, `motion`, `lucide-react` | Public reads must use `"use cache"` + `cacheTag`. Publishing invalidates with `updateTag` (server actions) or `revalidateTag` (route handlers / cron). |
| Dependencies | `next`, `react`, `react-dom`, `motion`, `lucide-react` only | There is no database, ORM, auth or storage library. Everything listed in §1–2 is new. |
| Content | Typed TS modules: `content.ts`, `team.ts`, `faqs.ts`, `industries.ts`, six service modules, `legal.ts`, `site-config.ts`, `blog/*` (7 articles, `Block[]` bodies, `images.ts`) | This becomes the **seed** for the database. After migration, the components keep their JSX and only change where the data comes from. |
| Blog 404s | `src/proxy.ts` checks the static `BLOG_SLUGS` | Has to switch to published slugs from the database (§6.4). |
| Inquiries | Web3Forms (sends the email) + `api/inquiry` stub | The stub becomes a real, rate-limited insert. Web3Forms stays the email channel. |
| Testimonials | 8 **placeholder** slots in `content.ts` (`"Editable sample testimonial…"`), component not rendered | Migrated as **unpublished drafts** that are clearly marked as placeholders, so nothing fake can go live. |
| Pricing | `components/sections/pricing.tsx`, rendered on Home | Migrated as is. |
| Portfolio | Does not exist | New collection, empty, hidden behind a setting. |
| Images | `/public/images/**`, credits in `docs/image-credits.md` | Existing files keep their URLs and are registered as media records. New uploads go to object storage. |

## 1. Database & storage architecture

**Chosen: Supabase (Postgres + Storage).** The app talks to it only from the server.

- **Postgres** handles relational data (users, sessions, versions, inquiries, logs) and JSONB content in one place, with transactions for publish and restore.
  - The app connects through Supabase's transaction pooler (port 6543, prepared statements off), which suits serverless functions.
  - Migrations use the direct or session connection.
  - The connection strings come from your Supabase project (Project Settings → Database). I will not invent any.
- **Supabase Auth is not used.** Login is the app's own (§2), because the brief needs username login, forced password change and three custom roles.
- **Supabase's public Data API must not expose CMS tables.**
  - Every CMS table lives in a private `cms` schema that the Data API does not serve.
  - RLS is enabled on every table, with no policies.
  - Together these mean the project's `anon` key can never read users, sessions or drafts, even though that key is public by design.
- **Supabase Storage** for uploads. Vercel has no persistent filesystem, so nothing will write to `public/` in production.
  - One public bucket `media` holds published images. Uploading needs a **signed upload URL**, which the server issues only after the auth and role check.
  - The browser uploads straight to Storage, which avoids Vercel's 4.5 MB function body limit.
  - Deleting files happens on the server with the service-role key, which is never sent to the browser.
  - `next.config.ts` gets `images.remotePatterns` for the project's `*.supabase.co` storage host.
- **Rate limiting & lockout** are stored in Postgres (a `login_attempts` table), so no Redis is needed.

New dependencies are **pending your approval** (see the list in the chat). Charts and the block editor are built in-house, so they add no dependencies.

## 2. Authentication

Custom and small, following the Next.js *Authentication* and *Data Security* guides. Auth.js's credentials provider deliberately does not support database sessions, which this design needs.

### Users and roles
- Table `users(id, username unique, display_name, role, password_hash, must_change_password, disabled_at, last_login_at)`.
- Roles: `super_admin`, `editor`, `author`.

### Bootstrap (no default password anywhere)
- `npm run admin:bootstrap` reads `ADMIN_INITIAL_USERNAME` (`siko`) and `ADMIN_INITIAL_PASSWORD` from the environment.
- It refuses to run if any user already exists or if the password is weak (fewer than 12 characters, or on a common-password list).
- It creates the Super Admin with `must_change_password = true`.
- The env var is then removed. There is no public registration route.

### Hashing
- argon2id (memory-hard), with parameters stored in the hash so they can be raised later.

### Sessions
- A random 256-bit token is set in the cookie `__Host-nx_session`: `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, no `Domain`.
- Only its SHA-256 is stored, in `sessions(id_hash, user_id, created_at, last_seen_at, expires_at, ip_hash, user_agent)`.
- Lifetime: 12 h idle and 7 days absolute.
- The session is rotated on login and on password change. Logout and "sign out other devices" delete the rows.

### Forced password change
- While `must_change_password` is set, every admin page and action redirects to `/admin/account/password`. This is enforced in the data access layer, not just the UI.

### Brute-force protection
- Failures are counted per username and per IP hash in a sliding window.
- After 5 failures there is an exponential lockout (1 → 2 → 4 … 30 min).
- Unknown usernames still run a dummy hash, so response timing does not reveal which usernames exist. The message is always generic.
- Each lockout is written to the activity log.

### Authorization
- `src/lib/auth/dal.ts` (`server-only`) provides `requireUser()` and `requireRole(…)`. It is called at the top of **every** admin page, server action and route handler.
- `src/proxy.ts` only does an optimistic cookie-presence redirect for `/admin/*`. Security never depends on it or on the URL being hidden.
- Server Actions get Next's built-in Origin check. Route handlers that change data check `Origin` themselves.

### Permission matrix (summary)

| | Super Admin | Editor | Author |
|---|---|---|---|
| Users, roles, site settings, SEO defaults, nav/footer, backups, delete inquiries | ✓ | – | – |
| All content modules: edit, publish, schedule, restore | ✓ | ✓ | – |
| Blog: own drafts, submit for review, upload media | ✓ | ✓ | ✓ (cannot publish) |
| Inquiries: view, status, notes | ✓ | ✓ | – |
| Activity log | all | all | own |

With `cacheComponents`, admin pages read the session at request time, behind `<Suspense>`. The admin layout uses `export const instant = false`, as the auth guide describes for routes that must block. Public pages never read cookies, so their static shells are unaffected.

## 3. CMS content model

One generic **versioned entry engine** runs every module, so draft, autosave, publish, schedule, preview, history and restore are built once and behave the same everywhere.

```
entries(id, collection, slug, title, status, published_version_id, draft_version_id,
        scheduled_version_id, scheduled_at, author_id, created_at, updated_at, archived_at)
entry_versions(id, entry_id, data jsonb, kind[autosave|draft|published|restore],
        created_by, created_at, note)
```

- `collection` names a module (`blog_post`, `team_member`, `service`, `industry`, `faq`, `pricing_plan`, `testimonial`, `portfolio_item`, `client_logo`, `page`, `legal_page`, …).
- Singletons such as `site_settings`, `navigation`, `footer`, `seo_defaults` and `booking` are collections with one entry.
- Every collection has a **Zod schema** in `src/lib/cms/schemas/*`. The same schema validates admin forms on the server, types the public readers, and checks the seed against the current TS types.
- Statuses: `draft`, `in_review`, `scheduled`, `published`, `archived` for every collection. The blog uses all five; simpler modules hide `in_review`.
- The public site reads **only** `published_version_id`. Editing creates new versions and never touches the published one until Publish.

Other tables:
- `media(id, storage[supabase|local|public], path, url, mime, bytes, width, height, alt, caption, folder_id, credit jsonb, uploaded_by, created_at)`
- `media_folders`
- `media_usages(media_id, entry_id)`: rebuilt on every save by scanning the version's data. It blocks deletion of media that is in use and lists where it is used.
- `inquiries(id, created_at, name, email, phone, country, services, budget, message, status[new|contacted|qualified|won|lost|spam], notes jsonb, source)`
- `activity_log(id, at, user_id, action, collection, entry_id, summary, meta jsonb)`: append-only, with no edit or delete path in the app.
- `login_attempts`, `sessions`, `users`.

**Rich text without HTML injection.** The blog body stays the existing `Block[]` union:
- `p`, `h2`, `h3`, `ul`, `ol`, `table`, `image`, `callout`, `cta`, with inline `[text](url)` and `**bold**` only.
- The editor is a structured block editor: add, reorder, edit and remove blocks.
- **No HTML or script block exists**, and links must be `/…` or `https://…`.
- The existing article renderer keeps working unchanged, so the article design is untouched.
- TOC and reading time are derived exactly as now (`getToc`, `readingTime`).

## 4. Migrating the existing content

1. `scripts/seed.ts` imports the current TS modules and writes each item as an entry with **one published version**. It is idempotent: it matches on `collection` + `slug` and skips anything already present.
   - 7 blog articles, keeping slugs, dates, SEO fields, sources, related links and credits.
   - Team, services (all six modules), industries, FAQs, pricing, client logos, process steps, legal pages, and `siteConfig` as `site_settings`.
2. Existing `/public/images/**` files are registered as `media` rows (`kind=local`) with their credits from `images.ts`. Their URLs do not change.
3. Testimonials are imported as **drafts tagged "placeholder — not client-approved"**. The Testimonials section stays hidden until real, approved quotes are published.
4. **Parity check before switching any page:** a script renders every public route against the TS modules and then against the database, and diffs the visible text, `<title>`, meta, canonical and JSON-LD. Switching happens one module at a time, and `verify-changes.mjs` (97 checks) must stay green after each module.
5. After a module is switched, its TS module is moved to `scripts/seed-data/` so the seed is the only remaining copy. The site never reads two sources.

## 5. Admin interface

`/admin` route group with its own layout:
- A dark, premium theme scoped to the admin subtree, using its own palette tokens (deep slate/indigo with a cyan–violet accent, with orange used sparingly for brand moments). The public site remains light-only and is not restyled.
- `noindex`, and `Disallow: /admin` in `robots.ts`.
- Not included in the sitemap.

Pages:
- **Login**, **Change password**.
- **Dashboard**:
  - Welcome message with the date in Asia/Karachi.
  - Quick actions.
  - Metric cards: drafts, in review, scheduled, published, new inquiries, media in use. Every number is counted from the database.
  - Charts, built from real rows only:
    - Area chart: content activity per day (from `activity_log`).
    - Bar chart: inquiries per week by status.
    - Donut: content by status.
    - Line chart: publishes per week.
  - Live activity feed with type and date filters.
  - Recent edits, my drafts, upcoming scheduled items.
  - Empty states when there is no data. **There are no visitor numbers.** Traffic analytics would need a separate source, such as Vercel Web Analytics; the dashboard says so rather than inventing figures.
- **Module pages** (list + editor):
  - Website pages / sections
  - Blog
  - Media
  - Team
  - Services
  - Industries
  - Our Work (portfolio)
  - Pricing
  - Testimonials
  - FAQs
  - Inquiries
  - SEO manager
  - Navigation & footer
  - Site settings
  - Users
  - Activity log
- **Shared editor chrome**, the same on every module:
  - Status pill and last-saved time.
  - Save Draft, autosave (debounced, about 3 s after typing stops), and a `beforeunload` unsaved-changes warning.
  - Preview, Publish now, Schedule (date and time picker in Asia/Karachi, stored in UTC; Pakistan has no DST).
  - Discard draft.
  - Version history drawer with a diff, plus Restore (restoring creates a new draft and never rewrites history).
- **Charts** are small in-house SVG components (line, area, bar, donut) with tooltips and keyboard focus. They animate with `motion`, and the animation is skipped under `useMountedReducedMotion()`.
- **Responsive**: sidebar on desktop, collapsible drawer on tablet and mobile.

## 6. Publishing & preview

### 6.1 Reads
Public readers in `src/lib/cms/public.ts` follow this pattern:

```ts
export async function getPublished(collection, slug) {
  "use cache";
  cacheLife("max");
  cacheTag(`c:${collection}`, `e:${collection}:${slug}`);
  return db…published version…
}
```

- Pages call these readers in place of the TS imports. Pages that are static today stay prerendered.
- Wherever a page needs preview support, the outer (uncached) function checks `draftMode()` and routes to an uncached draft reader.

### 6.2 Publish
- A server action runs `requireRole`, then a transaction that sets `published_version_id`, writes the activity log and rebuilds media usages.
- It then calls `updateTag` for the entry, its collection and dependent tags (e.g. `sitemap`, `blog:index`).
- Editors see the change immediately, and the public site serves the new version on the next request.

### 6.3 Schedule
- Sets `scheduled_version_id` and `scheduled_at`.
- `GET /api/cron/publish` requires `Authorization: Bearer ${CRON_SECRET}`. It publishes everything that is due in one transaction per entry and calls `revalidateTag(tag, "max")`. `updateTag` is only allowed in server actions.
- **Chosen: Vercel Hobby + an external scheduler.** A free cron-job.org job (or a GitHub Actions schedule) calls the endpoint every 5 minutes with the bearer secret.
  - Scheduled items go live within about 5 minutes of their time.
  - `vercel.json` also adds the one daily Vercel Cron that Hobby allows, as a backstop.
- As a safety net, opening the admin dashboard also processes due items.
- The endpoint is safe to call repeatedly, so an extra call never publishes anything twice.

### 6.4 Blog 404s
- `generateStaticParams` reads published slugs from the database.
- `src/proxy.ts` (Node.js runtime) replaces the static list with a lookup through a small module-level cache (60 s TTL) of published slugs. Unknown slugs keep their real 404 status, and newly published posts resolve within a minute (immediately on the instance that published them).
- I will check this against the `instant = false` streaming behaviour before relying on it.

### 6.5 Preview
- `/api/preview?collection=…&slug=…` requires an admin session, enables `draftMode()` and redirects to the public URL.
- In draft mode, `"use cache"` functions re-execute. The readers serve the latest draft, and a small "Preview — draft content · Exit" bar (root layout, only when `isEnabled`) links to `/api/preview/exit`.
- The draft cookie is the standard `__prerender_bypass`. Without a valid admin session, preview is refused.

### 6.6 Sitemap & robots
- `sitemap.ts` reads published, indexable entries (`cacheTag("sitemap")`).
- Per-entry SEO controls (noindex, canonical) feed `generateMetadata`.
- `LEGAL_DRAFT` becomes a setting.

## 7. Production deployment (Vercel + Hostinger domain)

### Environment variables

| Variable | Set by | Purpose |
|---|---|---|
| `DATABASE_URL` | You, from Supabase → Database → transaction pooler | Postgres (app) |
| `DATABASE_URL_DIRECT` | You, from Supabase → Database → session or direct | Migrations |
| `SUPABASE_URL` | You, from Supabase → API | Storage API |
| `SUPABASE_SERVICE_ROLE_KEY` | You, from Supabase → API (**secret, server only**) | Signed upload URLs, deletes |
| `CRON_SECRET` | You (random, 32+ bytes) | Scheduler and cron endpoint auth |
| `ADMIN_INITIAL_USERNAME`, `ADMIN_INITIAL_PASSWORD` | You, **only for bootstrap**, then delete | First Super Admin |
| Existing `NEXT_PUBLIC_WEB3FORMS_KEY`, `NEXT_PUBLIC_BOOKING_*` | You | Unchanged |

### Build and migrations
- Migrations run with `drizzle-kit migrate` as a build step (`npm run build` = `db:migrate && next build`) against the unpooled URL.
- The build needs `DATABASE_URL`, because prerendering reads published content.
- For local development, use a separate Supabase project, or the Supabase CLI's local stack, so you never develop against production data.

### Domain
- Add the domain in Vercel → Domains.
- At Hostinger DNS, create exactly the records Vercel shows: an `A` record for the apex and a `CNAME` for `www`.
- Keep Hostinger's MX/email records untouched.
- Set `siteConfig` / site URL to the final domain.

### Backups
- Supabase backups. The free plan has no downloadable daily backups and no point-in-time restore; check your plan. This makes the export below important.
- Super-Admin "Export everything" (JSON of all entries, versions and media metadata) from Settings.
- In-app version history for every entry.

## 8. Security

- Everything in §2:
  - argon2id hashing.
  - Hashed, rotating session tokens in `__Host-` HttpOnly/Secure cookies.
  - Forced first-login password change.
  - Per-user and per-IP lockout.
  - Data-access-layer checks on every action.
  - No registration route.
- **No secrets in client code.** Only `NEXT_PUBLIC_*` values reach the browser. DB, auth and storage modules import `server-only`; the Supabase service-role key is read only in `src/lib/media/storage.ts`.
- **Input:** every action validates with Zod on the server and ignores client-sent roles or IDs it doesn't own.
  - Block content cannot contain HTML.
  - URLs must use `/` or `https:` (`javascript:` and `data:` are rejected).
  - JSON-LD is serialised with `<` escaped.
- **Uploads:** JPEG, PNG, WebP and AVIF only, checked by magic bytes server-side. SVG is refused because it is an XSS vector. Size cap is 8 MB, and filenames are randomised.
- **Inquiry endpoint:** honeypot field, rate limit per IP, field length caps. It stays best-effort, so it can never break the form.
- **Headers on `/admin`:** `X-Frame-Options: DENY`, strict `Content-Security-Policy`, `Referrer-Policy: same-origin`, `Cache-Control: no-store`.
- **Audit:** logins, failures, lockouts, publishes, deletions, role changes and exports are all logged. The log cannot be edited from the app.
- Before go-live: run `/security-review` on the finished change, and do a manual attempt to call every server action without a session or with a lower role.

## 9. Phases

| Phase | Delivers | Public site change |
|---|---|---|
| **1. Foundation** | Dependencies, Drizzle schema + migrations, bootstrap script, login/logout, sessions, forced password change, rate limiting, DAL, admin shell (dark theme, nav), Users, Activity log, dashboard with real counts | None |
| **2. Content engine + media** | Versioned entries, autosave, draft/publish/schedule/discard/history/restore, preview + draft bar, cron endpoint, Media library on Supabase Storage with usage protection | None |
| **3. Blog** | Seed 7 articles, Blog manager (block editor, SEO panel, review workflow, related/sources/TOC), DB-driven blog pages, proxy 404s, sitemap | Blog reads from DB; parity diff must be identical |
| **4. Site content** | Settings, navigation & footer, team, services ×6, industries, FAQs, pricing, logos, process, legal, SEO manager | Every page reads from DB; parity diff identical; 97 smoke checks green |
| **5. New modules + dashboard** | Inquiries (persisted, status, notes, delete), Testimonials (placeholders stay drafts), Portfolio (hidden until enabled), all dashboard charts, filters and feed | Inquiries stored. Nothing new visible until you publish it |
| **6. Hardening & launch** | Security headers, export/backup, security review, docs (`docs/cms.md`), Vercel + Hostinger deployment checklist, CLAUDE.md update | None |

Each phase ends with lint, `tsc`, `next build`, the smoke script, and a browser walk-through of the admin.
