import { gql } from "@shopify/hydrogen";
import type { MetadataRoute } from "next";

import { isDummyBlogArticle } from "@/lib/blog";
import { getPublicCatalog } from "@/lib/catalog";
import { SITE_URL } from "@/lib/site";
import { getStorefrontClient } from "@/lib/storefront";

const BLOG_ARTICLES_QUERY = gql(`
  query SitemapArticles {
    blogs(first: 10) {
      nodes {
        handle
        articles(first: 100, sortKey: PUBLISHED_AT, reverse: true) {
          nodes {
            handle
            title
            publishedAt
          }
        }
      }
    }
  }
`);

const entry = (
  path: string,
  lastModified?: string,
  priority = 0.6,
): MetadataRoute.Sitemap[number] => ({
  url: `${SITE_URL}${path}`,
  ...(lastModified ? { lastModified } : {}),
  priority,
  alternates: {
    languages: {
      en: `${SITE_URL}${path}`,
      ar: `${SITE_URL}/ar${path === "/" ? "" : path}`,
    },
  },
});

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const storefront = await getStorefrontClient();
  const [catalog, { data }] = await Promise.all([
    getPublicCatalog(),
    storefront.graphql(BLOG_ARTICLES_QUERY, { variables: {} }),
  ]);

  return [
    entry("/", undefined, 1),
    entry("/pages/contact", undefined, 0.5),
    entry("/pages/upload-your-design", undefined, 0.7),
    ...catalog.collections.map((c) => entry(`/collections/${c.handle}`, c.updatedAt, 0.8)),
    ...catalog.products.map((p) => entry(`/products/${p.handle}`, p.updatedAt, 0.9)),
    ...catalog.pages
      .filter((p) => !["contact", "contact-us", "upload-your-design"].includes(p.handle))
      .map((p) => entry(`/pages/${p.handle}`, p.updatedAt, 0.4)),
    ...(data?.blogs?.nodes ?? []).flatMap((b) => [
      entry(`/blogs/${b.handle}`, undefined, 0.5),
      ...b.articles.nodes
        .filter((a) => !isDummyBlogArticle(a.title))
        .map((a) => entry(`/blogs/${b.handle}/${a.handle}`, a.publishedAt, 0.5)),
    ]),
  ];
}
