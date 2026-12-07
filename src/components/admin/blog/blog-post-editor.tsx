"use client";

import type { EditorState } from "@/lib/cms/editor-types";
import type { FieldSpec } from "@/lib/cms/spec";
import { EntryForm } from "@/components/admin/content/entry-form";
import { EntryDangerZone } from "@/components/admin/content/entry-admin-actions";

/** The article editor: the generic spec form plus unpublish / delete. */
export function BlogPostEditor(props: {
  initialState: EditorState;
  initialData: Record<string, unknown>;
  canPublish: boolean;
  publicPath: string | null;
  fields: FieldSpec[];
}) {
  return (
    <EntryForm
      {...props}
      generalTitle="Article"
      aside={["seo", "placement", "promo", "dates"]}
      after={(editor) => <EntryDangerZone editor={editor} listPath="/admin/blog" noun="article" />}
    />
  );
}
