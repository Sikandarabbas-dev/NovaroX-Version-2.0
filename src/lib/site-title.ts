/**
 * Browser-tab (`<title>`) branding.
 *
 * The Home tab and the site-wide fallback read exactly SITE_TITLE. Every other page keeps its own
 * SEO title; only a trailing brand ("| NovaroX" or "| NovaroX Digital") becomes
 * "| NovaroX Digital Company". This applies to the tab title only: Open Graph / Twitter titles keep
 * the stored SEO title. Titles come from the CMS (or the seeds), so this runs where metadata is built.
 */
export const SITE_TITLE = "NovaroX Digital Company";

const BRAND_SUFFIX = /\s*[|·–—-]\s*NovaroX(?:\s+Digital)?(?:\s+Company)?\s*$/;

export function brandTitle(title: string): string {
  return BRAND_SUFFIX.test(title) ? title.replace(BRAND_SUFFIX, ` | ${SITE_TITLE}`) : title;
}
