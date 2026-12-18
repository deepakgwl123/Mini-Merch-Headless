import { defineShopifyI18n } from "@shopify/hydrogen";

/**
 * Storefront locales.
 *  - English (LTR) is the default and is served unprefixed: `/`
 *  - Arabic (RTL) is served under `/ar`
 *
 * Shared by server and client code (serializable definition).
 */
export const i18n = defineShopifyI18n({
  defaultLocale: { language: "EN", country: "US" },
  routing: {
    type: "pathname",
    locales: [{ language: "AR", country: "US", pathSegment: "ar" }],
  },
});
