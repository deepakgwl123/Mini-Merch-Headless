import { shopPayInstallmentPlan } from "@/lib/shop-pay-installments";

export function BuyNowPayLater({
  total,
  formatMoney,
  language,
  className = "",
}: {
  total: number;
  formatMoney: (amount: number) => string;
  language: string;
  className?: string;
}) {
  const plan = shopPayInstallmentPlan(total);
  if (!plan) return null;

  const isAr = language.toUpperCase() === "AR";
  const text =
    plan.payments === "later"
      ? isAr
        ? "اشترِ الآن وادفع لاحقاً مع Shop Pay Installments."
        : "Buy now, pay later with Shop Pay Installments."
      : isAr
        ? `اشترِ الآن وادفع لاحقاً: ${plan.payments} دفعات بدون فوائد بقيمة ${formatMoney(plan.amount)} مع Shop Pay.`
        : `Buy now, pay later: ${plan.payments} interest-free payments of ${formatMoney(plan.amount)} with Shop Pay.`;

  return (
    <p className={`text-xs leading-relaxed text-zinc-600 ${className}`.trim()}>
      {text}
    </p>
  );
}
