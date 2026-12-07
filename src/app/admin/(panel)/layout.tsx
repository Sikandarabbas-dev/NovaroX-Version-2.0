import { Suspense } from "react";
import { connection } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import { requireUser } from "@/lib/auth/dal";
import { can } from "@/lib/auth/roles";
import { AdminShell, type NavGroup } from "@/components/admin/admin-shell";
import { NotConfigured } from "@/components/admin/not-configured";

// Admin pages read the session cookie on every request, so they are never prerendered.
export const instant = false;

async function Shell({ children }: { children: React.ReactNode }) {
  // The layout check decides what the navigation shows; every page and action still checks
  // permissions itself (layouts don't re-run on client navigation).
  const user = await requireUser();
  const nav: NavGroup[] = [
    {
      label: "Overview",
      items: [
        { href: "/admin", label: "Dashboard", icon: "dashboard" },
        ...(can(user.role, "analytics.view")
          ? [{ href: "/admin/analytics", label: "Website Analytics", icon: "analytics" } as const]
          : []),
        ...(can(user.role, "inquiries.manage")
          ? [{ href: "/admin/inquiries", label: "Inquiries", icon: "inquiries" } as const]
          : []),
      ],
    },
    ...(can(user.role, "content.edit")
      ? [
          {
            label: "Website",
            items: [
              { href: "/admin/pages", label: "Pages", icon: "pages" } as const,
              { href: "/admin/blog", label: "Blog", icon: "blog" } as const,
              { href: "/admin/team", label: "Team", icon: "team" } as const,
              { href: "/admin/seo", label: "SEO", icon: "seo" } as const,
              { href: "/admin/settings", label: "Site settings", icon: "settings" } as const,
              { href: "/admin/legal", label: "Legal pages", icon: "legal" } as const,
            ],
          },
        ]
      : []),
    {
      label: "Library",
      items: [{ href: "/admin/media", label: "Media", icon: "media" }],
    },
    {
      label: "Administration",
      items: [
        ...(can(user.role, "users.manage")
          ? [{ href: "/admin/users", label: "Users", icon: "users" } as const]
          : []),
        { href: "/admin/activity", label: "Activity log", icon: "activity" },
      ],
    },
  ];
  return (
    <AdminShell nav={nav} user={{ displayName: user.displayName, role: user.role }}>
      {children}
    </AdminShell>
  );
}

function ShellSkeleton() {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[264px_minmax(0,1fr)]" aria-busy="true">
      <div className="hidden border-r border-[var(--adm-line)] lg:block" />
      <div className="px-4 pt-6 sm:px-6 lg:px-10 lg:pt-10">
        <div className="adm-skeleton h-10 w-72" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="adm-skeleton h-32" />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Marks the route as rendered per request (see the NotConfigured branch below). */
async function RequestTime() {
  await connection();
  return null;
}

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  if (!isDatabaseConfigured()) {
    // Without a database the panel is a static notice; the marker keeps routes with dynamic
    // segments (whose metadata depends on params via the app/icon*.png files) valid at build time.
    return (
      <>
        <NotConfigured />
        <Suspense fallback={null}>
          <RequestTime />
        </Suspense>
      </>
    );
  }
  return (
    <Suspense fallback={<ShellSkeleton />}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}
