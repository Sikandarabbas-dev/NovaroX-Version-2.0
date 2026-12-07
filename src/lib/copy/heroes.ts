// Copy of the hero (first) section of each page. Headings mark their highlighted words with
// **double asterisks**. Buttons keep their behaviour (inquiry form, booking link, in-page jump);
// their labels and plain links are editable. Breadcrumbs, illustrations and animated demos stay
// part of the design. Imported by client components too: keep it plain data.

import type { SectionCopy } from "./index";

const PHOTO_HINT = "Use a real, licensed photograph (record its source in docs/image-credits.md). Describe it in the alt text.";

const hero = (defaults: Record<string, unknown>, extra: SectionCopy["options"] = {}): SectionCopy => ({
  defaults,
  options: {
    ...extra,
    required: ["primaryLabel", "secondaryLabel", "secondaryHref", ...(extra.required ?? [])],
    hints: { image: PHOTO_HINT, ...extra.hints },
  },
});

const INQUIRY = "Opens the project inquiry form.";

export const HERO_COPY: Record<string, SectionCopy> = {
  "home.hero": hero(
    {
      eyebrow: "Digital growth & technology studio · Lahore",
      heading: "Transform your business with **digital innovation.**",
      text: "We combine digital marketing, web and e-commerce development, design and practical AI to help businesses in Pakistan and worldwide grow, compete and work smarter.",
      primaryLabel: "Start Your Project",
      secondaryLabel: "Explore Our Services",
    },
    { hints: { primaryLabel: INQUIRY, secondaryLabel: "Scrolls to the Services section." } },
  ),
  "about.hero": hero(
    {
      eyebrow: "About NovaroX",
      heading: "A digital partner built for the **next decade.**",
      text: "NovaroX is a digital growth and technology studio established in 2025. We bring digital strategy, marketing, creative design, development and AI together in one team to help businesses solve the problems that hold back their growth, from being hard to find online to slow, manual ways of working.",
      secondaryLabel: "Meet the team",
      primaryLabel: "Start a project",
    },
    {
      hints: {
        primaryLabel: INQUIRY,
        secondaryLabel: "Scrolls to the Team section.",
      },
    },
  ),
  "contact.hero": hero(
    {
      eyebrow: "Contact NovaroX",
      heading: "Let’s talk about **your next project.**",
      text: "Tell us what you’re working on, or what isn’t working yet. We’re happy to discuss:",
      topics: [
        "Digital marketing",
        "Website development",
        "E-commerce projects",
        "Branding & graphic design",
        "AI automation",
        "AI business solutions",
        "General inquiries & collaborations",
      ],
      inquiryTitle: "Send a project inquiry",
      inquiryText: "Share your requirements in about 2 minutes.",
      callTitle: "Book a 15-Minute Call",
      callText: "Prefer to talk it through first?",
    },
    {
      growable: ["topics"],
      required: ["inquiryTitle", "callTitle"],
      labels: {
        topics: "Topics",
        inquiryTitle: "Inquiry card title",
        inquiryText: "Inquiry card text",
        callTitle: "Call card title",
        callText: "Call card text",
      },
      hints: { inquiryTitle: INQUIRY, callTitle: "Opens the Book a Call page." },
    },
  ),
  "ind.hero": hero(
    {
      eyebrow: "Industries we serve",
      heading: "Digital Solutions That Move Industries **Forward**",
      text: "NovaroX is a digital growth and technology studio. We help businesses in Pakistan and worldwide — from clinics and campuses to retailers, manufacturers and hotels — get found online, serve customers better and run more efficiently, with marketing, websites, e-commerce, design and AI shaped around how their industry works.",
      primaryLabel: "Discuss Your Industry Needs",
      location: "Based in Lahore, Pakistan · Working with clients worldwide",
      image: {
        src: "/images/industries/lahore-skyline-minar-e-pakistan.webp",
        alt: "Lahore skyline with Minar-e-Pakistan and a red-brick tower in the foreground",
      },
      captionTag: "Lahore → the world",
      caption: "Nine industries, six services, one team.",
    },
    { labels: { image: "Photo", captionTag: "Photo label", caption: "Photo caption" }, hints: { primaryLabel: INQUIRY } },
  ),
  "dm.hero": hero(
    {
      eyebrow: "DIGITAL MARKETING SERVICES",
      heading: "Turn Digital Attention Into **Business Growth.**",
      text: "NovaroX delivers strategic digital marketing services that help businesses strengthen their online presence, reach relevant audiences and turn marketing activity into meaningful business opportunities. From performance marketing and paid advertising to SEO and social media marketing, we bring the essential growth channels together under one strategy.",
      primaryLabel: "Book a 15-Minute Call",
      secondaryLabel: "Explore Our Services",
      location: "Based in Lahore, Pakistan · Serving local & international clients",
      tagline: "Paid Media · SEO · Social · Tracking",
    },
    { hints: { primaryLabel: "Opens the booking link.", secondaryLabel: "Scrolls to the services overview." } },
  ),
  "wd.hero": hero(
    {
      eyebrow: "Web Development Services",
      headingLines: ["Building Digital Experiences", "That Work as **Beautifully**", "as They Look."],
      text: "NovaroX designs and develops modern websites and web applications that combine thoughtful user experiences, reliable technology and performance-focused engineering. From business websites to custom digital platforms, we turn ideas into functional digital experiences.",
      primaryLabel: "Discuss Your Project",
      secondaryLabel: "Explore Our Capabilities",
      location: "Web development company based in Lahore, Pakistan — building websites for businesses across Pakistan and international clients.",
    },
    {
      hints: {
        headingLines: "Each row animates in as its own line. Wrap the highlighted words in **double asterisks**.",
        primaryLabel: INQUIRY,
        secondaryLabel: "Scrolls to the Capabilities section.",
      },
    },
  ),
  "ec.hero": hero(
    {
      eyebrow: "E-commerce development services",
      heading: "E-Commerce Development Services That Turn **Shopping into Growth**",
      text: "NovaroX designs and builds online stores that are easy to browse, simple to buy from and straightforward to manage — from Shopify stores to fully custom e-commerce websites. We help businesses in Pakistan and international markets plan, launch and improve stores built around their products and customers.",
      primaryLabel: "Start Your Online Store",
      secondaryLabel: "Discuss Your Project",
      secondaryHref: "/contact",
      location: "E-commerce website development company based in Lahore, Pakistan — building online stores for businesses across Pakistan and international markets.",
    },
    { hints: { primaryLabel: INQUIRY } },
  ),
  "ai.hero": hero(
    {
      eyebrow: "AI automation services",
      heading: "AI Automation Services That Make Business **Work Smarter**",
      text: "NovaroX helps businesses automate repetitive work, connect the systems they already use and handle routine requests with AI — from lead routing and customer support to document processing. Every workflow is designed around your process, with people reviewing the steps that matter.",
      primaryLabel: "Automate Your Business",
      secondaryLabel: "Discuss Your Project",
      secondaryHref: "/contact",
      location: "AI automation agency based in Lahore, Pakistan — working with businesses across Pakistan and international markets.",
      image: {
        src: "/images/ai-automation/team-reviewing-workflow-laptop.webp",
        alt: "Two colleagues reviewing an automated workflow together on a laptop",
      },
    },
    { labels: { image: "Photo" }, hints: { primaryLabel: INQUIRY } },
  ),
  "gd.hero": hero(
    {
      eyebrow: "Graphic design services",
      heading: "Graphic Design Services That Make Your Brand **Stand Out**",
      text: "From logos and brand identities to social media graphics, ad creatives and print, NovaroX designs visuals that look professional, stay consistent and speak clearly to the people you want to reach.",
      primaryLabel: "Start Your Design Project",
      secondaryLabel: "Explore Our Creative Services",
      location: "Graphic design company based in Lahore, Pakistan — designing for businesses across Pakistan and international markets.",
      image: {
        src: "/images/graphic-design/designer-drawing-tablet-colour-swatches.webp",
        alt: "Graphic designer sketching on a drawing tablet beside printed colour swatches and markers",
      },
    },
    { labels: { image: "Photo" }, hints: { primaryLabel: INQUIRY, secondaryLabel: "Scrolls to the Services section." } },
  ),
  "abs.hero": hero(
    {
      eyebrow: "AI business solutions",
      heading: "Practical AI Business Solutions for **Smarter Operations**",
      text: "NovaroX designs and builds custom AI solutions that help your team find information, understand documents, analyse data and make better-informed decisions — inside applications that work with the systems you already use.",
      primaryLabel: "Explore AI Solutions",
      secondaryLabel: "Discuss Your Business Needs",
      secondaryHref: "/contact",
      location: "AI development company based in Lahore, Pakistan — building for businesses across Pakistan and international markets.",
      image: {
        src: "/images/ai-business-solutions/team-reviewing-data-charts-monitor.webp",
        alt: "Colleague pointing at business charts on a monitor while a teammate reviews them",
      },
    },
    { labels: { image: "Photo" }, hints: { primaryLabel: "Scrolls to the Solutions section." } },
  ),
};
