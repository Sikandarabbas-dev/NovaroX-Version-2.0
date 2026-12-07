"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Copy, FolderPlus, Link2, Loader2, Pencil, Search, Trash2, TriangleAlert, X } from "lucide-react";
import {
  createFolderAction,
  deleteFolderAction,
  deleteMediaAction,
  renameFolderAction,
  updateMediaAction,
} from "@/app/admin/media-actions";
import { formatDateTime } from "@/lib/admin/time";
import type { MediaCredit } from "@/lib/db/schema";
import { Uploader } from "./uploader";

export type MediaItem = {
  id: string;
  url: string;
  mime: string;
  bytes: number;
  width: number;
  height: number;
  alt: string;
  caption: string;
  credit: MediaCredit;
  originalName: string;
  folderId: string | null;
  uploaderName: string;
  mine: boolean;
  createdAt: string;
  usages: { title: string; label: string; href: string | null }[];
};
type Folder = { id: string; name: string };

const size = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1048576).toFixed(1)} MB`);

function FolderTools({ current, canManage }: { current: Folder | null; canManage: boolean }) {
  const [mode, setMode] = useState<"new" | "rename" | "delete" | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  if (!canManage) return null;

  const submit = () =>
    startTransition(async () => {
      const res =
        mode === "new"
          ? await createFolderAction(name)
          : mode === "rename" && current
            ? await renameFolderAction({ id: current.id, name })
            : mode === "delete" && current
              ? await deleteFolderAction(current.id)
              : null;
      if (!res) return;
      if (!res.ok) setError(res.error);
      else {
        setMode(null);
        setError(null);
        if (mode === "delete") router.replace("/admin/media");
      }
    });

  return (
    <div className="flex flex-wrap items-center gap-2">
      {mode ? (
        <form
          className="flex flex-wrap items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          {mode === "delete" ? (
            <span className="text-[13px] text-[#fecaca]">Delete “{current?.name}”? Its files are kept and become Unfiled.</span>
          ) : (
            <input
              autoFocus
              aria-label={mode === "new" ? "New folder name" : "Folder name"}
              className="adm-input w-52 py-2 text-[13.5px]"
              value={name}
              maxLength={60}
              onChange={(e) => setName(e.target.value)}
            />
          )}
          <button type="submit" className={`adm-btn ${mode === "delete" ? "adm-btn-danger" : "adm-btn-primary"} px-3 py-2 text-[13px]`} disabled={pending}>
            {pending ? <Loader2 size={14} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : null}
            {mode === "new" ? "Create" : mode === "rename" ? "Rename" : "Delete folder"}
          </button>
          <button type="button" className="adm-btn adm-btn-ghost px-3 py-2 text-[13px]" onClick={() => { setMode(null); setError(null); }} disabled={pending}>
            Cancel
          </button>
          {error ? <span role="alert" className="text-[12.5px] text-[#fca5a5]">{error}</span> : null}
        </form>
      ) : (
        <>
          <button type="button" className="adm-btn adm-btn-ghost px-3 py-2 text-[13px]" onClick={() => { setMode("new"); setName(""); }}>
            <FolderPlus size={14} aria-hidden="true" /> New folder
          </button>
          {current ? (
            <>
              <button type="button" className="adm-btn adm-btn-ghost px-3 py-2 text-[13px]" onClick={() => { setMode("rename"); setName(current.name); }}>
                <Pencil size={14} aria-hidden="true" /> Rename
              </button>
              <button type="button" className="adm-btn adm-btn-ghost px-3 py-2 text-[13px]" onClick={() => setMode("delete")}>
                <Trash2 size={14} aria-hidden="true" /> Delete folder
              </button>
            </>
          ) : null}
        </>
      )}
    </div>
  );
}

function Details({ item, folders, canManage, onClose }: { item: MediaItem; folders: Folder[]; canManage: boolean; onClose: () => void }) {
  const editable = item.mine || canManage;
  const [form, setForm] = useState({
    alt: item.alt,
    caption: item.caption,
    folderId: item.folderId ?? "",
    creator: item.credit.creator ?? "",
    creatorUrl: item.credit.creatorUrl ?? "",
    sourceUrl: item.credit.sourceUrl ?? "",
    licence: item.credit.licence ?? "",
    licenceUrl: item.credit.licenceUrl ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pending, startTransition] = useTransition();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));
  const err = (k: string) => errors[k] ?? errors[`credit.${k}`];

  const save = () =>
    startTransition(async () => {
      const res = await updateMediaAction({
        id: item.id,
        alt: form.alt,
        caption: form.caption,
        folderId: form.folderId || null,
        credit: { creator: form.creator, creatorUrl: form.creatorUrl, sourceUrl: form.sourceUrl, licence: form.licence, licenceUrl: form.licenceUrl },
      });
      setErrors(!res.ok && "fieldErrors" in res && res.fieldErrors ? res.fieldErrors : {});
      setMessage(res.ok ? { ok: true, text: "Details saved." } : { ok: false, text: res.error });
    });

  const remove = () =>
    startTransition(async () => {
      const res = await deleteMediaAction(item.id);
      if (res.ok) onClose();
      else {
        setConfirmDelete(false);
        setMessage({ ok: false, text: res.error });
      }
    });

  const input = (k: keyof typeof form, label: string, opts: { hint?: string; type?: string; textarea?: boolean } = {}) => (
    <div>
      <label htmlFor={`m-${k}`} className="adm-label">{label}</label>
      {opts.textarea ? (
        <textarea id={`m-${k}`} className="adm-input min-h-[72px] resize-y" value={form[k]} onChange={set(k)} disabled={!editable} aria-invalid={err(k) ? true : undefined} />
      ) : (
        <input id={`m-${k}`} type={opts.type ?? "text"} className="adm-input" value={form[k]} onChange={set(k)} disabled={!editable} aria-invalid={err(k) ? true : undefined} />
      )}
      {opts.hint ? <p className="mt-1 text-[12px] text-[var(--adm-faint)]">{opts.hint}</p> : null}
      {err(k) ? <p className="mt-1 text-[12.5px] text-[#fca5a5]">{err(k)}</p> : null}
    </div>
  );

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby="media-title">
      <button type="button" className="absolute inset-0 bg-black/60" aria-label="Close details" onClick={onClose} />
      <div className="absolute inset-y-0 right-0 flex w-[min(560px,100vw)] flex-col border-l border-[var(--adm-line)] bg-[var(--adm-panel)] shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--adm-line)] px-5 py-4">
          <h2 id="media-title" className="min-w-0 truncate text-[16px] font-semibold text-white">{item.originalName || "Image"}</h2>
          <button ref={closeRef} type="button" onClick={onClose} className="rounded-lg p-2 text-[var(--adm-muted)] hover:text-white" aria-label="Close">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          <div className="relative overflow-hidden rounded-xl border border-[var(--adm-line)] bg-[repeating-conic-gradient(#151b2e_0_25%,#10162a_0_50%)] bg-[length:20px_20px]">
            <Image src={item.url} alt={item.alt} width={item.width} height={item.height} unoptimized className="mx-auto max-h-[320px] w-auto object-contain" />
          </div>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[12.5px]">
            <dt className="text-[var(--adm-faint)]">Size</dt>
            <dd className="adm-num text-[var(--adm-muted)]">{item.width} × {item.height} px · {size(item.bytes)}</dd>
            <dt className="text-[var(--adm-faint)]">Type</dt>
            <dd className="text-[var(--adm-muted)]">{item.mime.replace("image/", "").toUpperCase()}</dd>
            <dt className="text-[var(--adm-faint)]">Uploaded</dt>
            <dd className="text-[var(--adm-muted)]">{formatDateTime(item.createdAt)} by {item.uploaderName}</dd>
          </dl>
          <button
            type="button"
            className="adm-btn adm-btn-ghost w-full justify-start px-3 py-2 text-[12.5px]"
            onClick={() => {
              const abs = new URL(item.url, window.location.origin).href;
              void navigator.clipboard?.writeText(abs).then(() => setMessage({ ok: true, text: "Image URL copied." }));
            }}
          >
            <Copy size={14} aria-hidden="true" /> Copy image URL
          </button>

          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
          >
            {input("alt", "Alt text", { hint: "Describe what the image shows, for screen readers and search engines. Leave empty only for purely decorative images.", textarea: true })}
            {input("caption", "Caption (optional)", { textarea: true })}
            <div>
              <label htmlFor="m-folder" className="adm-label">Folder</label>
              <select id="m-folder" className="adm-input" value={form.folderId} onChange={set("folderId")} disabled={!editable}>
                <option value="">Unfiled</option>
                {folders.map((f) => (
                  <option key={f.id} value={f.id}>{f.name}</option>
                ))}
              </select>
            </div>
            <fieldset className="space-y-3 rounded-xl border border-[var(--adm-line)] p-4">
              <legend className="px-1 text-[12.5px] font-semibold text-[var(--adm-muted)]">Credit &amp; licence</legend>
              <p className="text-[12px] text-[var(--adm-faint)]">For images from someone else: who made it, where it came from and under which licence. Check the licence on the source page.</p>
              {input("creator", "Creator")}
              {input("creatorUrl", "Creator link", { type: "url" })}
              {input("sourceUrl", "Source page", { type: "url" })}
              {input("licence", "Licence", { hint: "e.g. Unsplash License, CC BY 4.0, own photo" })}
              {input("licenceUrl", "Licence link", { type: "url" })}
            </fieldset>
            {message ? (
              <p role={message.ok ? "status" : "alert"} className={`text-[13px] ${message.ok ? "text-[#a7f3d0]" : "text-[#fca5a5]"}`}>{message.text}</p>
            ) : null}
            {editable ? (
              <button type="submit" className="adm-btn adm-btn-primary w-full" disabled={pending}>
                {pending ? <Loader2 size={15} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : null}
                Save details
              </button>
            ) : (
              <p className="text-[12.5px] text-[var(--adm-faint)]">Only the uploader or an Editor can change this file.</p>
            )}
          </form>

          <section aria-labelledby="usage-title" className="border-t border-[var(--adm-line)] pt-5">
            <h3 id="usage-title" className="flex items-center gap-2 text-[13.5px] font-semibold text-white">
              <Link2 size={14} aria-hidden="true" /> Where it&apos;s used
            </h3>
            {item.usages.length ? (
              <ul className="mt-2 space-y-1 text-[13px]">
                {item.usages.map((u, i) => (
                  <li key={i}>
                    {u.href ? <Link href={u.href} className="text-[#c4bcff] hover:underline">{u.title}</Link> : u.title}{" "}
                    <span className="text-[var(--adm-faint)]">({u.label})</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-[13px] text-[var(--adm-muted)]">Not used by any published, draft or scheduled content.</p>
            )}
          </section>

          {editable ? (
            <section className="border-t border-[var(--adm-line)] pt-5">
              {confirmDelete ? (
                <div className="flex flex-col gap-2 rounded-xl border border-[rgb(248_113_113/0.35)] bg-[rgb(248_113_113/0.06)] p-3 text-[13px] text-[#fecaca]">
                  <p>Delete this image permanently? The file is removed from storage and can&apos;t be recovered.</p>
                  <div className="flex gap-2">
                    <button type="button" className="adm-btn adm-btn-ghost px-3 py-1.5 text-[13px]" onClick={() => setConfirmDelete(false)} disabled={pending}>Keep it</button>
                    <button type="button" className="adm-btn adm-btn-danger px-3 py-1.5 text-[13px]" onClick={remove} disabled={pending}>Delete image</button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className="adm-btn adm-btn-danger w-full"
                  onClick={() => setConfirmDelete(true)}
                  disabled={item.usages.length > 0}
                  title={item.usages.length ? "Remove it from the content that uses it first." : undefined}
                >
                  <Trash2 size={15} aria-hidden="true" /> Delete image
                </button>
              )}
              {item.usages.length ? <p className="mt-2 text-[12px] text-[var(--adm-faint)]">In use, so it can&apos;t be deleted.</p> : null}
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function MediaLibrary({
  items,
  truncated,
  folders,
  filters,
  canManage,
  storage,
}: {
  items: MediaItem[];
  truncated: boolean;
  folders: Folder[];
  filters: { q: string; folder: string };
  canManage: boolean;
  storage: "supabase" | "local" | null;
}) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = items.find((i) => i.id === selectedId) ?? null;
  const currentFolder = folders.find((f) => f.id === filters.folder) ?? null;
  const filtered = Boolean(filters.q || filters.folder);

  const go = (next: { q?: string; folder?: string }) => {
    const p = new URLSearchParams();
    const q = next.q ?? filters.q;
    const folder = next.folder ?? filters.folder;
    if (q) p.set("q", q);
    if (folder) p.set("folder", folder);
    router.push(`/admin/media${p.size ? `?${p}` : ""}`, { scroll: false });
  };

  return (
    <div className="space-y-6">
      {storage === null ? (
        <div role="note" className="adm-card flex gap-3 p-5 text-[13.5px] text-[#fde68a]">
          <TriangleAlert size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p>
            Uploads are off: media storage isn&apos;t configured. Set <code>SUPABASE_URL</code>, <code>SUPABASE_SERVICE_ROLE_KEY</code> and a public bucket
            (default name <code>media</code>) as described in <code>docs/cms.md</code>. Existing files are listed below.
          </p>
        </div>
      ) : (
        <section className="adm-card p-5 sm:p-6" aria-label="Upload images">
          <Uploader folderId={currentFolder?.id ?? null} onUploaded={(id) => setSelectedId(id)} />
          {storage === "local" ? <p className="mt-3 text-[12px] text-[var(--adm-faint)]">Development storage (CMS_LOCAL_MEDIA_DIR). Production uses Supabase Storage.</p> : null}
        </section>
      )}

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <form
          role="search"
          className="flex flex-wrap items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            go({ q: String(new FormData(e.currentTarget).get("q") ?? "").trim() });
          }}
        >
          <div className="relative">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--adm-faint)]" aria-hidden="true" />
            <input name="q" type="search" defaultValue={filters.q} key={filters.q} placeholder="Search name, alt text, caption" aria-label="Search media" className="adm-input w-72 py-2 pl-9 text-[13.5px]" />
          </div>
          <select aria-label="Folder" className="adm-input w-48 py-2 text-[13.5px]" value={filters.folder} onChange={(e) => go({ folder: e.target.value })}>
            <option value="">All folders</option>
            <option value="none">Unfiled</option>
            {folders.map((f) => (
              <option key={f.id} value={f.id}>{f.name}</option>
            ))}
          </select>
          {filtered ? (
            <Link href="/admin/media" className="text-[13px] font-semibold text-[var(--adm-muted)] hover:text-white">Clear</Link>
          ) : null}
        </form>
        <FolderTools key={currentFolder?.id ?? "all"} current={currentFolder} canManage={canManage} />
      </div>

      {items.length === 0 ? (
        <p className="adm-card p-10 text-center text-[13.5px] text-[var(--adm-muted)]">
          {filtered ? "No images match these filters." : "No images yet. Uploaded images will appear here."}
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6">
          {items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => setSelectedId(item.id)}
                className="group block w-full overflow-hidden rounded-xl border border-[var(--adm-line)] bg-[var(--adm-panel)] text-left transition-colors hover:border-[var(--adm-line-strong)]"
              >
                <span className="relative block aspect-square bg-[repeating-conic-gradient(#151b2e_0_25%,#10162a_0_50%)] bg-[length:16px_16px]">
                  <Image src={item.url} alt="" fill unoptimized sizes="240px" className="object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none" />
                </span>
                <span className="block p-2.5">
                  <span className="block truncate text-[12.5px] font-semibold text-white">{item.originalName || "Image"}</span>
                  <span className="adm-num block text-[11.5px] text-[var(--adm-faint)]">{item.width}×{item.height} · {size(item.bytes)}</span>
                  <span className="mt-1.5 flex flex-wrap gap-1">
                    {!item.alt ? <span className="adm-chip border-[rgb(251_191_36/0.35)] px-1.5 py-0 text-[10.5px] text-[#fde68a]">No alt text</span> : null}
                    {item.usages.length ? <span className="adm-chip px-1.5 py-0 text-[10.5px]">In use</span> : null}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {truncated ? <p className="text-[12.5px] text-[var(--adm-faint)]">Showing the newest {items.length}. Search or pick a folder to find older images.</p> : null}

      {selected ? <Details key={selected.id} item={selected} folders={folders} canManage={canManage} onClose={() => setSelectedId(null)} /> : null}
    </div>
  );
}
