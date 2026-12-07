// Copy of the Contact page's inquiry section (the contact column beside the form). The contact
// details themselves (email, phone, address, reply time, social links) come from Site settings;
// the form's fields and messages are part of the form. Imported by a client component.

import type { SectionCopy } from "./index";

export const CONTACT_COPY: Record<string, SectionCopy> = {
  "contact.inquiry": {
    defaults: {
      label: "Direct contact",
      heading: "Prefer to reach us **directly?**",
      emailLabel: "Email",
      phoneLabel: "Phone & WhatsApp",
      locationLabel: "Location",
      callTitle: "Book a 15-minute call",
      callText: "A quick conversation before you write anything up.",
      followLabel: "Follow NovaroX",
    },
    options: {
      labels: {
        label: "Small label above the heading",
        emailLabel: "Email label",
        phoneLabel: "Phone label",
        locationLabel: "Location label",
        callTitle: "Call card title",
        callText: "Call card text",
        followLabel: "Social links label",
      },
      hints: {
        label: "The email, phone, address and reply time are edited in Website → Site settings.",
        callTitle: "Opens the Book a Call page.",
      },
      required: ["emailLabel", "phoneLabel", "locationLabel", "callTitle"],
    },
  },
};

export type ContactInfoCopy = {
  label: string;
  heading: string;
  emailLabel: string;
  phoneLabel: string;
  locationLabel: string;
  callTitle: string;
  callText: string;
  followLabel: string;
};
