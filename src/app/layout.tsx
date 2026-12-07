import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";
import { gaMeasurementId } from "@/lib/analytics/config";
import { GoogleAnalytics } from "@/components/analytics/google-analytics";
import { getSiteSettings } from "@/lib/cms/public";
import { SiteSettingsProvider } from "@/components/site/site-settings-context";
import { HeaderStateScript } from "@/components/site/header-state-script";
import { SITE_TITLE } from "@/lib/site-title";

// The site's single typeface. Manrope is a variable font, so one self-hosted file covers
// every weight the site uses (400–800).
const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

// Site-wide defaults come from CMS → Site settings → Default SEO (code defaults without a database).
// The fallback tab title (pages without their own) is always the company name; the CMS default
// title still feeds the default share (OG/Twitter) title. Icons and the web manifest are the
// file-convention files in this folder (favicon.ico, icon1–4.png, apple-icon.png, manifest.ts).
export async function generateMetadata(): Promise<Metadata> {
  const { data } = await getSiteSettings();
  const { siteName, defaultTitle: title, defaultDescription: description, ogImage } = data.seo;
  const image = ogImage.src || "/brand/novarox-logo.png";
  return {
    metadataBase: new URL("https://www.novaroxdigital.com"),
    title: SITE_TITLE,
    applicationName: SITE_TITLE,
    appleWebApp: { title: "NovaroX" },
    description,
    keywords: [
      "digital marketing agency",
      "web development",
      "e-commerce development",
      "AI automation",
      "AI business solutions",
      "graphic design",
    ],
    openGraph: {
      type: "website",
      title,
      description,
      url: "https://www.novaroxdigital.com/",
      siteName,
      images: [
        image === "/brand/novarox-logo.png"
          ? { url: image, width: 978, height: 331, alt: ogImage.alt || "NovaroX" }
          : { url: image, alt: ogImage.alt || siteName },
      ],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
export const viewport: Viewport = {
  themeColor: "#101B35",
  colorScheme: "light",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // GA4 tracking is off unless NEXT_PUBLIC_GA_MEASUREMENT_ID is set, and even then waits for consent.
  const measurementId = gaMeasurementId();
  const { data: settings } = await getSiteSettings();
  return (
    // suppressHydrationWarning: <html> carries the header-state attributes set by the inline
    // script below before React hydrates (it only silences this one element's attributes).
    // data-scroll-behavior="smooth": Next turns the CSS smooth scrolling (globals.css) off
    // during route changes, so a navigation lands instantly instead of gliding.
    <html lang="en" className={manrope.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className="bg-white font-sans text-navy">
        <HeaderStateScript />
        <a
          href="#main"
          className="sr-only z-[100] rounded-full bg-flame px-5 py-3 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <SiteSettingsProvider value={settings}>{children}</SiteSettingsProvider>
        {measurementId ? <GoogleAnalytics measurementId={measurementId} /> : null}
      </body>
    </html>
  );
}
