import { Suspense } from "react";

import { SearchPageContent } from "@/components/SearchPageContent";

export const metadata = { title: "Search", robots: { index: false } };

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto min-h-dvh max-w-7xl px-6 py-24 text-center text-sm text-zinc-500">
          Searching…
        </div>
      }
    >
      <SearchResolver searchParams={searchParams} />
    </Suspense>
  );
}

async function SearchResolver({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  return <SearchPageContent term={q} />;
}
