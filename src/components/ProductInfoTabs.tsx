"use client";

import { useState } from "react";

interface ProductInfoTabsProps {
  descriptionHtml: string;
  shippingText: string;
  isAr: boolean;
}

const PDP_REVIEWS = [
  {
    author: "The LVAC",
    text: "Ordered some soft enamel pins and was thrilled with the final product. Great price and excellent quality with superb communication and customer service.",
  },
  {
    author: "Michael Vinson",
    text: "Simply put, these double post metal pins are amazing!",
  },
  {
    author: "James Ingrassia",
    text: "Excellent customer service. Pin quality was great. Nice to have two pins on the back rather than 1. Colors bright.",
  },
];

export function ProductInfoTabs({
  descriptionHtml,
  shippingText,
  isAr,
}: ProductInfoTabsProps) {
  const [activeTab, setActiveTab] = useState<"description" | "shipping" | "reviews">(
    "description",
  );

  const tabs = [
    { id: "description" as const, label: isAr ? "الوصف" : "Description" },
    {
      id: "shipping" as const,
      label: isAr ? "الشحن والإرجاع" : "Shipping & Return",
    },
    { id: "reviews" as const, label: isAr ? "التقييمات" : "Reviews" },
  ];

  return (
    <section className="mt-16 border-t border-zinc-200 pt-10">
      {/* Tab Headers */}
      <div
        role="tablist"
        className="flex flex-wrap gap-8 border-b border-zinc-200"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`-mb-px pb-3 text-sm font-semibold transition ${
                isActive
                  ? "border-b-2 border-[#117C9B] text-[#117C9B]"
                  : "text-zinc-600 hover:text-[#222222]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <div className="pt-6 text-start">
        {activeTab === "description" && (
          <div
            className="prose prose-sm max-w-none leading-relaxed text-zinc-700 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:ps-5"
            dangerouslySetInnerHTML={{ __html: descriptionHtml }}
          />
        )}

        {activeTab === "shipping" && (
          <div className="max-w-3xl space-y-3 text-sm leading-relaxed text-zinc-600">
            <p>{shippingText}</p>
            <p>
              {isAr
                ? "نرسل بروفة تصميم رقمية مجانية قبل بدء الإنتاج. يمكنك طلب التعديلات حتى تكون راضياً بنسبة 100%."
                : "A free digital art proof is sent before production begins. You can request unlimited revisions until your design is 100% approved."}
            </p>
          </div>
        )}

        {activeTab === "reviews" && (
          <div className="grid gap-4 md:grid-cols-3">
            {PDP_REVIEWS.map((r) => (
              <article
                key={r.author}
                className="rounded-2xl bg-[#F4F5F7] p-5 text-start"
              >
                <div className="text-xs text-[#F5B400]" aria-label="5 stars">
                  ★★★★★
                </div>
                <p className="mt-2 text-xs leading-relaxed text-zinc-700">
                  “{r.text}”
                </p>
                <p className="mt-3 text-xs font-bold text-[#222222]">
                  {r.author}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
