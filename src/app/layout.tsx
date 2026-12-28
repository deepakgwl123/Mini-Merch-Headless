import type { Metadata } from "next";
import { Noto_Sans_Arabic, Open_Sans } from "next/font/google";
import { Suspense } from "react";

import { StoreJsonLd } from "@/components/StoreJsonLd";
import { SITE_DESCRIPTION, SITE_LOGO, SITE_NAME, SITE_URL } from "@/lib/site";
import { AppShell } from "./app-shell";
import "./globals.css";

// Primary site font (matches mini-merch.com). Latin only; Arabic falls back
// to Noto Sans Arabic below.
const openSans = Open_Sans({
  variable: "--font-open-sans",
  subsets: ["latin"],
});

const notoArabic = Noto_Sans_Arabic({
  variable: "--font-noto-arabic",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  // Only Arabic pages need it; preloading it on every page competes with the LCP image
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Mini-Merch | Custom Enamel Pins, Leather Patches & Merch",
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_US",
    images: [{ url: SITE_LOGO, alt: SITE_NAME }],
  },
  twitter: { card: "summary" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${openSans.variable} ${notoArabic.variable} h-full antialiased`}
    >
      <head>
        <link rel="preconnect" href="https://mini-merch.com" />
        <link rel="preconnect" href="https://cdn.shopify.com" />
        <StoreJsonLd />
      </head>
      <body className="min-h-full bg-white text-zinc-900">
        <Suspense
          fallback={
            <div className="flex min-h-dvh flex-col">
              <div className="h-9 bg-zinc-950" />
              <div className="h-16 border-b border-zinc-200 bg-white" />
              <div className="flex flex-1 items-center justify-center p-12 text-sm text-zinc-600">
                Loading Mini-Merch…
              </div>
            </div>
          }
        >
          <AppShell>{children}</AppShell>
        </Suspense>
      </body>
    </html>
  );
}
