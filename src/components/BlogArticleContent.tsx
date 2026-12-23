import { gql } from "@shopify/hydrogen";
import Link from "next/link";
import { notFound } from "next/navigation";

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
      articles(first: 4, sortKey: PUBLISHED_AT, reverse: true) {
        nodes {
          id
          handle
          title
          publishedAt
          image {
            url
            altText
          }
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

  const blog = data?.blog;
  const article = blog?.articleByHandle;
  if (!blog || !article) {
    notFound();
  }

  const relatedArticles = (blog.articles?.nodes ?? [])
    .filter((a) => a.handle !== article.handle)
    .slice(0, 3);

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(isAr ? "ar-US" : "en-US", {
      year: "numeric",
      month: "long",
      day: "2-digit",
    });

  return (
    <div className="min-h-[75vh] bg-white py-10 sm:py-14">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-2 text-xs font-medium text-zinc-500"
        >
          <Link href={href("/")} className="transition hover:text-[#117C9B]">
            {isAr ? "الرئيسية" : "Home"}
          </Link>
          <span>/</span>
          <Link
            href={href(`/blogs/${blog.handle}`)}
            className="transition hover:text-[#117C9B]"
          >
            {blog.title}
          </Link>
          <span>/</span>
          <span className="truncate text-zinc-800">{article.title}</span>
        </nav>

        {/* Article Header — matches live mini-merch.com/blogs/news/<article> */}
        <header className="text-center">
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-[#111111] sm:text-4xl">
            {article.title}
          </h1>
          <p className="mt-4 text-sm font-medium text-zinc-500">
            {article.authorV2?.name
              ? `${isAr ? "بواسطة" : "By"} ${article.authorV2.name} / `
              : ""}
            {formatDate(article.publishedAt)}
          </p>
        </header>

        {/* Featured Image */}
        {article.image?.url && (
          <div className="mt-8 overflow-hidden rounded-2xl bg-zinc-100 shadow-xs">
            <img
              src={article.image.url}
              alt={article.image.altText || article.title}
              className="max-h-[480px] w-full object-cover"
            />
          </div>
        )}

        {/* Editorial Article Body (Shopify HTML) */}
        <div
          className="mt-10 space-y-5 text-[15.5px] leading-[1.8] text-[#333333] [&_a]:font-semibold [&_a]:text-[#117C9B] [&_a]:underline [&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-[#111111] [&_h3]:mt-6 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-[#111111] [&_img]:my-6 [&_img]:rounded-xl [&_li]:ms-5 [&_li]:list-disc [&_p]:mb-4 [&_strong]:font-bold [&_strong]:text-[#111111]"
          dangerouslySetInnerHTML={{ __html: article.contentHtml }}
        />

        {/* Tags */}
        {article.tags && article.tags.length > 0 && (
          <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-6">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[#DFF6FD] px-3 py-1 text-xs font-semibold text-[#117C9B]"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Back to Blog CTA */}
        <div className="mt-10 border-t border-zinc-100 pt-8 text-center">
          <Link
            href={href(`/blogs/${blog.handle}`)}
            className="inline-flex items-center gap-2 rounded-full border border-[#111111] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#111111] transition hover:bg-[#111111] hover:text-white"
          >
            <span aria-hidden="true">←</span>
            <span>
              {isAr ? `العودة إلى ${blog.title}` : `Back to ${blog.title}`}
            </span>
          </Link>
        </div>

        {/* More Articles */}
        {relatedArticles.length > 0 && (
          <section className="mt-16 border-t border-zinc-200 pt-12">
            <h2 className="text-center text-xl font-bold text-[#111111]">
              {isAr ? "مقالات أخرى" : "More from Mini-Merch"}
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
              {relatedArticles.map((rel) => (
                <Link
                  key={rel.id}
                  href={href(`/blogs/${blog.handle}/${rel.handle}`)}
                  className="group overflow-hidden rounded-2xl border border-zinc-100 bg-white shadow-2xs transition hover:shadow-md"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#DFF6FD]/50">
                    {rel.image?.url ? (
                      <img
                        src={rel.image.url}
                        alt={rel.image.altText || rel.title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : null}
                  </div>
                  <div className="p-4">
                    <h3 className="line-clamp-2 text-sm font-bold text-[#111111] transition group-hover:text-[#117C9B]">
                      {rel.title}
                    </h3>
                    <p className="mt-1.5 text-[11px] text-zinc-500">
                      {formatDate(rel.publishedAt)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
