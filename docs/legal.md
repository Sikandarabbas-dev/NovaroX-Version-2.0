# Legal pages (draft)

`/privacy`, `/terms` and `/disclaimer` are **draft templates, not legal advice**. They have not been reviewed by a lawyer and do not certify compliance with any law.

## Where things live

| Item | Location |
| --- | --- |
| All text | `src/lib/legal.ts`. Edit the copy here. |
| Shared layout | `src/components/legal/legal-page.tsx` |
| Metadata and JSON-LD | `src/components/legal/legal-meta.ts`. The JSON-LD is only WebPage and BreadcrumbList. |
| Routes | `src/app/{privacy,terms,disclaimer}/page.tsx` |
| Footer links | Bottom bar of `src/components/sections/site-footer.tsx` |

**Placeholders.** Text in `[[double brackets]]` renders as a highlighted amber placeholder.

## Draft mode

While `LEGAL_DRAFT = true` in `src/lib/legal.ts`:

- each page shows a "Draft — pending review" notice;
- the pages are `noindex, follow`;
- the pages are left out of `sitemap.xml`.

To publish:

1. Search `src/lib/legal.ts` for `[[` and resolve every placeholder.
2. Set `LEGAL_EFFECTIVE_DATE` and `LEGAL_LAST_UPDATED`.
3. Set `LEGAL_DRAFT = false`.

## Facts the drafts rely on

These were checked in the code on 6 December 2026. If any of them changes, update the Privacy Policy.

- **Contact form.** Submissions go to Web3Forms, which emails them to `siteConfig.email` (a Gmail inbox). A parallel POST to `/api/inquiry` is a stub that stores nothing.
- **No tracking.** There are no analytics, advertising scripts, tracking pixels or site-set cookies.
- **No third-party loads.** Fonts (Manrope via `next/font`) and images are self-hosted.
- **Session storage.** The only browser storage is the `sessionStorage` key `nx-insights-prompt:<slug>`, which records the blog suggestion-box state.
- **Share buttons.** These are plain links with no third-party scripts.
- **Newsletter.** It is disabled and collects nothing.

Changes that require a policy update:

- analytics, AdSense or other ads;
- embedded video, maps or chat widgets;
- a database or CRM for enquiries;
- a live newsletter;
- a new form provider or email provider.
