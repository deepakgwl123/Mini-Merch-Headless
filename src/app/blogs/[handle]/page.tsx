import { Suspense } from "react";

import { BlogListContent } from "@/components/BlogListContent";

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
        <div className="mx-auto max-w-7xl px-6 py-24 text-center text-sm text-zinc-500">
          Loading blog…
        </div>
      }
    >
      <BlogListRoute params={params} />
    </Suspense>
  );
}
