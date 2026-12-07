"use client";

import type { EditorState } from "@/lib/cms/editor-types";
import type { FieldSpec } from "@/lib/cms/spec";
import { EntryForm } from "@/components/admin/content/entry-form";
import { EntryDangerZone } from "@/components/admin/content/entry-admin-actions";

/** A page's editor: sections + SEO. Pages the owner created can also be unpublished or deleted. */
export function PageEditor(props: {
  initialState: EditorState;
  initialData: Record<string, unknown>;
  canPublish: boolean;
  publicPath: string | null;
  fields: FieldSpec[];
  custom: boolean;
}) {
  const { custom, ...rest } = props;
  return (
    <EntryForm
      {...rest}
      generalTitle="Page"
      aside={["seo"]}
      after={custom ? (editor) => <EntryDangerZone editor={editor} listPath="/admin/pages" noun="page" /> : undefined}
    />
  );
}
