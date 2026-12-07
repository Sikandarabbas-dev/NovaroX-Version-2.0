// CMS collection: the About page's team section (one item, slug "global"): the section heading
// and the members (photo, name, position, focus areas, optional bio and profile links). The seed
// is src/lib/team.ts and the heading as the page shows it today, so importing changes nothing.
// Bios and profile links are new and empty: they appear only once the owner adds them.

import { TEAM } from "@/lib/team";
import { objectSchema, type FieldSpec, type ImageValue } from "../spec";

export const TEAM_SLUG = "global";

export const PROFILE_PLATFORMS = [
  { value: "linkedin", label: "LinkedIn" },
  { value: "github", label: "GitHub" },
  { value: "behance", label: "Behance" },
  { value: "dribbble", label: "Dribbble" },
  { value: "x", label: "X (Twitter)" },
  { value: "instagram", label: "Instagram" },
  { value: "facebook", label: "Facebook" },
  { value: "website", label: "Website" },
] as const;
export type ProfilePlatform = (typeof PROFILE_PLATFORMS)[number]["value"];

export const teamFields: FieldSpec[] = [
  {
    kind: "group",
    key: "heading",
    label: "Section heading",
    fields: [
      { kind: "text", key: "eyebrow", label: "Small label", required: true, max: 60 },
      { kind: "text", key: "title", label: "Title", required: true, max: 60 },
      { kind: "text", key: "subtitle", label: "Second line", max: 80 },
      { kind: "text", key: "subtitleAccent", label: "Second line, highlighted ending", max: 60, hint: "Shown in italics and the accent colour after the second line." },
      { kind: "text", key: "intro", label: "Introduction", multiline: true, max: 400 },
    ],
  },
  {
    kind: "list",
    key: "members",
    label: "Team members",
    itemLabel: "Team member",
    titleKey: "name",
    maxItems: 24,
    hint: "Shown in this order. Use the arrows to reorder; the cards keep the existing design.",
    fields: [
      {
        kind: "image",
        key: "photo",
        label: "Photo",
        required: true,
        hint: "A real photo of this person, square or portrait. The face should sit in the upper part of the image.",
      },
      { kind: "text", key: "name", label: "Name", required: true, max: 80 },
      { kind: "text", key: "role", label: "Position", required: true, max: 80 },
      { kind: "strings", key: "responsibilities", label: "Focus areas", itemMax: 80, maxItems: 4, hint: "Short lines shown under the position." },
      { kind: "text", key: "bio", label: "Short bio (optional)", multiline: true, max: 400, hint: "Shown on the card when filled in. Keep it factual." },
      {
        kind: "list",
        key: "links",
        label: "Profile links (optional)",
        itemLabel: "Link",
        titleKey: "platform",
        maxItems: 4,
        fields: [
          { kind: "select", key: "platform", label: "Platform", options: [...PROFILE_PLATFORMS] },
          { kind: "link", key: "url", label: "Address", required: true, hint: "The full https:// address of the profile." },
        ],
      },
    ],
  },
];

export type TeamMemberData = {
  photo: ImageValue;
  name: string;
  role: string;
  responsibilities: string[];
  bio: string;
  links: { platform: ProfilePlatform; url: string }[];
};
export type TeamData = {
  heading: { eyebrow: string; title: string; subtitle: string; subtitleAccent: string; intro: string };
  members: TeamMemberData[];
};

export const teamDraftSchema = objectSchema(teamFields, false);
export const teamPublishSchema = objectSchema(teamFields, true).superRefine((d, ctx) => {
  (d as TeamData).members.forEach((m, i) =>
    m.links.forEach((l, j) => {
      if (l.url && !/^https:\/\//.test(l.url)) {
        ctx.addIssue({ code: "custom", path: ["members", i, "links", j, "url"], message: "Use the full https:// address." });
      }
    }),
  );
});

export function teamSeed(): TeamData {
  return {
    heading: {
      eyebrow: "The people behind NovaroX",
      title: "Meet The Team.",
      subtitle: "Creative Minds.",
      subtitleAccent: "Shared Vision.",
      intro:
        "Behind every great digital experience is a team of creative thinkers, problem-solvers and technology enthusiasts working together to turn ideas into reality.",
    },
    members: TEAM.map((m) => ({
      photo: { src: m.image, alt: m.alt },
      name: m.name,
      role: m.role,
      responsibilities: [...m.responsibilities],
      bio: "",
      links: [],
    })),
  };
}
