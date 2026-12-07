// Copy of the Industries page's designed middle sections. Defaults come from src/lib/industries.ts.
// The industry profiles are edited in the "Industries" section (ind.grid) and also feed the
// Industries hero index, the solution map and the Home page preview (industryProfiles below).
// Imported by client components too: keep it plain data.

import type { SectionCopy } from "./index";
import {
  CHALLENGES,
  INDUSTRY_PROCESS,
  INDUSTRY_PROFILES,
  SECTOR_EXPERIENCE,
  SERVICE_LINKS,
  SERVICE_ORDER,
  type IndustryProfile,
} from "@/lib/industries";

const PHOTO = "Use a real, licensed photograph (record its source in docs/image-credits.md).";

export const INDUSTRIES_COPY: Record<string, SectionCopy> = {
  "ind.grid": {
    defaults: {
      label: "Industry-specific digital solutions",
      heading: "Industries We Empower",
      text: "Every sector has its own customers, rhythms and rules. These are the industries where our services fit naturally — with the opportunities we usually see and where we would start.",
      opportunitiesLabel: "Opportunities",
      startLabel: "Where we’d start",
      industries: INDUSTRY_PROFILES.map((p) => ({
        id: p.id,
        name: p.name,
        image: { src: p.image, alt: p.alt },
        summary: p.summary,
        opportunities: [...p.opportunities],
      })),
    },
    options: {
      labels: {
        label: "Small label above the heading",
        opportunitiesLabel: "Opportunities heading",
        startLabel: "Services heading",
        industries: "Industries",
        "industries.opportunities": "Opportunities",
      },
      hints: {
        industries:
          "Also used by the hero index, the solution map and the Home page preview. Each card keeps its place in the layout and its suggested services.",
        "industries.image": PHOTO,
      },
      required: ["opportunitiesLabel", "startLabel", "industries.summary"],
    },
  },
  "ind.challenges": {
    defaults: {
      label: "Challenges across industries",
      heading: "Different Industries. Remarkably Similar Problems.",
      text: "A clinic, a property developer and a clothing label rarely compare notes — yet the same handful of digital problems slows almost all of them down.",
      challenges: CHALLENGES.map((c) => ({ title: c.title, copy: c.copy, service: c.service })),
    },
    options: {
      labels: { label: "Small label above the heading", challenges: "Challenges" },
      hints: { challenges: "Each challenge links to the service that addresses it." },
      hidden: ["challenges.service"],
      required: ["challenges.copy"],
    },
  },
  "ind.solutions": {
    defaults: {
      label: "Solution mapping",
      heading: "Solutions Built Around **Industry Needs**",
      text: "The same six services, applied differently in each sector. Choose a service to see where it usually makes the biggest difference.",
      practiceLabel: "In practice",
      countText: "A typical starting point for {count} of {total} industries on this page.",
      linkPrefix: "Explore",
      tableLabel: "Industry",
      typicalLabel: "Typical for",
      note: "Dots show typical starting points, not limits — every plan is shaped around the business.",
      services: SERVICE_ORDER.map((key) => ({ key, name: SERVICE_LINKS[key].label, applied: SERVICE_LINKS[key].applied })),
    },
    options: {
      labels: {
        label: "Small label above the heading",
        practiceLabel: "Panel label",
        countText: "Panel count line",
        linkPrefix: "Panel link, first word",
        tableLabel: "Table first column heading",
        typicalLabel: "Mobile list label",
        services: "How each service is applied",
        "services.applied": "Text",
      },
      hints: {
        countText: "{count} and {total} are replaced with the numbers of industries.",
        services: "Service names are fixed; they match the service pages.",
      },
      hidden: ["services.name"],
      required: ["practiceLabel", "linkPrefix", "tableLabel", "typicalLabel", "services.applied"],
    },
  },
  "ind.experience": {
    defaults: {
      label: "Industry experience",
      heading: "Trusted in Healthcare, Education, Industry and Travel",
      text: "These organisations are on NovaroX’s client list. We don’t publish project details, figures or results without a client’s approval — so this shows where we’ve worked, not claims about what was achieved.",
      sectors: SECTOR_EXPERIENCE.map((s) => ({ sector: s.sector })),
      noteText: "Want to see something we built? The business website we developed for VOPLET is on our web development page.",
      linkLabel: "View the build",
      linkHref: "/services/web-development",
    },
    options: {
      labels: {
        label: "Small label above the heading",
        sectors: "Sectors",
        "sectors.sector": "Sector name",
        noteText: "Note at the bottom",
        linkLabel: "Note link label",
        linkHref: "Note link",
      },
      hints: {
        sectors: "The client logos in each sector are fixed: they are supplied by the clients.",
        text: "Only organisations on the real client list are shown. Don’t add results that clients haven’t approved.",
      },
      required: ["sectors.sector", "linkLabel", "linkHref"],
    },
  },
  "ind.process": {
    defaults: {
      label: "How we work",
      heading: "How We Work With Different Industries",
      steps: INDUSTRY_PROCESS.map((s) => ({ title: s.title, copy: s.copy })),
    },
    options: {
      labels: { label: "Small label above the heading", steps: "Steps" },
      hints: { steps: "Five numbered steps along one rule." },
      required: ["steps.copy"],
    },
  },
};

type StoredProfile = {
  id?: string;
  name?: string;
  image?: { src?: string; alt?: string };
  summary?: string;
  opportunities?: string[];
};

/**
 * The industry profiles as edited in the Industries page's "ind.grid" section (by position, over
 * the code profiles, which keep their id, layout and services). Without data, the code profiles.
 */
export function industryProfiles(sections?: readonly { type: string }[] | null): IndustryProfile[] {
  const grid = sections?.find((s) => s.type === "ind.grid") as { industries?: unknown } | undefined;
  const stored = Array.isArray(grid?.industries) ? (grid.industries as StoredProfile[]) : null;
  if (!stored) return INDUSTRY_PROFILES;
  return INDUSTRY_PROFILES.map((p, i) => {
    const s = stored[i];
    if (!s) return p;
    return {
      ...p,
      name: s.name || p.name,
      image: s.image?.src || p.image,
      alt: s.image?.src ? (s.image.alt ?? "") : p.alt,
      summary: s.summary ?? p.summary,
      opportunities: Array.isArray(s.opportunities) ? s.opportunities : p.opportunities,
    };
  });
}
