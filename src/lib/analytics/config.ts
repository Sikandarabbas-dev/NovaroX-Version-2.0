// Google Analytics 4 configuration. Two separate halves:
//
// 1. Tracking (public site): NEXT_PUBLIC_GA_MEASUREMENT_ID, e.g. "G-ABC123XYZ". Public by design;
//    Google's tag needs it in the browser. Read by `gaMeasurementId()` (safe in client code).
// 2. Reporting (admin "Website Analytics"): server-only credentials for the GA4 Data API, read
//    by `readGa4Config()` in ./ga4.ts. Never prefix these with NEXT_PUBLIC_.
//      GA4_PROPERTY_ID    numeric property id, e.g. "412345678" (Admin → Property details)
//      GA4_CLIENT_EMAIL   the service account's email (…@….iam.gserviceaccount.com)
//      GA4_PRIVATE_KEY    the service account's private key (PEM; "\n" escapes are accepted)
//
// Nothing here has a default: without the variables, tracking is off and the admin page shows
// setup instructions. See docs/analytics.md.

const MEASUREMENT_ID = /^G-[A-Z0-9]{4,20}$/;

/** The GA4 measurement id for the public tag, or null when tracking isn't configured. */
export function gaMeasurementId(): string | null {
  const id = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim().toUpperCase();
  return id && MEASUREMENT_ID.test(id) ? id : null;
}

/** Link to the property in Google Analytics (reports home). */
export function propertyUrl(propertyId: string) {
  return `https://analytics.google.com/analytics/web/#/p${propertyId}/reports/intelligenthome`;
}
