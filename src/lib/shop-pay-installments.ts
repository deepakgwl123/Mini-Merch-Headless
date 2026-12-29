/**
 * Shop Pay Installments copy for the USD amounts this storefront already shows.
 * Limits follow Shopify's US customer rules. Eligibility is confirmed at checkout.
 */
export function shopPayInstallmentPlan(total: number):
  | { payments: 2 | 4; amount: number }
  | { payments: "later" }
  | null {
  if (!Number.isFinite(total) || total < 35 || total > 30000) return null;

  const cents = Math.round(total * 100);
  if (total < 50) {
    return { payments: 2, amount: Math.floor(cents / 2) / 100 };
  }
  if (total < 1000) {
    return { payments: 4, amount: Math.floor(cents / 4) / 100 };
  }
  return { payments: "later" };
}
