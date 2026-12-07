import type { ReactNode } from "react";
import { Lock } from "lucide-react";

type BrowserFrameProps = {
  route: string;
  tone?: "light" | "dark";
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
};

/** Decorative browser chrome used across the Web Development page visuals. */
export function BrowserFrame({
  route,
  tone = "light",
  className = "",
  bodyClassName = "",
  children,
}: BrowserFrameProps) {
  const dark = tone === "dark";

  return (
    <div
      className={`overflow-hidden rounded-xl border ${
        dark
          ? "border-white/10 bg-[#0a1430] shadow-[0_40px_90px_-40px_rgba(0,0,0,0.9)]"
          : "border-navy/10 bg-white shadow-[0_40px_90px_-45px_rgba(16,27,53,0.55)]"
      } ${className}`}
    >
      <div
        className={`flex items-center gap-3 border-b px-3.5 py-2.5 ${
          dark ? "border-white/[0.07] bg-white/[0.03]" : "border-navy/[0.07] bg-mist"
        }`}
      >
        <span className="flex shrink-0 gap-1.5" aria-hidden="true">
          <span className={`h-2 w-2 rounded-full ${dark ? "bg-white/20" : "bg-navy/15"}`} />
          <span className={`h-2 w-2 rounded-full ${dark ? "bg-white/20" : "bg-navy/15"}`} />
          <span className="h-2 w-2 rounded-full bg-flame/70" />
        </span>
        <span
          className={`flex min-w-0 flex-1 items-center gap-1.5 truncate rounded-md px-2.5 py-1 font-mono text-[10px] ${
            dark ? "bg-white/[0.05] text-white/45" : "bg-white text-steel/70"
          }`}
        >
          <Lock size={9} aria-hidden="true" className="shrink-0" />
          <span className="truncate">{route}</span>
        </span>
      </div>
      <div className={bodyClassName}>{children}</div>
    </div>
  );
}
