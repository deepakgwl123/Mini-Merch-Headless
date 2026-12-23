import { gql } from "@shopify/hydrogen";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getStorefrontClient } from "@/lib/storefront";

const BLOG_LIST_QUERY = gql(`
  query BlogList(
    $handle: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    blog(handle: $handle) {
      id
      handle
      title
      articles(first: 24, sortKey: PUBLISHED_AT, reverse: true) {
        nodes {
          id
          handle
          title
          excerpt
          content
          publishedAt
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
  }
`);

export async function BlogListContent({ handle }: { handle: string }) {
  const storefront = await getStorefrontClient();
  const locale = storefront.locale;
  const isAr = locale.language === "AR";
  const prefix = locale.pathPrefix;
  const href = (p: string) => (p === "/" ? prefix || "/" : `${prefix}${p}`);

  const { data } = await storefront.graphql(BLOG_LIST_QUERY, {
    variables: { handle },
  });

  const blog = data?.blog;
  if (!blog) {
    notFound();
  }

  const articles = blog.articles?.nodes ?? [];

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(isAr ? "ar-US" : "en-US", {
      year: "numeric",
      month: "long",
      day: "2-digit",
    });

  return (
    <div className="min-h-[75vh] bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Centered Blog Heading — matches live mini-merch.com/blogs/news */}
        <div className="text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#111111] sm:text-4xl">
            {blog.title}
          </h1>
          <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-[#35C5EF]" />
        </div>

        {articles.length === 0 ? (
          <div className="mt-14 rounded-2xl border border-zinc-200 bg-zinc-50 px-6 py-16 text-center">
            <p className="text-sm text-zinc-600">
              {isAr
                ? "لا توجد مقالات منشورة في هذه المدونة بعد."
                : "No blog posts have been published yet."}
            </p>
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => {
              const articleUrl = href(`/blogs/${blog.handle}/${article.handle}`);
              const snippet = (article.excerpt || article.content || "")
                .replace(/\s+/g, " ")
                .trim();

              return (
                <article
                  key={article.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-100 bg-white shadow-[0_4px_20px_rgba(0,0,0,0.04)] transition hover:shadow-[0_10px_30px_rgba(0,0,0,0.08)]"
                >
                  <Link
                    href={articleUrl}
                    className="block aspect-[16/10] w-full overflow-hidden bg-[#DFF6FD]/50"
                  >
                    {article.image?.url ? (
                      <img
                        src={article.image.url}
                        alt={article.image.altText || article.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-sm font-bold text-[#117C9B]">
                        Mini-Merch
                      </div>
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col p-6">
                    <h2 className="text-lg font-bold leading-snug text-[#111111] transition group-hover:text-[#117C9B]">
                      <Link href={articleUrl}>{article.title}</Link>
                    </h2>

                    <p className="mt-2 text-xs font-medium text-zinc-500">
                      {article.authorV2?.name
                        ? `${isAr ? "بواسطة" : "By"} ${article.authorV2.name} / `
                        : ""}
                      {formatDate(article.publishedAt)}
                    </p>

                    {snippet && (
                      <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-zinc-600">
                        {snippet}
                      </p>
                    )}

                    <div className="mt-5 pt-2">
                      <Link
                        href={articleUrl}
                        className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#117C9B] transition hover:text-[#111111]"
                      >
                        <span>{isAr ? "اقرأ المزيد" : "Read More"}</span>
                        <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
