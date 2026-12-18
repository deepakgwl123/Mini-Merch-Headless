import "server-only";

import type { ShopifyScriptsShop } from "@shopify/hydrogen";

/**
 * Server-only storefront configuration.
 *
 * Defaults to the tokenless mock.shop store so the app runs before a real
 * store is connected. Set NEXT_PUBLIC_STORE_DOMAIN (+ token) in `.env.local`
 * to point at the Shopify dev store.
 */
export const storefrontConfig = {
  storeDomain: process.env.NEXT_PUBLIC_STORE_DOMAIN || "mock.shop",
  // `undefined` means tokenless access (mock.shop). Never pass "".
  publicStorefrontToken:
    process.env.NEXT_PUBLIC_STOREFRONT_API_TOKEN || undefined,
};

export const shopifyScriptsShop: ShopifyScriptsShop = {
  shopId: process.env.SHOP_ID || "70470926425",
  storefrontId: process.env.NEXT_PUBLIC_STOREFRONT_ID || "0",
  myshopifyDomain: storefrontConfig.storeDomain,
};
