# Website Analytics (Google Analytics 4)

Two independent parts:

| Part | What it does | Needs |
|---|---|---|
| **Tracking** (public site) | Counts visits and page views, **only after a visitor clicks Accept** on the cookie banner | `NEXT_PUBLIC_GA_MEASUREMENT_ID` |
| **Reporting** (`/admin/analytics`) | Shows the GA4 numbers in the admin, read server-side through the official **Google Analytics Data API** | `GA4_PROPERTY_ID`, `GA4_CLIENT_EMAIL`, `GA4_PRIVATE_KEY` |

Without the variables nothing breaks: tracking is off, and the admin page shows what's missing.
No ID, property or credential is invented or hard-coded anywhere.

---

## 1. Create the GA4 property and get the Measurement ID

1. Go to <https://analytics.google.com> and sign in with the Google account that should own the data.
2. **Admin** (gear, bottom left) → **Create** → **Property**. Name it e.g. "NovaroX website", time
   zone **Pakistan** (reports and the admin's "Today" follow this zone), currency PKR or USD.
3. Fill in the business details, then choose **Web** as the platform.
4. Website URL `https://www.novaroxdigital.com`, stream name "NovaroX website" → **Create stream**.
5. Copy the **Measurement ID** (`G-XXXXXXXXXX`). This is `NEXT_PUBLIC_GA_MEASUREMENT_ID`.
6. Still on the web stream page, open **Enhanced measurement** (the gear) and **turn off**:
   - **Page changes based on browser history events**. The site sends its own page views (path
     only, no query strings), so leaving this on counts every navigation twice.
   - **Form interactions**. No form data or form events go to Google.

   Scrolls, outbound clicks, site search, video engagement and file downloads may stay on.
7. **Admin → Data collection and modification → Data collection**: leave **Google signals off**.
   **Admin → Data retention**: choose what you want (2 or 14 months).

Then find the **Property ID**: **Admin → Property details** (top right): a number such as
`412345678`. This is `GA4_PROPERTY_ID`. It is *not* the `G-` ID.

## 2. Create a service account for the Data API (read-only)

1. Go to <https://console.cloud.google.com> and create a project (e.g. "novarox-analytics"), or pick an existing one.
2. **APIs & Services → Library** → search **Google Analytics Data API** → **Enable**.
3. **IAM & Admin → Service accounts → Create service account**: name "novarox-ga4-reader".
   It needs **no** Google Cloud roles. Skip the optional steps and click **Done**.
4. Open the new service account → **Keys → Add key → Create new key → JSON**. A `.json` file downloads.
   Treat it like a password: don't email it or commit it, and delete the file once the values are saved.
5. From the JSON file you need two values:
   - `client_email` → `GA4_CLIENT_EMAIL` (ends with `.iam.gserviceaccount.com`)
   - `private_key` → `GA4_PRIVATE_KEY` (starts with `-----BEGIN PRIVATE KEY-----`)

> If your Google Workspace blocks key creation ("iam.disableServiceAccountKeyCreation"), an
> organisation admin has to allow it for this project.

## 3. Give the service account read access to the property

GA4 → **Admin → Property access management** → **+ → Add users** → paste the `client_email` →
role **Viewer** → uncheck "Notify new users by email" → **Add**.

## 4. Set the environment variables

### Locally (`.env.local`, git-ignored)

```dotenv
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
GA4_PROPERTY_ID=412345678
GA4_CLIENT_EMAIL=novarox-ga4-reader@your-project.iam.gserviceaccount.com
# Paste private_key exactly as it appears in the JSON file (one line with \n), in double quotes:
GA4_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIE...\n-----END PRIVATE KEY-----\n"
```

Restart `npm run dev`. Check the format without printing secrets: `npm run check:env`.

### On Vercel

**Project → Settings → Environment Variables**, add the same four for **Production** (and Preview if
wanted). For `GA4_PRIVATE_KEY`, paste the value without the surrounding quotes; both the `\n` form and
real line breaks work. Mark the three `GA4_*` values **Sensitive**. Redeploy: the measurement ID is
built into the site, so it needs a new deployment.

Only `NEXT_PUBLIC_GA_MEASUREMENT_ID` reaches the browser, as Google's tag requires. The three
`GA4_*` values are read only on the server and must never get a `NEXT_PUBLIC_` prefix.

## 5. Check it

- Open the website in a private window: the **Analytics cookies** banner appears. Click **Accept**,
  then visit a few pages. In GA4, **Reports → Realtime** shows you within a minute.
- `/admin/analytics` shows Realtime at once. The other reports fill in as GA processes data, which
  usually takes a few hours and can take up to 24–48 hours for a new property.

## How it works

- **Data API client:** `src/lib/analytics/ga4.ts`. It signs an RS256 JWT with `node:crypto`, exchanges
  it for a 1-hour access token with the `analytics.readonly` scope, then calls `batchRunReports` and
  `runRealtimeReport`. There is no SDK dependency, and the token is cached in server memory.
- **Caching and quotas:** `src/lib/analytics/reports.ts` uses `"use cache: remote"` so all server
  instances share results. Reports are cached for 10 minutes and realtime for 1 minute. A page load
  costs 2 batch requests (10 reports) plus 4 realtime requests.
  - Errors are cached briefly: 30 s, or 5 minutes on a quota error, so Google isn't hammered.
  - **Refresh** clears the cache (`updateTag("ga4")`), at most once per 30 s.
  - The footer shows the remaining hourly and daily quota tokens that GA reports.
- **States:** the page explains each failure in plain words. Not connected (lists the missing
  variables), invalid settings, rejected key, API not enabled, no access (shows the email to add as
  Viewer), property not found, quota used up, and Google unavailable. Analytics failures stay on
  this page and never affect the dashboard or the public site.
- **Date ranges:** Today (hourly), 7, 30 and 90 days, or a custom range of up to 400 days. Each is
  compared with the period of the same length right before it. Days with no visits show as 0.
- **Thresholding:** GA may withhold small numbers (thresholding) or group rows into "(other)".
  The page then says lists may not add up to the totals.

## Privacy

- **Consent first (Consent Mode v2, basic):** `src/components/analytics/google-analytics.tsx` loads
  nothing from Google until the visitor clicks **Accept**.
  - **Decline** means no tag, no cookies and no requests. A browser sending **Global Privacy
    Control** is treated as Decline.
  - The choice is stored in `localStorage`. **Cookie settings** in the footer reopens it, and
    declining later deletes the `_ga` cookies.
  - The banner and the tag never run on `/admin`.
- Ad storage, ad user data and ad personalisation are always **denied**. Google signals and ad
  personalisation signals are off.
- Only **page views** are sent, with the **path only**: no query string or `#hash`, so nothing typed
  into a URL can reach GA. No custom events are sent, and contact-form and booking contents are never
  sent. Don't add events carrying names, emails, phone numbers or message text.
- Basic consent mode counts only visitors who accept, so GA's numbers will be lower than the real
  traffic. That's the privacy-safe trade-off. Moving to "advanced" consent mode (cookieless pings
  before consent) is a legal decision; discuss it before changing.
- **Before going live:** the Privacy Policy (Admin → Legal pages) still has a placeholder about
  analytics. Update it to describe Google Analytics, the consent banner and the retention period.
