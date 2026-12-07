import { Eye } from "lucide-react";

/**
 * Shown on a public page only while Draft Mode is on (an admin opened "Preview"). The content
 * below it is the newest draft, which visitors can't see. "Exit preview" turns Draft Mode off.
 */
export function PreviewBar({ path }: { path: string }) {
  return (
    <div
      role="status"
      className="fixed inset-x-0 bottom-0 z-[100] border-t border-amber-300 bg-amber-50/95 text-amber-950 shadow-[0_-8px_30px_rgba(0,0,0,0.08)] backdrop-blur"
    >
      <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3 text-[13.5px]">
        <p className="flex items-center gap-2">
          <Eye size={16} aria-hidden="true" className="shrink-0 text-amber-700" />
          <span>
            <strong className="font-semibold">Preview.</strong> You are seeing unpublished changes.
            Visitors only see what has been published.
          </span>
        </p>
        <form action="/api/preview/exit" method="post">
          <input type="hidden" name="next" value={path} />
          <button
            type="submit"
            className="rounded-full border border-amber-400 bg-white px-4 py-1.5 font-semibold transition-colors hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
          >
            Exit preview
          </button>
        </form>
      </div>
    </div>
  );
}
