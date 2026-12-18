import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Sans_Arabic } from "next/font/google";
import { Suspense } from "react";

import { AppShell } from "./app-shell";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoArabic = Noto_Sans_Arabic({
  variable: "--font-noto-arabic",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Mini-Merch | Custom Enamel Pins, Leather Patches & Merch",
  description:
    "Create your own custom soft enamel pins, leather patches, stickers, and merch with free online art proofs.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${notoArabic.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-white text-zinc-900">
        <Suspense
          fallback={
            <div className="flex min-h-dvh flex-col">
              <div className="h-9 bg-zinc-950" />
              <div className="h-16 border-b border-zinc-200 bg-white" />
              <main className="flex flex-1 items-center justify-center p-12 text-sm text-zinc-400">
                Loading Mini-Merch…
              </main>
            </div>
          }
        >
          <AppShell>{children}</AppShell>
        </Suspense>
      </body>
    </html>
  );
}
