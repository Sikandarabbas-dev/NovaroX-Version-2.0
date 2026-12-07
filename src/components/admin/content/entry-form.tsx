"use client";

import { useState, type ReactNode } from "react";
import type { EditorState } from "@/lib/cms/editor-types";
import type { FieldSpec } from "@/lib/cms/spec";
import { EditorToolbar } from "./editor-toolbar";
import { Section } from "./fields";
import { HistoryDrawer } from "./history-drawer";
import { SpecFields } from "./spec-fields";
import { useEntryEditor, type EntryEditor } from "./use-entry-editor";

type Obj = Record<string, unknown>;

/**
 * A complete editor for one CMS item described by a field spec: draft/autosave/publish/schedule
 * toolbar, version history, and one card per top-level group (loose fields share a card).
 * Groups whose key is in `aside` render in the right-hand column (e.g. SEO).
 */
export function EntryForm({
  initialState,
  initialData,
  canPublish,
  publicPath,
  fields,
  aside = [],
  generalTitle = "Content",
  before,
  after,
}: {
  initialState: EditorState;
  initialData: Obj;
  canPublish: boolean;
  publicPath: string | null;
  fields: FieldSpec[];
  aside?: string[];
  generalTitle?: string;
  before?: (editor: EntryEditor) => ReactNode;
  /** Rendered at the end of the right-hand column (or below the form without one). */
  after?: (editor: EntryEditor) => ReactNode;
}) {
  const editor = useEntryEditor<Obj>({ state: initialState, data: initialData, canPublish });
  const [historyOpen, setHistoryOpen] = useState(false);
  const { data, setData, issueFor } = editor;

  const loose = fields.filter((f) => f.kind !== "group" && f.kind !== "hidden");
  const groups = fields.filter((f): f is Extract<FieldSpec, { kind: "group" }> => f.kind === "group");
  const card = (g: Extract<FieldSpec, { kind: "group" }>) => (
    <Section key={g.key} title={g.label} description={g.hint}>
      <SpecFields
        fields={g.fields}
        value={(data[g.key] as Obj) ?? {}}
        onChange={(next) => setData((d) => ({ ...d, [g.key]: next }))}
        path={g.key}
        issueFor={issueFor}
      />
    </Section>
  );

  return (
    <div>
      <EditorToolbar editor={editor} publicPath={publicPath} onOpenHistory={() => setHistoryOpen(true)} />
      <HistoryDrawer editor={editor} open={historyOpen} onClose={() => setHistoryOpen(false)} />
      {before ? <div className="mt-6">{before(editor)}</div> : null}
      <div className={`mt-6 grid gap-6 ${aside.length ? "xl:grid-cols-[minmax(0,1fr)_380px]" : ""}`}>
        <div className="min-w-0 space-y-6">
          {loose.length ? (
            <Section title={generalTitle}>
              <SpecFields fields={loose} value={data} onChange={(next) => setData(() => next)} issueFor={issueFor} />
            </Section>
          ) : null}
          {groups.filter((g) => !aside.includes(g.key)).map(card)}
          {after && !aside.length ? after(editor) : null}
        </div>
        {aside.length ? (
          <aside className="space-y-6">
            {groups.filter((g) => aside.includes(g.key)).map(card)}
            {after ? after(editor) : null}
          </aside>
        ) : null}
      </div>
    </div>
  );
}
