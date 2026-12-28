import "server-only";

import { cacheLife } from "next/cache";

import { JsonLd } from "@/components/JsonLd";
import { storefrontConfig } from "@/lib/config";
import { parseFaqSections } from "@/lib/faq";
import {
  SITE_CONTACT,
  SITE_DESCRIPTION,
  SITE_LOGO,
  SITE_NAME,
  SITE_SOCIAL,
  SITE_URL,
  absoluteUrl,
  toDescription,
} from "@/lib/site";

const STORE_DATA_QUERY = `
  fragment JsonLdProduct on Product {
    id
    handle
    title
    description
    vendor
    availableForSale
    featuredImage { url altText }
    priceRange { minVariantPrice { amount currencyCode } }
  }
  query StoreJsonLd {
    pin: product(handle: "soft-enamel-pins") { ...JsonLdProduct }
    patch: product(handle: "leather-patch") { ...JsonLdProduct }
    products(first: 12, query: "tag:bestseller -tag:addon") { nodes { ...JsonLdProduct } }
    faqPage: page(handle: "faqs") { body }
  }
`;

type JsonLdProduct = {
  id: string;
  handle: string;
  title: string;
  description: string;
  vendor: string;
  availableForSale: boolean;
  featuredImage: { url: string; altText: string | null } | null;
  priceRange: { minVariantPrice: { amount: string; currencyCode: string } };
};

type StoreData = {
  pin: JsonLdProduct | null;
  patch: JsonLdProduct | null;
  products: { nodes: JsonLdProduct[] };
  faqPage: { body: string } | null;
};

async function getStoreData(): Promise<StoreData | null> {
  "use cache";
  cacheLife("hours");
  try {
    const res = await fetch(
      `https://${storefrontConfig.storeDomain}/api/2026-10/graphql.json`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(storefrontConfig.publicStorefrontToken
            ? { "X-Shopify-Storefront-Access-Token": storefrontConfig.publicStorefrontToken }
            : {}),
        },
        body: JSON.stringify({ query: STORE_DATA_QUERY }),
      },
    );
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: StoreData };
    return json.data ?? null;
  } catch {
    return null;
  }
}

/**
 * Site-wide structured data rendered in <head>. The page body streams in after a large
 * RSC payload, so crawlers that only read the start of the HTML would otherwise miss it.
 */
export async function StoreJsonLd() {
  const data = await getStoreData();

  const products = [data?.pin, data?.patch, ...(data?.products.nodes ?? [])].filter(
    (p, i, all): p is JsonLdProduct =>
      !!p && !p.handle.startsWith("addon-") && all.findIndex((o) => o?.id === p.id) === i,
  );
  const faqs = parseFaqSections(data?.faqPage?.body ?? "");

  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Organization",
            "@id": `${SITE_URL}/#organization`,
            name: SITE_NAME,
            url: SITE_URL,
            logo: absoluteUrl(SITE_LOGO),
            description: SITE_DESCRIPTION,
            email: SITE_CONTACT.email,
            telephone: SITE_CONTACT.telephone,
            sameAs: Object.values(SITE_SOCIAL),
            address: {
              "@type": "PostalAddress",
              streetAddress: SITE_CONTACT.streetAddress,
              addressLocality: SITE_CONTACT.addressLocality,
              addressRegion: SITE_CONTACT.addressRegion,
              postalCode: SITE_CONTACT.postalCode,
              addressCountry: SITE_CONTACT.addressCountry,
            },
            contactPoint: {
              "@type": "ContactPoint",
              contactType: "customer service",
              email: SITE_CONTACT.email,
              telephone: SITE_CONTACT.telephone,
              areaServed: "US",
            },
          },
          {
            "@type": "WebSite",
            "@id": `${SITE_URL}/#website`,
            name: SITE_NAME,
            url: SITE_URL,
            inLanguage: "en",
            publisher: { "@id": `${SITE_URL}/#organization` },
            potentialAction: {
              "@type": "SearchAction",
              target: {
                "@type": "EntryPoint",
                urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
              },
              "query-input": "required name=search_term_string",
            },
          },
          ...(products.length > 0
            ? [
                {
                  "@type": "ItemList",
                  "@id": `${SITE_URL}/#best-sellers`,
                  name: "Best Sellers",
                  itemListElement: products.map((p, i) => {
                    const url = `${SITE_URL}/products/${p.handle}`;
                    return {
                      "@type": "ListItem",
                      position: i + 1,
                      url,
                      item: {
                        "@type": "Product",
                        "@id": `${url}#product`,
                        name: p.title,
                        url,
                        description: toDescription(p.description, 300) || undefined,
                        image: p.featuredImage
                          ? {
                              "@type": "ImageObject",
                              url: p.featuredImage.url,
                              caption: p.featuredImage.altText || `Custom ${p.title} by ${SITE_NAME}`,
                            }
                          : undefined,
                        brand: { "@type": "Brand", name: p.vendor || SITE_NAME },
                        offers: {
                          "@type": "Offer",
                          url,
                          price: p.priceRange.minVariantPrice.amount,
                          priceCurrency: p.priceRange.minVariantPrice.currencyCode,
                          availability: p.availableForSale
                            ? "https://schema.org/InStock"
                            : "https://schema.org/OutOfStock",
                          itemCondition: "https://schema.org/NewCondition",
                          seller: { "@id": `${SITE_URL}/#organization` },
                        },
                      },
                    };
                  }),
                },
              ]
            : []),
          ...(faqs.length > 0
            ? [
                {
                  "@type": "FAQPage",
                  "@id": `${SITE_URL}/pages/faqs#faq`,
                  url: `${SITE_URL}/pages/faqs`,
                  mainEntity: faqs.map((item) => ({
                    "@type": "Question",
                    name: item.q,
                    acceptedAnswer: { "@type": "Answer", text: toDescription(item.aHtml, 1000) },
                  })),
                },
              ]
            : []),
        ],
      }}
    />
  );
}
