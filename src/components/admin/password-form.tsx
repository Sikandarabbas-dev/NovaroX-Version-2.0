"use client";

import { useActionState, useState } from "react";
import { AlertCircle, Check, KeyRound, X } from "lucide-react";
import { changePasswordAction, type FormState } from "@/app/admin/auth-actions";
import { checkPassword, PASSWORD_MIN_LENGTH } from "@/lib/auth/password-policy";
import { SubmitButton } from "./submit-button";

function FieldErrors({ id, errors }: { id: string; errors?: string[] }) {
  if (!errors?.length) return null;
  return (
    <ul id={id} className="mt-2 space-y-1 text-[13px] text-[#fca5a5]">
      {errors.map((e) => (
        <li key={e}>{e}</li>
      ))}
    </ul>
  );
}

export function PasswordForm({ username }: { username: string }) {
  const [state, action] = useActionState<FormState, FormData>(changePasswordAction, {});
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");

  // Live guidance only; the server re-checks everything.
  const problems = next ? checkPassword(next, { username }) : [];
  const rules = [
    { ok: next.length >= PASSWORD_MIN_LENGTH, label: `At least ${PASSWORD_MIN_LENGTH} characters` },
    { ok: next.length > 0 && problems.length === 0, label: "Not a common or guessable password" },
    { ok: next.length > 0 && next === confirm, label: "Both new passwords match" },
  ];

  return (
    <form action={action} className="space-y-5" noValidate>
      {state.error ? (
        <p
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[rgb(248_113_113/0.3)] bg-[rgb(248_113_113/0.08)] px-4 py-3 text-[14px] text-[#fecaca]"
        >
          <AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
          {state.error}
        </p>
      ) : null}

      <div>
        <label htmlFor="current" className="adm-label">
          Current password
        </label>
        <input
          id="current"
          name="current"
          type="password"
          autoComplete="current-password"
          required
          maxLength={128}
          className="adm-input"
          aria-invalid={state.fieldErrors?.current ? true : undefined}
          aria-describedby={state.fieldErrors?.current ? "current-errors" : undefined}
        />
        <FieldErrors id="current-errors" errors={state.fieldErrors?.current} />
      </div>

      <div>
        <label htmlFor="next" className="adm-label">
          New password
        </label>
        <input
          id="next"
          name="next"
          type="password"
          autoComplete="new-password"
          required
          maxLength={128}
          value={next}
          onChange={(e) => setNext(e.target.value)}
          className="adm-input"
          aria-invalid={state.fieldErrors?.next ? true : undefined}
          aria-describedby="password-rules next-errors"
        />
        <FieldErrors id="next-errors" errors={state.fieldErrors?.next} />
      </div>

      <div>
        <label htmlFor="confirm" className="adm-label">
          Confirm new password
        </label>
        <input
          id="confirm"
          name="confirm"
          type="password"
          autoComplete="new-password"
          required
          maxLength={128}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className="adm-input"
          aria-invalid={state.fieldErrors?.confirm ? true : undefined}
          aria-describedby={state.fieldErrors?.confirm ? "confirm-errors" : undefined}
        />
        <FieldErrors id="confirm-errors" errors={state.fieldErrors?.confirm} />
      </div>

      <ul id="password-rules" className="space-y-1.5 rounded-xl border border-[var(--adm-line)] bg-[rgb(7_10_19/0.5)] p-4 text-[13px]">
        {rules.map((r) => (
          <li key={r.label} className={`flex items-center gap-2 ${r.ok ? "text-[var(--adm-good)]" : "text-[var(--adm-muted)]"}`}>
            {r.ok ? <Check size={15} aria-hidden="true" /> : <X size={15} aria-hidden="true" />}
            {r.label}
            <span className="sr-only">{r.ok ? "(met)" : "(not met yet)"}</span>
          </li>
        ))}
        {next && problems.length > 0 ? (
          <li className="pt-1 text-[var(--adm-warn)]">{problems[0]}</li>
        ) : null}
      </ul>

      <SubmitButton pendingLabel="Saving…" className="adm-btn adm-btn-primary w-full py-3">
        <KeyRound size={16} aria-hidden="true" />
        Save new password
      </SubmitButton>
      <p className="text-[12.5px] text-[var(--adm-faint)]">
        Saving signs you out on every other device.
      </p>
    </form>
  );
}
