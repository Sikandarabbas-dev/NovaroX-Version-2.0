import type { ReactNode } from "react";
import { siteConfig } from "@/lib/site-config";
import { InquiryCta } from "@/components/ui/inquiry-cta";

export function BookingCallCta({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const hasExternalBooking =
    Boolean(siteConfig.bookingUrl) && siteConfig.bookingUrl !== "#";

  if (hasExternalBooking) {
    return (
      <a
        href={siteConfig.bookingUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {children}
      </a>
    );
  }

  return <InquiryCta className={className}>{children}</InquiryCta>;
}
