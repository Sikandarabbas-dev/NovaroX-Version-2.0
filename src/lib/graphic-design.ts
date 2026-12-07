// Content for /services/graphic-designing.
//
// Source-of-truth notes (what the copy below is allowed to claim):
// - Verified: content.ts lists Graphic Designing ("Identity systems, campaign creative and motion
//   that hold together across every touchpoint and channel"); the live site lists Graphic
//   Designing ("Visual storytelling for brands…") alongside social media management and UI/UX
//   design. The design toolkit below was confirmed by the NovaroX team (Dec 2026).
// - Not claimed: client names, portfolio pieces, awards, prices or delivery timelines. Every
//   design shown on the page is a concept built for the page and labelled as such.
//
// Keyword map (Google autocomplete, Pakistan + international, and a SERP review; no paid tool,
// so no volumes, difficulty or CPC are claimed):
// - Primary: "graphic design services" (+ "in Pakistan") → title, H1, intro, Service schema.
// - Company/agency (PK): "graphic design company in Pakistan", "graphic design agency in
//   Pakistan", "graphic design companies in Lahore" → hero note, why section, FAQ.
// - Branding: "brand identity design services", "visual / corporate identity design",
//   "logo design services", "branding agency in Pakistan" → sections 2–3.
// - Social & campaign: "social media post design services", "social media graphic design",
//   "advertising creatives" → section 2.
// - International: "graphic design services UK / USA / Dubai", "graphic design agency
//   Australia", "creative design agency" → FAQ (remote collaboration), meta description.
// - Not targeted: Karachi/Islamabad (no office), jobs/courses/salary queries (not commercial),
//   "social media management" (Digital Marketing page), "UI/UX design services" and website
//   design (Web Development page).

export type DesignService = {
  id: "identity" | "logo" | "social" | "ads" | "print" | "collateral" | "digital";
  title: string;
  copy: string;
  deliverables: string[];
};

export const DESIGN_SERVICES: DesignService[] = [
  {
    id: "identity",
    title: "Brand Identity Design",
    copy: "A complete visual identity — logo, colour palette, typography and graphic language — documented in brand guidelines your team can follow.",
    deliverables: ["Logo suite", "Colour & type system", "Brand guidelines"],
  },
  {
    id: "logo",
    title: "Logo Design",
    copy: "Distinctive marks built on a clear concept and a construction grid, tested at every size from favicon to signage.",
    deliverables: ["Primary & secondary marks", "Icon version", "Usage rules"],
  },
  {
    id: "social",
    title: "Social Media Graphics",
    copy: "Post, carousel and story templates in your brand style, so every channel looks consistent and on-brand.",
    deliverables: ["Post & story templates", "Carousels", "Highlight covers"],
  },
  {
    id: "ads",
    title: "Marketing & Advertising Creatives",
    copy: "Campaign creatives and ad sets sized for each placement, with one clear message carried across formats.",
    deliverables: ["Ad sets in every size", "Campaign key visual", "Variations for testing"],
  },
  {
    id: "print",
    title: "Print Design",
    copy: "Print-ready business cards, stationery, packaging labels, posters and signage, prepared with the right colour and bleed settings.",
    deliverables: ["Stationery", "Posters & signage", "Print-ready PDFs"],
  },
  {
    id: "collateral",
    title: "Marketing Collateral",
    copy: "Brochures, company profiles, flyers and presentation decks that explain your offer clearly and look like one brand.",
    deliverables: ["Brochures & profiles", "Flyers", "Pitch decks"],
  },
  {
    id: "digital",
    title: "Digital Creative Assets",
    copy: "Web banners, email headers, thumbnails and simple motion graphics for the places your audience actually sees you.",
    deliverables: ["Web & email graphics", "Thumbnails", "Short motion pieces"],
  },
];

export const IDENTITY_POINTS = [
  { title: "Visual identity", copy: "One graphic language — shapes, imagery and layout — that people recognise." },
  { title: "Logo applications", copy: "Rules for how the logo sits on cards, signage, screens and merchandise." },
  { title: "Typography system", copy: "Typefaces, sizes and hierarchy that keep every document readable." },
  { title: "Colour palette", copy: "Primary, secondary and neutral colours with exact print and screen values." },
  { title: "Brand consistency", copy: "Guidelines and templates so anyone on your team stays on-brand." },
  { title: "Marketing design systems", copy: "Reusable layouts for posts, ads and collateral that speed up every campaign." },
];

export type DesignTool = { name: string; file: string };

// Confirmed by the NovaroX team. Icons: see docs/image-credits.md for source and licence.
export const GRAPHIC_TOOLS: DesignTool[] = [
  { name: "Photoshop", file: "adobe-photoshop" },
  { name: "Illustrator", file: "adobe-illustrator" },
  { name: "InDesign", file: "adobe-indesign" },
  { name: "After Effects", file: "adobe-after-effects" },
  { name: "CorelDRAW", file: "coreldraw" },
  { name: "Canva", file: "canva" },
  { name: "Affinity Designer", file: "affinity-designer" },
  { name: "Affinity Photo", file: "affinity-photo" },
  { name: "Photopea", file: "photopea" },
  { name: "Inkscape", file: "inkscape" },
  { name: "GIMP", file: "gimp" },
  { name: "Adobe Firefly", file: "adobe-firefly" },
];

export const UI_TOOLS: DesignTool[] = [
  { name: "Figma", file: "figma" },
  { name: "Framer", file: "framer" },
  { name: "Adobe XD", file: "adobe-xd" },
  { name: "Sketch", file: "sketch" },
  { name: "Webflow", file: "webflow" },
  { name: "Balsamiq", file: "balsamiq" },
  { name: "Marvel", file: "marvel" },
  { name: "Uizard", file: "uizard" },
];

// Also confirmed, but without an icon whose licence could be verified — listed by name only.
export const OTHER_TOOLS = ["Kittl", "Recraft", "ProtoPie", "InVision", "Relume"];

export const DESIGN_PROCESS = [
  { title: "Creative Brief", copy: "We learn your business, audience, goals and where the design will be used." },
  { title: "Research & Direction", copy: "Competitor and market references become a moodboard and an agreed creative direction." },
  { title: "Design Exploration", copy: "Several distinct concepts, each built around a clear idea — not small variations of one." },
  { title: "Refinement & Feedback", copy: "Your chosen concept is refined through structured feedback rounds until it's right." },
  { title: "Final Delivery", copy: "Organised source files and exports for print and screen, with usage guidance." },
];

export const WHY_NOVAROX_DESIGN = [
  { title: "Brand-focused creative direction", copy: "Every design decision ties back to what your brand needs to say." },
  { title: "Consistent visual communication", copy: "Systems and templates that keep you recognisable on every channel." },
  { title: "Professional design execution", copy: "Clean files, correct formats and print-ready artwork, every time." },
  { title: "Audience-focused design", copy: "Designed for the people you want to reach, not for our portfolio." },
  { title: "Creative attention to detail", copy: "Spacing, type and colour checked at every size before delivery." },
  { title: "Clear project communication", copy: "Agreed rounds, clear feedback points and no surprises." },
];

export const DESIGN_FAQS = [
  {
    question: "What graphic design services do you offer?",
    answer:
      "NovaroX offers brand identity and logo design, social media graphics, marketing and advertising creatives, print design, marketing collateral such as brochures and company profiles, and digital assets such as web banners, email graphics and short motion pieces.",
  },
  {
    question: "Can you design a logo and a complete brand identity?",
    answer:
      "Yes. We can design a logo on its own or a full brand identity: logo suite, colour palette, typography, graphic elements and brand guidelines that show how everything should be used.",
  },
  {
    question: "What is included in a brand identity design project?",
    answer:
      "Typically a creative brief and research, logo concepts and refinement, the final logo suite, colour and typography system, key brand applications (for example business cards, social templates and letterheads) and a guidelines document. The exact scope is agreed before work starts.",
  },
  {
    question: "Do you create social media graphics and advertising creatives?",
    answer:
      "Yes. We design social media posts, carousels and stories, plus campaign creatives and ad sets sized for each placement. If you also need the campaigns managed, our digital marketing team can run them.",
  },
  {
    question: "Can you create both digital and print designs?",
    answer:
      "Yes. We prepare designs for screen (social, web, email and presentations) and for print (stationery, brochures, posters, packaging labels and signage), with print-ready files set up for your printer.",
  },
  {
    question: "Which design software do you use?",
    answer:
      "Our designers work in tools including Adobe Photoshop, Illustrator, InDesign and After Effects, CorelDRAW, Canva, Affinity Designer and Figma. We deliver files in the formats your team and printers need.",
  },
  {
    question: "Do you work with businesses outside Pakistan?",
    answer:
      "Yes. NovaroX is a graphic design company based in Lahore, Pakistan, working with businesses in Pakistan and internationally — including the US, UK, UAE and Australia — through remote collaboration.",
  },
];
