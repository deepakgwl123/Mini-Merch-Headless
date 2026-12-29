import { describe, expect, test } from "vitest";
import {
  cartLinesDiscountsGenerateRun,
  resolveTiers,
  tierUnitPrice,
} from "../src/cart_lines_discounts_generate_run.js";

const goldVariant = "gid://shopify/ProductVariant/48468118667353";
const goldTiers = [
  { minQty: 50, discountPercent: 0, unitPrice: 4.75, label: "50" },
  { minQty: 100, discountPercent: 17, unitPrice: 3.95, label: "100" },
  { minQty: 1500, discountPercent: 44, unitPrice: 2.68, label: "1500" },
  { minQty: 2500, discountPercent: 53, unitPrice: 2.25, label: "2500" },
];

function line({
  id = "gid://shopify/CartLine/1",
  quantity,
  unit,
  variantId = goldVariant,
  variantBreaks = JSON.stringify(goldTiers),
  productBreaks = null,
  legacyBreaks = null,
}) {
  return {
    id,
    quantity,
    cost: {
      amountPerQuantity: { amount: unit.toFixed(2) },
      subtotalAmount: { amount: (unit * quantity).toFixed(2) },
    },
    merchandise: {
      __typename: "ProductVariant",
      id: variantId,
      quantityBreaks: variantBreaks ? { value: variantBreaks } : null,
      product: {
        quantityBreaks: productBreaks ? { value: productBreaks } : null,
        variantQuantityBreaks: legacyBreaks ? { value: legacyBreaks } : null,
      },
    },
  };
}

describe("quantity break checkout pricing", () => {
  test("discounts Soft Enamel Gold qty 1500 from $4.75 to $2.68", () => {
    const result = cartLinesDiscountsGenerateRun({
      cart: { lines: [line({ quantity: 1500, unit: 4.75 })] },
      discount: { discountClasses: ["PRODUCT"] },
    });

    expect(result.operations).toEqual([
      {
        productDiscountsAdd: {
          candidates: [
            {
              message: "Quantity price",
              targets: [{ cartLine: { id: "gid://shopify/CartLine/1" } }],
              value: {
                fixedAmount: { amount: 3105, appliesToEachItem: false },
              },
            },
          ],
          selectionStrategy: "ALL",
        },
      },
    ]);
  });

  test("discounts qty 2500 to the $2.25 tier", () => {
    const result = cartLinesDiscountsGenerateRun({
      cart: { lines: [line({ quantity: 2500, unit: 4.75 })] },
      discount: { discountClasses: ["PRODUCT"] },
    });
    const amount =
      result.operations[0].productDiscountsAdd.candidates[0].value.fixedAmount
        .amount;
    expect(amount).toBe(6250);
    expect(4.75 * 2500 - amount).toBe(5625);
  });

  test("leaves the first tier and add-on lines unchanged", () => {
    const result = cartLinesDiscountsGenerateRun({
      cart: {
        lines: [
          line({ id: "gid://shopify/CartLine/pin", quantity: 50, unit: 4.75 }),
          line({
            id: "gid://shopify/CartLine/addon",
            quantity: 1,
            unit: 0.5,
            variantId: "gid://shopify/ProductVariant/addon",
            variantBreaks: null,
          }),
        ],
      },
      discount: { discountClasses: ["PRODUCT"] },
    });
    expect(result.operations).toEqual([]);
  });

  test("reads packed product tiers when the variant copy is missing", () => {
    const packed = JSON.stringify({
      tiers: [],
      variants: { [goldVariant]: goldTiers },
    });
    expect(resolveTiers(null, packed, null, goldVariant)).toEqual(
      [...goldTiers].sort((a, b) => a.minQty - b.minQty),
    );
    expect(tierUnitPrice(1500, 4.75, goldTiers)).toBe(2.68);
  });

  test("uses the product metafield when both copies are present", () => {
    const updated = goldTiers.map((tier) =>
      tier.minQty === 1500 ? { ...tier, unitPrice: 2.5 } : tier,
    );
    const packed = JSON.stringify({ tiers: [], variants: { [goldVariant]: updated } });
    expect(tierUnitPrice(1500, 4.75, resolveTiers(JSON.stringify(goldTiers), packed, null, goldVariant))).toBe(2.5);
  });
});
