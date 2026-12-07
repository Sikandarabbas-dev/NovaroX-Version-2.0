"use client";

import { createContext, useContext } from "react";
import { siteSettingsSeed, type SiteSettings } from "@/lib/cms/collections/site-settings";

// The published site settings (CMS → Site settings), provided once by the root layout so client
// components (header, contact details, forms, social icons) read the same values as the server.
// Outside the provider (tests, isolated renders) the code defaults are used.

const SiteSettingsContext = createContext<SiteSettings | null>(null);
let fallback: SiteSettings | null = null;

export function SiteSettingsProvider({ value, children }: { value: SiteSettings; children: React.ReactNode }) {
  return <SiteSettingsContext.Provider value={value}>{children}</SiteSettingsContext.Provider>;
}

export function useSiteSettings(): SiteSettings {
  const v = useContext(SiteSettingsContext);
  if (v) return v;
  fallback ??= siteSettingsSeed();
  return fallback;
}

