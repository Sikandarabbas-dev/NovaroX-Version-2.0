"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, UserPlus } from "lucide-react";
import { createUserAction, type UserActionState } from "@/app/admin/(panel)/users/actions";
import { ROLE_DESCRIPTIONS, ROLE_LABELS, ROLES } from "@/lib/auth/roles";
import { SubmitButton } from "../submit-button";
import { TempPassword } from "./temp-password";

export function NewUserForm() {
  const [state, action] = useActionState<UserActionState, FormData>(createUserAction, {});
  const fe = state.fieldErrors ?? {};

  return (
    <form action={action} className="space-y-4" noValidate>
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label htmlFor="nu-name" className="adm-label">
            Full name
          </label>
          <input id="nu-name" name="displayName" required maxLength={80} className="adm-input" aria-invalid={fe.displayName ? true : undefined} />
          {fe.displayName ? <p className="mt-1.5 text-[12.5px] text-[#fca5a5]">{fe.displayName[0]}</p> : null}
        </div>
        <div>
          <label htmlFor="nu-username" className="adm-label">
            Username
          </label>
          <input
            id="nu-username"
            name="username"
            required
            maxLength={32}
            autoCapitalize="none"
            spellCheck={false}
            className="adm-input"
            aria-invalid={fe.username ? true : undefined}
          />
          {fe.username ? <p className="mt-1.5 text-[12.5px] text-[#fca5a5]">{fe.username[0]}</p> : null}
        </div>
        <div>
          <label htmlFor="nu-role" className="adm-label">
            Role
          </label>
          <select id="nu-role" name="role" defaultValue="author" className="adm-input">
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS[r]}
              </option>
            ))}
          </select>
        </div>
      </div>
      <ul className="grid gap-2 text-[12.5px] text-[var(--adm-muted)] md:grid-cols-3">
        {ROLES.map((r) => (
          <li key={r}>
            <span className="font-semibold text-[var(--adm-text)]">{ROLE_LABELS[r]}:</span> {ROLE_DESCRIPTIONS[r]}
          </li>
        ))}
      </ul>

      {state.error ? (
        <p role="alert" className="flex items-center gap-2 text-[13.5px] text-[#fecaca]">
          <AlertCircle size={16} aria-hidden="true" />
          {state.error}
        </p>
      ) : null}
      {state.ok ? (
        <p role="status" className="flex items-center gap-2 text-[13.5px] text-[#a7f3d0]">
          <CheckCircle2 size={16} aria-hidden="true" />
          {state.ok}
        </p>
      ) : null}
      {state.tempPassword ? <TempPassword {...state.tempPassword} /> : null}

      <SubmitButton pendingLabel="Creating…">
        <UserPlus size={16} aria-hidden="true" />
        Create user
      </SubmitButton>
    </form>
  );
}
