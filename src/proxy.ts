import { NextResponse, type NextRequest } from "next/server";
import { knownSlugs } from "@/lib/cms/known-slugs";
import { BLOG_SLUGS } from "@/lib/blog/slugs";
import { BUILTIN_SLUGS, RESERVED_PAGE_SLUGS } from "@/lib/cms/collections/pages";

// Session cookie names (see src/lib/auth/session.ts): __Host- prefixed in production.
const SESSION_COOKIES = ["__Host-nx_session", "nx_session"];

// A path no route matches, so Next.js answers it with the not-found page and a real 404.
const NOT_FOUND = "/__nx/not-found";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Admin: an optimistic redirect only. It checks that a session cookie *exists*, to send
  // signed-out visitors to the sign-in page without rendering anything. It is not a security
  // boundary: every admin page, server action and route handler validates the session and the
  // user's role itself (src/lib/auth/dal.ts).
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const isPublicAdminPage = pathname === "/admin/login";
    const hasCookie = SESSION_COOKIES.some((name) => request.cookies.has(name));
    if (!isPublicAdminPage && !hasCookie) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    return NextResponse.next();
  }

  // Blog articles and custom pages stream from a prerendered shell, so a page-level notFound()
  // for an unknown slug would arrive after a 200 status ("soft 404"). Unknown slugs are rewritten
  // to an unmatched path here instead. Draft Mode (an admin previewing unpublished content) skips
  // the check.
  if (request.cookies.has("__prerender_bypass")) return NextResponse.next();

  if (pathname.startsWith("/blogs/")) {
    const slug = pathname.replace(/^\/blogs\//, "").replace(/\/$/, "");
    const known = await knownSlugs("blog_post", BLOG_SLUGS);
    if (known && !known.has(slug)) return NextResponse.rewrite(new URL(NOT_FOUND, request.url));
    return NextResponse.next();
  }

  // Single-segment paths: the site's own routes and files pass straight through; anything else
  // must be a published custom page.
  const slug = pathname.slice(1).replace(/\/$/, "");
  if (!slug || slug.includes(".") || RESERVED_PAGE_SLUGS.has(slug)) return NextResponse.next();
  const known = await knownSlugs("page", BUILTIN_SLUGS);
  if (known && !known.has(slug)) return NextResponse.rewrite(new URL(NOT_FOUND, request.url));
  return NextResponse.next();
}

export const config = {
  matcher: ["/blogs/:slug", "/admin", "/admin/:path*", "/:slug"],
};
