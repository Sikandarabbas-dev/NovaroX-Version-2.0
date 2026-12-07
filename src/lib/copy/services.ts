// Copy of the Services overview page (/services). The service list itself comes from
// Site settings → Services menu, so the header, footer and this page always agree.

import type { SectionCopy } from "./index";

export const SERVICES_COPY: Record<string, SectionCopy> = {
  "services.hero": {
    defaults: {
      eyebrow: "Our services",
      heading: "Marketing, websites, design and AI,",
      headingAccent: "in one team.",
      intro:
        "NovaroX brings digital marketing, web and e-commerce development, graphic design and AI together in one team. Choose a service to see what it covers and how we work.",
    },
  },
  "services.list": {
    defaults: {
      linkLabel: "Explore the service",
    },
  },
  "services.cta": {
    defaults: {
      eyebrow: "Not sure where to start?",
      heading: "Tell us what you need",
      headingAccent: "and we'll suggest a plan.",
      text: "Send a short project inquiry or book a 15-minute discovery call.",
      primary: { label: "Send Your Query", href: "/contact#inquiry-form" },
      secondary: { label: "Book a 15-Minute Call", href: "/book-a-call" },
      backgroundImage: { src: "", alt: "" },
    },
    options: { labels: { backgroundImage: "Background photo (optional)" } },
  },
};
