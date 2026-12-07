// Inquiry statuses, labels and chip colours. Client-safe (shared by the admin pages and actions).

export const INQUIRY_STATUSES = ["new", "contacted", "qualified", "won", "lost", "spam"] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export const STATUS_LABELS: Record<InquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  qualified: "Qualified",
  won: "Won",
  lost: "Lost",
  spam: "Spam",
};

/** Chip classes per status (admin dark theme). The label is always shown with the colour. */
export const STATUS_TONES: Record<InquiryStatus, string> = {
  new: "border-[rgb(139_124_255/0.5)] text-[#c4bcff]",
  contacted: "border-[rgb(56_189_248/0.45)] text-[#bae6fd]",
  qualified: "border-[rgb(251_191_36/0.45)] text-[#fde68a]",
  won: "border-[rgb(52_211_153/0.45)] text-[#a7f3d0]",
  lost: "border-[var(--adm-line-strong)] text-[var(--adm-muted)]",
  spam: "border-[rgb(248_113_113/0.45)] text-[#fecaca]",
};

export const SOURCE_LABELS = { contact_form: "Contact form", call_request: "Call request" } as const;