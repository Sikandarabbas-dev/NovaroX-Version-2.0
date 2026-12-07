// Types shared by the content server actions and the client-side editor. Client-safe.

export type EntryStatus = "draft" | "in_review" | "scheduled" | "published" | "archived";

/** What the editor toolbar needs to know about an item, refreshed after every action. */
export type EditorState = {
  entryId: string;
  collection: string;
  slug: string;
  title: string;
  status: EntryStatus;
  /** The version the editor is working from (newest draft, else the published one). */
  headVersionId: string | null;
  headNumber: number | null;
  headSavedAt: string | null;
  headSavedBy: string | null;
  hasDraft: boolean;
  hasPublished: boolean;
  publishedAt: string | null;
  publishedNumber: number | null;
  scheduledAt: string | null;
  scheduledNumber: number | null;
  /** The scheduled snapshot is the head version (no edits since scheduling). */
  scheduledIsHead: boolean;
};

export type VersionSummary = {
  id: string;
  number: number;
  kind: "autosave" | "draft" | "published" | "restore" | "import";
  createdByName: string;
  createdAt: string;
  updatedAt: string;
  note: string | null;
};

export type Issue = { path: string; message: string };

export type ActionFailure = { ok: false; error: string; code?: string; issues?: Issue[] };
export type ActionResult<T extends object = object> = ({ ok: true } & T) | ActionFailure;
