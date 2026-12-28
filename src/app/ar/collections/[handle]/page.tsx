import { Suspense } from "react";

import type { Metadata } from "next";

import { CollectionPageContent } from "@/components/CollectionPageContent";
import { collectionMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  return collectionMetadata((await params).handle);
}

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
