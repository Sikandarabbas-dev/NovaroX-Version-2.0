"use client";

import { useEffect, useId, useState } from "react";
import { ArrowDown, ArrowUp, ChevronRight, Copy, Eye, EyeOff, ImageIcon, Loader2, Plus, Search, Trash2, X } from "lucide-react";
import { listMediaForPickerAction, type PickerItem } from "@/app/admin/media-actions";
import { blockType, defaultsOf, itemTitle, newBlock, type BlocksSpec, type FieldSpec, type ImageValue, type ListSpec } from "@/lib/cms/spec";
import { Field, FORMAT_HINT, TEXTAREA } from "./fields";

// Renders an admin form for any field spec (src/lib/cms/spec.ts). Every change calls onChange
// with a new value; the surrounding editor handles autosave, validation messages and publishing.

type IssueFor = (path: string) => string | undefined;
type Obj = Record<string, unknown>;

export function move<T>(list: T[], from: number, to: number) {
  const next = list.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function IconButton({
  label,
  onClick,
  disabled,
  danger,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`rounded-lg border border-[var(--adm-line)] p-1.5 transition-colors disabled:opacity-35 ${
        danger ? "text-[#fca5a5] hover:bg-[rgb(248_113_113/0.12)]" : "text-[var(--adm-muted)] hover:bg-white/[0.05] hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

function joinPath(base: string, key: string | number) {
  return base ? `${base}.${key}` : String(key);
}

export function SpecFields({
  fields,
  value,
  onChange,
  path = "",
  issueFor,
}: {
  fields: readonly FieldSpec[];
  value: Obj;
  onChange: (next: Obj) => void;
  path?: string;
  issueFor: IssueFor;
}) {
  const set = (key: string, v: unknown) => onChange({ ...value, [key]: v });
  return (
    <div className="space-y-5">
      {fields.map((f) =>
        f.kind === "hidden" ? null : (
          <SpecField key={f.key} spec={f} value={value[f.key]} onChange={(v) => set(f.key, v)} path={joinPath(path, f.key)} issueFor={issueFor} />
        ),
      )}
    </div>
  );
}

function SpecField({
  spec,
  value,
  onChange,
  path,
  issueFor,
}: {
  spec: FieldSpec;
  value: unknown;
  onChange: (v: unknown) => void;
  path: string;
  issueFor: IssueFor;
}) {
  const label = spec.required ? `${spec.label} *` : spec.label;
  switch (spec.kind) {
    case "text": {
      const text = typeof value === "string" ? value : "";
      const hint = spec.rich ? (
        <>
          {spec.hint ? <>{spec.hint} </> : null}
          {FORMAT_HINT}
        </>
      ) : (
        spec.hint
      );
      return (
        <Field label={label} hint={hint} error={issueFor(path)} count={spec.max ? text.length : undefined} max={spec.max}>
          {(p) =>
            spec.multiline || spec.rich ? (
              <textarea {...p} className={TEXTAREA} value={text} placeholder={spec.placeholder} onChange={(e) => onChange(e.target.value)} />
            ) : (
              <input {...p} className="adm-input" value={text} placeholder={spec.placeholder} onChange={(e) => onChange(e.target.value)} />
            )
          }
        </Field>
      );
    }
    case "link":
      return (
        <Field label={label} hint={spec.hint ?? "A page path like /contact, a section like #services, or https://, mailto:, tel:"} error={issueFor(path)}>
          {(p) => (
            <input
              {...p}
              className="adm-input font-mono text-[13px]"
              value={typeof value === "string" ? value : ""}
              onChange={(e) => onChange(e.target.value.trim())}
            />
          )}
        </Field>
      );
    case "bool":
      return (
        <label className="flex items-start gap-3 text-[13.5px]">
          <input type="checkbox" className="mt-0.5 size-4 accent-[var(--adm-accent)]" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
          <span>
            <span className="font-semibold text-white">{spec.label}</span>
            {spec.hint ? <span className="mt-1 block text-[12.5px] text-[var(--adm-muted)]">{spec.hint}</span> : null}
          </span>
        </label>
      );
    case "select":
      return (
        <Field label={label} hint={spec.hint} error={issueFor(path)}>
          {(p) => (
            <select {...p} className="adm-input" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)}>
              {spec.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          )}
        </Field>
      );
    case "strings": {
      const items = Array.isArray(value) ? (value as string[]) : [];
      const itemErr = items.map((_, i) => issueFor(`${path}.${i}`)).find(Boolean);
      return (
        <Field
          label={`${label} (one per line)`}
          hint={
            spec.rich ? (
              <>
                {spec.hint ? `${spec.hint} ` : null}
                {FORMAT_HINT}
              </>
            ) : (
              spec.hint
            )
          }
          error={issueFor(path) ?? itemErr}
        >
          {(p) => (
            <textarea
              {...p}
              className={TEXTAREA}
              value={items.join("\n")}
              onChange={(e) => onChange(e.target.value === "" ? [] : e.target.value.split("\n"))}
              onBlur={() => {
                const trimmed = items.map((s) => s.trim());
                if (!spec.keepEmpty) return onChange(trimmed.filter(Boolean));
                while (trimmed.length && !trimmed[trimmed.length - 1]) trimmed.pop(); // only trailing blank lines
                onChange(trimmed);
              }}
            />
          )}
        </Field>
      );
    }
    case "date":
      return (
        <Field label={label} hint={spec.hint} error={issueFor(path)}>
          {(p) => <input {...p} type="date" className="adm-input w-auto" value={typeof value === "string" ? value : ""} onChange={(e) => onChange(e.target.value)} />}
        </Field>
      );
    case "blocks":
      return <BlocksInput spec={spec} value={Array.isArray(value) ? (value as Obj[]) : []} onChange={onChange} path={path} issueFor={issueFor} />;
    case "image":
      return <ImageInput label={label} hint={spec.hint} value={value as ImageValue} onChange={onChange} path={path} issueFor={issueFor} />;
    case "group":
      return (
        <fieldset className="rounded-xl border border-[var(--adm-line)] p-4">
          <legend className="px-1.5 text-[12px] font-bold uppercase tracking-[0.12em] text-[var(--adm-faint)]">{spec.label}</legend>
          {spec.hint ? <p className="mb-4 text-[12.5px] text-[var(--adm-muted)]">{spec.hint}</p> : null}
          <SpecFields fields={spec.fields} value={(value as Obj) ?? {}} onChange={onChange} path={path} issueFor={issueFor} />
        </fieldset>
      );
    case "list":
      return <ListInput spec={spec} value={Array.isArray(value) ? (value as Obj[]) : []} onChange={onChange} path={path} issueFor={issueFor} />;
    case "hidden":
      return null;
  }
}

function ListInput({ spec, value, onChange, path, issueFor }: { spec: ListSpec; value: Obj[]; onChange: (v: Obj[]) => void; path: string; issueFor: IssueFor }) {
  const [open, setOpen] = useState<Set<number>>(() => new Set(value.length <= 1 ? [0] : []));
  const toggle = (i: number) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });
  const canAdd = !spec.fixed && value.length < (spec.maxItems ?? 60);
  const hasIssue = (i: number) => Boolean(issueFor(`${path}.${i}`)) || false;

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <p className="adm-label mb-0">{spec.required ? `${spec.label} *` : spec.label}</p>
        <span className="adm-num text-[11.5px] text-[var(--adm-faint)]">{value.length} {value.length === 1 ? "item" : "items"}</span>
      </div>
      {spec.hint ? <p className="mb-3 text-[12px] text-[var(--adm-faint)]">{spec.hint}</p> : null}
      {spec.fixed ? (
        <p className="mb-3 text-[12px] text-[var(--adm-faint)]">Each item is tied to its illustration, so items can be edited but not added or removed.</p>
      ) : null}
      <ol className="space-y-2">
        {value.map((item, i) => {
          const isOpen = open.has(i);
          const itemPath = `${path}.${i}`;
          return (
            <li key={i} className={`rounded-xl border bg-[rgb(255_255_255/0.015)] ${hasIssue(i) ? "border-[rgb(248_113_113/0.45)]" : "border-[var(--adm-line)]"}`}>
              <div className="flex items-center gap-2 px-3 py-2">
                <button
                  type="button"
                  onClick={() => toggle(i)}
                  aria-expanded={isOpen}
                  className="flex min-w-0 flex-1 items-center gap-2 rounded-lg py-1 text-left text-[13.5px] font-semibold text-white"
                >
                  <ChevronRight size={15} aria-hidden="true" className={`shrink-0 text-[var(--adm-faint)] transition-transform ${isOpen ? "rotate-90" : ""}`} />
                  <span className="adm-num shrink-0 text-[11.5px] text-[var(--adm-faint)]">{String(i + 1).padStart(2, "0")}</span>
                  <span className="truncate">{itemTitle(spec, item, i)}</span>
                </button>
                {!spec.fixed ? (
                  <div className="flex shrink-0 gap-1">
                    <IconButton label={`Move ${spec.itemLabel} ${i + 1} up`} disabled={i === 0} onClick={() => onChange(move(value, i, i - 1))}>
                      <ArrowUp size={13} aria-hidden="true" />
                    </IconButton>
                    <IconButton label={`Move ${spec.itemLabel} ${i + 1} down`} disabled={i === value.length - 1} onClick={() => onChange(move(value, i, i + 1))}>
                      <ArrowDown size={13} aria-hidden="true" />
                    </IconButton>
                    <IconButton label={`Duplicate ${spec.itemLabel} ${i + 1}`} disabled={!canAdd} onClick={() => onChange([...value.slice(0, i + 1), structuredClone(item), ...value.slice(i + 1)])}>
                      <Copy size={13} aria-hidden="true" />
                    </IconButton>
                    <IconButton
                      label={`Delete ${spec.itemLabel} ${i + 1}`}
                      danger
                      onClick={() => {
                        if (window.confirm(`Delete “${itemTitle(spec, item, i)}”? You can undo this by restoring an earlier version from History.`)) {
                          onChange(value.filter((_, j) => j !== i));
                        }
                      }}
                    >
                      <Trash2 size={13} aria-hidden="true" />
                    </IconButton>
                  </div>
                ) : null}
              </div>
              {isOpen ? (
                <div className="border-t border-[var(--adm-line)] p-4">
                  <SpecFields fields={spec.fields} value={item} onChange={(next) => onChange(value.map((it, j) => (j === i ? next : it)))} path={itemPath} issueFor={issueFor} />
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
      {issueFor(path) ? <p className="mt-2 text-[12.5px] text-[#fca5a5]">{issueFor(path)}</p> : null}
      {canAdd ? (
        <button
          type="button"
          className="adm-btn adm-btn-ghost mt-2 w-full border-dashed py-2 text-[13px]"
          onClick={() => {
            onChange([...value, defaultsOf(spec.fields)]);
            setOpen((s) => new Set(s).add(value.length));
          }}
        >
          <Plus size={14} aria-hidden="true" /> Add {spec.itemLabel.toLowerCase()}
        </button>
      ) : null}
    </div>
  );
}

/** A short plain-text preview of a block for its collapsed header. */
const PREVIEW_FIRST = ["heading", "title", "question", "text", "eyebrow"];
const PREVIEW_SKIP = new Set(["type", "align", "background", "columns", "imageSide", "src", "href", "mediaId"]);

function blockPreview(item: Obj): string {
  const keys = [...PREVIEW_FIRST.filter((k) => k in item), ...Object.keys(item).filter((k) => !PREVIEW_FIRST.includes(k) && !PREVIEW_SKIP.has(k))];
  for (const v of keys.map((k) => item[k])) {
    if (typeof v === "string" && v.trim() && v !== item.type) return v.replace(/\*\*|\[|\]\([^)]*\)/g, "").slice(0, 90);
    if (Array.isArray(v) && typeof v[0] === "string" && v[0]) return String(v[0]).replace(/\*\*|\[|\]\([^)]*\)/g, "").slice(0, 90);
    if (v && typeof v === "object" && !Array.isArray(v)) {
      const inner = blockPreview(v as Obj);
      if (inner) return inner;
    }
  }
  return "";
}

function BlocksInput({ spec, value, onChange, path, issueFor }: { spec: BlocksSpec; value: Obj[]; onChange: (v: Obj[]) => void; path: string; issueFor: IssueFor }) {
  const [open, setOpen] = useState<Set<number>>(() => new Set());
  const [adding, setAdding] = useState<number | null>(null);
  const toggle = (i: number) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });
  const max = spec.maxItems ?? 100;
  const present = new Set(value.map((b) => String(b.type)));
  const addable = spec.types.filter((t) => !spec.singletons?.includes(t.type) || !present.has(t.type));
  const insert = (at: number, type: string) => {
    onChange([...value.slice(0, at), newBlock(spec, type), ...value.slice(at)]);
    // Indexes after the insert point shift by one; open the new block.
    setOpen((s) => new Set([...[...s].map((i) => (i >= at ? i + 1 : i)), at]));
    setAdding(null);
  };
  const shiftOpen = (from: number, to: number) =>
    setOpen((s) => new Set([...s].map((i) => (i === from ? to : i === to ? from : i))));

  const addMenu = (at: number) =>
    adding === at ? (
      <div className="rounded-xl border border-dashed border-[var(--adm-line-strong)] p-3">
        <p className="mb-2 text-[12px] font-semibold text-[var(--adm-faint)]">Add a block here</p>
        <div className="flex flex-wrap gap-1.5">
          {addable.map((t) => (
            <button key={t.type} type="button" title={t.hint} className="adm-btn adm-btn-ghost px-3 py-1.5 text-[12.5px]" onClick={() => insert(at, t.type)}>
              <Plus size={13} aria-hidden="true" /> {t.label}
            </button>
          ))}
          <button type="button" className="adm-btn adm-btn-ghost px-3 py-1.5 text-[12.5px]" onClick={() => setAdding(null)}>
            Cancel
          </button>
        </div>
      </div>
    ) : null;

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <p className="adm-label mb-0">{spec.required ? `${spec.label} *` : spec.label}</p>
        <span className="adm-num text-[11.5px] text-[var(--adm-faint)]">
          {value.length} {value.length === 1 ? "block" : "blocks"}
        </span>
      </div>
      {spec.hint ? <p className="mb-3 text-[12px] text-[var(--adm-faint)]">{spec.hint}</p> : null}
      <ol className="space-y-2">
        {value.map((item, i) => {
          const t = blockType(spec, String(item.type));
          const isOpen = open.has(i);
          const hidden = Boolean(item.hidden);
          const itemPath = `${path}.${i}`;
          const bad = Boolean(issueFor(itemPath)) || Object.keys(item).some((k) => issueFor(`${itemPath}.${k}`));
          return (
            <li key={i} className="space-y-2">
              {addMenu(i)}
              <div className={`rounded-xl border bg-[rgb(255_255_255/0.015)] ${bad ? "border-[rgb(248_113_113/0.45)]" : "border-[var(--adm-line)]"} ${hidden ? "opacity-60" : ""}`}>
                <div className="flex items-center gap-2 px-3 py-2">
                  <button type="button" onClick={() => toggle(i)} aria-expanded={isOpen} className="flex min-w-0 flex-1 items-center gap-2 rounded-lg py-1 text-left">
                    <ChevronRight size={15} aria-hidden="true" className={`shrink-0 text-[var(--adm-faint)] transition-transform ${isOpen ? "rotate-90" : ""}`} />
                    <span className="shrink-0 rounded-md border border-[var(--adm-line-strong)] px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--adm-accent-2)]">
                      {t?.label ?? String(item.type)}
                    </span>
                    <span className="truncate text-[13px] text-[var(--adm-muted)]">{blockPreview(item)}</span>
                    {hidden ? <span className="adm-chip shrink-0 text-[11px]">Hidden</span> : null}
                  </button>
                  <div className="flex shrink-0 gap-1">
                    {spec.hideable ? (
                      <IconButton label={hidden ? `Show block ${i + 1}` : `Hide block ${i + 1}`} onClick={() => onChange(value.map((b, j) => (j === i ? { ...b, hidden: !hidden } : b)))}>
                        {hidden ? <EyeOff size={13} aria-hidden="true" /> : <Eye size={13} aria-hidden="true" />}
                      </IconButton>
                    ) : null}
                    <IconButton label={`Move block ${i + 1} up`} disabled={i === 0} onClick={() => { onChange(move(value, i, i - 1)); shiftOpen(i, i - 1); }}>
                      <ArrowUp size={13} aria-hidden="true" />
                    </IconButton>
                    <IconButton label={`Move block ${i + 1} down`} disabled={i === value.length - 1} onClick={() => { onChange(move(value, i, i + 1)); shiftOpen(i, i + 1); }}>
                      <ArrowDown size={13} aria-hidden="true" />
                    </IconButton>
                    <IconButton label={`Add a block above block ${i + 1}`} disabled={value.length >= max || !addable.length} onClick={() => setAdding(adding === i ? null : i)}>
                      <Plus size={13} aria-hidden="true" />
                    </IconButton>
                    {!spec.singletons?.includes(String(item.type)) ? (
                      <IconButton label={`Duplicate block ${i + 1}`} disabled={value.length >= max} onClick={() => onChange([...value.slice(0, i + 1), structuredClone(item), ...value.slice(i + 1)])}>
                        <Copy size={13} aria-hidden="true" />
                      </IconButton>
                    ) : null}
                    {!spec.permanent?.includes(String(item.type)) ? (
                      <IconButton
                        label={`Delete block ${i + 1}`}
                        danger
                        onClick={() => {
                          if (window.confirm(`Delete this ${t?.label.toLowerCase() ?? "block"}? You can get it back by restoring an earlier version from History.`)) {
                            onChange(value.filter((_, j) => j !== i));
                            setOpen((s) => new Set([...s].filter((k) => k !== i).map((k) => (k > i ? k - 1 : k))));
                          }
                        }}
                      >
                        <Trash2 size={13} aria-hidden="true" />
                      </IconButton>
                    ) : null}
                  </div>
                </div>
                {isOpen && t ? (
                  <div className="border-t border-[var(--adm-line)] p-4">
                    {t.hint ? <p className="mb-4 text-[12.5px] text-[var(--adm-muted)]">{t.hint}</p> : null}
                    {t.fields.length ? (
                      <SpecFields fields={t.fields} value={item} onChange={(next) => onChange(value.map((b, j) => (j === i ? next : b)))} path={itemPath} issueFor={issueFor} />
                    ) : (
                      <p className="text-[12.5px] text-[var(--adm-faint)]">This block has nothing to edit.</p>
                    )}
                  </div>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
      {issueFor(path) ? <p className="mt-2 text-[12.5px] text-[#fca5a5]">{issueFor(path)}</p> : null}
      <div className="mt-2">
        {adding === value.length ? (
          addMenu(value.length)
        ) : value.length < max && addable.length ? (
          <button type="button" className="adm-btn adm-btn-ghost w-full border-dashed py-2 text-[13px]" onClick={() => setAdding(value.length)}>
            <Plus size={14} aria-hidden="true" /> Add block
          </button>
        ) : null}
      </div>
    </div>
  );
}

function ImageInput({
  label,
  hint,
  value,
  onChange,
  path,
  issueFor,
}: {
  label: string;
  hint?: string;
  value: ImageValue | undefined;
  onChange: (v: ImageValue) => void;
  path: string;
  issueFor: IssueFor;
}) {
  const img: ImageValue = { src: "", alt: "", ...(value ?? {}) };
  const [picking, setPicking] = useState(false);
  const altId = useId();
  const srcErr = issueFor(`${path}.src`) ?? issueFor(path);
  const altErr = issueFor(`${path}.alt`);
  return (
    <div className="rounded-xl border border-[var(--adm-line)] p-3">
      <p className="adm-label">{label}</p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex h-24 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--adm-line)] bg-black/30 sm:w-36">
          {img.src ? (
            // Admin thumbnail: a plain img so any allowed source previews without image config.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img.src} alt="" className="h-full w-full object-cover" />
          ) : (
            <ImageIcon size={22} aria-hidden="true" className="text-[var(--adm-faint)]" />
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <button type="button" className="adm-btn adm-btn-ghost px-3 py-1.5 text-[13px]" onClick={() => setPicking(true)}>
              <ImageIcon size={14} aria-hidden="true" /> {img.src ? "Replace" : "Choose"} from media library
            </button>
            {img.src ? (
              <button type="button" className="adm-btn adm-btn-ghost px-3 py-1.5 text-[13px]" onClick={() => onChange({ src: "", alt: "" })}>
                <X size={14} aria-hidden="true" /> Remove
              </button>
            ) : null}
          </div>
          <input
            aria-label={`${label}: image address`}
            className="adm-input font-mono text-[12px]"
            value={img.src}
            placeholder="/images/… or choose from the library"
            onChange={(e) => onChange({ src: e.target.value.trim(), alt: img.alt })}
          />
          {srcErr ? <p className="text-[12.5px] text-[#fca5a5]">{srcErr}</p> : null}
          <div>
            <label htmlFor={altId} className="sr-only">
              {label}: alt text
            </label>
            <input id={altId} className="adm-input text-[13px]" value={img.alt} placeholder="Alt text: what the image shows" onChange={(e) => onChange({ ...img, alt: e.target.value })} />
            {altErr ? <p className="mt-1 text-[12.5px] text-[#fca5a5]">{altErr}</p> : null}
          </div>
          {hint ? <p className="text-[12px] text-[var(--adm-faint)]">{hint}</p> : null}
        </div>
      </div>
      {picking ? (
        <MediaPicker
          onClose={() => setPicking(false)}
          onPick={(m) => {
            onChange({ src: m.url, alt: img.alt || m.alt, mediaId: m.id, width: m.width, height: m.height });
            setPicking(false);
          }}
        />
      ) : null}
    </div>
  );
}

export function MediaPicker({ onClose, onPick }: { onClose: () => void; onPick: (item: PickerItem) => void }) {
  const [q, setQ] = useState("");
  const [items, setItems] = useState<PickerItem[]>([]);
  const [more, setMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load(query: string, offset: number) {
    setLoading(true);
    const res = await listMediaForPickerAction({ q: query, offset }).catch(() => null);
    setLoading(false);
    if (!res || !res.ok) {
      setError(res && !res.ok ? res.error : "Couldn't reach the server.");
      return;
    }
    setError(null);
    setItems((prev) => (offset ? [...prev, ...res.items] : res.items));
    setMore(res.more);
  }

  useEffect(() => {
    const t = setTimeout(() => void load(q, 0), q ? 250 : 0);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Choose an image">
      <button type="button" className="absolute inset-0 bg-black/70" aria-label="Close" onClick={onClose} />
      <div className="relative flex max-h-[86dvh] w-full max-w-4xl flex-col rounded-2xl border border-[var(--adm-line-strong)] bg-[var(--adm-panel)] shadow-2xl">
        <div className="flex items-center gap-3 border-b border-[var(--adm-line)] p-4">
          <div className="relative flex-1">
            <Search size={15} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--adm-faint)]" />
            <input autoFocus aria-label="Search images" className="adm-input pl-9" value={q} placeholder="Search by file name or alt text" onChange={(e) => setQ(e.target.value)} />
          </div>
          <a href="/admin/media" target="_blank" rel="noopener" className="adm-btn adm-btn-ghost px-3 py-2 text-[13px]">
            Upload new
          </a>
          <IconButton label="Close" onClick={onClose}>
            <X size={15} aria-hidden="true" />
          </IconButton>
        </div>
        <div className="min-h-[200px] overflow-y-auto p-4">
          {error ? <p className="text-[13px] text-[#fca5a5]">{error}</p> : null}
          {!loading && !error && items.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[var(--adm-line-strong)] p-8 text-center text-[13px] text-[var(--adm-muted)]">
              {q ? "No images match that search." : "The media library is empty. Upload images on the Media page (it opens in a new tab), then search again."}
            </p>
          ) : null}
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {items.map((m) => (
              <li key={m.id}>
                <button type="button" onClick={() => onPick(m)} className="group block w-full overflow-hidden rounded-xl border border-[var(--adm-line)] text-left hover:border-[var(--adm-accent)] focus-visible:border-[var(--adm-accent)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.url} alt="" className="aspect-[4/3] w-full bg-black/30 object-cover" loading="lazy" />
                  <span className="block truncate px-2 py-1.5 text-[11.5px] text-[var(--adm-muted)] group-hover:text-white">{m.name || m.alt || "Image"}</span>
                  <span className="sr-only">
                    {m.alt ? `, ${m.alt}` : ""}, {m.width}×{m.height}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {loading ? (
            <p className="mt-4 flex items-center justify-center gap-2 text-[13px] text-[var(--adm-muted)]">
              <Loader2 size={15} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> Loading…
            </p>
          ) : more ? (
            <button type="button" className="adm-btn adm-btn-ghost mx-auto mt-4 flex" onClick={() => void load(q, items.length)}>
              Load more
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
