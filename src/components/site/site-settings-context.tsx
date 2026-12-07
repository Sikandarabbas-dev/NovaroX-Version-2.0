"use client";

import { createContext, useContext } from "react";
import type { SiteSettings } from "@/lib/cms/collections/site-settings";

// The published site settings (CMS → Site settings), provided once by the root layout so client
// components (header, contact details, forms, social icons) read the same values as the server.
// Only the type is imported here: importing the collection module itself would pull its zod
// schemas into every public page's browser bundle.

const SiteSettingsContext = createContext<SiteSettings | null>(null);

export function SiteSettingsProvider({ value, children }: { value: SiteSettings; children: React.ReactNode }) {
  return <SiteSettingsContext.Provider value={value}>{children}</SiteSettingsContext.Provider>;
}

export function useSiteSettings(): SiteSettings {
  const v = useContext(SiteSettingsContext);
  // The root layout wraps every route (public and admin) in the provider.
  if (!v) throw new Error("useSiteSettings must be used inside <SiteSettingsProvider> (src/app/layout.tsx).");
  return v;
}
