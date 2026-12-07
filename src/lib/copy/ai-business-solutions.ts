// Copy of the AI Business Solutions page's designed middle sections. List defaults come from
// src/lib/ai-business-solutions.ts; components lay the stored items over the code items by
// position (overlay), so ids, icons and concept demos stay with their item. The concept demos,
// the application window contents, the illustrative dashboard and the hub diagram positions are
// illustrations and stay in code. Imported by client components: plain data only.

import type { SectionCopy } from "./index";
import { ABS_PROCESS, APP_VIEWS, INSIGHT_POINTS, SOLUTION_AREAS, SYSTEM_NODES, WHY_NOVAROX_ABS } from "@/lib/ai-business-solutions";

const LABEL = "Small label above the heading";
const PHOTO = "Use a real, licensed photograph (record its source in docs/image-credits.md).";

export const ABS_COPY: Record<string, SectionCopy> = {
  "abs.solutions": {
    defaults: {
      label: "AI solutions for modern businesses",
      heading: "Custom AI Solutions Built Around Real Business Problems",
      text: "Information scattered across files, reports nobody has time to read, questions that always go to the same person — these are the problems AI-powered business applications are good at. Five areas where we build.",
      areas: SOLUTION_AREAS.map((a) => ({ title: a.title, copy: a.copy })),
      note: "Concept examples for illustration — not client products.",
    },
    options: {
      labels: { label: LABEL, areas: "Areas", note: "Note under the cards" },
      hints: { areas: "Each area keeps its icon and concept demo, which stay as designed." },
      required: ["areas.copy"],
    },
  },
  "abs.apps": {
    defaults: {
      label: "Intelligent business applications",
      heading: "AI Application Development for **Everyday Work**",
      text: "The most useful AI business applications sit where work already happens. Explore six capabilities we build into internal tools and web applications.",
      windowLabel: "Workspace · concept application",
      views: APP_VIEWS.map((v) => ({ label: v.label, title: v.title, copy: v.copy })),
      note: "Concept interface with sample content — not a deployed client product.",
    },
    options: {
      labels: { label: LABEL, windowLabel: "Window title", views: "Capabilities", "views.label": "Tab label", note: "Note under the window" },
      hints: { views: "Each capability keeps its icon and sample screen, which stay as designed." },
      required: ["views.label", "views.copy"],
    },
  },
  "abs.insights": {
    defaults: {
      label: "AI-powered data & business intelligence",
      heading: "Business Intelligence That Explains Itself",
      text: "AI data analysis for business turns dashboards into answers: what changed, what looks unusual and what to check next. Your team still verifies the insight — AI makes it faster to find.",
      note: "Concept dashboard with illustrative data. AI findings are suggestions to verify, not guarantees.",
      showLabel: "Draft the report summary",
      hideLabel: "Hide report summary",
      points: INSIGHT_POINTS.map((p) => ({ title: p.title, copy: p.copy })),
    },
    options: {
      growable: ["points"],
      labels: {
        label: LABEL,
        note: "Note under the dashboard",
        showLabel: "Button label (summary hidden)",
        hideLabel: "Button label (summary shown)",
        points: "Points",
      },
      hints: { note: "The dashboard and its sample numbers are an illustration and stay as designed." },
      required: ["points.copy", "showLabel", "hideLabel"],
    },
  },
  "abs.integration": {
    defaults: {
      label: "AI integration & business applications",
      heading: "AI That Works With the Systems You Already Have",
      text: "An AI application is only as useful as the information it can reach. We connect it to your existing applications, data and documents — with access limited to what each user is allowed to see. Select a system to see its role.",
      hubTitle: "Your AI application",
      hubText: "Permissions · logging · review",
      nodes: SYSTEM_NODES.map((n) => ({ label: n.label, example: n.example, copy: n.copy })),
      connectionLabel: "Connection",
      exampleLabel: "Example:",
      note: "Need a new application or portal to host it? Our [web development](/services/web-development) team builds it. Looking to automate a workflow rather than build an app? See [AI automation services](/services/ai-automation).",
    },
    options: {
      labels: {
        label: LABEL,
        hubTitle: "Diagram centre title",
        hubText: "Diagram centre text",
        nodes: "Connected systems",
        "nodes.label": "Name",
        connectionLabel: "Counter label",
        exampleLabel: "Example label",
        note: "Note at the bottom",
      },
      hints: { nodes: "Each system keeps its icon and place in the diagram." },
      required: ["nodes.label", "nodes.copy", "hubTitle", "connectionLabel", "exampleLabel"],
    },
  },
  "abs.process": {
    defaults: {
      label: "Our AI solution process",
      heading: "Five Phases, Each With a Clear Checkpoint",
      text: "Every phase ends with a decision you make together with us — so you never invest in the next stage before the last one has proven itself.",
      checkpointLabel: "Checkpoint:",
      phases: ABS_PROCESS.map((s) => ({ title: s.title, copy: s.copy, gate: s.gate })),
    },
    options: {
      labels: { label: LABEL, checkpointLabel: "Checkpoint label", phases: "Phases", "phases.gate": "Checkpoint" },
      required: ["phases.copy", "checkpointLabel"],
    },
  },
  "abs.why": {
    defaults: {
      label: "Why choose NovaroX",
      heading: "A Technology Partner That Keeps AI Practical",
      text: "As an AI solutions company working with growing businesses, we start from the problem, not the model — and we’re straightforward when a simpler solution would serve you better. [Meet the team](/about).",
      reasons: WHY_NOVAROX_ABS.map((w) => ({ title: w.title, copy: w.copy })),
      image: {
        src: "/images/ai-business-solutions/team-discussing-results-at-screen.webp",
        alt: "Business team gathered around a computer screen discussing results",
      },
      caption: "The best AI tools are the ones your team actually uses — so we design and test them with the people who’ll rely on them.",
    },
    options: {
      growable: ["reasons"],
      labels: { label: LABEL, reasons: "Reasons", caption: "Image caption" },
      hints: { image: PHOTO },
      required: ["reasons.copy"],
    },
  },
};
