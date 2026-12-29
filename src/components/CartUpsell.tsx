"use client";

import Link from "next/link";

import { closeCartDrawer } from "@/lib/cart-drawer";
import { shopifyImageUrl } from "@/lib/image";

const UPSELL_ITEMS = [
  {
    handle: "leather-patch",
    title: "Leather Patch",
    titleAr: "رقعة جلدية",
    image:
      "https://cdn.shopify.com/s/files/1/0661/6468/7082/products/10Acopy.png?v=1667213153",
    path: "/products/leather-patch",
  },
  {
    handle: "soft-enamel-pins",
    title: "Soft Enamel Pin",
    titleAr: "دبوس مينا ناعم",
    image:
      "https://cdn.shopify.com/s/files/1/0661/6468/7082/products/CopyofPIC14Resized.png?v=1666651533",
    path: "/products/soft-enamel-pins",
  },
];

export function CartUpsell({
  handlesInCart,
  pathPrefix,
  language,
  className = "border-t border-zinc-200 px-5 py-4",
}: {
  handlesInCart: ReadonlyArray<string | undefined>;
  pathPrefix: string;
  language: string;
  className?: string;
}) {
  const taken = new Set(handlesInCart.filter(Boolean));
  const suggestions = UPSELL_ITEMS.filter((item) => !taken.has(item.handle));
  if (suggestions.length === 0) return null;

  const isAr = language.toUpperCase() === "AR";

  return (
    <section
      className={className}
      aria-label={isAr ? "قد يعجبك أيضاً" : "You might also like"}
    >
      <h3 className="text-sm font-bold text-zinc-900">
        {isAr ? "قد يعجبك أيضاً" : "You might also like"}
      </h3>
      <ul className="mt-3 space-y-3">
        {suggestions.map((item) => (
          <li key={item.handle}>
            <Link
              href={`${pathPrefix}${item.path}`}
              onClick={closeCartDrawer}
              className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-2 transition hover:border-[#35C5EF]"
            >
              <img
                src={shopifyImageUrl(item.image, { width: 128 })}
                alt={isAr ? item.titleAr : item.title}
                width={48}
                height={48}
                loading="lazy"
                decoding="async"
                className="h-12 w-12 rounded-lg bg-[#E3F6FC] object-contain"
              />
              <span className="min-w-0 flex-1 text-sm font-semibold text-zinc-900">
                {isAr ? item.titleAr : item.title}
              </span>
              <span className="text-xs font-bold text-[#117C9B]">
                {isAr ? "عرض" : "View"}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
