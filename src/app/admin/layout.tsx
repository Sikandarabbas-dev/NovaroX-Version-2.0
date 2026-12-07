import type { Metadata, Viewport } from "next";
import "./admin.css";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · NovaroX Admin" },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export const viewport: Viewport = {
  themeColor: "#070a13",
  colorScheme: "dark",
};

// Admin area: its own dark theme, never indexed, and no public header/footer.
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="adm-root font-sans antialiased">{children}</div>;
}
