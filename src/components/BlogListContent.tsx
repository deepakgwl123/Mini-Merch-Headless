import { gql } from "@shopify/hydrogen";

import { BlogListClient } from "@/components/BlogListClient";
import {
  MINI_MERCH_BLOG_POSTS,
  MINI_MERCH_BLOG_TAGS,
  type BlogArticleItem,
} from "@/lib/mini-merch-blogs";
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
          contentHtml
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
  }
`);

const DUMMY_PATTERNS = /^(first blog post|what is lorem ipsum|test blog|testing)/i;

export async function BlogListContent({ handle }: { handle: string }) {
  const storefront = await getStorefrontClient();
  const locale = storefront.locale;
  const isAr = locale.language === "AR";
  const prefix = locale.pathPrefix;

  const { data } = await storefront.graphql(BLOG_LIST_QUERY, {
    variables: { handle },
  });

  const blog = data?.blog;
  const shopifyNodes = blog?.articles?.nodes ?? [];

  const realShopifyArticles: BlogArticleItem[] = shopifyNodes
    .filter((a) => !DUMMY_PATTERNS.test(a.title.trim()))
    .map((a) => ({
      id: a.id,
      handle: a.handle,
      title: a.title,
      author: a.authorV2?.name || "Mini-Merch",
      publishedAt: a.publishedAt,
      excerpt: (a.excerpt || a.content || "").replace(/\s+/g, " ").trim(),
      contentHtml: a.contentHtml || "",
      imageUrl: a.image?.url || "",
      imageAlt: a.image?.altText || a.title,
      tags: a.tags ?? [],
    }));

  // For the `news` blog, always include the exact Mini-Merch articles if the dev store only has dummy/test posts
  const articles =
    handle === "news" && realShopifyArticles.length === 0
      ? MINI_MERCH_BLOG_POSTS
      : handle === "news"
        ? [
            ...realShopifyArticles,
            ...MINI_MERCH_BLOG_POSTS.filter(
              (m) => !realShopifyArticles.some((s) => s.handle === m.handle),
            ),
          ]
        : realShopifyArticles;

  const tagSet = new Set<string>(
    handle === "news" ? MINI_MERCH_BLOG_TAGS : [],
  );
  for (const a of articles) {
    for (const t of a.tags) tagSet.add(t);
  }

  return (
    <BlogListClient
      blogHandle={blog?.handle || handle}
      blogTitle={blog?.title || "News"}
      articles={articles}
      allTags={Array.from(tagSet)}
      prefix={prefix}
      isAr={isAr}
    />
  );
}
