"use client";

import { useActionState, useState } from "react";
import { AlertCircle, Eye, EyeOff, LogIn, UserRound } from "lucide-react";
import { loginAction, type FormState } from "@/app/admin/auth-actions";
import { SubmitButton } from "./submit-button";

export function LoginForm() {
  const [state, action] = useActionState<FormState, FormData>(loginAction, {});
  const [show, setShow] = useState(false);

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
        <label htmlFor="username" className="adm-label">
          Username
        </label>
        <div className="relative">
          <input
            id="username"
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
            maxLength={64}
            defaultValue={state.values?.username ?? ""}
            className="adm-input pr-12"
          />
          <UserRound size={17} aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-3.5 my-auto text-[var(--adm-muted)]" />
        </div>
      </div>

      <div>
        <label htmlFor="password" className="adm-label">
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={show ? "text" : "password"}
            autoComplete="current-password"
            required
            maxLength={128}
            className="adm-input pr-12"
          />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl text-[var(--adm-muted)] hover:text-white"
            aria-label={show ? "Hide password" : "Show password"}
            aria-pressed={show}
          >
            {show ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
      </div>

      <SubmitButton pendingLabel="Signing in…" className="adm-btn adm-btn-primary w-full py-3">
        <LogIn size={16} aria-hidden="true" />
        Sign in
      </SubmitButton>
    </form>
  );
}
