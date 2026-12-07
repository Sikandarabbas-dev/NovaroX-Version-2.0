"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { LegalPageData } from "@/lib/cms/collections/legal";
import type { EditorState } from "@/lib/cms/editor-types";
import type { LegalBlock, LegalSection } from "@/lib/legal";
import { EditorToolbar } from "./editor-toolbar";
import { Field, FORMAT_HINT, Section, TEXTAREA } from "./fields";
import { HistoryDrawer } from "./history-drawer";
import { useEntryEditor } from "./use-entry-editor";

const BLOCK_LABEL: Record<LegalBlock["type"], string> = { p: "Paragraph", ul: "Bullet list", note: "Highlighted note" };

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function move<T>(list: T[], from: number, to: number) {
  const next = list.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function IconButton({ label, onClick, disabled, children, danger }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode; danger?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`rounded-lg border border-[var(--adm-line)] p-1.5 transition-colors disabled:opacity-35 ${danger ? "text-[#fca5a5] hover:bg-[rgb(248_113_113/0.12)]" : "text-[var(--adm-muted)] hover:bg-white/[0.05] hover:text-white"}`}
    >
      {children}
    </button>
  );
}

export function LegalEditor({
  initialState,
  initialData,
  canPublish,
  publicPath,
}: {
  initialState: EditorState;
  initialData: LegalPageData;
  canPublish: boolean;
  publicPath: string | null;
}) {
  const editor = useEntryEditor<LegalPageData>({ state: initialState, data: initialData, canPublish });
  const [historyOpen, setHistoryOpen] = useState(false);
  const { data, setData, issueFor } = editor;

  const set = <K extends keyof LegalPageData>(key: K, value: LegalPageData[K]) => setData((d) => ({ ...d, [key]: value }));
  const setSections = (fn: (s: LegalSection[]) => LegalSection[]) => setData((d) => ({ ...d, sections: fn(d.sections) }));
  const setSection = (i: number, patch: Partial<LegalSection>) =>
    setSections((list) => list.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  const setBlocks = (i: number, fn: (b: LegalBlock[]) => LegalBlock[]) =>
    setSections((list) => list.map((s, j) => (j === i ? { ...s, blocks: fn(s.blocks) } : s)));

  return (
    <div>
      <EditorToolbar editor={editor} publicPath={publicPath} onOpenHistory={() => setHistoryOpen(true)} />
      <HistoryDrawer editor={editor} open={historyOpen} onClose={() => setHistoryOpen(false)} />

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          <Section title="Page" description="The heading and introduction at the top of the page.">
            <Field label="Page title" error={issueFor("title")} count={data.title.length} max={80}>
              {(p) => <input {...p} className="adm-input" value={data.title} onChange={(e) => set("title", e.target.value)} />}
            </Field>
            <Field label="Introduction" error={issueFor("summary")} hint={FORMAT_HINT} count={data.summary.length} max={800}>
              {(p) => <textarea {...p} className={TEXTAREA} value={data.summary} onChange={(e) => set("summary", e.target.value)} />}
            </Field>
          </Section>

          <Section
            title="Sections"
            description="Each section gets a numbered heading and a link in the page's contents list."
            actions={
              <button
                type="button"
                className="adm-btn adm-btn-ghost px-3 py-2 text-[13px]"
                onClick={() => setSections((list) => [...list, { id: "", heading: "", blocks: [{ type: "p", text: "" }] }])}
              >
                <Plus size={14} aria-hidden="true" /> Add section
              </button>
            }
          >
            {data.sections.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[var(--adm-line-strong)] p-6 text-center text-[13px] text-[var(--adm-muted)]">
                No sections yet. Add the first one.
              </p>
            ) : null}
            <ol className="space-y-4">
              {data.sections.map((section, i) => (
                <li key={i} className="rounded-2xl border border-[var(--adm-line)] bg-[rgb(255_255_255/0.015)] p-4 sm:p-5">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[var(--adm-faint)]">Section {i + 1}</p>
                    <div className="flex gap-1.5">
                      <IconButton label={`Move section ${i + 1} up`} disabled={i === 0} onClick={() => setSections((l) => move(l, i, i - 1))}>
                        <ArrowUp size={14} aria-hidden="true" />
                      </IconButton>
                      <IconButton label={`Move section ${i + 1} down`} disabled={i === data.sections.length - 1} onClick={() => setSections((l) => move(l, i, i + 1))}>
                        <ArrowDown size={14} aria-hidden="true" />
                      </IconButton>
                      <IconButton label={`Delete section ${i + 1}`} danger onClick={() => setSections((l) => l.filter((_, j) => j !== i))}>
                        <Trash2 size={14} aria-hidden="true" />
                      </IconButton>
                    </div>
                  </div>
                  <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_220px]">
                    <Field label="Heading" error={issueFor(`sections.${i}.heading`)}>
                      {(p) => (
                        <input
                          {...p}
                          className="adm-input"
                          value={section.heading}
                          onChange={(e) => setSection(i, { heading: e.target.value })}
                          onBlur={() => !section.id && section.heading && setSection(i, { id: slugify(section.heading) })}
                        />
                      )}
                    </Field>
                    <Field label="Anchor" error={issueFor(`sections.${i}.id`)} hint={`Link: ${publicPath ?? ""}#${section.id || "…"}`}>
                      {(p) => <input {...p} className="adm-input font-mono text-[13px]" value={section.id} onChange={(e) => setSection(i, { id: e.target.value })} />}
                    </Field>
                  </div>

                  <div className="mt-4 space-y-3">
                    {section.blocks.map((block, j) => {
                      const path = `sections.${i}.blocks.${j}`;
                      return (
                        <div key={j} className="rounded-xl border border-[var(--adm-line)] p-3">
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                            <select
                              aria-label={`Block ${j + 1} type`}
                              className="adm-input w-auto py-1.5 text-[13px]"
                              value={block.type}
                              onChange={(e) => {
                                const type = e.target.value as LegalBlock["type"];
                                const text = block.type === "ul" ? block.items.join("\n") : block.text;
                                setBlocks(i, (bs) =>
                                  bs.map((b, k) => (k !== j ? b : type === "ul" ? { type, items: text.split("\n") } : { type, text })),
                                );
                              }}
                            >
                              {(Object.keys(BLOCK_LABEL) as LegalBlock["type"][]).map((t) => (
                                <option key={t} value={t}>
                                  {BLOCK_LABEL[t]}
                                </option>
                              ))}
                            </select>
                            <div className="flex gap-1.5">
                              <IconButton label={`Move block ${j + 1} up`} disabled={j === 0} onClick={() => setBlocks(i, (bs) => move(bs, j, j - 1))}>
                                <ArrowUp size={13} aria-hidden="true" />
                              </IconButton>
                              <IconButton label={`Move block ${j + 1} down`} disabled={j === section.blocks.length - 1} onClick={() => setBlocks(i, (bs) => move(bs, j, j + 1))}>
                                <ArrowDown size={13} aria-hidden="true" />
                              </IconButton>
                              <IconButton label={`Delete block ${j + 1}`} danger onClick={() => setBlocks(i, (bs) => bs.filter((_, k) => k !== j))}>
                                <Trash2 size={13} aria-hidden="true" />
                              </IconButton>
                            </div>
                          </div>
                          {block.type === "ul" ? (
                            <Field
                              label="List items (one per line)"
                              error={issueFor(`${path}.items`) ?? block.items.map((_, k) => issueFor(`${path}.items.${k}`)).find(Boolean)}
                            >
                              {(p) => (
                                <textarea
                                  {...p}
                                  className={TEXTAREA}
                                  value={block.items.join("\n")}
                                  onChange={(e) => setBlocks(i, (bs) => bs.map((b, k) => (k === j ? { type: "ul", items: e.target.value.split("\n") } : b)))}
                                />
                              )}
                            </Field>
                          ) : (
                            <Field label={BLOCK_LABEL[block.type]} error={issueFor(`${path}.text`)}>
                              {(p) => (
                                <textarea
                                  {...p}
                                  className={TEXTAREA}
                                  value={block.text}
                                  onChange={(e) => setBlocks(i, (bs) => bs.map((b, k) => (k === j ? { type: block.type, text: e.target.value } : b)))}
                                />
                              )}
                            </Field>
                          )}
                        </div>
                      );
                    })}
                    <button
                      type="button"
                      className="adm-btn adm-btn-ghost w-full border-dashed py-2 text-[13px]"
                      onClick={() => setBlocks(i, (bs) => [...bs, { type: "p", text: "" }])}
                    >
                      <Plus size={14} aria-hidden="true" /> Add paragraph, list or note
                    </button>
                    {issueFor(`sections.${i}.blocks`) ? <p className="text-[12.5px] text-[#fca5a5]">{issueFor(`sections.${i}.blocks`)}</p> : null}
                  </div>
                </li>
              ))}
            </ol>
            {issueFor("sections") ? <p className="text-[12.5px] text-[#fca5a5]">{issueFor("sections")}</p> : null}
            <p className="text-[12px] text-[var(--adm-faint)]">{FORMAT_HINT}</p>
          </Section>
        </div>

        <aside className="space-y-6">
          <Section title="Review status">
            <label className="flex items-start gap-3 text-[13.5px]">
              <input
                type="checkbox"
                className="mt-0.5 size-4 accent-[var(--adm-accent)]"
                checked={data.pendingReview}
                onChange={(e) => set("pendingReview", e.target.checked)}
              />
              <span>
                <span className="font-semibold text-white">Pending legal review</span>
                <span className="mt-1 block text-[12.5px] text-[var(--adm-muted)]">
                  Shows the “Draft — pending review” notice, keeps the page out of search results (noindex) and out of the sitemap. Untick only after a lawyer has approved the text.
                </span>
              </span>
            </label>
            <Field label="Effective date" error={issueFor("effectiveDate")} hint="Free text, e.g. 1 January 2027, or [[date]] while unknown.">
              {(p) => <input {...p} className="adm-input" value={data.effectiveDate} onChange={(e) => set("effectiveDate", e.target.value)} />}
            </Field>
            <Field label="Last updated" error={issueFor("lastUpdated")}>
              {(p) => <input {...p} type="date" className="adm-input" value={data.lastUpdated} onChange={(e) => set("lastUpdated", e.target.value)} />}
            </Field>
          </Section>

          <Section title="Search & sharing" description="Used for Google results and link previews.">
            <Field label="SEO title" error={issueFor("seoTitle")} count={data.seoTitle.length} max={70}>
              {(p) => <input {...p} className="adm-input" value={data.seoTitle} onChange={(e) => set("seoTitle", e.target.value)} />}
            </Field>
            <Field label="Meta description" error={issueFor("description")} count={data.description.length} max={170}>
              {(p) => <textarea {...p} className={TEXTAREA} value={data.description} onChange={(e) => set("description", e.target.value)} />}
            </Field>
          </Section>
        </aside>
      </div>
    </div>
  );
}
