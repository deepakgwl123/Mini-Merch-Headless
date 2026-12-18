import { Suspense } from "react";

import { ProductPageContent } from "@/components/ProductPageContent";

export default function ArabicProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ handle: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-6 py-24 text-center text-sm text-zinc-500">
          جاري تحميل المنتج…
        </div>
      }
    >
      <ProductResolver params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function ProductResolver({
  params,
  searchParams,
}: {
  params: Promise<{ handle: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { handle } = await params;
  const sp = await searchParams;
  return <ProductPageContent handle={handle} searchParams={sp} />;
}
