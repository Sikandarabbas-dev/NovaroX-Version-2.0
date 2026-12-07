// Renders a heading whose highlighted words are marked with **double asterisks**, so each
// designed section keeps its own highlight element and classes.

import type { ElementType, ReactNode } from "react";
import { accentParts } from "@/lib/copy/accent";

export { accentParts };

/** Renders `text` with its **highlighted** words wrapped in `as` (default <em>). */
export function Accented({
  text,
  as: Tag = "em",
  className,
}: {
  text: string;
  as?: ElementType;
  className?: string;
}): ReactNode {
  return accentParts(text).map((p, i) =>
    p.accent ? (
      <Tag key={i} className={className}>
        {p.text}
      </Tag>
    ) : (
      p.text
    ),
  );
}
