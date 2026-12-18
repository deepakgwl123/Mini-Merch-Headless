import "server-only";

import {
  createShopifyRequestContext,
  createStorefrontClient,
} from "@shopify/hydrogen";
import { headers } from "next/headers";
import { cache } from "react";

import { storefrontConfig } from "./config";
import { i18n } from "./i18n";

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
