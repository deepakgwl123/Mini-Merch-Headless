import { Suspense } from "react";

import { BlogListContent } from "@/components/BlogListContent";

export default async function ArBlogListPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-6 py-24 text-center text-sm text-zinc-500">
          جاري تحميل المدونة...
        </div>
      }
    >
      <BlogListContent handle={handle} />
    </Suspense>
  );
}
