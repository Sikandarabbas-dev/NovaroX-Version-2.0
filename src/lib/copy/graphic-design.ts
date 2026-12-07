// Copy of the Graphic Designing page's designed middle sections. List defaults come from
// src/lib/graphic-design.ts. The service previews, the sample identity system, the
// process artboards and the tool logos are illustrations or licensed icons and stay in code;
// services are laid over the code items by position (overlay) so each keeps its preview.
// Imported by client components: plain data only.

import type { SectionCopy } from "./index";
import { DESIGN_PROCESS, DESIGN_SERVICES, IDENTITY_POINTS, OTHER_TOOLS, WHY_NOVAROX_DESIGN } from "@/lib/graphic-design";

const LABEL = "Small label above the heading";
const PHOTO = "Use a real, licensed photograph (record its source in docs/image-credits.md).";

export const GD_COPY: Record<string, SectionCopy> = {
  "gd.services": {
    defaults: {
      label: "What we design",
      heading: "Creative Design Services for Every Touchpoint",
      text: "Seven graphic design services, one consistent brand. Choose a service to see a sample of the kind of work it covers.",
      services: DESIGN_SERVICES.map((s) => ({ title: s.title, copy: s.copy, deliverables: [...s.deliverables] })),
      previewNote: "— sample for illustration",
    },
    options: {
      labels: { label: LABEL, services: "Services", "services.deliverables": "Deliverables", previewNote: "Text after the title under the preview" },
      hints: { services: "Each service keeps its sample preview, which stays as designed." },
      required: ["services.copy"],
    },
  },
  "gd.identity": {
    defaults: {
      label: "Brand identity & creative design",
      heading: "One Identity, Applied Everywhere",
      text: "Brand identity design gives every piece of communication the same voice. When the logo, colours and type work as a system, people recognise you instantly — on a business card, a storefront or a phone screen.",
      colourwayLabel: "Try a colourway",
      note: "Concept brand for illustration. Switch the colourway — every application updates together, because they share one system.",
      points: IDENTITY_POINTS.map((p) => ({ title: p.title, copy: p.copy })),
    },
    options: {
      growable: ["points"],
      labels: { label: LABEL, colourwayLabel: "Colourway switch label", note: "Note under the concept brand", points: "Points" },
      hints: { note: "The concept brand itself is an illustration and stays as designed." },
      required: ["points.copy", "colourwayLabel"],
    },
  },
  "gd.toolkit": {
    defaults: {
      label: "Design toolkit",
      heading: "Design **Toolkit**",
      text: "The professional applications our designers use every day — for brand, print and campaign graphics, and for the UI and web design work we share with our development team.",
      graphicLabel: "Graphic design & image editing",
      uiLabel: "UI/UX & prototyping",
      otherLabel: "Also in our toolkit:",
      otherTools: [...OTHER_TOOLS],
      trademarkNote: "Product names and logos are trademarks of their respective owners.",
    },
    options: {
      growable: ["otherTools"],
      labels: {
        label: LABEL,
        graphicLabel: "First row label",
        uiLabel: "Second row label",
        otherLabel: "Other tools lead-in",
        otherTools: "Other tools (listed by name)",
        trademarkNote: "Trademark note",
      },
      hints: {
        graphicLabel: "The tool logos in both rows are licensed icons and stay as designed.",
        otherTools: "Only list tools NovaroX actually uses.",
      },
      required: ["graphicLabel", "uiLabel", "otherLabel"],
    },
  },
  "gd.process": {
    defaults: {
      label: "Our design process",
      heading: "From Brief to Final Files",
      text: "Five steps, shown here through one concept logo as it takes shape — so you always know what stage your design is at and what we need from you.",
      stepLabel: "Step",
      steps: DESIGN_PROCESS.map((s) => ({ title: s.title, copy: s.copy })),
    },
    options: {
      labels: { label: LABEL, stepLabel: "Step label (before the number)", steps: "Steps" },
      hints: { steps: "Each step keeps its artboard illustration." },
      required: ["steps.copy", "stepLabel"],
    },
  },
  "gd.why": {
    defaults: {
      label: "Why choose NovaroX",
      heading: "A Design Partner That Thinks About Your Business",
      text: "Professional graphic design is an investment in how people see you. As a creative design agency that also builds websites and runs campaigns, we design with the whole customer journey in mind. [Meet the team](/about).",
      image: {
        src: "/images/graphic-design/hand-lettering-tracing-paper.webp",
        alt: "Designer hand-lettering a logotype on tracing paper with a mechanical pencil",
      },
      caption: "Good design starts with an idea on paper — then gets refined until every curve and colour earns its place.",
      reasons: WHY_NOVAROX_DESIGN.map((w) => ({ title: w.title, copy: w.copy })),
    },
    options: {
      growable: ["reasons"],
      labels: { label: LABEL, caption: "Image caption", reasons: "Reasons" },
      hints: { image: PHOTO },
      required: ["reasons.copy"],
    },
  },
};
