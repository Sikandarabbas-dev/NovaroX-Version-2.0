"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";
import { useMountedReducedMotion } from "@/lib/use-mounted-reduced-motion";

type InquiryCtaProps = Omit<ComponentProps<typeof Link>, "href"> & {
  /** Defaults to the inquiry form; buttons edited in the CMS may point elsewhere. */
  href?: string;
};

const FORM_HREF = "/contact#inquiry-form";

export function InquiryCta({ onClick, children, href, ...props }: InquiryCtaProps) {
  const pathname = usePathname();
  const reduce = useMountedReducedMotion();
  const target = href || FORM_HREF;

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || pathname !== "/contact" || target !== FORM_HREF) return;

    const form = document.getElementById("inquiry-form");
    if (!form) return;

    event.preventDefault();
    form.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    document.getElementById("name")?.focus({ preventScroll: true });
  };

  return (
    <Link href={target} onClick={handleClick} {...props}>
      {children}
    </Link>
  );
}
