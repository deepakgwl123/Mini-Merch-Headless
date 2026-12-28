import { gql } from "@shopify/hydrogen";
import Link from "next/link";
import { notFound } from "next/navigation";

import { isDummyBlogArticle, type BlogArticleItem } from "@/lib/blog";
import { fixHeadingOrder } from "@/lib/headings";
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
      articles(first: 24, sortKey: PUBLISHED_AT, reverse: true) {
        nodes {
          id
          handle
          title
          publishedAt
        }
      }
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

const SIDEBAR_CATEGORIES = [
  { label: "Stickers", href: "/collections/stickers" },
  { label: "Pins", href: "/collections/pins" },
  { label: "Patches", href: "/collections/patches" },
  { label: "Keychains", href: "/collections/keychains" },
  { label: "Magnets", href: "/collections/magnets" },
];

const POPULAR_TAGS = [
  "Apparel",
  "Clog Charms",
  "croc charms",
  "custom acrylic keychain",
  "custom acrylic magnet",
  "custom acrylic pin",
  "custom acrylic pins",
  "Custom enamel jewelry",
  "Custom gloss stickers",
  "custom hard enamel jewelry",
];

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

  if (!shopifyArticle || isDummyBlogArticle(shopifyArticle.title)) {
    notFound();
  }

  const article: BlogArticleItem = {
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
  };

  // Same ordering as the blog list (newest first), dummy posts excluded
  const sortedArticles = (data?.blog?.articles?.nodes ?? []).filter(
    (a) => !isDummyBlogArticle(a.title),
  );
  const currentIndex = sortedArticles.findIndex((a) => a.handle === article.handle);
  const recentArticles = sortedArticles.slice(0, 4);
  const olderPost = currentIndex >= 0 ? (sortedArticles[currentIndex + 1] ?? null) : null;
  const newerPost = currentIndex > 0 ? sortedArticles[currentIndex - 1] : null;

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(isAr ? "ar-US" : "en-US", {
      year: "numeric",
      month: "long",
      day: "2-digit",
    });

  const displayTags =
    article.tags.length > 0 ? article.tags : POPULAR_TAGS.slice(0, 8);

  return (
    <div className="min-h-[75vh] bg-white py-10 sm:py-14">
      <div className="mx-auto max-w-[1220px] px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* LEFT MAIN ARTICLE COLUMN — matches live mini-merch.com detail page */}
          <article className="lg:col-span-8">
            {article.imageUrl && (
              <div className="mb-6 overflow-hidden bg-zinc-100">
                <img
                  src={article.imageUrl}
                  alt={article.imageAlt || article.title}
                  className="h-auto w-full object-cover"
                />
              </div>
            )}

            <h1 className="text-xl font-bold uppercase leading-snug tracking-tight text-[#222222] sm:text-2xl">
              {article.title}
            </h1>

            <p className="mt-2 text-xs text-zinc-500">
              {article.author ? (
                <>
                  {isAr ? "بواسطة" : "By"}{" "}
                  <span className="text-[#117C9B]">{article.author}</span> /{" "}
                </>
              ) : null}
              {formatDate(article.publishedAt)}
            </p>

            <div
              className="mt-6 space-y-4 text-[14.5px] leading-[1.8] text-[#444444] [&_a]:py-1 [&_a]:font-semibold [&_a]:text-[#117C9B] [&_a]:underline [&_h2]:mt-6 [&_h2]:text-[15px] [&_h2]:font-bold [&_h2]:text-[#222222] [&_h3]:mt-5 [&_h3]:text-[14.5px] [&_h3]:font-bold [&_h3]:text-[#222222] [&_img]:my-5 [&_li]:ms-5 [&_li]:list-disc [&_p]:mb-3 [&_strong]:font-semibold [&_strong]:text-[#222222]"
              dangerouslySetInnerHTML={{ __html: fixHeadingOrder(article.contentHtml) }}
            />

            {/* Tags row */}
            <div className="mt-10 border-t border-zinc-200 pt-5 text-xs leading-relaxed text-zinc-500">
              <span className="font-bold text-[#222222]">
                {isAr ? "الوسوم:" : "Tags:"}{" "}
              </span>
              {displayTags.map((tag, idx) => (
                <span key={tag}>
                  <Link
                    href={href(
                      `/blogs/${blogHandle}?tag=${encodeURIComponent(tag)}`,
                    )}
                    className="py-1 text-zinc-500 transition hover:text-[#117C9B]"
                  >
                    {tag}
                  </Link>
                  {idx < displayTags.length - 1 ? " , " : ""}
                </span>
              ))}
            </div>

            {/* SHARE row */}
            <div className="mt-3 flex items-center gap-4 text-[11px] font-semibold uppercase tracking-wider text-[#68686f]">
              <span>{isAr ? "مشاركة:" : "SHARE:"}</span>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Share on Twitter"
                className="-mx-2 -my-1 inline-flex h-6 w-6 items-center justify-center text-zinc-500 transition hover:text-[#111111]"
              >
                𝕏
              </a>
              <a
                href="https://www.facebook.com/sharer/sharer.php"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Share on Facebook"
                className="-mx-2 -my-1 inline-flex h-6 w-6 items-center justify-center text-zinc-500 transition hover:text-[#111111]"
              >
                f
              </a>
              <a
                href="https://pinterest.com/pin/create/button/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Share on Pinterest"
                className="-mx-2 -my-1 inline-flex h-6 w-6 items-center justify-center text-zinc-500 transition hover:text-[#111111]"
              >
                P
              </a>
            </div>

            {/* Older / Newer Post buttons */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
              {olderPost ? (
                <Link
                  href={href(`/blogs/${blogHandle}/${olderPost.handle}`)}
                  className="inline-block rounded bg-zinc-100 px-4 py-2 text-xs font-semibold text-[#333333] transition hover:bg-zinc-200"
                >
                  ← {isAr ? "المقال الأقدم" : "Older Post"}
                </Link>
              ) : (
                <Link
                  href={href(`/blogs/${blogHandle}`)}
                  className="inline-block rounded bg-zinc-100 px-4 py-2 text-xs font-semibold text-[#333333] transition hover:bg-zinc-200"
                >
                  ← {isAr ? "كل المقالات" : "All Posts"}
                </Link>
              )}

              {newerPost && (
                <Link
                  href={href(`/blogs/${blogHandle}/${newerPost.handle}`)}
                  className="inline-block rounded bg-zinc-100 px-4 py-2 text-xs font-semibold text-[#333333] transition hover:bg-zinc-200"
                >
                  {isAr ? "المقال الأحدث" : "Newer Post"} →
                </Link>
              )}
            </div>
          </article>

          {/* RIGHT SIDEBAR — Mini-Merch Blogs, Search, Recent Articles, Categories, Popular Tags */}
          <aside className="space-y-8 lg:col-span-4 lg:border-s lg:border-zinc-100 lg:ps-8">
            {/* Mini-Merch Blogs + Search */}
            <div>
              <h2 className="mb-3 text-sm font-bold text-[#111111]">
                {isAr ? "مدونة ميني ميرش" : "Mini-Merch Blogs"}
              </h2>
              <form
                action={href(`/blogs/${blogHandle}`)}
                method="GET"
                className="relative"
              >
                <input
                  type="search"
                  name="q"
                  placeholder={isAr ? "ابحث في المدونة" : "Search our blogs"}
                  className="w-full rounded border border-zinc-200 bg-white py-2.5 pe-10 ps-3.5 text-sm text-zinc-800 placeholder:text-zinc-400 focus:border-[#35C5EF] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Search blogs"
                  className="absolute end-3 top-1/2 -me-1 -translate-y-1/2 p-1 text-zinc-600 hover:text-[#111111]"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="h-4 w-4"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                </button>
              </form>
            </div>

            {/* Recent Articles */}
            <div>
              <h3 className="border-b border-zinc-200 pb-2 text-sm font-bold text-[#111111]">
                {isAr ? "أحدث المقالات" : "Recent Articles"}
              </h3>
              <ul className="mt-3 divide-y divide-zinc-100">
                {recentArticles.map((item) => (
                  <li key={item.id} className="py-3">
                    <Link
                      href={href(`/blogs/${blogHandle}/${item.handle}`)}
                      className={`-my-1 block py-1 text-[13px] font-medium leading-snug transition hover:text-[#117C9B] ${
                        item.handle === article.handle
                          ? "text-[#117C9B]"
                          : "text-[#333333]"
                      }`}
                    >
                      {item.title}
                    </Link>
                    <p className="mt-1 text-[11px] text-[#68686f]">
                      {formatDate(item.publishedAt)}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Categories */}
            <div>
              <h3 className="border-b border-zinc-200 pb-2 text-sm font-bold text-[#111111]">
                {isAr ? "التصنيفات" : "Categories"}
              </h3>
              <ul className="mt-3 divide-y divide-zinc-100 text-[13px] text-zinc-600">
                {SIDEBAR_CATEGORIES.map((cat) => (
                  <li key={cat.label}>
                    <Link
                      href={href(cat.href)}
                      className="flex items-center justify-between py-2.5 transition hover:text-[#117C9B]"
                    >
                      <span>{cat.label}</span>
                      <span className="text-xs text-zinc-400">›</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Popular Tags */}
            <div>
              <h3 className="border-b border-zinc-200 pb-2 text-sm font-bold text-[#111111]">
                {isAr ? "الوسوم الشائعة" : "Popular Tags"}
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {POPULAR_TAGS.map((tag) => (
                  <Link
                    key={tag}
                    href={href(
                      `/blogs/${blogHandle}?tag=${encodeURIComponent(tag)}`,
                    )}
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
