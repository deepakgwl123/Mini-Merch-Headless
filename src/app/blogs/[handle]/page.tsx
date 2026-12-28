import { Suspense } from "react";

import type { Metadata } from "next";

import { BlogListContent } from "@/components/BlogListContent";
import { blogMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  return blogMetadata((await params).handle);
}

async function BlogListRoute({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  return <BlogListContent handle={handle} />;
}

export default function BlogListPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto min-h-dvh max-w-7xl px-6 py-24 text-center text-sm text-zinc-500">
          Loading blog…
        </div>
      }
    >
      <BlogListRoute params={params} />
    </Suspense>
  );
}
