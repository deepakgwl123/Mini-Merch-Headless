import { Suspense } from "react";

import { CollectionPageContent } from "@/components/CollectionPageContent";

export default function ArabicCollectionPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-6 py-24 text-center text-sm text-zinc-500">
          جاري تحميل المجموعة…
        </div>
      }
    >
      <CollectionResolver params={params} />
    </Suspense>
  );
}

async function CollectionResolver({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  return <CollectionPageContent handle={handle} />;
}
