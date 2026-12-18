import { Suspense } from "react";

import { HomePageContent } from "@/components/HomePageContent";

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-6 py-24 text-center text-sm text-zinc-500">
          Loading Mini-Merch…
        </div>
      }
    >
      <HomePageContent />
    </Suspense>
  );
}
