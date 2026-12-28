import { Suspense } from "react";

import type { Metadata } from "next";

import { InfoPageContent } from "@/components/InfoPageContent";
import { infoPageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  return infoPageMetadata((await params).handle);
}

export default function ArShopifyInfoPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-6 py-24 text-center text-sm text-zinc-500">
          جاري التحميل...
        </div>
      }
    >
      <InfoPageResolver params={params} />
    </Suspense>
  );
}

async function InfoPageResolver({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  return <InfoPageContent handle={handle} />;
}
