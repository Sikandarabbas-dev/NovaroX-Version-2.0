"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Google Analytics 4 for the public site, consent-first ("basic" Consent Mode):
// - Nothing from Google loads until the visitor clicks Accept. Decline (or a browser sending
//   Global Privacy Control) means no tag, no cookies, no requests.
// - Never on /admin.
// - Only page views are sent, with the path only (no query string or hash), so nothing typed
//   into a URL or form can reach GA. No custom events; contact-form contents are never sent.
// - Google signals and ad personalisation are off; all ad consent types stay denied.
// Rendered by the root layout only when NEXT_PUBLIC_GA_MEASUREMENT_ID is set.

const KEY = "nx-analytics-consent";
const CHANGE_EVENT = "nx:analytics-consent-change";

type Consent = "granted" | "denied" | "ask" | "server";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
  interface Navigator {
    globalPrivacyControl?: boolean;
  }
}

let reopened = false;

function readConsent(): Consent {
  if (reopened) return "ask";
  try {
    const v = window.localStorage.getItem(KEY);
    if (v === "granted" || v === "denied") return v;
  } catch {
    // Storage blocked: ask every visit, never assume consent.
  }
  if (navigator.globalPrivacyControl) return "denied";
  return "ask";
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(CHANGE_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(CHANGE_EVENT, cb);
  };
}

function setConsent(value: "granted" | "denied") {
  reopened = false;
  try {
    window.localStorage.setItem(KEY, value);
  } catch {}
  if (value === "denied") revoke();
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Withdraws consent in an already-loaded tag and deletes GA's first-party cookies. */
function revoke() {
  window.gtag?.("consent", "update", { analytics_storage: "denied" });
  const host = window.location.hostname;
  const domains = ["", host, `.${host}`, `.${host.split(".").slice(-2).join(".")}`];
  for (const name of document.cookie.split(";").map((c) => c.split("=")[0].trim())) {
    if (name === "_ga" || name.startsWith("_ga_")) {
      for (const d of domains) {
        document.cookie = `${name}=; Max-Age=0; path=/${d ? `; domain=${d}` : ""}`;
      }
    }
  }
}

let loadedId: string | null = null;

function loadTag(measurementId: string) {
  if (loadedId === measurementId) {
    window.gtag?.("consent", "update", { analytics_storage: "granted" });
    return;
  }
  loadedId = measurementId;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag.js expects the `arguments` object itself.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "granted",
  });
  window.gtag("js", new Date());
  window.gtag("config", measurementId, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(s);
}

const isAdmin = (path: string) => path === "/admin" || path.startsWith("/admin/");

export function GoogleAnalytics({ measurementId }: { measurementId: string }) {
  const pathname = usePathname() ?? "/";
  const consent = useSyncExternalStore<Consent>(subscribe, readConsent, () => "server");
  const admin = isAdmin(pathname);

  useEffect(() => {
    if (consent === "granted" && !admin) loadTag(measurementId);
  }, [consent, admin, measurementId]);

  // One page view per route, path only. A short delay lets the new page's <title> settle.
  useEffect(() => {
    if (consent !== "granted" || admin) return;
    const t = window.setTimeout(() => {
      window.gtag?.("event", "page_view", {
        page_location: `${window.location.origin}${pathname}`,
        page_path: pathname,
        page_title: document.title,
      });
    }, 60);
    return () => window.clearTimeout(t);
  }, [consent, admin, pathname]);

  if (consent !== "ask" || admin) return null;
  return (
    <div
      role="dialog"
      aria-labelledby="nx-consent-title"
      aria-describedby="nx-consent-text"
      className="fixed inset-x-3 bottom-3 z-[90] mx-auto max-w-md rounded-2xl border border-navy/10 bg-white p-5 text-navy shadow-[0_20px_60px_-20px_rgba(16,27,53,0.45)] sm:inset-x-auto sm:left-5 sm:bottom-5"
    >
      <p id="nx-consent-title" className="text-[15px] font-bold">
        Analytics cookies
      </p>
      <p id="nx-consent-text" className="mt-1.5 text-[13.5px] leading-relaxed text-navy/70">
        With your OK, we use Google Analytics to count visits and see which pages are useful. No ads, and we don&rsquo;t send
        your name, email or messages to Google. See our{" "}
        <Link href="/privacy" className="font-semibold text-navy underline underline-offset-2">
          Privacy Policy
        </Link>
        .
      </p>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={() => setConsent("granted")}
          className="rounded-full bg-navy px-5 py-2 text-[13.5px] font-semibold text-white transition-colors hover:bg-flame"
        >
          Accept
        </button>
        <button
          type="button"
          onClick={() => setConsent("denied")}
          className="rounded-full border border-navy/20 px-5 py-2 text-[13.5px] font-semibold text-navy transition-colors hover:border-navy"
        >
          Decline
        </button>
      </div>
    </div>
  );
}

/** Footer link that reopens the choice. Renders nothing when analytics isn't configured. */
export function ConsentSettingsLink({ className }: { className?: string }) {
  if (!process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID) return null;
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        reopened = true;
        window.dispatchEvent(new Event(CHANGE_EVENT));
      }}
    >
      Cookie settings
    </button>
  );
}
