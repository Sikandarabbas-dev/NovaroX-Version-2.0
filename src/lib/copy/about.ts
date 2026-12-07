// Copy of the About page's designed middle sections. Lists tied to a layout keep their length;
// each item keeps its icon (an `icon` key, not shown in the editor). The Team section is managed
// under Website → Team.

import type { SectionCopy } from "./index";

const LABEL = { label: "Small label above the heading" };

export const ABOUT_COPY: Record<string, SectionCopy> = {
  "about.who": {
    defaults: {
      label: "Who we are",
      heading: "One team for strategy, creativity, technology **and AI.**",
      text: "Growth rarely comes from one channel or one tool. It comes from marketing, design, technology and AI working towards the same goal. That is how NovaroX is organised.",
      points: [
        {
          title: "What we do",
          body: "We plan and run digital marketing, design brands, build websites and online stores, and put AI to work on everyday business tasks such as answering customer questions and moving data between tools.",
        },
        {
          title: "Why we started",
          body: "Many businesses end up with a marketing agency, a web developer, a designer and an AI tool that never talk to each other. NovaroX was set up in 2025 so that this work can be planned and delivered by one team.",
        },
        {
          title: "How we approach a challenge",
          body: "We start with the business problem, not the tool: who you need to reach, what slows your team down, and what a good result looks like. Then we choose the smallest set of work that moves that result.",
        },
        {
          title: "What we aim to deliver",
          body: "Work you can see and measure, explained in plain language, documented so your team can own it, and improved over time based on how it actually performs.",
        },
      ],
      systemTitle: "How the pieces work together",
      systemText: "Each discipline hands its work to the next, inside one team and one plan.",
      system: [
        { icon: "compass", label: "Strategy", copy: "Sets the goal and the priorities" },
        { icon: "megaphone", label: "Marketing", copy: "Brings the right people in" },
        { icon: "palette", label: "Design", copy: "Makes the brand clear and credible" },
        { icon: "monitor", label: "Development", copy: "Turns visits into enquiries and sales" },
        { icon: "bot", label: "AI", copy: "Takes repetitive work off your team" },
      ],
    },
    options: {
      labels: { ...LABEL, points: "Points", systemTitle: "Panel heading", systemText: "Panel text", system: "Panel steps" },
      required: ["points.body"],
    },
  },
  "about.mission": {
    defaults: {
      label: "Mission, vision & approach",
      heading: "What drives the work, and **how we do it.**",
      panels: [
        {
          icon: "target",
          label: "Our Mission",
          statement:
            "To help businesses grow through thoughtful strategy, creative execution, dependable technology and AI that solves practical problems.",
          detail: "Every project should leave a business easier to find, easier to choose and easier to run.",
        },
        {
          icon: "compass",
          label: "Our Vision",
          statement:
            "To become a modern digital growth and technology studio that businesses rely on to adapt, compete and grow as the digital world keeps changing.",
          detail: "We want to be the partner who keeps your digital presence current, not just the one who launched it.",
        },
        {
          icon: "route",
          label: "Our Approach",
          statement:
            "Understand the business, agree the strategy, deliver through design and technology, then keep improving using feedback and real performance.",
          detail: "Decisions are based on what we learn from your customers and your numbers, not on fashion.",
        },
      ],
    },
    options: { labels: { ...LABEL, panels: "Panels" }, required: ["panels.statement"] },
  },
  "about.strategy": {
    defaults: {
      label: "How we work",
      heading: "A simple process, **from first call to results.**",
      text: "The same four steps apply whether we are launching a campaign, building a website or automating a workflow.",
      stepLabel: "Step",
      steps: [
        {
          icon: "search",
          title: "Discover",
          body: "We learn how your business works: your customers, your goals, what you have tried and where things get stuck.",
        },
        {
          icon: "target",
          title: "Strategize",
          body: "We agree the priorities and direction, what we will do first, why it matters, and how we will judge progress.",
        },
        {
          icon: "hammer",
          title: "Create & Build",
          body: "We deliver the work through marketing, design, development and AI, sharing progress as it happens rather than at the end.",
        },
        {
          icon: "chart",
          title: "Optimize",
          body: "We review results and feedback, then refine what is working and fix what is not, so the solution keeps getting better.",
        },
      ],
    },
    options: {
      labels: { ...LABEL, stepLabel: "Step label", steps: "Steps" },
      hints: { stepLabel: "Shown before each step's number, e.g. Step 01." },
      required: ["stepLabel", "steps.body"],
    },
  },
  "about.services": {
    defaults: {
      label: "Services & expertise",
      heading: "Six services, **planned as one.**",
      text: "Use one service or combine several. Each has its own page with the detail on what we deliver and how.",
      linkPrefix: "Explore",
      services: [
        { icon: "megaphone", title: "Digital Marketing", href: "/services/digital-marketing", copy: "SEO, Google Ads, social media and content that bring in customers you can measure." },
        { icon: "code", title: "Web Development", href: "/services/web-development", copy: "Fast, mobile-friendly business websites and web apps that turn visits into enquiries." },
        { icon: "bag", title: "E-Commerce Development", href: "/services/ecommerce-development", copy: "Shopify and custom online stores with checkout, payments and order flows set up properly." },
        { icon: "bot", title: "AI Automation", href: "/services/ai-automation", copy: "Chatbots and automated workflows that take repetitive work off your team." },
        { icon: "pen", title: "Graphic Designing", href: "/services/graphic-designing", copy: "Logos, brand identities, social media creatives and marketing materials." },
        { icon: "sparkles", title: "AI Business Solutions", href: "/services/ai-business-solutions", copy: "AI assistants, insights and decision tools built around your own business data." },
      ],
    },
    options: {
      labels: { ...LABEL, linkPrefix: "Card link text", services: "Service cards" },
      hints: { linkPrefix: "Shown before the service name, e.g. Explore Digital Marketing." },
      required: ["linkPrefix", "services.href", "services.copy"],
    },
  },
};
