"use client";

import { useState, useTransition } from "react";
import { Loader2, Send, Trash2 } from "lucide-react";
import { addInquiryNoteAction, deleteInquiryAction, setInquiryStatusAction } from "@/app/admin/(panel)/inquiries/actions";
import { INQUIRY_STATUSES, STATUS_LABELS, type InquiryStatus } from "@/lib/inquiry-status";

export function StatusControl({ id, status }: { id: string; status: InquiryStatus }) {
  const [value, setValue] = useState(status);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, start] = useTransition();
  return (
    <div>
      <label htmlFor="inq-status" className="adm-label">
        Status
      </label>
      <div className="flex items-center gap-2">
        <select
          id="inq-status"
          className="adm-input"
          value={value}
          disabled={pending}
          onChange={(e) => {
            const next = e.target.value as InquiryStatus;
            const prev = value;
            setValue(next);
            setSaved(false);
            start(async () => {
              const res = await setInquiryStatusAction({ id, status: next }).catch(() => ({ ok: false as const, error: "Couldn't reach the server." }));
              if (!res.ok) {
                setValue(prev);
                setError(res.error);
              } else {
                setError(null);
                setSaved(true);
              }
            });
          }}
        >
          {INQUIRY_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
        {pending ? <Loader2 size={16} className="animate-spin text-[var(--adm-muted)] motion-reduce:animate-none" aria-hidden="true" /> : null}
      </div>
      <p aria-live="polite" className={`mt-1.5 text-[12.5px] ${error ? "text-[#fca5a5]" : "text-[#a7f3d0]"}`}>
        {error ?? (saved ? "Status saved." : "")}
      </p>
    </div>
  );
}

export function NoteForm({ id }: { id: string }) {
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <form
      className="space-y-2"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const res = await addInquiryNoteAction({ id, text }).catch(() => ({ ok: false as const, error: "Couldn't reach the server." }));
          if (!res.ok) setError(res.error);
          else {
            setError(null);
            setText("");
          }
        });
      }}
    >
      <label htmlFor="inq-note" className="adm-label">
        Add a note
      </label>
      <textarea id="inq-note" className="adm-input min-h-[84px]" value={text} maxLength={4000} onChange={(e) => setText(e.target.value)} placeholder="e.g. Called on Monday, sending a proposal by Friday." />
      {error ? <p className="text-[12.5px] text-[#fca5a5]">{error}</p> : null}
      <button type="submit" className="adm-btn adm-btn-ghost" disabled={pending || !text.trim()}>
        {pending ? <Loader2 size={15} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <Send size={15} aria-hidden="true" />}
        Save note
      </button>
    </form>
  );
}

export function DeleteInquiry({ id }: { id: string }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (!confirming) {
    return (
      <button type="button" className="adm-btn adm-btn-ghost text-[#fca5a5]" onClick={() => setConfirming(true)}>
        <Trash2 size={15} aria-hidden="true" /> Delete inquiry
      </button>
    );
  }
  return (
    <div role="alertdialog" aria-labelledby="del-inq" className="space-y-3 rounded-xl border border-[rgb(248_113_113/0.35)] bg-[rgb(248_113_113/0.06)] p-4">
      <p id="del-inq" className="text-[13.5px] text-[#fecaca]">
        Permanently delete this inquiry and its notes? This can&rsquo;t be undone. (The email copy in your inbox is not affected.)
      </p>
      {error ? <p className="text-[12.5px] text-[#fca5a5]">{error}</p> : null}
      <div className="flex gap-2">
        <button type="button" className="adm-btn adm-btn-ghost" onClick={() => setConfirming(false)} disabled={pending}>
          Keep it
        </button>
        <button
          type="button"
          className="adm-btn adm-btn-danger"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const res = await deleteInquiryAction(id);
              if (res && !res.ok) setError(res.error);
            })
          }
        >
          {pending ? <Loader2 size={15} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <Trash2 size={15} aria-hidden="true" />}
          Delete permanently
        </button>
      </div>
    </div>
  );
}
