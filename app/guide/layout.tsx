import type { Metadata } from "next";

// White-label: replaces every EVEN default from the root layout (title suffix, description, preview).
// The EVEN favicon.ico is in public/ (served only when asked for), so these neutral icons are the only ones listed.
export const metadata: Metadata = {
  title: { absolute: "Restaurant Guide", template: "%s · Restaurant Guide" },
  description: "A curated selection of restaurants.",
  robots: { index: false, follow: false },
  icons: {
    icon: [{ url: "/guide-icon.svg", type: "image/svg+xml" }],
    shortcut: "/guide-icon.svg",
    apple: "/guide-apple-icon.png",
  },
  openGraph: { title: "Restaurant Guide", description: "A curated selection of restaurants.", type: "website" },
};

export default function GuideLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[var(--color-bg-surface,#fff)]">{children}</div>;
}
