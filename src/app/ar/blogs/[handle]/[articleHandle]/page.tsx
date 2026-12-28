import { Suspense } from "react";

import type { Metadata } from "next";

import { BlogArticleContent } from "@/components/BlogArticleContent";
import { articleMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string; articleHandle: string }>;
}): Promise<Metadata> {
  const { handle, articleHandle } = await params;
  return articleMetadata(handle, articleHandle);
}

async function ArBlogArticleRoute({
  params,
}: {
  params: Promise<{ handle: string; articleHandle: string }>;
}) {
  const { handle, articleHandle } = await params;
  return <BlogArticleContent blogHandle={handle} articleHandle={articleHandle} />;
}

export default function ArBlogArticlePage({
  params,
}: {
  params: Promise<{ handle: string; articleHandle: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-6 py-24 text-center text-sm text-zinc-500">
          جاري تحميل المقال...
        </div>
      }
    >
      <ArBlogArticleRoute params={params} />
    </Suspense>
  );
}
