"use client";

import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import {
  cancelScheduleAction,
  discardDraftAction,
  publishEntryAction,
  restoreVersionAction,
  saveEntryAction,
  scheduleEntryAction,
} from "@/app/admin/content-actions";
import { stableStringify } from "@/lib/cms/stable";
import type { ActionFailure, EditorState } from "@/lib/cms/editor-types";

export type BusyKind = "save" | "autosave" | "publish" | "schedule" | "cancel" | "discard" | "restore";

const AUTOSAVE_MS = 3000;

/**
 * State and actions for one content item: local edits, autosave (3 s after typing stops),
 * manual save, publish, schedule, discard and restore, with the server's answer applied after
 * each step. Saves never overlap, and a conflict (someone else saved) stops autosave until the
 * page is reloaded so nobody's work is silently overwritten.
 */
export function useEntryEditor<T>(init: { state: EditorState; data: T; canPublish: boolean }) {
  const [state, setState] = useState(init.state);
  const [data, setData] = useState<T>(init.data);
  const [savedJson, setSavedJson] = useState(() => stableStringify(init.data));
  const [busy, setBusy] = useState<BusyKind | null>(null);
  const [error, setError] = useState<ActionFailure | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [conflict, setConflict] = useState(false);

  const json = useMemo(() => stableStringify(data), [data]);
  const dirty = json !== savedJson;

  // Latest values for async code (a save may finish after more typing).
  const latest = useRef({ state, json, data, savedJson });
  useEffect(() => {
    latest.current = { state, json, data, savedJson };
  });
  const inflight = useRef<Promise<boolean> | null>(null);

  const fail = useCallback((f: ActionFailure) => {
    setError(f);
    setNotice(null);
    if (f.code === "conflict") setConflict(true);
  }, []);

  /** Saves the current data. Resolves true when the server has everything in this window. */
  const save = useCallback(
    async (kind: "save" | "autosave"): Promise<boolean> => {
      while (inflight.current) await inflight.current;
      const { json: sending, data: payload, savedJson: saved, state: s } = latest.current;
      if (sending === saved && (kind === "autosave" || s.hasDraft)) return true;
      const run = (async () => {
        setBusy(kind);
        try {
          const res = await saveEntryAction({
            entryId: s.entryId,
            data: payload,
            baseVersionId: s.headVersionId,
            autosave: kind === "autosave",
          });
          if (!res.ok) {
            fail(res);
            return false;
          }
          setState(res.state);
          setSavedJson(sending);
          // Publish (or a save queued behind this one) runs before the next render: give it the
          // new head version now, or it would send the old one and hit a false conflict.
          latest.current = { ...latest.current, state: res.state, savedJson: sending };
          setError(null);
          if (kind === "save") setNotice(res.changed ? "Draft saved." : "No changes since the last save.");
          return true;
        } catch {
          fail({ ok: false, error: "Couldn't reach the server. Check your connection; your changes are still here." });
          return false;
        } finally {
          setBusy(null);
        }
      })();
      inflight.current = run;
      try {
        return await run;
      } finally {
        inflight.current = null;
      }
    },
    [fail],
  );

  const autosave = useEffectEvent(() => {
    void save("autosave");
  });
  useEffect(() => {
    if (!dirty || conflict) return;
    const t = setTimeout(autosave, AUTOSAVE_MS);
    return () => clearTimeout(t);
  }, [json, dirty, conflict]);

  // Warn before leaving with unsaved edits.
  useEffect(() => {
    if (!dirty && !busy) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty, busy]);

  // Ctrl/Cmd + S saves a draft.
  const onSaveKey = useEffectEvent((e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
      e.preventDefault();
      if (!conflict) void save("save");
    }
  });
  useEffect(() => {
    const handler = (e: KeyboardEvent) => onSaveKey(e);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  async function run<R extends { ok: boolean }>(kind: BusyKind, action: () => Promise<R>, onOk: (r: R) => void) {
    setBusy(kind);
    try {
      const res = await action();
      if (!res.ok) fail(res as unknown as ActionFailure);
      else {
        setError(null);
        onOk(res);
      }
      return res.ok;
    } catch {
      fail({ ok: false, error: "Couldn't reach the server. Check your connection and try again." });
      return false;
    } finally {
      setBusy(null);
    }
  }

  async function publish() {
    if (!(await save("save"))) return false;
    return run(
      "publish",
      () => publishEntryAction({ entryId: latest.current.state.entryId, expectedVersionId: latest.current.state.headVersionId ?? "" }),
      (r) => {
        if (r.ok) setState(r.state);
        setNotice("Published. The live page now shows this version.");
      },
    );
  }

  async function schedule(at: Date) {
    if (!(await save("save"))) return false;
    return run(
      "schedule",
      () => scheduleEntryAction({ entryId: latest.current.state.entryId, at: at.toISOString() }),
      (r) => {
        if (r.ok) setState(r.state);
        setNotice("Scheduled. It will go live automatically at the chosen time.");
      },
    );
  }

  async function cancelSchedule() {
    return run("cancel", () => cancelScheduleAction(state.entryId), (r) => {
      if (r.ok) setState(r.state);
      setNotice("Schedule cancelled.");
    });
  }

  function replaceData(next: unknown, s: EditorState) {
    setData(next as T);
    setSavedJson(stableStringify(next));
    setState(s);
  }

  async function discard() {
    return run("discard", () => discardDraftAction(state.entryId), (r) => {
      if (r.ok) replaceData(r.data, r.state);
      setNotice("Unpublished changes discarded. You're back to the live version.");
    });
  }

  async function restore(versionId: string, number: number) {
    return run("restore", () => restoreVersionAction({ entryId: state.entryId, versionId }), (r) => {
      if (r.ok) replaceData(r.data, r.state);
      setNotice(`Version ${number} restored as a new draft. Publish it when you're ready.`);
    });
  }

  /** Saves first if needed, then opens the public page in Draft Mode in a new tab. */
  async function preview() {
    const tab = window.open("", "_blank");
    const ok = await save("save");
    const url = `/admin/preview?entry=${encodeURIComponent(state.entryId)}`;
    if (!ok) {
      tab?.close();
      return;
    }
    if (tab) tab.location.replace(url);
    else window.open(url, "_blank");
  }

  /** The message for a field, from the last failed save / publish. */
  const issueFor = useCallback(
    (path: string) => error?.issues?.find((i) => i.path === path)?.message,
    [error],
  );

  return {
    state,
    data,
    setData,
    dirty,
    busy,
    error,
    notice,
    conflict,
    canPublish: init.canPublish,
    issueFor,
    dismiss: () => {
      setError(null);
      setNotice(null);
    },
    save: () => save("save"),
    publish,
    schedule,
    cancelSchedule,
    discard,
    restore,
    preview,
  };
}

/** What the shared toolbar and history drawer use: everything except the typed setter. */
export type EntryEditor = Omit<ReturnType<typeof useEntryEditor<unknown>>, "setData">;
