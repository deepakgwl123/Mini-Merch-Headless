import { Suspense } from "react";

import { InfoPageContent } from "@/components/InfoPageContent";

export default async function ArShopifyInfoPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-6 py-24 text-center text-sm text-zinc-500">
          جاري التحميل...
        </div>
      }
    >
      <InfoPageContent handle={handle} />
    </Suspense>
  );
}
