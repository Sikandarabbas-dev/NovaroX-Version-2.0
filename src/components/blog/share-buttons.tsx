"use client";

import { useState } from "react";
import { Check, Link2 } from "lucide-react";

type Props = { url: string; title: string };

const btn =
  "inline-flex h-10 items-center gap-2 rounded-full border border-navy/15 bg-white px-4 text-[13px] font-semibold text-navy transition-colors hover:border-navy/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]";

// Plain share links (no third-party scripts or trackers) plus copy-to-clipboard.
export function ShareButtons({ url, title }: Props) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    { name: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { name: "X", href: `https://twitter.com/intent/tweet?url=${u}&text=${t}` },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { name: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}` },
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-[12px] font-bold uppercase tracking-[0.16em] text-steel/70">Share</span>
      {links.map((l) => (
        <a key={l.name} href={l.href} target="_blank" rel="noopener noreferrer" className={btn}>
          {l.name}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ))}
      <button type="button" onClick={copy} className={btn}>
        {copied ? <Check size={15} aria-hidden="true" className="text-emerald-600" /> : <Link2 size={15} aria-hidden="true" />}
        {copied ? "Link copied" : "Copy link"}
      </button>
      <span aria-live="polite" className="sr-only">
        {copied ? "Article link copied to clipboard" : ""}
      </span>
    </div>
  );
}
