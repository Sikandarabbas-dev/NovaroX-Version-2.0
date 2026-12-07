export type Phone = {
  label: string;
  e164: string;
};

export const siteConfig = {
  name: "NovaroX Digital",
  website: "https://www.novaroxdigital.com",
  // Web3Forms delivers submissions to the inbox tied to the access key
  // (sikandar.info5@gmail.com) generated at web3forms.com.
  email: "sikandar.info5@gmail.com",
  phones: [{ label: "+92 329 986 5814", e164: "+923299865814" }] satisfies Phone[],
  linkedin: "https://www.linkedin.com/company/novarox",
  tiktok: "https://www.tiktok.com/@novarox_",
  facebook: "https://www.facebook.com/NovaroX",
  // The footer/contact "website" icon intentionally points to the founder's personal site,
  // not the NovaroX company website.
  personalWebsite: "https://www.sikandarabbas.me",
  founded: 2025,
  address: {
    city: "Lahore",
    country: "Pakistan",
    line: "Lahore, Pakistan",
    serving: "Serving clients globally.",
  },
  bookingUrl: process.env.NEXT_PUBLIC_BOOKING_URL || "#",
  // Internal page for the 15-minute discovery call (never opens a new tab).
  bookingPath: "/book-a-call",
  // Optional scheduling page to embed on /book-a-call (e.g. a Cal.com or Calendly event URL).
  // When empty, /book-a-call takes a call *request* that NovaroX confirms by email.
  bookingEmbedUrl: process.env.NEXT_PUBLIC_BOOKING_EMBED_URL || "",
} as const;
