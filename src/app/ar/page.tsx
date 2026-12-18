import { Suspense } from "react";

import { HomePageContent } from "@/components/HomePageContent";

export default function ArabicHomePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-6 py-24 text-center text-sm text-zinc-500">
          جاري التحميل…
        </div>
      }
    >
      <HomePageContent />
    </Suspense>
  );
}
