// Rules for the small inline markup used in CMS text fields: [text](href), **bold** and, in legal
// pages, [[placeholder]]. There is deliberately no HTML: editors can't inject markup or scripts,
// and links may only point to site paths, https:// or mailto: (javascript:, data:, http: are refused).

const LINK = /\[([^\]]+)\]\(([^)\s]*)\)/g;

export function isSafeHref(href: string) {
  return /^\/(?!\/)/.test(href) || /^https:\/\/[^\s/$.?#].[^\s]*$/i.test(href) || /^mailto:[^\s@]+@[^\s@]+$/i.test(href);
}

/** Every link target in a text that is not allowed (empty array = fine). */
export function unsafeLinks(text: string): string[] {
  const bad: string[] = [];
  for (const m of text.matchAll(LINK)) {
    // Skip [[placeholder]] patterns: the first char after "[" is another "[".
    if (m[0].startsWith("[[")) continue;
    if (!isSafeHref(m[2] ?? "")) bad.push(m[2] || "(empty link)");
  }
  return bad;
}

/** Text with HTML-looking tags is refused outright, so nothing can be smuggled into markup. */
export function containsHtml(text: string) {
  return /<\s*\/?\s*[a-z!][^>]*>/i.test(text);
}
