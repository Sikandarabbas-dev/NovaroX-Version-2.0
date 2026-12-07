"use client";

import { useRef, useState } from "react";
import { CheckCircle2, ImageUp, Loader2, TriangleAlert } from "lucide-react";
import { createUploadAction, finalizeUploadAction } from "@/app/admin/media-actions";

type Job = { key: string; name: string; progress: number; status: "waiting" | "uploading" | "checking" | "done" | "error"; error?: string };

const ACCEPT = "image/jpeg,image/png,image/webp,image/avif,image/gif";

/** PUT with progress events (fetch has no upload progress). */
function put(url: string, file: File, headers: Record<string, string>, onProgress: (p: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    for (const [k, v] of Object.entries(headers)) xhr.setRequestHeader(k, v);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Upload failed (${xhr.status}).`)));
    xhr.onerror = () => reject(new Error("Upload failed: network error."));
    xhr.send(file);
  });
}

export function Uploader({ folderId, onUploaded }: { folderId: string | null; onUploaded: (id: string) => void }) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const busy = jobs.some((j) => j.status === "uploading" || j.status === "checking" || j.status === "waiting");

  const update = (key: string, patch: Partial<Job>) => setJobs((list) => list.map((j) => (j.key === key ? { ...j, ...patch } : j)));

  async function start(files: File[]) {
    if (!files.length) return;
    const batch = files.map((f, i) => ({ file: f, key: `${Date.now()}-${i}-${f.name}` }));
    setJobs((list) => [...batch.map(({ file, key }) => ({ key, name: file.name, progress: 0, status: "waiting" as const })), ...list].slice(0, 30));
    let lastId: string | null = null;
    for (const { file, key } of batch) {
      update(key, { status: "uploading" });
      try {
        const ticket = await createUploadAction({ name: file.name, size: file.size, type: file.type });
        if (!ticket.ok) throw new Error(ticket.error);
        await put(ticket.url, file, ticket.headers, (p) => update(key, { progress: p }));
        update(key, { status: "checking", progress: 1 });
        const done = await finalizeUploadAction({ path: ticket.path, ticket: ticket.ticket, type: file.type, originalName: file.name, folderId });
        if (!done.ok) throw new Error(done.error);
        update(key, { status: "done" });
        lastId = done.id;
      } catch (err) {
        update(key, { status: "error", error: err instanceof Error ? err.message : "Upload failed." });
      }
    }
    if (lastId) onUploaded(lastId);
  }

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void start([...e.dataTransfer.files]);
        }}
        className={`flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed px-6 py-8 text-center transition-colors ${
          dragging ? "border-[var(--adm-accent)] bg-[rgb(139_124_255/0.08)]" : "border-[var(--adm-line-strong)]"
        }`}
      >
        <ImageUp size={26} className="text-[var(--adm-muted)]" aria-hidden="true" />
        <p className="text-[14px] text-white">Drop images here, or</p>
        <button type="button" className="adm-btn adm-btn-primary px-4 py-2 text-[13.5px]" onClick={() => input.current?.click()} disabled={busy}>
          {busy ? <Loader2 size={15} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> : null}
          Choose files
        </button>
        <p className="text-[12px] text-[var(--adm-faint)]">JPEG, PNG, WebP, AVIF or GIF, up to 8 MB each. Each file is checked on the server after upload.</p>
        <input
          ref={input}
          type="file"
          accept={ACCEPT}
          multiple
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(e) => {
            void start([...(e.target.files ?? [])]);
            e.target.value = "";
          }}
        />
      </div>
      {jobs.length ? (
        <ul className="mt-3 space-y-2" aria-live="polite">
          {jobs.map((j) => (
            <li key={j.key} className="rounded-xl border border-[var(--adm-line)] px-3 py-2 text-[13px]">
              <div className="flex items-center justify-between gap-3">
                <span className="min-w-0 truncate text-white">{j.name}</span>
                <span className="flex shrink-0 items-center gap-1.5 text-[12px]">
                  {j.status === "done" ? (
                    <span className="flex items-center gap-1 text-[#a7f3d0]"><CheckCircle2 size={14} aria-hidden="true" /> Added</span>
                  ) : j.status === "error" ? (
                    <span className="flex items-center gap-1 text-[#fca5a5]"><TriangleAlert size={14} aria-hidden="true" /> Failed</span>
                  ) : j.status === "checking" ? (
                    <span className="text-[var(--adm-muted)]">Checking…</span>
                  ) : j.status === "waiting" ? (
                    <span className="text-[var(--adm-faint)]">Waiting</span>
                  ) : (
                    <span className="adm-num text-[var(--adm-muted)]">{Math.round(j.progress * 100)}%</span>
                  )}
                </span>
              </div>
              {j.status === "uploading" || j.status === "checking" ? (
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.06]" role="progressbar" aria-label={`Uploading ${j.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(j.progress * 100)}>
                  <div className="h-full rounded-full bg-[var(--adm-accent)] transition-[width]" style={{ width: `${j.progress * 100}%` }} />
                </div>
              ) : null}
              {j.error ? <p className="mt-1 text-[12px] text-[#fca5a5]">{j.error}</p> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
