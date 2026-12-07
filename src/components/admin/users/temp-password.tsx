"use client";

import { useState } from "react";
import { Check, Copy, ShieldAlert } from "lucide-react";

// Shown once after creating a user or resetting a password. Not stored anywhere readable: the
// database only has the hash, and the user must replace it at first sign-in.
export function TempPassword({ username, password }: { username: string; password: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="rounded-xl border border-[rgb(251_191_36/0.3)] bg-[rgb(251_191_36/0.06)] p-4 text-[13.5px]">
      <p className="flex items-start gap-2 text-[#fde68a]">
        <ShieldAlert size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
        Temporary password for “{username}”. It is shown only now — share it privately. They must change it at
        first sign-in.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <code className="adm-num select-all rounded-lg border border-[var(--adm-line-strong)] bg-black/30 px-3 py-2 text-[14px] text-white">
          {password}
        </code>
        <button
          type="button"
          className="adm-btn adm-btn-ghost px-3 py-2"
          onClick={async () => {
            await navigator.clipboard.writeText(password);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }}
        >
          {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}
