"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Eye,
  History,
  Loader2,
  RotateCcw,
  Save,
  Send,
  X,
} from "lucide-react";
import { formatDateTime, relativeTime } from "@/lib/admin/time";
import type { EntryEditor } from "./use-entry-editor";

function StatusChip({ editor }: { editor: EntryEditor }) {
  const { state, dirty } = editor;
  if (state.scheduledAt) {
    return (
      <span className="adm-chip border-[rgb(251_191_36/0.35)] text-[#fde68a]">
        <CalendarClock size={13} aria-hidden="true" /> Scheduled
      </span>
    );
  }
  if (state.hasDraft || dirty) {
    return (
      <span className="adm-chip border-[rgb(139_124_255/0.45)] text-[#c4bcff]">
        ● {state.hasPublished ? "Unpublished changes" : "Draft"}
      </span>
    );
  }
  return (
    <span className="adm-chip border-[rgb(52_211_153/0.35)] text-[#a7f3d0]">
      <CheckCircle2 size={13} aria-hidden="true" /> Published
    </span>
  );
}

function SaveIndicator({ editor }: { editor: EntryEditor }) {
  const { state, dirty, busy, conflict } = editor;
  // Re-render every 30 s so "2 min ago" stays true.
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);

  let text: string;
  if (conflict) text = "Saving paused: a newer version exists";
  else if (busy === "save" || busy === "autosave") text = "Saving…";
  else if (dirty) text = "Unsaved changes";
  else if (state.headSavedAt) {
    const at = new Date(state.headSavedAt);
    text = `${state.hasDraft ? "Draft saved" : "Live version"} ${relativeTime(at, now)}`;
  } else text = "Not saved yet";

  return (
    <p className="flex items-center gap-2 text-[12.5px] text-[var(--adm-muted)]" aria-live="polite">
      {busy === "save" || busy === "autosave" ? <Loader2 size={13} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : null}
      <span title={state.headSavedAt ? `${formatDateTime(state.headSavedAt)} (Pakistan time)` : undefined}>{text}</span>
      {state.headNumber ? <span className="adm-num text-[var(--adm-faint)]">· v{state.headNumber}</span> : null}
    </p>
  );
}

/** "YYYY-MM-DDTHH:mm" in Pakistan time (UTC+5 all year, no daylight saving). */
function karachiLocalInput(d: Date) {
  return new Date(d.getTime() + 5 * 3600_000).toISOString().slice(0, 16);
}
function fromKarachiLocalInput(value: string) {
  return new Date(`${value}:00+05:00`);
}

function SchedulePanel({ editor, onClose }: { editor: EntryEditor; onClose: () => void }) {
  const [value, setValue] = useState(() => karachiLocalInput(new Date(Date.now() + 60 * 60_000)));
  const [min] = useState(() => karachiLocalInput(new Date(Date.now() + 2 * 60_000)));
  const busy = editor.busy !== null;
  return (
    <form
      className="mt-3 flex flex-col gap-3 rounded-xl border border-[var(--adm-line-strong)] bg-[var(--adm-panel-2)] p-4 sm:flex-row sm:items-end"
      onSubmit={async (e) => {
        e.preventDefault();
        if (await editor.schedule(fromKarachiLocalInput(value))) onClose();
      }}
    >
      <div className="min-w-0 flex-1">
        <label htmlFor="schedule-at" className="adm-label">
          Publish at (Pakistan time, PKT)
        </label>
        <input
          id="schedule-at"
          type="datetime-local"
          className="adm-input"
          value={value}
          min={min}
          required
          onChange={(e) => setValue(e.target.value)}
        />
        <p className="mt-1.5 text-[12px] text-[var(--adm-faint)]">
          The current draft is saved and goes live at this time. Edits made after scheduling are not included unless you schedule again.
        </p>
      </div>
      <div className="flex gap-2">
        <button type="button" className="adm-btn adm-btn-ghost" onClick={onClose} disabled={busy}>
          Cancel
        </button>
        <button type="submit" className="adm-btn adm-btn-primary" disabled={busy}>
          {editor.busy === "schedule" ? <Loader2 size={15} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <CalendarClock size={15} aria-hidden="true" />}
          Schedule
        </button>
      </div>
    </form>
  );
}

function ConfirmDiscard({ editor, onClose }: { editor: EntryEditor; onClose: () => void }) {
  return (
    <div
      role="alertdialog"
      aria-labelledby="discard-title"
      className="mt-3 flex flex-col gap-3 rounded-xl border border-[rgb(248_113_113/0.35)] bg-[rgb(248_113_113/0.06)] p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <p id="discard-title" className="text-[13.5px] text-[#fecaca]">
        Discard all unpublished changes and go back to the live version? The discarded draft stays in Version history.
      </p>
      <div className="flex shrink-0 gap-2">
        <button type="button" className="adm-btn adm-btn-ghost" onClick={onClose} disabled={editor.busy !== null}>
          Keep editing
        </button>
        <button
          type="button"
          className="adm-btn adm-btn-danger"
          disabled={editor.busy !== null}
          onClick={async () => {
            if (await editor.discard()) onClose();
          }}
        >
          {editor.busy === "discard" ? <Loader2 size={15} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <RotateCcw size={15} aria-hidden="true" />}
          Discard changes
        </button>
      </div>
    </div>
  );
}

function prettyPath(path: string) {
  if (!path) return "";
  return path
    .split(".")
    .map((p) => (/^\d+$/.test(p) ? `#${Number(p) + 1}` : p.replace(/([A-Z])/g, " $1").toLowerCase()))
    .join(" › ");
}

export function EditorToolbar({
  editor,
  publicPath,
  onOpenHistory,
}: {
  editor: EntryEditor;
  publicPath: string | null;
  onOpenHistory: () => void;
}) {
  const [panel, setPanel] = useState<"schedule" | "discard" | null>(null);
  const { state, dirty, busy, error, notice, conflict, canPublish } = editor;
  const pending = dirty || state.hasDraft;
  const anyBusy = busy !== null && busy !== "autosave";

  return (
    <div className="sticky top-16 z-20 -mx-4 border-b border-[var(--adm-line)] bg-[rgb(7_10_19/0.88)] px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:top-0 lg:-mx-10 lg:px-10">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          <StatusChip editor={editor} />
          <SaveIndicator editor={editor} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="adm-btn adm-btn-ghost px-3" onClick={onOpenHistory}>
            <History size={15} aria-hidden="true" /> History
          </button>
          {publicPath ? (
            <button type="button" className="adm-btn adm-btn-ghost px-3" onClick={() => void editor.preview()} disabled={anyBusy || conflict}>
              <Eye size={15} aria-hidden="true" /> Preview
            </button>
          ) : null}
          <button
            type="button"
            className="adm-btn adm-btn-ghost px-3"
            onClick={() => void editor.save()}
            disabled={anyBusy || conflict || !dirty}
            title="Ctrl + S"
          >
            <Save size={15} aria-hidden="true" /> Save draft
          </button>
          {canPublish && state.hasPublished && pending ? (
            <button
              type="button"
              className="adm-btn adm-btn-ghost px-3"
              onClick={() => setPanel(panel === "discard" ? null : "discard")}
              disabled={anyBusy || conflict}
              aria-expanded={panel === "discard"}
            >
              <RotateCcw size={15} aria-hidden="true" /> Discard
            </button>
          ) : null}
          {canPublish ? (
            <>
              <button
                type="button"
                className="adm-btn adm-btn-ghost px-3"
                onClick={() => setPanel(panel === "schedule" ? null : "schedule")}
                disabled={anyBusy || conflict || !pending}
                aria-expanded={panel === "schedule"}
              >
                <CalendarClock size={15} aria-hidden="true" /> Schedule
              </button>
              <button
                type="button"
                className="adm-btn adm-btn-primary"
                onClick={() => void editor.publish()}
                disabled={anyBusy || conflict || !pending}
              >
                {busy === "publish" ? <Loader2 size={15} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <Send size={15} aria-hidden="true" />}
                Publish now
              </button>
            </>
          ) : null}
        </div>
      </div>

      {state.scheduledAt ? (
        <div className="mt-3 flex flex-col gap-2 rounded-xl border border-[rgb(251_191_36/0.3)] bg-[rgb(251_191_36/0.06)] px-4 py-3 text-[13px] text-[#fde68a] sm:flex-row sm:items-center sm:justify-between">
          <p>
            Version {state.scheduledNumber} goes live on <strong className="font-semibold">{formatDateTime(state.scheduledAt)}</strong> (PKT).
            {!state.scheduledIsHead || dirty ? " Your later edits are not included; schedule again to include them." : ""}
          </p>
          {canPublish ? (
            <button type="button" className="adm-btn adm-btn-ghost shrink-0 px-3 py-1.5 text-[13px]" onClick={() => void editor.cancelSchedule()} disabled={anyBusy}>
              Cancel schedule
            </button>
          ) : null}
        </div>
      ) : null}

      {panel === "schedule" ? <SchedulePanel editor={editor} onClose={() => setPanel(null)} /> : null}
      {panel === "discard" ? <ConfirmDiscard editor={editor} onClose={() => setPanel(null)} /> : null}

      {error ? (
        <div role="alert" className="mt-3 rounded-xl border border-[rgb(248_113_113/0.35)] bg-[rgb(248_113_113/0.07)] px-4 py-3 text-[13.5px] text-[#fecaca]">
          <div className="flex items-start justify-between gap-3">
            <p className="flex items-start gap-2">
              <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span>{error.error}</span>
            </p>
            {conflict ? (
              <button type="button" className="adm-btn adm-btn-ghost shrink-0 px-3 py-1.5 text-[13px]" onClick={() => window.location.reload()}>
                Reload
              </button>
            ) : (
              <button type="button" onClick={editor.dismiss} className="shrink-0 rounded-md p-1 text-[#fecaca]/70 hover:text-white" aria-label="Dismiss">
                <X size={15} aria-hidden="true" />
              </button>
            )}
          </div>
          {error.issues?.length ? (
            <ul className="mt-2 max-h-40 list-disc space-y-1 overflow-y-auto pl-9 text-[12.5px]">
              {error.issues.slice(0, 20).map((i, n) => (
                <li key={n}>
                  {i.path ? <span className="text-white/80">{prettyPath(i.path)}: </span> : null}
                  {i.message}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : notice ? (
        <p role="status" className="mt-3 flex items-center gap-2 text-[13px] text-[#a7f3d0]">
          <CheckCircle2 size={15} aria-hidden="true" /> {notice}
        </p>
      ) : null}
    </div>
  );
}
