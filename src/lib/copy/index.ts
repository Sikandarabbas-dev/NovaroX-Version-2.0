// Editable copy of the built-in page sections, by section type. Each entry holds the text the
// section shows today (its defaults): the section component renders the copy it is given, the
// CMS imports these defaults as the first published version, and the admin form is derived from
// their shape (src/lib/cms/derive.ts). Sections not listed here can be moved and hidden only.
// Client-safe data only.

import type { CopyOptions } from "@/lib/cms/derive";
import { SERVICES_COPY } from "./services";
import { FAQ_COPY } from "./faqs";
import { HERO_COPY } from "./heroes";
import { CTA_COPY } from "./ctas";
import { HOME_COPY } from "./home";
import { ABOUT_COPY } from "./about";
import { CONTACT_COPY } from "./contact";
import { INDUSTRIES_COPY } from "./industries";
import { DM_COPY } from "./digital-marketing";
import { WD_COPY } from "./web-development";
import { EC_COPY } from "./ecommerce-development";
import { AI_COPY } from "./ai-automation";
import { GD_COPY } from "./graphic-design";
import { ABS_COPY } from "./ai-business-solutions";

export type SectionCopy = { defaults: Record<string, unknown>; options?: CopyOptions };

export const PAGE_COPY: Record<string, SectionCopy> = {
  ...SERVICES_COPY,
  ...FAQ_COPY,
  ...HERO_COPY,
  ...CTA_COPY,
  ...HOME_COPY,
  ...ABOUT_COPY,
  ...CONTACT_COPY,
  ...INDUSTRIES_COPY,
  ...DM_COPY,
  ...WD_COPY,
  ...EC_COPY,
  ...AI_COPY,
  ...GD_COPY,
  ...ABS_COPY,
};

/**
 * The copy a designed section renders: its stored section data (already completed by the CMS)
 * over the code defaults, so the component also works with no database or no data at all.
 */
export function copyOf<T>(entry: SectionCopy, section?: object): T {
  return { ...entry.defaults, ...section } as T;
}
