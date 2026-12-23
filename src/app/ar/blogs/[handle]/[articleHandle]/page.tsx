import { Suspense } from "react";

import { BlogArticleContent } from "@/components/BlogArticleContent";

export default async function ArBlogArticlePage({
  params,
}: {
  params: Promise<{ handle: string; articleHandle: string }>;
}) {
  const { handle, articleHandle } = await params;
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-6 py-24 text-center text-sm text-zinc-500">
          جاري تحميل المقال...
        </div>
      }
    >
      <BlogArticleContent blogHandle={handle} articleHandle={articleHandle} />
    </Suspense>
  );
}
