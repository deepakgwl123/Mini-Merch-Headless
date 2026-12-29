import {
  DiscountClass,
  ProductDiscountSelectionStrategy,
} from "../generated/api";

/**
 * @typedef {import("../generated/api").CartInput} RunInput
 * @typedef {import("../generated/api").CartLinesDiscountsGenerateRunResult} CartLinesDiscountsGenerateRunResult
 */

/**
 * Checkout charges the Shopify variant price. The product page and cart show
 * the quantity-break unit price. This discount lowers each line to that same
 * tier price. Lines without quantity breaks, including add-ons, are unchanged.
 *
 * @param {RunInput} input
 * @returns {CartLinesDiscountsGenerateRunResult}
 */
export function cartLinesDiscountsGenerateRun(input) {
  const hasProductDiscountClass = input.discount.discountClasses.includes(
    DiscountClass.Product,
  );
  if (!hasProductDiscountClass || !input.cart.lines.length) {
    return { operations: [] };
  }

  const candidates = [];
  for (const line of input.cart.lines) {
    const candidate = discountForLine(line);
    if (candidate) candidates.push(candidate);
  }

  if (!candidates.length) return { operations: [] };

  return {
    operations: [
      {
        productDiscountsAdd: {
          candidates,
          selectionStrategy: ProductDiscountSelectionStrategy.All,
        },
      },
    ],
  };
}

/**
 * @param {RunInput["cart"]["lines"][number]} line
 */
function discountForLine(line) {
  if (line.merchandise?.__typename !== "ProductVariant") return null;

  const quantity = Number(line.quantity);
  const baseUnit = Number(line.cost.amountPerQuantity.amount);
  const baseLine = Number(line.cost.subtotalAmount.amount);
  if (!Number.isFinite(quantity) || quantity <= 0) return null;
  if (!Number.isFinite(baseUnit) || !Number.isFinite(baseLine)) return null;

  const tiers = resolveTiers(
    line.merchandise.quantityBreaks?.value,
    line.merchandise.product?.quantityBreaks?.value,
    line.merchandise.product?.variantQuantityBreaks?.value,
    line.merchandise.id,
  );
  if (!tiers.length) return null;

  const tierUnit = tierUnitPrice(quantity, baseUnit, tiers);
  const tierLine = tierUnit * quantity;
  const discount = roundMoney(baseLine - tierLine);
  if (!(discount > 0)) return null;

  return {
    message: "Quantity price",
    targets: [{ cartLine: { id: line.id } }],
    value: {
      fixedAmount: {
        amount: discount,
        appliesToEachItem: false,
      },
    },
  };
}

/**
 * Same tier choice as the cart. The variant copy is only a fallback when the
 * product metafield is too large for the Function to read.
 *
 * @param {string | null | undefined} variantBreaks
 * @param {string | null | undefined} productBreaks
 * @param {string | null | undefined} legacyVariantBreaks
 * @param {string | undefined} variantId
 */
export function resolveTiers(
  variantBreaks,
  productBreaks,
  legacyVariantBreaks,
  variantId,
) {
  // Prefer the same product metafields the cart reads. Soft Enamel's packed
  // table is over the Function 10,000-byte limit, so Shopify returns null and
  // the per-variant copy is used instead.
  const fromProduct = resolveCartTiers(
    productBreaks,
    legacyVariantBreaks,
    variantId,
  );
  if (fromProduct.length) return fromProduct;
  return tiersFrom(parseJson(variantBreaks));
}

/**
 * @param {string | null | undefined} rawProductBreaks
 * @param {string | null | undefined} rawVariantBreaks
 * @param {string | undefined} variantId
 */
export function resolveCartTiers(rawProductBreaks, rawVariantBreaks, variantId) {
  const packed = parseJson(rawProductBreaks);
  const variants =
    packed && typeof packed === "object" && !Array.isArray(packed)
      ? packed.variants
      : undefined;
  const variantTiers = variantId ? tiersFrom(variants?.[variantId]) : [];
  if (variantTiers.length) return variantTiers;

  if (rawVariantBreaks && variantId) {
    const legacy = parseJson(rawVariantBreaks);
    const fromLegacy = tiersFrom(legacy?.[variantId]);
    if (fromLegacy.length) return fromLegacy;
  }

  if (Array.isArray(packed)) return tiersFrom(packed);
  if (packed && typeof packed === "object") return tiersFrom(packed.tiers);
  return [];
}

/**
 * @param {number} quantity
 * @param {number} baseUnitPrice
 * @param {Array<{minQty: number, discountPercent: number, unitPrice?: number}>} tiers
 */
export function tierUnitPrice(quantity, baseUnitPrice, tiers) {
  const sortedDesc = [...tiers].sort((a, b) => b.minQty - a.minQty);
  const sortedAsc = [...tiers].sort((a, b) => a.minQty - b.minQty);
  const activeTier =
    sortedDesc.find((tier) => quantity >= tier.minQty) ?? sortedAsc[0] ?? null;

  if (activeTier?.unitPrice !== undefined && activeTier.unitPrice !== null) {
    return Number(activeTier.unitPrice);
  }
  return baseUnitPrice * (1 - (activeTier?.discountPercent ?? 0) / 100);
}

function parseJson(raw) {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function isTier(value) {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof value.minQty === "number" &&
    typeof value.discountPercent === "number"
  );
}

function tiersFrom(value) {
  if (!Array.isArray(value)) return [];
  return value.filter(isTier).sort((a, b) => a.minQty - b.minQty);
}

function roundMoney(amount) {
  return Math.round(amount * 100) / 100;
}
