"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { useCartActions } from "@/lib/cart";
import { openCartDrawer } from "@/lib/cart-drawer";
import { shopifyImageUrl } from "@/lib/image";
import { useWishlist } from "@/lib/wishlist";

export interface CollectionCardItem {
  id: string;
  title: string;
  href: string;
  image: string;
  gallery?: string[];
  price: number;
  compareAtPrice?: number;
  onSale?: boolean;
  description?: string;
  sizes?: string[];
  vendor?: string;
  sku?: string;
  availableForSale?: boolean;
  defaultVariantId?: string;
}

type ViewMode = "grid" | "list";
type SortOption =
  | "default"
  | "title-asc"
  | "title-desc"
  | "price-asc"
  | "price-desc";

interface CollectionProductGridProps {
  items: CollectionCardItem[];
  isAr: boolean;
  pathPrefix: string;
}

export function CollectionProductGrid({
  items,
  isAr,
  pathPrefix,
}: CollectionProductGridProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [sortBy, setSortBy] = useState<SortOption>("default");
  const [quickViewItem, setQuickViewItem] =
    useState<CollectionCardItem | null>(null);
  const [qvImageIdx, setQvImageIdx] = useState(0);
  const [qvSize, setQvSize] = useState('1.25"');
  const [qvQty, setQvQty] = useState(50);
  const [qvAdding, setQvAdding] = useState(false);
  const { refresh } = useCartActions();
  const wishlist = useWishlist();

  const openQuickView = (item: CollectionCardItem) => {
    setQuickViewItem(item);
    setQvImageIdx(0);
    setQvSize(item.sizes?.[1] ?? item.sizes?.[0] ?? '1.25"');
    setQvQty(50);
  };

  const handleQuickViewAddToCart = async () => {
    if (!quickViewItem) return;
    if (!quickViewItem.defaultVariantId) {
      window.location.href = href(quickViewItem.href);
      return;
    }
    setQvAdding(true);
    try {
      const res = await fetch(`${pathPrefix}/api/cart`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify({
          intent: "add",
          lines: [
            {
              merchandiseId: quickViewItem.defaultVariantId,
              quantity: Math.max(1, qvQty),
              attributes: [{ key: "Size", value: qvSize }],
            },
          ],
        }),
      });
      if (res.ok) {
        refresh();
        setQuickViewItem(null);
        openCartDrawer();
      }
    } finally {
      setQvAdding(false);
    }
  };

  const href = (p: string) =>
    p === "/" ? pathPrefix || "/" : `${pathPrefix}${p}`;

  const formatMoney = (amount: number) =>
    new Intl.NumberFormat(isAr ? "ar-US" : "en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);

  const sortedItems = useMemo(() => {
    const copy = [...items];
    switch (sortBy) {
      case "title-asc":
        return copy.sort((a, b) => a.title.localeCompare(b.title));
      case "title-desc":
        return copy.sort((a, b) => b.title.localeCompare(a.title));
      case "price-asc":
        return copy.sort((a, b) => a.price - b.price);
      case "price-desc":
        return copy.sort((a, b) => b.price - a.price);
      default:
        return copy;
    }
  }, [items, sortBy]);

  if (items.length === 0) {
    return (
      <p className="py-12 text-center text-sm text-zinc-500">
        {isAr
          ? "لا توجد منتجات في هذه المجموعة حالياً."
          : "No products found in this collection yet."}
      </p>
    );
  }

  return (
    <>
      {/* Top Toolbar: ChangeView (Grid / List) on left + Default Sorting dropdown on right */}
      <div className="mb-8 flex items-center justify-between gap-4">
        <div
          className="inline-flex items-center gap-2.5"
          role="group"
          aria-label={isAr ? "تغيير العرض" : "Change view"}
        >
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            aria-label={isAr ? "عرض الشبكة" : "Grid view"}
            aria-pressed={viewMode === "grid"}
            className={`cursor-pointer rounded p-1 transition ${
              viewMode === "grid"
                ? "text-[#222222]"
                : "text-zinc-300 hover:text-zinc-500"
            }`}
          >
            {/* 3x3 Grid Icon */}
            <svg
              viewBox="0 0 16 16"
              fill="currentColor"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <rect x="1" y="1" width="3.5" height="3.5" rx="0.5" />
              <rect x="6.25" y="1" width="3.5" height="3.5" rx="0.5" />
              <rect x="11.5" y="1" width="3.5" height="3.5" rx="0.5" />
              <rect x="1" y="6.25" width="3.5" height="3.5" rx="0.5" />
              <rect x="6.25" y="6.25" width="3.5" height="3.5" rx="0.5" />
              <rect x="11.5" y="6.25" width="3.5" height="3.5" rx="0.5" />
              <rect x="1" y="11.5" width="3.5" height="3.5" rx="0.5" />
              <rect x="6.25" y="11.5" width="3.5" height="3.5" rx="0.5" />
              <rect x="11.5" y="11.5" width="3.5" height="3.5" rx="0.5" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => setViewMode("list")}
            aria-label={isAr ? "عرض القائمة" : "List view"}
            aria-pressed={viewMode === "list"}
            className={`cursor-pointer rounded p-1 transition ${
              viewMode === "list"
                ? "text-[#222222]"
                : "text-zinc-300 hover:text-zinc-500"
            }`}
          >
            {/* List Icon */}
            <svg
              viewBox="0 0 16 16"
              fill="currentColor"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <rect x="1" y="2" width="2.5" height="2.5" rx="0.5" />
              <rect x="5" y="2.25" width="10" height="2" rx="0.5" />
              <rect x="1" y="6.75" width="2.5" height="2.5" rx="0.5" />
              <rect x="5" y="7" width="10" height="2" rx="0.5" />
              <rect x="1" y="11.5" width="2.5" height="2.5" rx="0.5" />
              <rect x="5" y="11.75" width="10" height="2" rx="0.5" />
            </svg>
          </button>
        </div>

        {/* Default Sorting Dropdown */}
        <div className="relative inline-flex items-center">
          <label htmlFor="collection-sort" className="sr-only">
            {isAr ? "ترتيب حسب" : "Sort by"}
          </label>
          <select
            id="collection-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="cursor-pointer appearance-none rounded bg-transparent pe-7 ps-2 py-1 text-[13.5px] font-medium text-[#333333] outline-none transition hover:text-[#111111] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#117C9B]"
          >
            <option value="default">
              {isAr ? "الترتيب الافتراضي" : "Default sorting"}
            </option>
            <option value="title-asc">
              {isAr ? "الاسم: أ - ي" : "Alphabetically, A-Z"}
            </option>
            <option value="title-desc">
              {isAr ? "الاسم: ي - أ" : "Alphabetically, Z-A"}
            </option>
            <option value="price-asc">
              {isAr ? "السعر: من الأقل للأعلى" : "Price, low to high"}
            </option>
            <option value="price-desc">
              {isAr ? "السعر: من الأعلى للأقل" : "Price, high to low"}
            </option>
          </select>
          <svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            className="pointer-events-none absolute end-1 h-3.5 w-3.5 text-zinc-500"
            aria-hidden="true"
          >
            <path
              d="m6 8 4 4 4-4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      {/* GRID VIEW */}
      {viewMode === "grid" ? (
        <div className="grid grid-cols-1 gap-x-9 gap-y-11 sm:grid-cols-2 lg:grid-cols-3">
          {sortedItems.map((card) => (
            <div
              key={card.id}
              className="group flex flex-col items-center text-center"
            >
              {/* Soft ice-blue rounded card container */}
              <div className="relative flex aspect-[1/1.05] w-full flex-col items-center justify-end overflow-hidden rounded-[18px] bg-[#DFF6FD] px-5 pb-5 pt-4 transition duration-300 group-hover:shadow-md">
                {/* Vertical Cyan SALE Ribbon (matches live Soft Enamel Pin) */}
                {card.onSale && (
                  <span
                    className="pointer-events-none absolute end-3.5 top-0 z-10 flex h-12 w-6 items-start justify-center bg-[#35C5EF] pt-1.5 text-[10px] font-bold tracking-wider text-[#0b3a4a]"
                    style={{
                      clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 84%, 0 100%)",
                    }}
                  >
                    <span className="[writing-mode:vertical-rl]">
                      {isAr ? "خصم" : "SALE"}
                    </span>
                  </span>
                )}

                {/* Quick View & Wishlist Buttons (top-left on card) */}
                <div className="absolute start-3 top-3 z-10 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => openQuickView(card)}
                    aria-label={
                      isAr
                        ? `معاينة سريعة: ${card.title}`
                        : `Quick view ${card.title}`
                    }
                    title={isAr ? "معاينة سريعة" : "Quick View"}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/95 text-[#222222] opacity-0 shadow-sm transition duration-200 hover:bg-[#35C5EF] hover:text-white group-hover:opacity-100 focus:opacity-100"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.8}
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <path
                        d="M2.25 12s3.75-7.5 9.75-7.5S21.75 12 21.75 12s-3.75 7.5-9.75 7.5S2.25 12 2.25 12Z"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      wishlist.toggle({
                        id: card.id,
                        title: card.title,
                        href: card.href,
                        image: card.image,
                        price: card.price,
                      })
                    }
                    aria-label={
                      wishlist.isSaved(card.id)
                        ? isAr
                          ? `إزالة من المفضلة: ${card.title}`
                          : `Remove ${card.title} from wishlist`
                        : isAr
                          ? `أضف إلى المفضلة: ${card.title}`
                          : `Add ${card.title} to wishlist`
                    }
                    title={
                      wishlist.isSaved(card.id)
                        ? isAr
                          ? "محفوظ في المفضلة"
                          : "Saved in Wishlist"
                        : isAr
                          ? "أضف إلى المفضلة"
                          : "Add to Wishlist"
                    }
                    className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/95 shadow-sm transition duration-200 hover:scale-105 ${
                      wishlist.isSaved(card.id)
                        ? "text-red-500 opacity-100"
                        : "text-[#222222] opacity-0 hover:text-red-500 group-hover:opacity-100 focus:opacity-100"
                    }`}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill={wishlist.isSaved(card.id) ? "currentColor" : "none"}
                      stroke="currentColor"
                      strokeWidth={1.8}
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <path
                        d="M12 20.5s-7-4.5-9-8.8C1.4 8.3 3.3 5 6.8 5c2 0 3.6 1 5.2 2.8C13.6 6 15.2 5 17.2 5c3.5 0 5.4 3.3 3.8 6.7-2 4.3-9 8.8-9 8.8Z"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </div>

                {/* Larger Centered Product Image */}
                <Link
                  href={href(card.href)}
                  className="flex w-full flex-1 items-center justify-center overflow-hidden"
                >
                  {card.image ? (
                    <img
                      src={shopifyImageUrl(card.image, { width: 600 })}
                      alt={card.title}
                      decoding="async"
                      className="h-52 w-[84%] object-contain transition duration-300 group-hover:scale-105 sm:h-56"
                    />
                  ) : (
                    <span className="text-sm font-semibold text-[#117C9B]">
                      Mini-Merch
                    </span>
                  )}
                </Link>

                {/* White pill Shop Now button */}
                <Link
                  href={href(card.href)}
                  className="relative z-10 -mt-2 inline-flex items-center justify-center rounded-xl bg-white px-8 py-2.5 text-[14px] font-semibold text-[#111111] shadow-[0_2px_10px_rgba(0,0,0,0.06)] transition duration-200 hover:bg-[#35C5EF] hover:text-white"
                >
                  {isAr ? "تسوق الآن" : "Shop Now"}
                </Link>
              </div>

              {/* Compact Product Title underneath */}
              <Link href={href(card.href)}>
                <h2 className="mt-3 text-[14.5px] font-semibold text-[#222222] transition group-hover:text-[#117C9B]">
                  {card.title}
                </h2>
              </Link>
            </div>
          ))}
        </div>
      ) : (
        /* LIST VIEW */
        <div className="flex flex-col gap-6">
          {sortedItems.map((card) => (
            <div
              key={card.id}
              className="group flex flex-col items-center gap-6 rounded-2xl border border-zinc-200/80 bg-white p-5 transition hover:border-[#35C5EF]/60 hover:shadow-sm sm:flex-row sm:items-center"
            >
              <div className="relative flex h-44 w-full shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#DFF6FD] p-4 sm:w-52">
                {card.onSale && (
                  <span
                    className="pointer-events-none absolute end-3 top-0 z-10 flex h-11 w-5 items-start justify-center bg-[#35C5EF] pt-1 text-[9px] font-bold tracking-wider text-[#0b3a4a]"
                    style={{
                      clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 84%, 0 100%)",
                    }}
                  >
                    <span className="[writing-mode:vertical-rl]">
                      {isAr ? "خصم" : "SALE"}
                    </span>
                  </span>
                )}
                <Link
                  href={href(card.href)}
                  className="flex h-full w-full items-center justify-center"
                >
                  <img
                    src={shopifyImageUrl(card.image, { width: 400 })}
                    alt={card.title}
                    decoding="async"
                    className="max-h-36 w-auto object-contain transition duration-300 group-hover:scale-105"
                  />
                </Link>
              </div>

              <div className="flex flex-1 flex-col text-center sm:text-start">
                <Link href={href(card.href)}>
                  <h2 className="text-lg font-semibold text-[#222222] transition hover:text-[#117C9B]">
                    {card.title}
                  </h2>
                </Link>
                <div className="mt-1.5 flex items-center justify-center gap-2 text-sm font-bold text-[#111111] sm:justify-start">
                  <span>{formatMoney(card.price)}</span>
                  {card.compareAtPrice && card.compareAtPrice > card.price && (
                    <span className="text-xs font-normal text-zinc-400 line-through">
                      {formatMoney(card.compareAtPrice)}
                    </span>
                  )}
                </div>
                {card.description && (
                  <p className="mt-2 line-clamp-2 text-sm text-zinc-600">
                    {card.description}
                  </p>
                )}
                <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                  <Link
                    href={href(card.href)}
                    className="inline-flex items-center justify-center rounded-xl bg-[#35C5EF] px-6 py-2.5 text-sm font-semibold text-[#111111] transition hover:bg-[#23b2dc]"
                  >
                    {isAr ? "تسوق الآن" : "Shop Now"}
                  </Link>
                  <button
                    type="button"
                    onClick={() => openQuickView(card)}
                    className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-zinc-300 bg-white px-5 py-2.5 text-sm font-medium text-[#222222] transition hover:border-[#222222]"
                  >
                    {isAr ? "معاينة سريعة" : "Quick View"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* QUICK VIEW MODAL (Matches live mini-merch.com Quick View popup) */}
      {quickViewItem && (() => {
        const gallery =
          quickViewItem.gallery && quickViewItem.gallery.length > 0
            ? quickViewItem.gallery
            : [quickViewItem.image];
        const activeImg = gallery[qvImageIdx] ?? quickViewItem.image;
        const sizes = quickViewItem.sizes ?? [
          '1"',
          '1.25"',
          '1.5"',
          '2"',
          '2.5"',
          '3"',
          '4"',
          '5"',
          '0.75"',
        ];

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
            role="dialog"
            aria-modal="true"
            aria-label={quickViewItem.title}
            onClick={() => setQuickViewItem(null)}
          >
            <div
              className="relative grid max-h-[92vh] w-full max-w-4xl overflow-y-auto bg-white p-6 shadow-2xl sm:grid-cols-12 sm:gap-8 sm:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Top-right Close (×) */}
              <button
                type="button"
                onClick={() => setQuickViewItem(null)}
                aria-label={isAr ? "إغلاق" : "Close"}
                className="absolute end-4 top-4 z-10 flex h-8 w-8 cursor-pointer items-center justify-center text-xl text-zinc-600 transition hover:text-zinc-950"
              >
                ✕
              </button>

              {/* Left Column: Ice-Blue Image Box + Thumbnails */}
              <div className="sm:col-span-5">
                <div className="flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-[#DFF6FD] p-6">
                  <img
                    src={shopifyImageUrl(activeImg, { width: 800 })}
                    alt={quickViewItem.title}
                    className="max-h-64 w-auto object-contain"
                  />
                </div>

                {gallery.length > 1 && (
                  <div className="mt-4 flex items-center gap-3 overflow-x-auto pb-1">
                    {gallery.map((thumb, idx) => (
                      <button
                        key={`${thumb}-${idx}`}
                        type="button"
                        onClick={() => setQvImageIdx(idx)}
                        className={`flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border p-1.5 transition ${
                          idx === qvImageIdx
                            ? "border-[#35C5EF] bg-[#DFF6FD]/40"
                            : "border-transparent hover:border-zinc-300"
                        }`}
                      >
                        <img
                          src={shopifyImageUrl(thumb, { width: 200 })}
                          alt={`${quickViewItem.title} ${idx + 1}`}
                          className="h-full w-full object-contain"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Column: Title, Description, Size Radios, Price, Qty + Add to Cart, Meta */}
              <div className="mt-6 flex flex-col sm:col-span-7 sm:mt-0">
                <Link
                  href={href(quickViewItem.href)}
                  onClick={() => setQuickViewItem(null)}
                  className="text-2xl font-normal text-[#222222] transition hover:text-[#117C9B]"
                >
                  {quickViewItem.title}
                </Link>

                {quickViewItem.description && (
                  <p className="mt-3 text-[13.5px] leading-6 text-[#444444]">
                    {quickViewItem.description}
                  </p>
                )}

                {/* Size Selector with circular cyan-check radios */}
                <div className="mt-6">
                  <p className="text-[14px] text-[#222222]">
                    <span className="font-semibold">
                      {isAr ? "المقاس:" : "Size:"}
                    </span>{" "}
                    <span>{qvSize}</span>
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2.5">
                    {sizes.map((size) => {
                      const selected = size === qvSize;
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setQvSize(size)}
                          className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-[#333333]"
                        >
                          <span
                            className={`flex h-4.5 w-4.5 items-center justify-center rounded-full border transition ${
                              selected
                                ? "border-[#35C5EF] bg-[#35C5EF] text-white"
                                : "border-zinc-400 bg-white"
                            }`}
                          >
                            {selected && (
                              <svg
                                viewBox="0 0 12 12"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={2.2}
                                className="h-2.5 w-2.5"
                                aria-hidden="true"
                              >
                                <path
                                  d="m2.5 6.2 2.2 2.2 4.8-4.8"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            )}
                          </span>
                          <span>{size}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Right-aligned Price */}
                <div className="mt-6 flex items-baseline justify-end gap-2">
                  <span className="text-[17px] font-medium text-[#222222]">
                    {formatMoney(quickViewItem.price)}
                  </span>
                  {quickViewItem.compareAtPrice &&
                    quickViewItem.compareAtPrice > quickViewItem.price && (
                      <span className="text-xs text-zinc-400 line-through">
                        {formatMoney(quickViewItem.compareAtPrice)}
                      </span>
                    )}
                </div>

                {/* Quantity Stepper + Black Add to Cart Button */}
                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <div className="inline-flex items-center gap-4 px-2 py-2 text-[15px] text-[#222222]">
                    <button
                      type="button"
                      onClick={() => setQvQty((q) => Math.max(1, q - 1))}
                      aria-label={isAr ? "تقليل الكمية" : "Decrease quantity"}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded text-lg text-zinc-700 hover:bg-zinc-100"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      min={1}
                      value={qvQty}
                      onChange={(e) =>
                        setQvQty(Math.max(1, Number(e.target.value) || 1))
                      }
                      aria-label={isAr ? "الكمية" : "Quantity"}
                      className="w-12 bg-transparent text-center text-[15px] font-medium text-[#222222] outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    />
                    <button
                      type="button"
                      onClick={() => setQvQty((q) => q + 1)}
                      aria-label={isAr ? "زيادة الكمية" : "Increase quantity"}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded text-lg text-zinc-700 hover:bg-zinc-100"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={qvAdding}
                    onClick={handleQuickViewAddToCart}
                    className="inline-flex min-w-[200px] flex-1 cursor-pointer items-center justify-center rounded-xl bg-black px-8 py-3.5 text-[15px] font-bold text-white transition hover:bg-zinc-800 disabled:opacity-60 sm:flex-initial"
                  >
                    {qvAdding
                      ? isAr
                        ? "جاري الإضافة..."
                        : "Adding..."
                      : isAr
                        ? "أضف إلى السلة"
                        : "Add to Cart"}
                  </button>
                </div>

                {/* Metadata: Availability, Vendor, SKU */}
                <div className="mt-7 space-y-2.5 text-[13px] text-zinc-500">
                  <p>
                    <span>{isAr ? "التوفر:" : "Availability:"}</span>{" "}
                    <span className="ms-2 text-[#222222]">
                      {quickViewItem.availableForSale === false
                        ? isAr
                          ? "غير متوفر"
                          : "Out of stock"
                        : isAr
                          ? "متوفر"
                          : "In stock"}
                    </span>
                  </p>
                  <p>
                    <span>{isAr ? "البائع:" : "Vendor:"}</span>{" "}
                    <span className="ms-2 text-[#222222]">
                      {quickViewItem.vendor ?? "miniaturemerchandise"}
                    </span>
                  </p>
                  <p>
                    <span>SKU:</span>{" "}
                    <span className="ms-2 text-[#222222]">
                      {quickViewItem.sku ?? "N/A"}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </>
  );
}
