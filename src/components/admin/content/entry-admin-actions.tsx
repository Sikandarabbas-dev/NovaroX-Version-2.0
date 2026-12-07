"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { EyeOff, Loader2, Plus, Trash2 } from "lucide-react";
import { deleteEntryAction, unpublishEntryAction } from "@/app/admin/content-actions";
import { slugifyTitle } from "@/lib/cms/slug";
import type { ActionResult } from "@/lib/cms/editor-types";
import type { EntryEditor } from "./use-entry-editor";

/** Unpublish / delete controls for items that can be removed (articles, custom pages). */
export function EntryDangerZone({ editor, listPath, noun }: { editor: EntryEditor; listPath: string; noun: string }) {
  const router = useRouter();
  const [confirm, setConfirm] = useState<"unpublish" | "delete" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (!editor.canPublish) return null;

  const run = (kind: "unpublish" | "delete") =>
    start(async () => {
      const res = await (kind === "delete" ? deleteEntryAction(editor.state.entryId) : unpublishEntryAction(editor.state.entryId)).catch(
        () => ({ ok: false as const, error: "Couldn't reach the server." }),
      );
      if (!res.ok) return setError(res.error);
      if (kind === "delete") router.push(`${listPath}?notice=deleted`);
      else window.location.reload();
    });

  return (
    <section className="adm-card p-5 sm:p-6" aria-label={`Remove ${noun}`}>
      <h2 className="text-[15px] font-semibold text-white">Remove</h2>
      <p className="mt-1 text-[13px] text-[var(--adm-muted)]">
        Unpublishing takes the {noun} off the website and keeps it here as a draft. Deleting removes it and its whole history.
      </p>
      {error ? <p className="mt-3 text-[12.5px] text-[#fca5a5]">{error}</p> : null}
      {confirm ? (
        <div role="alertdialog" aria-labelledby="danger-q" className="mt-4 space-y-3 rounded-xl border border-[rgb(248_113_113/0.35)] bg-[rgb(248_113_113/0.06)] p-4">
          <p id="danger-q" className="text-[13.5px] text-[#fecaca]">
            {confirm === "delete"
              ? `Permanently delete this ${noun} and all of its versions? Its web address will show “page not found”. This can't be undone.`
              : `Take this ${noun} off the website now? Its address will show “page not found” until you publish it again.`}
          </p>
          <div className="flex gap-2">
            <button type="button" className="adm-btn adm-btn-ghost" disabled={pending} onClick={() => setConfirm(null)}>
              Cancel
            </button>
            <button type="button" className="adm-btn adm-btn-danger" disabled={pending} onClick={() => run(confirm)}>
              {pending ? <Loader2 size={15} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : null}
              {confirm === "delete" ? "Delete permanently" : "Unpublish"}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap gap-2">
          {editor.state.hasPublished ? (
            <button type="button" className="adm-btn adm-btn-ghost" onClick={() => setConfirm("unpublish")} disabled={editor.dirty || editor.busy !== null}>
              <EyeOff size={15} aria-hidden="true" /> Unpublish
            </button>
          ) : null}
          <button type="button" className="adm-btn adm-btn-ghost text-[#fca5a5]" onClick={() => setConfirm("delete")} disabled={editor.busy !== null}>
            <Trash2 size={15} aria-hidden="true" /> Delete {noun}
          </button>
        </div>
      )}
    </section>
  );
}

/** "New …" form: title + web address, then opens the editor. */
export function NewEntryForm({
  action,
  editPath,
  noun,
  prefix,
}: {
  action: (input: { title: string; slug: string }) => Promise<ActionResult<{ slug: string }>>;
  editPath: string;
  noun: string;
  prefix: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (!open) {
    return (
      <button type="button" className="adm-btn adm-btn-primary" onClick={() => setOpen(true)}>
        <Plus size={16} aria-hidden="true" /> New {noun}
      </button>
    );
  }
  return (
    <form
      className="adm-card w-full space-y-4 p-5 sm:w-[460px]"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const res = await action({ title, slug }).catch(() => ({ ok: false as const, error: "Couldn't reach the server." }));
          if (!res.ok) return setError(res.error);
          router.push(`${editPath}/${res.slug}`);
        });
      }}
    >
      <div>
        <label htmlFor="new-title" className="adm-label">
          Title
        </label>
        <input
          id="new-title"
          autoFocus
          className="adm-input"
          value={title}
          maxLength={140}
          onChange={(e) => {
            setTitle(e.target.value);
            if (!touched) setSlug(slugifyTitle(e.target.value));
          }}
        />
      </div>
      <div>
        <label htmlFor="new-slug" className="adm-label">
          Web address
        </label>
        <div className="flex items-center gap-1.5">
          <span className="shrink-0 font-mono text-[12.5px] text-[var(--adm-faint)]">{prefix}</span>
          <input
            id="new-slug"
            className="adm-input font-mono text-[13px]"
            value={slug}
            maxLength={80}
            onChange={(e) => {
              setTouched(true);
              setSlug(e.target.value.toLowerCase());
            }}
          />
        </div>
        <p className="mt-1.5 text-[12px] text-[var(--adm-faint)]">Can&rsquo;t be changed later, so links to it keep working.</p>
      </div>
      {error ? <p className="text-[12.5px] text-[#fca5a5]">{error}</p> : null}
      <div className="flex gap-2">
        <button type="button" className="adm-btn adm-btn-ghost" onClick={() => setOpen(false)} disabled={pending}>
          Cancel
        </button>
        <button type="submit" className="adm-btn adm-btn-primary" disabled={pending || !title.trim() || !slug}>
          {pending ? <Loader2 size={15} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <Plus size={15} aria-hidden="true" />}
          Create draft
        </button>
      </div>
    </form>
  );
}
