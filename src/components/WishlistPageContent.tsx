"use client";

import { useLocale } from "@shopify/hydrogen/react";
import Link from "next/link";

import { useWishlist } from "@/lib/wishlist";

export function WishlistPageContent() {
  const locale = useLocale();
  const isAr = locale.language === "AR";
  const prefix = locale.pathPrefix;
  const href = (p: string) => (p === "/" ? prefix || "/" : `${prefix}${p}`);

  const { items, remove, clear } = useWishlist();

  const formatMoney = (amount: number) =>
    new Intl.NumberFormat(isAr ? "ar-US" : "en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-5">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-[#222222]">
            {isAr ? "قائمة المفضلة" : "My Wishlist"}
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            {isAr
              ? `${items.length} منتج محفوظ`
              : `${items.length} ${items.length === 1 ? "item" : "items"} saved`}
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={clear}
            className="cursor-pointer rounded-lg border border-zinc-300 px-4 py-2 text-xs font-semibold text-zinc-700 transition hover:border-zinc-900 hover:text-zinc-950"
          >
            {isAr ? "مسح الكل" : "Clear Wishlist"}
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="py-20 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#DFF6FD] text-[#117C9B]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              className="h-8 w-8"
              aria-hidden="true"
            >
              <path
                d="M12 20.5s-7-4.5-9-8.8C1.4 8.3 3.3 5 6.8 5c2 0 3.6 1 5.2 2.8C13.6 6 15.2 5 17.2 5c3.5 0 5.4 3.3 3.8 6.7-2 4.3-9 8.8-9 8.8Z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h2 className="mt-5 text-xl font-semibold text-[#222222]">
            {isAr ? "قائمة المفضلة فارغة" : "Your wishlist is empty"}
          </h2>
          <p className="mt-2 text-sm text-zinc-500">
            {isAr
              ? "اضغط على أيقونة القلب على أي منتج لحفظه هنا."
              : "Tap the heart icon on any product to save it here for later."}
          </p>
          <Link
            href={href("/collections/pins")}
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#35C5EF] px-7 py-3 text-sm font-bold text-[#111111] transition hover:bg-[#22b3de]"
          >
            {isAr ? "تصفح الدبابيس" : "Explore Pins"}
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="group flex flex-col items-center text-center"
            >
              <div className="relative flex aspect-[1/1.02] w-full flex-col items-center justify-end overflow-hidden rounded-[18px] bg-[#DFF6FD] px-5 pb-5 pt-4 transition duration-300 group-hover:shadow-md">
                <button
                  type="button"
                  onClick={() => remove(item.id)}
                  aria-label={
                    isAr ? `إزالة ${item.title}` : `Remove ${item.title}`
                  }
                  title={isAr ? "إزالة من المفضلة" : "Remove from wishlist"}
                  className="absolute end-3 top-3 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/95 text-sm text-zinc-600 shadow-xs transition hover:bg-red-500 hover:text-white"
                >
                  ✕
                </button>

                <Link
                  href={href(item.href)}
                  className="flex w-full flex-1 items-center justify-center overflow-hidden"
                >
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-48 w-[82%] object-contain transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <span className="text-sm font-semibold text-[#117C9B]">
                      Mini-Merch
                    </span>
                  )}
                </Link>

                <Link
                  href={href(item.href)}
                  className="relative z-10 -mt-2 inline-flex items-center justify-center rounded-xl bg-white px-8 py-2.5 text-[14px] font-semibold text-[#111111] shadow-[0_2px_10px_rgba(0,0,0,0.06)] transition hover:bg-[#35C5EF] hover:text-white"
                >
                  {isAr ? "تسوق الآن" : "Shop Now"}
                </Link>
              </div>

              <Link href={href(item.href)}>
                <h2 className="mt-3 text-[15px] font-semibold text-[#222222] transition group-hover:text-[#117C9B]">
                  {item.title}
                </h2>
              </Link>
              {typeof item.price === "number" && (
                <p className="mt-0.5 text-sm font-medium text-zinc-600">
                  {formatMoney(item.price)}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
