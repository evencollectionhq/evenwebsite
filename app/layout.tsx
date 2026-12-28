import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { DS_BUNDLE_CSS, DS_BUNDLE_JS, EVEN_OVERRIDES_CSS, EVEN_FORM_SUBMIT_JS } from "@/lib/ds-version";

export const metadata: Metadata = {
  title: {
    default: "EVEN — Private Travel & Lifestyle",
    template: "%s · EVEN",
  },
  description:
    "Private stays, unique experiences and concierge-managed travel — handled entirely.",
  metadataBase: new URL("https://even.travel"),
  icons: {
    icon: [{ url: "/favicon.svg?v=2", type: "image/svg+xml" }],
    shortcut: "/favicon.svg?v=2",
    apple: "/apple-icon.png?v=2",
  },
  openGraph: {
    title: "EVEN — Private Travel & Lifestyle",
    description:
      "Private stays, unique experiences and concierge-managed travel — handled entirely.",
    type: "website",
  },
};

// The EVEN site chrome and its data live in app/(site)/layout.tsx, so the white-label
// guide (app/guide) gets none of it.
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://use.typekit.net" crossOrigin="" />
        <link rel="preconnect" href="https://p.typekit.net" crossOrigin="" />
        <link rel="preload" href={EVEN_FORM_SUBMIT_JS} as="script" />
        <link rel="preload" href={DS_BUNDLE_JS} as="script" />
        <link rel="stylesheet" href="https://use.typekit.net/lqm6jht.css" />
        <link rel="stylesheet" href={DS_BUNDLE_CSS} />
        <link rel="stylesheet" href={EVEN_OVERRIDES_CSS} />
        <link
          rel="preload"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
          href="/fonts/Altone-Regular.woff2"
        />
      </head>
      <body className="min-h-screen flex flex-col antialiased">
        <Script src={EVEN_FORM_SUBMIT_JS} strategy="beforeInteractive" />
        {children}
      </body>
    </html>
  );
}
