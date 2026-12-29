export function ExpressCheckoutNote({
  language,
  className = "",
}: {
  language: string;
  className?: string;
}) {
  const isAr = language.toUpperCase() === "AR";
  return (
    <p className={`text-center text-[11px] leading-relaxed text-zinc-500 ${className}`.trim()}>
      {isAr
        ? "دفع سريع: Shop Pay أو Apple Pay أو Google Pay"
        : "Express checkout with Shop Pay, Apple Pay, or Google Pay"}
    </p>
  );
}
