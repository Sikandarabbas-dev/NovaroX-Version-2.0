# NovaroX Insights (blog)

Routes:

- `/blogs` is the homepage. It has a featured story, a category filter, the latest articles, editor's picks, a newsletter block and a final CTA.
- `/blogs/[slug]` is an article page. Pages are statically generated with `generateStaticParams`.

Research, keyword plan and verified sources are in `docs/blog-research.md`. Image credits are in `docs/image-credits.md`, in the "Blog" section.

## Content model (CMS-ready)

- **Types.** `src/lib/blog/types.ts` defines `Article`, `Block`, `BlogImage`, `Source`, `Author` and `ServicePrompt`.
- **Articles.** Each article is one typed module in `src/lib/blog/articles/`.
- **Images.** All images are in `src/lib/blog/images.ts`, with alt text and credit.
- **Data access.** `src/lib/blog/index.ts` is the only data layer used by pages and components. It provides `getArticles`, `getArticle`, `getFeatured`, `getEditorsPicks`, `getRelated`, `getToc`, `readingTime` (200 wpm), categories and authors.

Article body content is an array of blocks:

- `p`, `h2`, `h3`
- `ul`, `ol`
- `table`
- `image`
- `callout` (note, tip or warning)
- `cta`, an inline service CTA built from the article's `service` and `prompt`

Inline text supports `[text](/path-or-https-url)` and `**bold**`. Internal links render as blue `#2563EB` contextual links. External links open in a new tab and carry `rel="noopener noreferrer"`.

Heading ids are generated from the heading text. They drive the table of contents and the anchor links.

### Adding an article

1. Add a module in `articles/` and register it in `ALL` in `index.ts`.
2. Add its images to `public/images/blog/`, `images.ts` and `docs/image-credits.md`.
3. The sitemap, static params and related-article links update automatically from the data.

### Connecting a CMS later

Re-implement the functions in `src/lib/blog/index.ts` so they fetch from the CMS and return the same `Article` shape. Cache the fetches with `"use cache"` and `cacheLife()`.

The blocks map naturally onto Portable Text, Contentful rich text or Markdown/MDX with a small adapter. No component changes should be needed. An admin dashboard was intentionally not built.

## Fields to set per article

| Field | Purpose |
| --- | --- |
| `seoTitle` | The `<title>`. Keep it to about 60 characters or fewer. |
| `description` | Meta description. Keep it to about 160 characters or fewer. |
| `category` | One of the six categories. Categories with no articles are hidden from the filter. |
| `service` | Optional. When set together with `prompt`, enables the inline CTA and the contextual popup. |
| `featured` | Exactly one article should set this. |
| `editorsPick` | An editorial choice. It is not a popularity signal; never label articles as "popular" without real data. |
| `publishedAt` / `updatedAt` | ISO dates. Change `updatedAt` whenever an article is materially revised. |
| `authorId` | Currently `editorial`, the "NovaroX Editorial Team" organisation byline. |
| `sources` | Every factual claim should trace to one of these. |

## Contextual service popup

`ServicePopup` (`components/blog/service-popup.tsx`) behaves as follows:

- It appears once 50% of the article body has been scrolled.
- It shows at most once per article per browser session. The `sessionStorage` key is `nx-insights-prompt:<slug>`.
- Dismissing it with the close button or Esc is remembered for the session.
- It is non-modal. It doesn't trap focus or block scrolling, it sits bottom-right on desktop and as a compact bar on mobile, and it has no motion when the visitor prefers reduced motion.
- It only renders on articles that set `service` and `prompt`. The broad "start an online business" article has neither.

## Newsletter: what's needed to go live

The newsletter block on `/blogs` is a design only. Its fields are disabled and labelled "Coming Soon", and no data is collected. To launch it:

1. **Choose a provider.** Examples include Mailchimp, Brevo, ConvertKit/Kit, Buttondown and Resend Audiences. Pick one that offers double opt-in.
2. **Add a server-side handler.** For example, a route handler at `src/app/api/newsletter/route.ts` that:
   - validates the email address;
   - adds a honeypot field and rate limiting;
   - calls the provider's API with a secret key from the environment (never a `NEXT_PUBLIC_` variable).
3. **Turn on the form.** Replace the disabled `<fieldset>` in `NewsletterSection` (`components/blog/blog-sections.tsx`) with a small client form component that posts to the handler and shows loading, success and error states.
4. **Write the consent text.** State what subscribers will receive and how often, and link to a privacy policy that covers email marketing.
5. **Enable double opt-in and unsubscribe links.** Both are provider settings.

## AdSense readiness (no ads added)

No advertising scripts or placeholders are included. Before applying:

| Page | Status | Notes |
| --- | --- | --- |
| About | ✅ | `/about` exists and is linked in the header and footer. |
| Contact | ✅ | `/contact` exists and is linked in the header and footer. |
| Privacy Policy | 🟡 draft | `/privacy` exists and is linked in the footer. Its placeholders still need confirming and legal review. |
| Terms & Conditions | 🟡 draft | `/terms`: same status as the Privacy Policy. |
| Disclaimer | 🟡 draft | `/disclaimer`: same status as the Privacy Policy. |

See `docs/legal.md` for how the legal drafts work and how to finalise them. Adding AdSense means updating the Privacy Policy's cookies and sharing sections, and probably adding a consent banner. AdSense approval depends on Google's own review and cannot be guaranteed.
