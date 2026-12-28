"use client";

import Link from "next/link";
import { useState } from "react";

import { shopifyImageUrl } from "@/lib/image";

const RELATED_ITEMS = [
  {
    title: "Leather Patch",
    image:
      "https://cdn.shopify.com/s/files/1/0661/6468/7082/products/10Acopy.png?v=1667213153",
    path: "/products/leather-patch",
  },
  {
    title: "Soft Enamel Pin",
    image:
      "https://cdn.shopify.com/s/files/1/0661/6468/7082/products/CopyofPIC14Resized.png?v=1666651533",
    path: "/products/soft-enamel-pins",
  },
  {
    title: "Gold Plated Pin",
    image:
      "https://cdn.shopify.com/s/files/1/0661/6468/7082/products/Gold_plated_pin_v1.png?v=1666651161",
    path: "/products/soft-enamel-pins",
  },
  {
    title: "Silver Plated Pin",
    image:
      "https://cdn.shopify.com/s/files/1/0661/6468/7082/products/IMG_5342copy.png?v=1666640431",
    path: "/products/soft-enamel-pins",
  },
  {
    title: "Custom Patches",
    image:
      "https://cdn.shopify.com/s/files/1/0661/6468/7082/files/Patch_Leather1_Google.png?v=1761839484",
    path: "/products/leather-patch",
  },
];

export function YouMightAlsoLikeSlider({
  prefix,
  isAr,
}: {
  prefix: string;
  isAr: boolean;
}) {
  const [startIndex, setStartIndex] = useState(0);
  const total = RELATED_ITEMS.length;

  const visibleItems = [
    RELATED_ITEMS[startIndex % total],
    RELATED_ITEMS[(startIndex + 1) % total],
    RELATED_ITEMS[(startIndex + 2) % total],
  ];

  const handlePrev = () =>
    setStartIndex((prev) => (prev - 1 + total) % total);
  const handleNext = () =>
    setStartIndex((prev) => (prev + 1) % total);

  return (
    <section className="mt-20">
      <h2 className="text-center text-3xl font-bold tracking-tight text-[#222222] sm:text-4xl">
        {isAr ? "قد يعجبك أيضاً" : "You Might also Like"}
      </h2>

      <div className="relative mt-10">
        {/* Prev Arrow */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous recommendations"
          className="absolute -start-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-zinc-700/80 text-lg font-bold text-white shadow-md transition hover:bg-[#222222]"
        >
          ‹
        </button>

        <div className="grid gap-6 sm:grid-cols-3">
          {visibleItems.map((item) => (
            <Link
              key={item.title}
              href={`${prefix}${item.path}`}
              className="group relative flex aspect-square flex-col items-center justify-center overflow-hidden rounded-2xl bg-[#E1F4FC] p-6 transition hover:shadow-md"
            >
              <img
                src={shopifyImageUrl(item.image, { width: 448 })}
                alt={item.title}
                loading="lazy"
                decoding="async"
                className="h-48 w-48 object-contain transition duration-300 group-hover:scale-105 sm:h-56 sm:w-56"
              />
              <span className="mt-4 inline-flex items-center justify-center rounded-xl bg-white px-8 py-2.5 text-sm font-bold text-[#222222] shadow-sm transition group-hover:bg-[#35C5EF] group-hover:text-white">
                {isAr ? "تسوق الآن" : "Shop Now"}
              </span>
            </Link>
          ))}
        </div>

        {/* Next Arrow */}
        <button
          type="button"
          onClick={handleNext}
          aria-label="Next recommendations"
          className="absolute -end-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-zinc-700/80 text-lg font-bold text-white shadow-md transition hover:bg-[#222222]"
        >
          ›
        </button>
      </div>

      {/* Dots */}
      <div className="mt-6 flex items-center justify-center gap-4">
        {RELATED_ITEMS.map((item, idx) => (
          <button
            key={item.title}
            type="button"
            onClick={() => setStartIndex(idx)}
            aria-label={`Slide ${idx + 1}`}
            className="group -m-2 flex h-6 w-6 items-center justify-center rounded-full"
          >
            <span
              className={`h-2 w-2 rounded-full transition ${
                startIndex === idx
                  ? "bg-[#222222] scale-110"
                  : "bg-zinc-300 group-hover:bg-zinc-400"
              }`}
            />
          </button>
        ))}
      </div>
    </section>
  );
}
