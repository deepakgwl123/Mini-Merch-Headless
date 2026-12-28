import "server-only";

import { gql } from "@shopify/hydrogen";
import type { Metadata } from "next";

import { SITE_DESCRIPTION, SITE_LOGO, SITE_NAME, toDescription } from "./site";
import { getStorefrontClient } from "./storefront";

const PRODUCT_SEO_QUERY = gql(`
  query ProductSeo($handle: String!, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      title
      description
      seo {
        title
        description
      }
      featuredImage {
        url
        altText
      }
    }
  }
`);

const COLLECTION_SEO_QUERY = gql(`
  query CollectionSeo($handle: String!, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      title
      description
      seo {
        title
        description
      }
      image {
        url
        altText
      }
    }
  }
`);

const PAGE_SEO_QUERY = gql(`
  query PageSeo($handle: String!, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    page(handle: $handle) {
      title
      bodySummary
      seo {
        title
        description
      }
    }
  }
`);

const BLOG_SEO_QUERY = gql(`
  query BlogSeo($handle: String!, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    blog(handle: $handle) {
      title
      seo {
        title
        description
      }
    }
  }
`);

const ARTICLE_SEO_QUERY = gql(`
  query ArticleSeo(
    $blogHandle: String!
    $articleHandle: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    blog(handle: $blogHandle) {
      articleByHandle(handle: $articleHandle) {
        title
        excerpt
        content
        publishedAt
        seo {
          title
          description
        }
        image {
          url
          altText
        }
      }
    }
  }
`);

type SeoImage = { url: string; altText?: string | null } | null | undefined;

/**
 * Canonical, language alternates and Open Graph for a path that exists in both
 * English (unprefixed) and Arabic (`/ar`). `path` is the English path.
 */
export function pageMetadata({
  path,
  prefix = "",
  title,
  description,
  image,
  type = "website",
}: {
  path: string;
  prefix?: string;
  title?: string;
  description?: string;
  image?: SeoImage;
  type?: "website" | "article";
}): Metadata {
  const en = path === "/" ? "/" : path;
  const ar = path === "/" ? "/ar" : `/ar${path}`;
  const canonical = prefix ? ar : en;
  const desc = description || SITE_DESCRIPTION;
  return {
    ...(title ? { title } : {}),
    description: desc,
    alternates: {
      canonical,
      languages: { en, ar, "x-default": en },
    },
    openGraph: {
      type,
      siteName: SITE_NAME,
      url: canonical,
      title: title ? `${title} | ${SITE_NAME}` : undefined,
      description: desc,
      locale: prefix ? "ar_AR" : "en_US",
      images: [
        image?.url
          ? { url: image.url, alt: image.altText || title || SITE_NAME }
          : { url: SITE_LOGO, alt: SITE_NAME },
      ],
    },
    twitter: {
      card: image?.url ? "summary_large_image" : "summary",
      title: title ? `${title} | ${SITE_NAME}` : undefined,
      description: desc,
      images: [image?.url || SITE_LOGO],
    },
  };
}

export async function productMetadata(handle: string): Promise<Metadata> {
  const storefront = await getStorefrontClient();
  const { data } = await storefront.graphql(PRODUCT_SEO_QUERY, { variables: { handle } });
  const p = data?.product;
  return pageMetadata({
    path: `/products/${handle}`,
    prefix: storefront.locale.pathPrefix,
    title: p?.seo?.title || p?.title,
    description: p?.seo?.description || toDescription(p?.description),
    image: p?.featuredImage,
  });
}

export async function collectionMetadata(handle: string): Promise<Metadata> {
  const storefront = await getStorefrontClient();
  const { data } = await storefront.graphql(COLLECTION_SEO_QUERY, { variables: { handle } });
  const c = data?.collection;
  return pageMetadata({
    path: `/collections/${handle}`,
    prefix: storefront.locale.pathPrefix,
    title: c?.seo?.title || c?.title,
    description:
      c?.seo?.description ||
      toDescription(c?.description) ||
      (c?.title ? `Shop custom ${c.title.toLowerCase()} from ${SITE_NAME}, with free art proofs and fast production.` : undefined),
    image: c?.image,
  });
}

export async function infoPageMetadata(handle: string): Promise<Metadata> {
  const storefront = await getStorefrontClient();
  const { data } = await storefront.graphql(PAGE_SEO_QUERY, { variables: { handle } });
  const p = data?.page;
  return pageMetadata({
    path: `/pages/${handle}`,
    prefix: storefront.locale.pathPrefix,
    title: p?.seo?.title || p?.title,
    description: p?.seo?.description || toDescription(p?.bodySummary),
  });
}

export async function blogMetadata(handle: string): Promise<Metadata> {
  const storefront = await getStorefrontClient();
  const { data } = await storefront.graphql(BLOG_SEO_QUERY, { variables: { handle } });
  const b = data?.blog;
  const title = b?.seo?.title || b?.title || "Blog";
  return pageMetadata({
    path: `/blogs/${handle}`,
    prefix: storefront.locale.pathPrefix,
    title,
    description:
      b?.seo?.description ||
      `Ideas, guides and project stories about custom pins, patches and stickers from the ${SITE_NAME} ${title.toLowerCase()} blog.`,
  });
}

export async function articleMetadata(blogHandle: string, articleHandle: string): Promise<Metadata> {
  const storefront = await getStorefrontClient();
  const { data } = await storefront.graphql(ARTICLE_SEO_QUERY, {
    variables: { blogHandle, articleHandle },
  });
  const a = data?.blog?.articleByHandle;
  return pageMetadata({
    path: `/blogs/${blogHandle}/${articleHandle}`,
    prefix: storefront.locale.pathPrefix,
    title: a?.seo?.title || a?.title,
    description: a?.seo?.description || toDescription(a?.excerpt || a?.content),
    image: a?.image,
    type: "article",
  });
}
