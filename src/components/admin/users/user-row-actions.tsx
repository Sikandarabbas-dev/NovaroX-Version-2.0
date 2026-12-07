"use client";

import { useActionState, useState } from "react";
import { AlertCircle, CheckCircle2, Pencil, X } from "lucide-react";
import { manageUserAction, type UserActionState } from "@/app/admin/(panel)/users/actions";
import { isAllowedRole, ROLE_LABELS, ROLES, type Role } from "@/lib/auth/roles";
import { SubmitButton } from "../submit-button";
import { TempPassword } from "./temp-password";

type Target = { id: string; username: string; displayName: string; role: Role; disabled: boolean };

function OpButton({ op, label, variant = "ghost" }: { op: string; label: string; variant?: "ghost" | "danger" }) {
  return (
    <>
      <input type="hidden" name="op" value={op} />
      <SubmitButton pendingLabel="Working…" className={`adm-btn adm-btn-${variant} px-3 py-1.5 text-[12.5px]`}>
        {label}
      </SubmitButton>
    </>
  );
}

// Per-user controls. Each button is its own small form posting to the same server action,
// which re-checks the Super Admin permission and every guard (self, last Super Admin).
export function UserRowActions({ user, isSelf }: { user: Target; isSelf: boolean }) {
  const [state, action] = useActionState<UserActionState, FormData>(manageUserAction, {});
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setEditing((v) => !v)}
          aria-expanded={editing}
          className="adm-btn adm-btn-ghost px-3 py-1.5 text-[12.5px]"
        >
          {editing ? <X size={14} aria-hidden="true" /> : <Pencil size={14} aria-hidden="true" />}
          {editing ? "Close" : "Edit"}
        </button>
        {!isSelf ? (
          <>
            <form action={action}>
              <input type="hidden" name="id" value={user.id} />
              <OpButton op="reset" label="Reset password" />
            </form>
            <form action={action}>
              <input type="hidden" name="id" value={user.id} />
              <OpButton op="signout" label="Sign out everywhere" />
            </form>
            <form action={action}>
              <input type="hidden" name="id" value={user.id} />
              <OpButton op={user.disabled ? "enable" : "disable"} label={user.disabled ? "Enable" : "Disable"} />
            </form>
            {confirmDelete ? (
              <form action={action} className="flex items-center gap-2">
                <input type="hidden" name="id" value={user.id} />
                <OpButton op="delete" label={`Delete ${user.username} permanently`} variant="danger" />
                <button type="button" className="text-[12.5px] font-semibold text-[var(--adm-muted)] hover:text-white" onClick={() => setConfirmDelete(false)}>
                  Cancel
                </button>
              </form>
            ) : (
              <button type="button" onClick={() => setConfirmDelete(true)} className="adm-btn adm-btn-danger px-3 py-1.5 text-[12.5px]">
                Delete…
              </button>
            )}
          </>
        ) : (
          <span className="text-[12px] text-[var(--adm-faint)]">Your account — use Change password for your own password.</span>
        )}
      </div>

      {editing ? (
        <form action={action} className="grid gap-3 rounded-xl border border-[var(--adm-line)] bg-black/20 p-4 sm:grid-cols-[1fr_200px_auto] sm:items-end">
          <input type="hidden" name="id" value={user.id} />
          <input type="hidden" name="op" value="update" />
          <div>
            <label htmlFor={`name-${user.id}`} className="adm-label">
              Full name
            </label>
            <input id={`name-${user.id}`} name="displayName" defaultValue={user.displayName} maxLength={80} className="adm-input" />
          </div>
          <div>
            <label htmlFor={`role-${user.id}`} className="adm-label">
              Role
            </label>
            <select id={`role-${user.id}`} name="role" defaultValue={user.role} disabled={isSelf} className="adm-input">
              {ROLES.filter((r) => isAllowedRole(r) || r === user.role).map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
            </select>
            {/* A disabled select isn't submitted; send the current role instead. */}
            {isSelf ? <input type="hidden" name="role" value={user.role} /> : null}
          </div>
          <SubmitButton pendingLabel="Saving…">Save</SubmitButton>
        </form>
      ) : null}

      {state.error ? (
        <p role="alert" className="flex items-center gap-2 text-[13px] text-[#fecaca]">
          <AlertCircle size={15} aria-hidden="true" />
          {state.error}
        </p>
      ) : null}
      {state.ok ? (
        <p role="status" className="flex items-center gap-2 text-[13px] text-[#a7f3d0]">
          <CheckCircle2 size={15} aria-hidden="true" />
          {state.ok}
        </p>
      ) : null}
      {state.tempPassword ? <TempPassword {...state.tempPassword} /> : null}
    </div>
  );
}
