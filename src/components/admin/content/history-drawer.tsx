"use client";

import { useEffect, useRef, useState } from "react";
import { GitCompare, Loader2, RotateCcw, X } from "lucide-react";
import { getVersionDataAction, listVersionsAction } from "@/app/admin/content-actions";
import { formatDateTime } from "@/lib/admin/time";
import type { VersionSummary } from "@/lib/cms/editor-types";
import type { EntryEditor } from "./use-entry-editor";

const KIND_LABEL: Record<VersionSummary["kind"], string> = {
  autosave: "Autosave",
  draft: "Saved draft",
  published: "Published",
  restore: "Restored",
  import: "Imported",
};

/** Every primitive value in an object, keyed by its path ("sections.0.heading"). */
function flatten(value: unknown, prefix = "", out = new Map<string, string>()) {
  if (Array.isArray(value)) value.forEach((v, i) => flatten(v, prefix ? `${prefix}.${i}` : String(i), out));
  else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) flatten(v, prefix ? `${prefix}.${k}` : k, out);
  } else out.set(prefix, value === undefined || value === null ? "" : String(value));
  return out;
}

function label(path: string) {
  return path
    .split(".")
    .map((p) => (/^\d+$/.test(p) ? `#${Number(p) + 1}` : p.replace(/([A-Z])/g, " $1").toLowerCase()))
    .join(" › ");
}

function Diff({ older, current }: { older: unknown; current: unknown }) {
  const a = flatten(older);
  const b = flatten(current);
  const paths = [...new Set([...a.keys(), ...b.keys()])].filter((p) => a.get(p) !== b.get(p));
  if (!paths.length) {
    return <p className="text-[13px] text-[var(--adm-muted)]">This version is identical to what is in the editor.</p>;
  }
  return (
    <div className="space-y-3">
      <p className="text-[12.5px] text-[var(--adm-muted)]">
        {paths.length} {paths.length === 1 ? "field differs" : "fields differ"} from the editor.
      </p>
      <ul className="space-y-3">
        {paths.slice(0, 80).map((p) => (
          <li key={p} className="rounded-lg border border-[var(--adm-line)] p-3">
            <p className="mb-2 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--adm-faint)]">{label(p)}</p>
            <div className="grid gap-2 text-[12.5px] leading-relaxed sm:grid-cols-2">
              <div className="rounded-md bg-[rgb(248_113_113/0.08)] p-2">
                <p className="mb-1 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#fca5a5]">This version</p>
                <p className="max-h-40 overflow-y-auto whitespace-pre-wrap break-words text-[#fecaca]">{a.get(p) ?? <em>— not present —</em>}</p>
              </div>
              <div className="rounded-md bg-[rgb(52_211_153/0.08)] p-2">
                <p className="mb-1 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#6ee7b7]">In the editor</p>
                <p className="max-h-40 overflow-y-auto whitespace-pre-wrap break-words text-[#d1fae5]">{b.get(p) ?? <em>— not present —</em>}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {paths.length > 80 ? <p className="text-[12px] text-[var(--adm-faint)]">Showing the first 80 differences.</p> : null}
    </div>
  );
}

export function HistoryDrawer({ editor, open, onClose }: { editor: EntryEditor; open: boolean; onClose: () => void }) {
  const [versions, setVersions] = useState<VersionSummary[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [compare, setCompare] = useState<{ v: VersionSummary; data: unknown } | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const { state } = editor;

  // Reload the list whenever the drawer opens or the item changes version.
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    listVersionsAction(state.entryId).then(
      (res) => {
        if (cancelled) return;
        if (res.ok) {
          setVersions(res.versions);
          setLoadError(null);
        } else setLoadError(res.error);
      },
      () => !cancelled && setLoadError("Couldn't load the history."),
    );
    return () => {
      cancelled = true;
    };
  }, [open, state.entryId, state.headVersionId, state.publishedNumber]);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  async function openCompare(v: VersionSummary) {
    setLoadingId(v.id);
    const res = await getVersionDataAction({ entryId: state.entryId, versionId: v.id }).catch(() => null);
    setLoadingId(null);
    if (res?.ok) setCompare({ v, data: res.data });
    else setLoadError(res && !res.ok ? res.error : "Couldn't load that version.");
  }

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby="history-title">
      <button type="button" className="absolute inset-0 bg-black/60" aria-label="Close version history" onClick={onClose} />
      <div className="absolute inset-y-0 right-0 flex w-[min(640px,100vw)] flex-col border-l border-[var(--adm-line)] bg-[var(--adm-panel)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--adm-line)] px-5 py-4">
          <div>
            <h2 id="history-title" className="text-[16px] font-semibold text-white">
              {compare ? `Compare with version ${compare.v.number}` : "Version history"}
            </h2>
            <p className="text-[12.5px] text-[var(--adm-muted)]">
              {compare ? "Changes between that version and the editor." : "Every save is kept. Restoring copies a version into a new draft."}
            </p>
          </div>
          <button ref={closeRef} type="button" onClick={compare ? () => setCompare(null) : onClose} className="rounded-lg p-2 text-[var(--adm-muted)] hover:text-white" aria-label={compare ? "Back to the list" : "Close"}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {loadError ? <p role="alert" className="mb-4 text-[13px] text-[#fca5a5]">{loadError}</p> : null}
          {compare ? (
            <>
              <Diff older={compare.data} current={editor.data} />
              <div className="mt-5 flex gap-2">
                <button type="button" className="adm-btn adm-btn-ghost" onClick={() => setCompare(null)}>
                  Back
                </button>
              </div>
            </>
          ) : !versions ? (
            <div className="space-y-3" aria-busy="true">
              {[0, 1, 2].map((i) => (
                <div key={i} className="adm-skeleton h-16" />
              ))}
            </div>
          ) : (
            <ol className="space-y-2">
              {versions.map((v) => {
                const badges = [
                  v.number === state.publishedNumber ? { t: "Live", c: "border-[rgb(52_211_153/0.35)] text-[#a7f3d0]" } : null,
                  state.hasDraft && v.number === state.headNumber ? { t: "Current draft", c: "border-[rgb(139_124_255/0.45)] text-[#c4bcff]" } : null,
                  v.number === state.scheduledNumber ? { t: "Scheduled", c: "border-[rgb(251_191_36/0.35)] text-[#fde68a]" } : null,
                ].filter(Boolean) as { t: string; c: string }[];
                const isHead = v.number === state.headNumber;
                return (
                  <li key={v.id} className="rounded-xl border border-[var(--adm-line)] p-3.5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-2 text-[14px] font-semibold text-white">
                          <span className="adm-num">v{v.number}</span>
                          <span className="font-normal text-[var(--adm-muted)]">{KIND_LABEL[v.kind]}</span>
                          {badges.map((b) => (
                            <span key={b.t} className={`adm-chip px-2 py-0 text-[11px] ${b.c}`}>
                              {b.t}
                            </span>
                          ))}
                        </p>
                        <p className="mt-0.5 text-[12.5px] text-[var(--adm-muted)]">
                          {v.createdByName} · {formatDateTime(v.updatedAt)}
                          {v.note ? <> · {v.note}</> : null}
                        </p>
                      </div>
                      <div className="flex gap-1.5">
                        <button type="button" className="adm-btn adm-btn-ghost px-2.5 py-1.5 text-[12.5px]" onClick={() => void openCompare(v)} disabled={loadingId !== null}>
                          {loadingId === v.id ? <Loader2 size={13} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <GitCompare size={13} aria-hidden="true" />}
                          Compare
                        </button>
                        {!isHead ? (
                          <button type="button" className="adm-btn adm-btn-ghost px-2.5 py-1.5 text-[12.5px]" onClick={() => setConfirmId(confirmId === v.id ? null : v.id)} disabled={editor.busy !== null || editor.conflict} aria-expanded={confirmId === v.id}>
                            <RotateCcw size={13} aria-hidden="true" /> Restore
                          </button>
                        ) : null}
                      </div>
                    </div>
                    {confirmId === v.id ? (
                      <div className="mt-3 flex flex-col gap-2 rounded-lg bg-[var(--adm-panel-2)] p-3 text-[12.5px] sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-[var(--adm-muted)]">
                          Copy version {v.number} into a new draft?{editor.dirty ? " Unsaved edits in the editor will be replaced." : ""} The live page doesn&apos;t change until you publish.
                        </p>
                        <button
                          type="button"
                          className="adm-btn adm-btn-primary shrink-0 px-3 py-1.5 text-[12.5px]"
                          disabled={editor.busy !== null}
                          onClick={async () => {
                            if (await editor.restore(v.id, v.number)) {
                              setConfirmId(null);
                              onClose();
                            }
                          }}
                        >
                          {editor.busy === "restore" ? <Loader2 size={13} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : null}
                          Restore v{v.number}
                        </button>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}
