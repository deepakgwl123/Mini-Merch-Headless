"use client";

import Link from "next/link";
import { useState } from "react";

import { ClientReviewsSlider } from "./ClientReviewsSlider";

interface ProductInfoTabsProps {
  productHandle?: string;
  descriptionHtml: string;
  shippingText: string;
  isAr: boolean;
}

const SOFT_ENAMEL_LIVE_DESCRIPTION_HTML = `
  <p><strong>Trending Product: Custom Soft Enamel Pins</strong></p>
  <p>Crafted with precision using die struck metal and recessed enamel, these durable pins offer a sleek and professional touch to showcase your business identity.</p>
  <p><strong>Key Features:</strong></p>
  <ol>
    <li><strong>Durable Craftsmanship:</strong> Our soft enamel metal pins are meticulously crafted with die struck molds, ensuring durability that withstands everyday wear and tear.</li>
    <li><strong>Versatile Design Compatibility:</strong> Our raised metal molds complement all designs and logos, allowing your brand to shine with clarity and detail.</li>
    <li><strong>Secure Clutch Options:</strong> Choose from four clutch options to keep your pins securely in place – rubber (included), metal (included), locking, or magnet clutch, offering flexibility to suit your preferences.</li>
    <li><strong>Easy Customization:</strong> Bring your brand to life by uploading your own design during the ordering process. Alternatively, tap into our in-house design team for assistance in turning your ideas into captivating merchandise.</li>
  </ol>
  <p><strong>How to Order:</strong> Select your preferred clutch option. Upload your design or collaborate with our design team for a personalized touch. Complete your order and receive pins within 3-4 weeks.</p>
  <p><strong>Perfect for Any Business:</strong> Whether you're a startup, small business, or established brand, our custom pins provide an affordable yet impactful way to promote your business identity.</p>
  <p><strong>How to Style:</strong> Pin onto your favorite denim jacket, backpack, or hat to instantly elevate your look. Mix and match to create a personalized arrangement that reflects your individuality.</p>
  <p><strong>Ideal for Gifting:</strong> Looking for a unique and thoughtful staff gift or reward? Our Soft Enamel Pins make for the perfect present, adding a touch of flair and personality to any special occasion.</p>
  <p>What is the difference between Soft Enamel and Hard Enamel? <a href="/blogs/news/hard-enamel-vs-soft-enamel">Read our blog post here</a>. Choose quality without compromise. Order your Custom Soft Enamel Pins today.</p>
`;

export function ProductInfoTabs({
  productHandle,
  descriptionHtml,
  isAr,
}: ProductInfoTabsProps) {
  const [activeTab, setActiveTab] = useState<
    "description" | "shipping" | "reviews"
  >("description");

  const tabs = [
    { id: "description" as const, label: isAr ? "الوصف" : "Description" },
    {
      id: "shipping" as const,
      label: isAr ? "الشحن والإرجاع" : "Shipping & Return",
    },
    { id: "reviews" as const, label: isAr ? "التقييمات" : "Reviews" },
  ];

  const resolvedDescriptionHtml =
    productHandle === "soft-enamel-pins" && !isAr
      ? SOFT_ENAMEL_LIVE_DESCRIPTION_HTML
      : descriptionHtml;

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
            className="prose prose-sm max-w-none space-y-3 leading-relaxed text-zinc-700 [&_a]:font-semibold [&_a]:text-[#117C9B] [&_a]:underline [&_ol]:mt-2 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:ps-5 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:ps-5"
            dangerouslySetInnerHTML={{ __html: resolvedDescriptionHtml }}
          />
        )}

        {activeTab === "shipping" && (
          <div className="max-w-3xl space-y-4 text-sm leading-relaxed text-zinc-700">
            <div>
              <h4 className="mb-1.5 text-base font-bold text-[#222222]">
                {isAr ? "الشحن" : "Shipping"}
              </h4>
              <p>
                {isAr
                  ? "مدة تجهيز الملصقات من 1 إلى 2 أسبوع. مدة تجهيز المنتجات المعدنية والباتشات من 3 إلى 4 أسابيع."
                  : "Turnaround time on stickers is 1-2 weeks. Turnaround time on metal products and patches is 3-4 weeks."}
              </p>
              <p className="mt-2">
                {isAr
                  ? "عند تقديم الطلب، سنقدر مواعيد الشحن والتسليم بناءً على توفر المنتجات وخيارات الشحن المختارة."
                  : "When you place an order, we will estimate shipping and delivery dates for you based on the availability of your items and the shipping options you choose. Depending on the shipping provider you choose, shipping date estimates may appear on the shipping quotes page."}
              </p>
            </div>
            <div>
              <h4 className="mb-1.5 text-base font-bold text-[#222222]">
                {isAr ? "الإرجاع" : "Returns"}
              </h4>
              <p>
                {isAr
                  ? "توفر ميني ميرش خيار إرجاع لمدة 30 يوماً. في حال استلام منتج تالف أو غير مطابق للطلب، سنتحمل المسؤولية الكاملة."
                  : "Mini-Merch offers you a 30 day no-questions-asked return option. In case you received damaged merch, wrong or not as described with your order, we will take full responsibility, and we will resolve it in the most convenient way for you."}
              </p>
              <p className="mt-2">
                <Link
                  href="/pages/returns"
                  className="font-semibold text-[#117C9B] underline"
                >
                  {isAr ? "اقرأ سياسة الإرجاع الكاملة" : "View full Returns Policy"}
                </Link>
              </p>
            </div>
          </div>
        )}

        {activeTab === "reviews" && (
          <ClientReviewsSlider
            title={isAr ? "آراء العملاء" : "Client Reviews"}
            isAr={isAr}
            compact
          />
        )}
      </div>
    </section>
  );
}
