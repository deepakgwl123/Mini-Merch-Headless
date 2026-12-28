import "server-only";

import {
  createShopifyRequestContext,
  createStorefrontClient,
} from "@shopify/hydrogen";
import { headers } from "next/headers";
import { cache } from "react";

import { storefrontConfig } from "./config";
import { i18n } from "./i18n";
import { SITE_URL } from "./site";

/**
 * Storefront API client for a fixed locale (`""` or `"/ar"`). Doesn't read request
 * headers, so it can be used inside `"use cache"` functions.
 */
export function createLocaleStorefrontClient(pathPrefix: string) {
  return createStorefrontClient({
    type: "public",
    requestContext: createShopifyRequestContext({
      request: {
        headers: new Headers({ "x-storefront-url": `${SITE_URL}${pathPrefix}/` }),
      },
      i18n,
    }),
    config: {
      storeDomain: storefrontConfig.storeDomain,
      publicStorefrontToken: storefrontConfig.publicStorefrontToken,
    },
  });
}

/**
 * Request-scoped Storefront API client for Server Components.
 * Locale is resolved from the `x-storefront-url` header forwarded by proxy.ts.
 * Reading headers() makes the calling component dynamic (wrap it in <Suspense>).
 */
export const getStorefrontClient = cache(async () => {
  const requestHeaders = await headers();
  const requestContext = createShopifyRequestContext({
    request: { headers: requestHeaders },
    i18n,
  });

  return createStorefrontClient({
    type: "public",
    requestContext,
    config: {
      storeDomain: storefrontConfig.storeDomain,
      publicStorefrontToken: storefrontConfig.publicStorefrontToken,
    },
  });
});
