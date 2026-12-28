import { Suspense } from "react";

import { HomePageContent } from "@/components/HomePageContent";
import { SiteJsonLd } from "@/components/SiteJsonLd";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ path: "/" });

export default function HomePage() {
  return (
    <>
      <SiteJsonLd />
      <Suspense
        fallback={
          <div className="mx-auto min-h-dvh max-w-7xl px-6 py-24 text-center text-sm text-zinc-500">
            Loading Mini-Merch…
          </div>
        }
      >
        <HomePageContent />
      </Suspense>
    </>
  );
}
