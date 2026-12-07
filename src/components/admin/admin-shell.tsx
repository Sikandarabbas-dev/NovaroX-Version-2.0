"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChartNoAxesCombined,
  ExternalLink,
  FileText,
  History,
  Inbox,
  Images,
  KeyRound,
  Scale,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  SearchCheck,
  Settings2,
  Users,
  UsersRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { logoutAction } from "@/app/admin/auth-actions";
import { ROLE_LABELS, type Role } from "@/lib/auth/roles";

const ICONS = {
  dashboard: LayoutDashboard,
  analytics: ChartNoAxesCombined,
  activity: History,
  users: Users,
  legal: Scale,
  media: Images,
  pages: FileText,
  blog: Newspaper,
  team: UsersRound,
  settings: Settings2,
  seo: SearchCheck,
  inquiries: Inbox,
} satisfies Record<string, LucideIcon>;

export type NavItem = { href: string; label: string; icon: keyof typeof ICONS };
export type NavGroup = { label: string; items: NavItem[] };

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

function Sidebar({
  nav,
  user,
  pathname,
  onNavigate,
}: {
  nav: NavGroup[];
  user: { displayName: string; role: Role };
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-[72px] items-center gap-3 px-6">
        <Link href="/admin" onClick={onNavigate} className="flex items-center gap-3" aria-label="NovaroX Admin — dashboard">
          <Image src="/brand/novarox-logo.png" alt="" width={120} height={41} className="h-7 w-auto" />
          <span className="rounded-md border border-[var(--adm-line-strong)] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--adm-muted)]">
            Admin
          </span>
        </Link>
      </div>

      <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3 py-4">
        {nav.map((group) => (
          <div key={group.label} className="mb-6">
            <p className="px-3 pb-2 text-[10.5px] font-bold uppercase tracking-[0.16em] text-[var(--adm-faint)]">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = ICONS[item.icon];
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-semibold transition-colors ${
                        active
                          ? "bg-[linear-gradient(90deg,rgb(139_124_255/0.18),rgb(139_124_255/0.04))] text-white"
                          : "text-[var(--adm-muted)] hover:bg-white/[0.04] hover:text-white"
                      }`}
                    >
                      {active ? (
                        <span aria-hidden="true" className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-[var(--adm-accent)]" />
                      ) : null}
                      <Icon size={17} aria-hidden="true" className={active ? "text-[var(--adm-accent)]" : ""} />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-[var(--adm-line)] p-3">
        <div className="flex items-center gap-3 px-3 py-2">
          <span
            aria-hidden="true"
            className="flex size-9 items-center justify-center rounded-full bg-[linear-gradient(135deg,#8b7cff,#38bdf8)] text-[13px] font-bold text-white"
          >
            {initials(user.displayName)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[14px] font-semibold text-white">{user.displayName}</p>
            <p className="text-[12px] text-[var(--adm-muted)]">{ROLE_LABELS[user.role]}</p>
          </div>
        </div>
        <div className="mt-1 grid gap-0.5">
          <Link
            href="/admin/account/password"
            onClick={onNavigate}
            className="flex items-center gap-3 rounded-xl px-3 py-2 text-[13.5px] font-semibold text-[var(--adm-muted)] hover:bg-white/[0.04] hover:text-white"
          >
            <KeyRound size={16} aria-hidden="true" />
            Change password
          </Link>
          <a
            href="/"
            target="_blank"
            rel="noopener"
            className="flex items-center gap-3 rounded-xl px-3 py-2 text-[13.5px] font-semibold text-[var(--adm-muted)] hover:bg-white/[0.04] hover:text-white"
          >
            <ExternalLink size={16} aria-hidden="true" />
            View website
          </a>
          <form action={logoutAction}>
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-[13.5px] font-semibold text-[var(--adm-muted)] hover:bg-white/[0.04] hover:text-white"
            >
              <LogOut size={16} aria-hidden="true" />
              Sign out
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function AdminShell({
  nav,
  user,
  children,
}: {
  nav: NavGroup[];
  user: { displayName: string; role: Role };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[264px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh border-r border-[var(--adm-line)] bg-[rgb(10_14_26/0.7)] backdrop-blur-xl lg:block">
        <Sidebar nav={nav} user={user} pathname={pathname} />
      </aside>

      {/* Mobile / tablet top bar + drawer */}
      <div className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--adm-line)] bg-[rgb(7_10_19/0.85)] px-4 backdrop-blur-xl lg:hidden">
        <Link href="/admin" aria-label="NovaroX Admin — dashboard">
          <Image src="/brand/novarox-logo.png" alt="" width={110} height={37} className="h-6 w-auto" />
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="adm-btn adm-btn-ghost px-3 py-2"
          aria-label="Open menu"
          aria-expanded={open}
          aria-controls="adm-drawer"
        >
          <Menu size={18} aria-hidden="true" />
        </button>
      </div>
      {open ? (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu" id="adm-drawer">
          <button
            type="button"
            className="absolute inset-0 bg-black/60"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-[min(300px,86vw)] border-r border-[var(--adm-line)] bg-[var(--adm-panel)] shadow-2xl">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-2 text-[var(--adm-muted)] hover:text-white"
              aria-label="Close menu"
            >
              <X size={18} aria-hidden="true" />
            </button>
            <Sidebar nav={nav} user={user} pathname={pathname} onNavigate={() => setOpen(false)} />
          </div>
        </div>
      ) : null}

      <main id="main" className="min-w-0 px-4 pb-16 pt-6 sm:px-6 lg:px-10 lg:pt-10">
        <div className="mx-auto w-full max-w-[1320px]">{children}</div>
      </main>
    </div>
  );
}
