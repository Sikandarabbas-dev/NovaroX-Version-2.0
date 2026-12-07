"use client";

import { useSiteSettings } from "@/components/site/site-settings-context";
import type { SiteSettings } from "@/lib/cms/collections/site-settings";

type IconProps = { className?: string };

function LinkedInIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm6 0h3.8v1.7h.05c.53-.95 1.83-1.95 3.77-1.95 4.03 0 4.78 2.5 4.78 5.76V21h-4v-5.6c0-1.34-.03-3.07-1.9-3.07-1.9 0-2.2 1.45-2.2 2.97V21H9V9Z" />
    </svg>
  );
}

function TikTokIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.53.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07Z" />
    </svg>
  );
}

function FacebookIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M24 12.07C24 5.44 18.63.07 12 .07S0 5.44 0 12.07c0 5.99 4.39 10.95 10.13 11.86v-8.39H7.08v-3.47h3.05V9.43c0-3.01 1.79-4.67 4.53-4.67 1.31 0 2.69.23 2.69.23v2.96h-1.51c-1.49 0-1.96.92-1.96 1.87v2.25h3.33l-.53 3.47h-2.8v8.39C19.61 23.02 24 18.06 24 12.07Z" />
    </svg>
  );
}

function WebsiteIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M3.5 9.3h17M3.5 14.7h17M12 3c2.6 2.4 3.9 5.4 3.9 9s-1.3 6.6-3.9 9c-2.6-2.4-3.9-5.4-3.9-9S9.4 5.4 12 3Z" />
    </svg>
  );
}

/** Social/profile icons shown in the footer and on the Contact page; the links are edited in
 * CMS → Site settings → Social links (an empty link hides its icon). */
const SOCIAL_ICONS: { id: keyof SiteSettings["social"]; label: string; Icon: (p: IconProps) => React.JSX.Element; aria: (href: string) => string }[] = [
  { id: "linkedin", label: "LinkedIn", Icon: LinkedInIcon, aria: () => "NovaroX on LinkedIn" },
  { id: "tiktok", label: "TikTok", Icon: TikTokIcon, aria: () => "NovaroX on TikTok" },
  { id: "facebook", label: "Facebook", Icon: FacebookIcon, aria: () => "NovaroX on Facebook" },
  {
    id: "personalWebsite",
    label: "Website",
    Icon: WebsiteIcon,
    aria: (href) => `Personal website of the NovaroX founder (${href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")})`,
  },
];

const TONES = {
  dark: "border-white/12 text-white/55 hover:border-flame/60 hover:bg-white/[0.04] hover:text-white",
  light: "border-navy/12 bg-white text-steel hover:border-flame/60 hover:text-navy",
} as const;

export function SocialLinks({
  tone = "dark",
  className = "",
}: {
  tone?: keyof typeof TONES;
  className?: string;
}) {
  const { social } = useSiteSettings();
  const links = SOCIAL_ICONS.map((s) => ({ ...s, href: social[s.id] })).filter((s) => s.href);
  return (
    <ul className={`flex flex-wrap gap-2.5 ${className}`}>
      {links.map(({ id, href, Icon, aria, label }) => (
        <li key={id}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${aria(href)} (opens in a new tab)`}
            title={label}
            className={`grid h-10 w-10 place-items-center rounded-full border transition-[color,border-color,background-color,transform] duration-300 hover:-translate-y-0.5 focus-visible:-translate-y-0.5 ${TONES[tone]}`}
          >
            <Icon className="h-[16px] w-[16px]" />
          </a>
        </li>
      ))}
    </ul>
  );
}
