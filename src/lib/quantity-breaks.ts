export interface QuantityBreakTier {
  minQty: number;
  discountPercent: number;
  unitPrice?: number;
  label: string;
}

export function parseQuantityBreaks(
  rawJson?: string | null,
): QuantityBreakTier[] {
  if (!rawJson) return [];
  try {
    const parsed = JSON.parse(rawJson);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (t): t is QuantityBreakTier =>
          typeof t === "object" &&
          t !== null &&
          typeof t.minQty === "number" &&
          typeof t.discountPercent === "number",
      )
      .sort((a, b) => a.minQty - b.minQty);
  } catch {
    return [];
  }
}

export interface TieredLinePricing {
  unitPrice: number;
  lineTotal: number;
  baseUnitPrice: number;
  savings: number;
  activeTier: QuantityBreakTier | null;
}

/**
 * Computes the exact unit price and line total for a given quantity based on
 * the product's `custom.quantity_breaks` tiers.
 *
 * Works identically across PDP, Cart Drawer, and Cart Page.
 */
export function getTieredLinePricing(
  quantity: number,
  baseUnitPrice: number,
  tiers: ReadonlyArray<QuantityBreakTier>,
): TieredLinePricing {
  if (!tiers.length) {
    return {
      unitPrice: baseUnitPrice,
      lineTotal: baseUnitPrice * quantity,
      baseUnitPrice,
      savings: 0,
      activeTier: null,
    };
  }

  const sortedDesc = [...tiers].sort((a, b) => b.minQty - a.minQty);
  const sortedAsc = [...tiers].sort((a, b) => a.minQty - b.minQty);
  const activeTier =
    sortedDesc.find((t) => quantity >= t.minQty) ?? sortedAsc[0] ?? null;

  const firstTierUnitPrice =
    sortedAsc[0]?.unitPrice !== undefined
      ? sortedAsc[0].unitPrice
      : baseUnitPrice;

  const unitPrice =
    activeTier?.unitPrice !== undefined
      ? activeTier.unitPrice
      : baseUnitPrice * (1 - (activeTier?.discountPercent ?? 0) / 100);

  const lineTotal = unitPrice * quantity;
  const savings = Math.max(0, (firstTierUnitPrice - unitPrice) * quantity);

  return {
    unitPrice,
    lineTotal,
    baseUnitPrice: firstTierUnitPrice,
    savings,
    activeTier,
  };
}

export interface CartLinePricingLike {
  quantity: number;
  cost?: {
    totalAmount?: { amount: string; currencyCode: string };
  };
  merchandise?: {
    price?: { amount: string; currencyCode: string };
    product?: {
      quantityBreaks?: { value?: string | null } | null;
    };
  };
}

export function getCartLinePricing(line: CartLinePricingLike): TieredLinePricing {
  const tiers = parseQuantityBreaks(
    line.merchandise?.product?.quantityBreaks?.value,
  );
  const fallbackUnit =
    line.quantity > 0 && line.cost?.totalAmount
      ? Number(line.cost.totalAmount.amount) / line.quantity
      : 0;
  const baseUnitPrice = line.merchandise?.price
    ? Number(line.merchandise.price.amount)
    : fallbackUnit;

  return getTieredLinePricing(line.quantity, baseUnitPrice, tiers);
}

export function getCartTieredSubtotal(
  lines: ReadonlyArray<CartLinePricingLike>,
): { subtotal: number; totalSavings: number } {
  let subtotal = 0;
  let totalSavings = 0;
  for (const line of lines) {
    const pricing = getCartLinePricing(line);
    subtotal += pricing.lineTotal;
    totalSavings += pricing.savings;
  }
  return { subtotal, totalSavings };
}
