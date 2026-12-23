import { gql } from "@shopify/hydrogen";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  MINI_MERCH_BLOG_POSTS,
  MINI_MERCH_BLOG_TAGS,
  type BlogArticleItem,
} from "@/lib/mini-merch-blogs";
import { getStorefrontClient } from "@/lib/storefront";

const BLOG_ARTICLE_QUERY = gql(`
  query BlogArticleDetail(
    $blogHandle: String!
    $articleHandle: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    blog(handle: $blogHandle) {
      id
      handle
      title
      articleByHandle(handle: $articleHandle) {
        id
        handle
        title
        contentHtml
        excerpt
        publishedAt
        tags
        authorV2 {
          name
        }
        image {
          url
          altText
        }
      }
    }
  }
`);

export async function BlogArticleContent({
  blogHandle,
  articleHandle,
}: {
  blogHandle: string;
  articleHandle: string;
}) {
  const storefront = await getStorefrontClient();
  const locale = storefront.locale;
  const isAr = locale.language === "AR";
  const prefix = locale.pathPrefix;
  const href = (p: string) => (p === "/" ? prefix || "/" : `${prefix}${p}`);

  const { data } = await storefront.graphql(BLOG_ARTICLE_QUERY, {
    variables: { blogHandle, articleHandle },
  });

  const shopifyArticle = data?.blog?.articleByHandle;
  const fallbackArticle = MINI_MERCH_BLOG_POSTS.find(
    (p) => p.handle === articleHandle,
  );

  const article: BlogArticleItem | null = shopifyArticle
    ? {
        id: shopifyArticle.id,
        handle: shopifyArticle.handle,
        title: shopifyArticle.title,
        author: shopifyArticle.authorV2?.name || "Mini-Merch",
        publishedAt: shopifyArticle.publishedAt,
        excerpt: shopifyArticle.excerpt || "",
        contentHtml: shopifyArticle.contentHtml || "",
        imageUrl: shopifyArticle.image?.url || "",
        imageAlt: shopifyArticle.image?.altText || shopifyArticle.title,
        tags: shopifyArticle.tags ?? [],
      }
    : (fallbackArticle ?? null);

  if (!article) {
    notFound();
  }

  const blogTitle = data?.blog?.title || "News";
  const recentArticles = MINI_MERCH_BLOG_POSTS;

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(isAr ? "ar-US" : "en-US", {
      year: "numeric",
      month: "long",
      day: "2-digit",
    });

  return (
    <div className="min-h-[75vh] bg-white py-10 sm:py-14">
      <div className="mx-auto max-w-[1220px] px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* LEFT MAIN ARTICLE COLUMN */}
          <article className="lg:col-span-8">
            <nav
              aria-label="Breadcrumb"
              className="mb-6 flex flex-wrap items-center gap-2 text-xs text-zinc-500"
            >
              <Link href={href("/")} className="hover:text-[#117C9B]">
                {isAr ? "الرئيسية" : "Home"}
              </Link>
              <span>/</span>
              <Link
                href={href(`/blogs/${blogHandle}`)}
                className="hover:text-[#117C9B]"
              >
                {blogTitle}
              </Link>
              <span>/</span>
              <span className="truncate text-zinc-800">{article.title}</span>
            </nav>

            {article.imageUrl && (
              <div className="mb-6 overflow-hidden bg-zinc-100">
                <img
                  src={article.imageUrl}
                  alt={article.imageAlt || article.title}
                  className="h-auto w-full object-cover"
                />
              </div>
            )}

            <h1 className="text-2xl font-bold leading-tight text-[#222222] sm:text-3xl">
              {article.title}
            </h1>

            <p className="mt-2.5 text-xs text-zinc-500">
              {article.author ? (
                <>
                  {isAr ? "بواسطة" : "By"}{" "}
                  <span className="text-[#35C5EF]">{article.author}</span> /{" "}
                </>
              ) : null}
              {formatDate(article.publishedAt)}
            </p>

            <div
              className="mt-7 space-y-4 text-[15px] leading-[1.8] text-[#444444] [&_a]:font-semibold [&_a]:text-[#117C9B] [&_a]:underline [&_h2]:mt-7 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-[#111111] [&_h3]:mt-5 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-[#111111] [&_img]:my-5 [&_li]:ms-5 [&_li]:list-disc [&_p]:mb-3 [&_strong]:font-semibold [&_strong]:text-[#111111]"
              dangerouslySetInnerHTML={{ __html: article.contentHtml }}
            />

            {article.tags.length > 0 && (
              <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-6">
                {article.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded bg-zinc-100 px-2.5 py-1 text-xs text-zinc-600"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-8 border-t border-zinc-100 pt-6">
              <Link
                href={href(`/blogs/${blogHandle}`)}
                className="inline-block rounded border border-zinc-300 bg-white px-5 py-2 text-xs font-semibold text-[#222222] transition hover:border-[#111111] hover:bg-[#111111] hover:text-white"
              >
                ← {isAr ? `العودة إلى ${blogTitle}` : `Back to ${blogTitle}`}
              </Link>
            </div>
          </article>

          {/* RIGHT SIDEBAR — matches live mini-merch.com blog sidebar */}
          <aside className="space-y-9 lg:col-span-4 lg:border-s lg:border-zinc-100 lg:ps-8">
            <div>
              <h3 className="border-b border-zinc-200 pb-2 text-sm font-bold text-[#111111]">
                {isAr ? "أحدث المقالات" : "Recent Articles"}
              </h3>
              <ul className="mt-3 divide-y divide-zinc-100">
                {recentArticles.map((item) => (
                  <li key={item.id} className="py-3">
                    <Link
                      href={href(`/blogs/${blogHandle}/${item.handle}`)}
                      className={`block text-[13px] font-medium leading-snug transition hover:text-[#117C9B] ${
                        item.handle === article.handle
                          ? "text-[#117C9B]"
                          : "text-[#333333]"
                      }`}
                    >
                      {item.title}
                    </Link>
                    <p className="mt-1 text-[11px] text-zinc-400">
                      {formatDate(item.publishedAt)}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="border-b border-zinc-200 pb-2 text-sm font-bold text-[#111111]">
                {isAr ? "وسوم المقالات" : "Articles Tags"}
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {MINI_MERCH_BLOG_TAGS.map((tag) => (
                  <Link
                    key={tag}
                    href={href(`/blogs/${blogHandle}`)}
                    className="rounded bg-zinc-100 px-2.5 py-1 text-[12px] text-zinc-600 transition hover:bg-zinc-200 hover:text-zinc-900"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
