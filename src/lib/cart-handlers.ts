import "server-only";

import { createCartServerHandlers, gql } from "@shopify/hydrogen";

const CART_FRAGMENT = gql(`
  fragment CartFragment on Cart {
    lines(first: 250) {
      nodes {
        attributes {
          key
          value
        }
        merchandise {
          ... on ProductVariant {
            availableForSale
            price {
              amount
              currencyCode
            }
            product {
              quantityBreaks: metafield(
                namespace: "custom"
                key: "quantity_breaks"
              ) {
                value
              }
              variantQuantityBreaks: metafield(
                namespace: "custom"
                key: "quantity_breaks_by_variant"
              ) {
                value
              }
            }
          }
        }
      }
    }
  }
`);

export const cartHandlers = createCartServerHandlers({
  fragment: CART_FRAGMENT,
});
