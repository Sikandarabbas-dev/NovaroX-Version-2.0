# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Important: bleeding-edge stack

Next.js **16.5** (App Router, Turbopack), React **19.3**, Tailwind CSS **v4**, ESLint 10. APIs differ from older training data — read the relevant guide in `node_modules/next/dist/docs/` before using a Next.js API (see AGENTS.md). `next.config.ts` enables `cacheComponents` and `partialPrefetching`, so caching uses the `"use cache"` directive + `cacheLife()` from `next/cache` (see `src/app/sitemap.ts`), not the old `revalidate`/`fetch` cache options.

## Commands

```powershell
npm run dev      # dev server on http://localhost:3000
npm run build    # db:migrate (skips without DATABASE_URL) + production build (also type-checks)
npm run db:generate      # write a SQL migration into drizzle/ after editing src/lib/db/schema.ts
npm run db:migrate       # apply migrations (DATABASE_URL_DIRECT or DATABASE_URL)
npm run admin:bootstrap  # one-time: first Super Admin from ADMIN_INITIAL_* env vars
npm test         # node:test suites in scripts/test/ (engine tests need TEST_DATABASE_URL, a throwaway Postgres)
npm run lint     # eslint (flat config: next core-web-vitals + typescript)
npx tsc --noEmit # type-check only
```

`npm test` runs `scripts/test/*.test.mjs` with Node's test runner; `scripts/test/ts-hooks.mjs` lets them import the app's TS server modules (`@/` alias, `--conditions=react-server`). To run one file: `node --conditions=react-server --import ./scripts/test/ts-hooks.mjs --test scripts/test/<file>`. The engine test deletes and re-imports CMS content, so never point `TEST_DATABASE_URL` at a real database. `verify-changes.mjs` is an ad-hoc Playwright smoke script (uses installed Chrome via `channel: "chrome"`) for Home/About/Contact and `/book-a-call`: italics, the full-screen eagle hero (cards and light lines removed, transparent Home header at the top), the client-logo marquee (seamless loop, no filters on logos), the How We Work card fan (hover/keyboard/touch), the Services menu links, social URLs, booking CTAs, the multi-step form, the country selector, reduced motion and responsive overflow. It mocks `api.web3forms.com` so nothing is really sent; set `BASE` to test another server:

```powershell
node verify-changes.mjs   # requires `npm run dev` running on :3000
```

Its assertions encode specific past content decisions (e.g. phone number, card counts, placeholders) — update it when intentionally changing that content.

## Environment

Copy `.env.example` to `.env.local`:
- `NEXT_PUBLIC_WEB3FORMS_KEY` — Web3Forms access key used by the contact form.
- `NEXT_PUBLIC_BOOKING_URL` — legacy external booking link, still used only by the Digital Marketing page's booking CTA.
- `DATABASE_URL` / `DATABASE_URL_DIRECT` — Supabase Postgres (transaction pooler / session or direct) for the admin CMS; server-only. Without them the public site still builds and `/admin` shows "not configured". `ADMIN_INITIAL_*` are only for `admin:bootstrap`. `CRON_SECRET` guards `/api/cron/publish` (scheduled publishing); `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` / `SUPABASE_MEDIA_BUCKET` enable media uploads; `CMS_LOCAL_MEDIA_DIR` is a dev-only local media store. See `docs/cms.md`.
- `NEXT_PUBLIC_GA_MEASUREMENT_ID` (public) and `GA4_PROPERTY_ID` / `GA4_CLIENT_EMAIL` / `GA4_PRIVATE_KEY` (server-only): optional Google Analytics 4; see `docs/analytics.md`.
- `NEXT_PUBLIC_BOOKING_EMBED_URL` — optional Cal.com/Calendly event URL embedded on `/book-a-call`. When empty, that page takes a call *request* (preferred days/times) sent via Web3Forms that NovaroX confirms by email; it never shows invented availability.

## Architecture

Marketing site for NovaroX Digital. Path alias `@/*` → `src/*`.

- **Routes** (`src/app`): `/` (home), `/about`, `/contact`, `/industries`, `/services` (overview, list from Site settings), `/services/digital-marketing`, `/services/web-development`, `/services/ecommerce-development`, `/services/ai-automation`, `/services/graphic-designing`, `/services/ai-business-solutions`, `/book-a-call` (15-minute discovery call; `components/booking/call-booking.tsx`), the legal drafts `/privacy`, `/terms`, `/disclaimer` (CMS-managed via `getLegalPage` in `src/lib/cms/public.ts`; `src/lib/legal.ts` is the seed and no-database fallback; `[[…]]` = placeholder; each page's `pendingReview` flag keeps it noindex and out of the sitemap; see `docs/legal.md`), plus `robots.ts` / `sitemap.ts`. Each page is a thin server component that composes section components and exports its own `metadata` (canonical, OpenGraph) and, for contact/service pages, inline JSON-LD. When adding a route, also add it to `sitemap.ts` (and, for a top-level route, to `RESERVED_PAGE_SLUGS`). Pages created in the CMS are served at `/<slug>` by `src/app/[slug]/page.tsx`.
- **Components** are grouped by page: `components/sections/*` (home page + shared `SiteHeader`/`SiteFooter`), `components/about/*`, `components/contact/*`, `components/industries/*`, `components/services/<service>/*` (prefixed, e.g. `dm-*`). Shared primitives live in `components/ui/*` (`Reveal`, `SectionHead`, `InquiryCta`).
- **Content is data-driven** from `src/lib/*`: copy, lists, FAQs, team, and service definitions live in typed TS modules (`content.ts`, `faqs.ts`, `team.ts`, `digital-marketing.ts`), and components map over them. Edit copy there rather than in JSX. Each service page has its own module (`web-development.ts`, `ecommerce-development.ts`, `ai-automation.ts`, `graphic-design.ts`, `ai-business-solutions.ts`; the Industries page uses `industries.ts`).
- **Blog ("NovaroX Insights")**: `/blogs` and `/blogs/[slug]` (static via `generateStaticParams`; the slug is read outside `<Suspense>` with `instant = false` to avoid a streamed-fallback layout shift; `src/proxy.ts` + `src/lib/blog/slugs.ts` give unknown slugs a real 404, so keep `slugs.ts` in sync when adding articles). Content lives in `src/lib/blog/` (typed `Article` blocks, one module per article, images in `images.ts`); pages and `components/blog/*` only use `src/lib/blog/index.ts`. Every claim must trace to the article's `sources`; see `docs/blog.md` (model, popup, newsletter, AdSense notes) and `docs/blog-research.md`.
- **Admin / CMS** (`/admin`, being built in phases — plan in `docs/cms-plan.md`, setup and security model in `docs/cms.md`).
  - Stack: Supabase Postgres via Drizzle (`src/lib/db/schema.ts`, all tables in the private `cms` schema with RLS on; migrations in `drizzle/`, applied by `scripts/db-migrate.mjs`). The client in `src/lib/db/index.ts` must keep `prepare: false` **and `max_pipeline: 1`**: Supabase's transaction pooler (port 6543) hangs or cancels (57014) pipelined queries, which made every `Promise.all` page (the dashboard) never finish. Local Postgres doesn't show this, so probe against Supabase when touching DB config. Bound page reads with `withDbTimeout`; `(panel)/error.tsx` shows failures.
  - Auth is custom: argon2id hashes, hashed database sessions in `__Host-nx_session`, Postgres-backed lockout, forced first-login password change.
  - **Every admin page, server action and route handler must call the DAL in `src/lib/auth/dal.ts`** (`requireUser`/`requirePermission` in pages, `assertUser`/`assertPermission` in actions). The `/admin` branch in `src/proxy.ts` is only an optimistic redirect.
  - Record admin actions with `logActivity` (`src/lib/activity.ts`). The dashboard charts read only from real tables. Never add invented metrics.
  - Admin UI: dark theme scoped to `.adm-root` (`src/app/admin/admin.css`), components in `components/admin/*`, in-house SVG charts in `components/admin/charts.tsx` (validated dark palette, tooltips, table views).
  - Content engine (`src/lib/cms/`): `engine.ts` (immutable versions; draft/autosave/publish/schedule/discard/restore, `publishDue`), `registry.ts` (collections: zod draft + publish schemas, public path, cache tags, seed), `public.ts` (cached `"use cache"` readers tagged per collection/item; Draft Mode shows drafts, set only by `/admin/preview`). Server actions in `src/app/admin/content-actions.ts` refresh public pages with `updateTag`; the cron route uses `revalidateTag(tag, { expire: 0 })`. Editor UI: `useEntryEditor` + `EditorToolbar` + `HistoryDrawer` in `components/admin/content/*`. Rich text in content is `**bold**` / `[text](link)` / `[[placeholder]]` only — never HTML.
  - Media (`src/lib/media/`): Supabase Storage via signed upload URLs (browser uploads directly), then `finalizeUploadAction` sniffs the stored bytes (`sniff.ts`; no SVG). `media_usages` (rebuilt on every save from `mediaId` keys in content data) blocks deleting used files.
  - **Owner-only mode:** `OWNER_ONLY` in `src/lib/auth/roles.ts` lets only Super Admins sign in or keep a session (enforced in `getCurrentUser` and `loginAction`) and blocks account creation. `loginAction` refuses any password failing `checkPassword` outside `next dev`; `admin:bootstrap -- --dev-temporary-password` is the dev-only way to start with a weak temporary password.
  - **Website Analytics** (`/admin/analytics`, `analytics.view`): GA4 Data API via a zero-dependency service-account client (`src/lib/analytics/ga4.ts`), cached with `"use cache: remote"` + `cacheTag("ga4")` in `reports.ts`, which returns failures as values (thrown errors lose detail across the cache boundary). Public tracking is `components/analytics/google-analytics.tsx`: consent-first, path-only page views, never on `/admin`. Setup in `docs/analytics.md`; never invent IDs or metrics.
  - CMS-managed today: Legal pages, Site settings (`getSiteSettings`: header, footer, contact, social, default SEO), Blog (`src/lib/blog/store.ts`), Team (`getTeam`), and Pages (`getPage`). The TS modules in `src/lib` remain the seeds and the no-database fallback.
  - **Pages** (`src/lib/cms/collections/pages.ts`): every public page route is a thin server component that calls `getPage(slug)`, renders `<PageSections sections builtins>` (`components/page-builder/*`; each page passes its own map of designed section components, which can be moved/hidden but not deleted) and uses `withPageSeo` in `generateMetadata`. Generic sections (`src/lib/cms/sections/generic.ts`) can be added anywhere. A built-in section's copy is editable through `src/lib/copy/*` (`PAGE_COPY`; the form is derived by `derive.ts`) — now every designed section on every page except `about.team` (the Team collection); illustrations, demos and their sample data stay in code (pricing plans live in `home.pricing`; the lists in `src/lib/<page>.ts` and `content.ts` are only defaults). Components read it with `copyOf(…, section)`; highlighted heading words are `**…**`, rendered by `Accented` (`components/page-builder/accent.tsx`); lists carrying design data per item use `overlay()` (`src/lib/copy/plain.ts`); `hidden` paths must hold single values, never arrays. Industry profiles are edited on the Industries page and shared via `industryProfiles()` (Home reads that page too). Recipe in `docs/cms.md`. Custom pages are served by `src/app/[slug]/page.tsx`; `src/proxy.ts` 404s unknown ones and skips `RESERVED_PAGE_SLUGS`, so add new top-level routes there. Keep rendering byte-identical when the stored data equals the seed.
  - Admin component classes in `admin.css` are in `@layer components` so Tailwind utilities override them.
- **`siteConfig`** (`src/lib/site-config.ts`) is the single source for business contact details (email, phones, social URLs, address, booking path/embed URL, founding year) and the canonical site URL — never hard-code these. The "website" social icon deliberately points to `siteConfig.personalWebsite` (the founder's site), not the company site. Social icons render via `components/ui/social-links.tsx` (footer + Contact).
- **Contact form** (`components/contact/inquiry-form.tsx`, client component): a 3-step form (details → services → project) with a searchable country combobox (`components/ui/searchable-select.tsx` + `src/lib/countries.ts`); validates each step, submits to Web3Forms (`api.web3forms.com/submit`) as the source of truth, and fires a parallel best-effort POST to `src/app/api/inquiry/route.ts`, which stores the submission for `/admin/inquiries` (same-site only, honeypot, rate-limited; `src/lib/inquiries.ts`). The forms ignore its answer: failures must never break the user flow.

## Styling & motion conventions

- Tailwind v4 is configured in CSS, not a JS config: design tokens are in `@theme` in `src/app/globals.css` (colors `navy`, `ink`, `ice`, `mist`, `flame`, `steel`; `ease-out-expo`; Manrope is the single typeface — loaded once via `next/font/google` in `layout.tsx` as `--font-manrope`, and `font-sans`/`font-display`/`font-tech`/`font-mono` all resolve to it). Reusable classes (`.wrap`, `.eyebrow`, `.btn-primary`, `.btn-ghost-*`, …) are in `@layer components` there. Turbopack processes CSS via the `@tailwindcss/turbopack` loader configured in `next.config.ts`.
- Light-only site (`colorScheme: "light"`).
- Animations use `motion/react` (not `framer-motion`) with the shared ease `[0.16, 1, 0.3, 1]`. Respect reduced motion via `useMountedReducedMotion()` (`src/lib/use-mounted-reduced-motion.ts`, a `useSyncExternalStore` hook that is SSR-safe) — when it returns true, render content statically so nothing starts hidden (see `components/ui/reveal.tsx`).
- Icons come from `lucide-react`.

## Images

Service pages use **real photographs only**: no AI-generated images, licences verified on the source page, and no image reused across service pages. Record every image's source and licence in `docs/image-credits.md`, which also holds the full policy.
