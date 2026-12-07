import type { Metadata } from "next";
import { asc } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { requirePermission } from "@/lib/auth/dal";
import { OWNER_ONLY, ROLE_LABELS } from "@/lib/auth/roles";
import { formatDateTime } from "@/lib/admin/time";
import { PageHeader } from "@/components/admin/page-header";
import { NewUserForm } from "@/components/admin/users/new-user-form";
import { UserRowActions } from "@/components/admin/users/user-row-actions";

export const metadata: Metadata = { title: "Users" };

function Status({ disabled, mustChange }: { disabled: boolean; mustChange: boolean }) {
  if (disabled) {
    return <span className="adm-chip border-[rgb(248_113_113/0.35)] text-[#fca5a5]">● Disabled</span>;
  }
  if (mustChange) {
    return <span className="adm-chip border-[rgb(251_191_36/0.35)] text-[#fde68a]">● Temporary password</span>;
  }
  return <span className="adm-chip border-[rgb(52_211_153/0.35)] text-[#a7f3d0]">● Active</span>;
}

export default async function UsersPage() {
  const me = await requirePermission("users.manage");
  const users = await getDb()
    .select({
      id: schema.users.id,
      username: schema.users.username,
      displayName: schema.users.displayName,
      role: schema.users.role,
      disabledAt: schema.users.disabledAt,
      mustChangePassword: schema.users.mustChangePassword,
      lastLoginAt: schema.users.lastLoginAt,
      createdAt: schema.users.createdAt,
    })
    .from(schema.users)
    .orderBy(asc(schema.users.createdAt));

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Administration"
        title="Users"
        description={
          OWNER_ONLY
            ? "The admin is owner-only: a single Super Admin account, no public sign-up, and no new accounts can be added."
            : "Everyone who can sign in to the admin. There is no public sign-up: accounts are created here, start with a temporary password, and must set their own at first sign-in."
        }
      />

      {OWNER_ONLY ? null : (
        <section id="new-user" className="adm-card scroll-mt-24 p-5 sm:p-6" aria-labelledby="new-user-title">
          <h2 id="new-user-title" className="text-[15px] font-semibold text-white">
            Add a user
          </h2>
          <p className="mb-5 mt-1 text-[13px] text-[var(--adm-muted)]">
            A strong temporary password is generated for them and shown once.
          </p>
          <NewUserForm />
        </section>
      )}

      <section aria-labelledby="team-title">
        <h2 id="team-title" className="mb-3 text-[15px] font-semibold text-white">
          Team <span className="adm-num text-[var(--adm-faint)]">({users.length})</span>
        </h2>
        <ul className="space-y-3">
          {users.map((u) => (
            <li key={u.id} className="adm-card p-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 text-[15px] font-semibold text-white">
                    {u.displayName}
                    {u.id === me.id ? <span className="adm-chip">You</span> : null}
                  </p>
                  <p className="mt-0.5 text-[13px] text-[var(--adm-muted)]">
                    @{u.username} · {ROLE_LABELS[u.role]}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-[var(--adm-muted)]">
                  <Status disabled={Boolean(u.disabledAt)} mustChange={u.mustChangePassword} />
                  <span>Last sign-in: {formatDateTime(u.lastLoginAt)}</span>
                  <span>Added: {formatDateTime(u.createdAt)}</span>
                </div>
              </div>
              <div className="mt-4 border-t border-[var(--adm-line)] pt-4">
                <UserRowActions
                  isSelf={u.id === me.id}
                  user={{ id: u.id, username: u.username, displayName: u.displayName, role: u.role, disabled: Boolean(u.disabledAt) }}
                />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
