import { gql } from "@shopify/hydrogen";
import Link from "next/link";

import { shopifyImageUrl } from "@/lib/image";
import { getMessages } from "@/lib/messages";
import { getStorefrontClient } from "@/lib/storefront";

const SEARCH_PRODUCTS_QUERY = gql(`
  query SearchProducts($query: String!, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    products(first: 20, query: $query) {
      nodes {
        id
        handle
        title
        description
        featuredImage {
          url
          altText
        }
        priceRange {
          minVariantPrice {
            amount
            currencyCode
          }
        }
      }
    }
  }
`);

export async function SearchPageContent({ term }: { term: string }) {
  const storefront = await getStorefrontClient();
  const locale = storefront.locale;
  const messages = getMessages(locale.language);
  const prefix = locale.pathPrefix;

  const trimmed = term.trim();
  const sfQuery = trimmed ? `${trimmed} -tag:addon` : "-tag:addon";
  const { data } = await storefront.graphql(SEARCH_PRODUCTS_QUERY, {
    variables: { query: sfQuery },
  });

  const products = (data?.products.nodes ?? []).filter(
    (p) => !p.handle.startsWith("addon-"),
  );

  const formatMoney = (amount: string, currencyCode: string) =>
    new Intl.NumberFormat(locale.language === "AR" ? "ar-US" : "en-US", {
      style: "currency",
      currency: "USD",
    }).format(Number(amount));

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <h1 className="text-3xl font-black tracking-tight text-zinc-950">
        {trimmed
          ? `${messages.search.resultsFor} “${trimmed}”`
          : messages.nav.shopAll}
      </h1>

      {products.length === 0 ? (
        <p className="mt-8 text-sm text-zinc-500">{messages.search.noResults}</p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <Link
              key={product.id}
              href={`${prefix}/products/${product.handle}`}
              className="group flex flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-white transition hover:border-zinc-900 hover:shadow-md"
            >
              <div className="aspect-square overflow-hidden bg-zinc-100 p-4">
                {product.featuredImage ? (
                  <img
                    src={shopifyImageUrl(product.featuredImage.url, { width: 600 })}
                    decoding="async"
                    alt={product.featuredImage.altText ?? product.title}
                    className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sm font-bold text-zinc-400">
                    Mini-Merch
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h2 className="text-base font-bold text-zinc-950 group-hover:text-[#117C9B]">
                  {product.title}
                </h2>
                <p className="mt-1.5 line-clamp-2 flex-1 text-xs text-zinc-600">
                  {product.description}
                </p>
                <p className="mt-4 text-sm font-extrabold text-zinc-950">
                  {formatMoney(
                    product.priceRange.minVariantPrice.amount,
                    product.priceRange.minVariantPrice.currencyCode,
                  )}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
