import type { MetadataRoute } from "next";

// Web app manifest (served at /manifest.webmanifest). It gives Android/Chrome home-screen
// shortcuts their name and icons. display: "browser" keeps the site a normal website: it adds
// no install prompt or app-like window.
// The tab icons (favicon.ico, icon1–4.png) and the Apple touch icon (apple-icon.png) are
// file-convention icons in this folder; the 192/512 icons below live in /public/icons. All are
// generated from the same full-resolution NovaroX circle artwork: the ring and the white space
// inside it are opaque, everything outside the ring is transparent.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NovaroX Digital Company",
    short_name: "NovaroX",
    description: "Digital marketing, web and e-commerce development, design and AI solutions.",
    start_url: "/",
    scope: "/",
    display: "browser",
    background_color: "#ffffff",
    theme_color: "#101B35",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
