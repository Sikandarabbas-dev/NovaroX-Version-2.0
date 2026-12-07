# CMS status checklist

Snapshot taken before the "Website Management CMS" build, from an inspection of the code, the
database schema (`src/lib/db/schema.ts`, migrations 0000–0002), `docs/cms-plan.md` and the
admin routes. "Completed" means it works end to end against the database, not just that a
screen exists. Updated as each phase lands (see the bottom of this file).

## 1. Completed before this build

| Feature | Evidence |
| --- | --- |
| Owner-only sign-in (argon2id, hashed DB sessions, lockout, forced password change) | `src/lib/auth/*`, `auth-actions.ts`, `OWNER_ONLY` |
| Users page (owner-only: no account creation) | `/admin/users` |
| Activity log (append-only) and dashboard charts from real tables | `/admin/activity`, `/admin` |
| Media library (Supabase Storage signed uploads, byte sniffing, usage tracking blocks deletes) | `/admin/media`, `src/lib/media/*` |
| Content engine: immutable versions, draft, autosave, preview (Draft Mode), publish, schedule, discard, history, restore | `src/lib/cms/engine.ts`, `content-actions.ts` |
| Scheduled publishing (cron route + dashboard safety net) | `/api/cron/publish`, `DuePublisher` |
| Legal pages managed in the CMS (Privacy, Terms, Disclaimer) incl. SEO title/description, noindex while pending review | `/admin/legal` |
| Website Analytics (GA4 Data API, consent-first tracking) | `/admin/analytics` |

## 2. Partially implemented

| Feature | What exists | What was missing |
| --- | --- | --- |
| Contact inquiries | 3-step form, delivered by Web3Forms email | `/api/inquiry` was a stub: nothing stored, no admin list or status |
| SEO | Hard-coded `metadata` per page; legal pages editable | No editing for any other page or for blog articles; no canonical/OG image/noindex controls |
| Global contact details | `siteConfig` in code | Not editable; footer hard-codes its own email/phone |
| Draft → preview → publish workflow | Works for legal pages | No other content used it |
| Engine | Edit existing items | No create or delete (needed for blog posts and new pages) |

## 3. Completely missing

- Website Pages manager (Home, About, Contact, Industries, Services index, six service pages, new pages)
- Section management (add, delete, hide/show, reorder; edit text, buttons, images)
- A `/services` index page (the header links to `/#services`)
- Blog manager (the seven articles are TypeScript modules)
- Blog categories and tags management
- Team management (team is a TypeScript module)
- Navigation, footer, CTA and site-wide settings
- SEO manager overview
- Inquiry storage, status tracking and admin screen

## Honest scope note

Most public-page copy is written directly in ~80 section components (headings, paragraphs,
buttons, image paths), and several lists are tied to bespoke illustrations by id. Making that
copy editable means moving it into CMS data with the current text as the seed, so the public
pages render exactly as before until something is changed. Decorative illustrations (the eagle
hero, the hand-drawn service previews) stay as designed; their text and images become editable
where the component shows text or a photo.

## Build phases

1. Site settings, navigation, footer and CTAs
2. Contact inquiries (storage, admin list, status, notes)
3. Blog manager (seven existing articles imported with the same slugs)
4. Team management
5. Pages and section manager (+ `/services` index, custom pages)
6. SEO manager
7. End-to-end verification and docs

Progress per phase is recorded below as it is verified.

## Progress

Verified on a local production build (`next build` + `next start`) against a throwaway local
PostgreSQL, never the live Supabase database. "Same" means the page's `<main>` HTML and its
`<head>` SEO tags were compared byte for byte with snapshots taken before the change (React's
generated `useId` values normalised).

| Phase | Status | What was verified end to end |
| --- | --- | --- |
| 1. Site settings | Done | Contact details, social links, header menu and services dropdown, footer and CTAs edited, published and shown on every page; unchanged output with the imported settings |
| 2. Contact inquiries | Done | Contact form and call requests stored by `/api/inquiry` (same-site, honeypot, rate limit); inbox with search, filters, status changes and notes; Web3Forms still the source of truth |
| 3. Blog manager | Done | The seven articles imported with the same slugs and render identically; create, draft (404 to visitors), preview, validation, publish, schedule, unpublish (immediate 404), republish, delete; categories, tags, featured image, SEO; sitemap follows publish/noindex |
| 4. Team | Done | About page identical after import; reorder, bio and profile links published to the page; restore v1 returns the original page |
| 5. Pages and sections | Done (see copy coverage) | All 11 website pages render identically from the CMS; hide a section, add a Text section (bold and link rendered), change the SEO title, publish, check the live page, then restore v1 and publish, which gives an identical page again; reorder a FAQ list; designed sections can't be deleted; `/services` overview added; custom page: reserved address refused, draft 404, validation lists missing fields, publish 200 with title/description/canonical, in the sitemap, noindex sets `robots` and leaves the sitemap, unpublish 404, delete |
| 6. SEO manager | Done | `/admin/seo` lists all 22 pages, articles and legal pages with title/description length and duplicate checks computed from their saved text, indexing state and edit links |
| 7. Checks and docs | Done | `npm run lint`, `tsc`, `npm run build`, `npm test` (43 tests, including the engine tests against Postgres), `verify-changes.mjs` (97/97) |

Bug found and fixed during testing: publishing straight after typing could report a false
"someone else saved" conflict (the editor sent the version id from before its own autosave).
Fixed in `use-entry-editor.ts` for every module.

Heroes and final CTAs (all 18): all 15 pages byte-identical after a clean build; About hero
label and button and the CTA heading (highlight) and text edited, scheduled and published by the
cron route, shown live; then version 1 restored and published, which gives the identical page
again. `npm test` 46/46, `verify-changes.mjs` 97/97. Bug found and fixed on the way: restoring a
version saved before a section's copy became editable gave a draft that couldn't be published
("fields need attention"); the engine now completes old versions with today's defaults on
restore, publish and schedule (`CollectionDef.upgrade`), and the editor gets the completed data.

Home middle sections (logos, services, about, industries, process, pricing): all 15 pages
byte-identical after a clean build; nine edits across all six sections (two-line heading with
highlight, a service card title, an About card, a process step title plus an added deliverable,
a plan feature, the pricing note) scheduled, published by the cron route and shown live;
version 1 restored and published gives the identical Home page. `npm test` 47/47,
`verify-changes.mjs` 97/97 (card fan, logo marquee, Services links).

### Copy coverage of the designed page sections

Editable today in the CMS:

- every page's **hero** (Home, About, Contact, Industries and the six service pages): small
  label, heading with its highlighted words, text, button labels and plain button links,
  location line, hero photo and alt text where the hero has a photo (Industries, AI Automation,
  Graphic Design, AI Business Solutions), Contact's topic list and its two cards;
- every page's **final call to action** (About, Industries and the six service pages): label,
  heading, text, button labels and links, plus AI Automation's "What happens next" steps and AI
  Business Solutions' question list;
- the whole **Home page**: client-logos heading (the logos themselves are fixed), the Services
  heading and the six service cards (title, tag, description, photo), About NovaroX with its
  three cards, the Industries preview's headings and labels, How we work with its six steps
  (title, description, deliverables), and Pricing (plans, prices, features, scope, labels and
  the note). Lists tied to a layout (6 cards, the 6-card fan, 3 plans) can be edited and
  reordered but not grown;
- every page's **FAQ list** (Home, Contact, Industries and the six service pages: add, remove,
  reorder, edit), the whole **Services overview** page, the **Team** section, and anything in
  **Site settings** (navigation, footer, contact details, CTAs).

Any page can also get new Text, Image and text, Cards, FAQ and Call-to-action sections anywhere.

- every **middle section** of About, Contact, Industries and the six service pages: labels,
  headings with their highlighted words, intro text, cards, lists, process steps, "why NovaroX"
  reasons, notes, captions, section photos and alt text, and links written as `[text](/path)`.
  The industry profiles (name, photo, summary, opportunities) are edited once on the Industries
  page and also feed the Industries hero index, the solution map and the Home preview;
- every **FAQ section heading** (label, heading, intro, note and button label where shown).

Every built-in section now has editable text except the About page's Team section, which is
managed in `/admin/team`.

Fixed by design (part of the look, not content): button behaviour (inquiry form, booking page,
in-page jumps), breadcrumbs, the About hero's facts row (from Site settings and the founding
year), the "Also from NovaroX" cross-links, and the illustrations and demos — sample dashboards
and their numbers, diagrams, the demo store, checkout phone, code editor, wireframe, chat and
workflow demos, the concept brand and artboards on Graphic Design, the concept app screens on AI
Business Solutions, real website screenshots, client logos and design-tool logos, each with its
"for illustration" note (the note text is editable). Lists whose items carry an illustration,
icon or diagram spot can be edited and reordered but not grown; plain lists (points, reasons,
technologies) can be grown.

All middle sections and FAQ headings: all 15 pages identical after a clean build (only React's
invisible text separators differ on Industries and the service pages). Edits on four pages (an
industry name, the Industries, AI Business Solutions and Contact FAQ headings, a Graphic Design
service title, an added tool, a text with a link, the step label, an AI Business Solutions
diagram node, checkpoint label and button label) scheduled, published by the cron route and shown
live, including the edited industry name on Home; version 1 restored and published gives
identical pages again. `npm test` 52/52, `verify-changes.mjs` 97/97, lint and `tsc` clean. Bug
found and fixed on the way: the Industries page couldn't be published because its copy carried
design-only lists (services per industry, clients per sector) as hidden fields; those stay in
code now, and a test checks that every page's defaults are publishable.

### Before going live

- Migration 0003 (inquiries) runs automatically on the next `npm run build` with
  `DATABASE_URL` set, like the earlier migrations.
- The first visit to each admin module imports the current website content as version 1; the
  public site looks the same before and after.
- The Privacy Policy draft should mention that contact-form inquiries are now also stored in the
  admin database (not only emailed), and for how long, before its legal review.
