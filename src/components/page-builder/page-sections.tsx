import type { ReactNode } from "react";
import type { PageSection } from "@/lib/cms/collections/pages";
import { CardsSection, CtaSection, FaqSection, MediaSection, TextSection } from "./generic-sections";

/**
 * Renders a page's sections in the order the owner set in the CMS (hidden ones are already
 * removed by getPage). Built-in sections are the page's own designed components; each page passes
 * its own map so pages only import the components they use. A built-in renderer receives the
 * section's stored data (its editable copy, when the section has any).
 */
export type BuiltinRenderers = Record<string, (section: PageSection) => ReactNode>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

export function renderGeneric(section: PageSection, index: number): ReactNode {
  const s = section as Any;
  switch (section.type) {
    case "text":
      return <TextSection key={index} {...s} />;
    case "media":
      return <MediaSection key={index} {...s} />;
    case "cards":
      return <CardsSection key={index} {...s} />;
    case "faq":
      return <FaqSection key={index} {...s} name={`page-faq-${index}`} />;
    case "cta":
      return <CtaSection key={index} {...s} />;
    default:
      return null;
  }
}

export function PageSections({ sections, builtins }: { sections: PageSection[]; builtins: BuiltinRenderers }) {
  return (
    <>
      {sections.map((section, i) => {
        const builtin = builtins[section.type];
        if (builtin) return <BuiltinSlot key={`${section.type}-${i}`}>{builtin(section)}</BuiltinSlot>;
        return renderGeneric(section, i);
      })}
    </>
  );
}

// A fragment, so built-in sections render exactly as they did before the CMS.
const BuiltinSlot = ({ children }: { children: ReactNode }) => <>{children}</>;
