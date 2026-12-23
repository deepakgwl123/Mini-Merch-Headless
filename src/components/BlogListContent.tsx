import { gql } from "@shopify/hydrogen";

import { BlogListClient } from "@/components/BlogListClient";
import { isDummyBlogArticle, type BlogArticleItem } from "@/lib/blog";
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

export async function BlogListContent({ handle }: { handle: string }) {
  const storefront = await getStorefrontClient();
  const locale = storefront.locale;
  const isAr = locale.language === "AR";
  const prefix = locale.pathPrefix;

  const { data } = await storefront.graphql(BLOG_LIST_QUERY, {
    variables: { handle },
  });

  const blog = data?.blog;
  const articles: BlogArticleItem[] = (blog?.articles?.nodes ?? [])
    .filter((a) => !isDummyBlogArticle(a.title))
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

  const tagSet = new Set<string>();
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
