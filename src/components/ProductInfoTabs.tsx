"use client";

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
              className={`-mb-px pb-3 text-[15px] font-semibold transition ${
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
            className="prose prose-base max-h-[380px] max-w-none space-y-4 overflow-y-auto pe-2 text-[16px] leading-[1.85] text-zinc-700 [&_a]:py-1 [&_a]:font-semibold [&_a]:text-[#117C9B] [&_a]:underline [&_ol]:mt-2 [&_ol]:list-decimal [&_ol]:space-y-2.5 [&_ol]:ps-5 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:ps-5"
            dangerouslySetInnerHTML={{ __html: resolvedDescriptionHtml }}
          />
        )}

        {activeTab === "shipping" && (
          <div className="max-h-[380px] w-full space-y-6 overflow-y-auto pe-2 text-[16px] leading-[1.85] text-zinc-700">
            <div className="space-y-3">
              <h4 className="text-lg font-bold text-[#222222]">
                {isAr ? "الشحن" : "Shipping"}
              </h4>
              <p>
                {isAr ? (
                  <>
                    مدة تجهيز الملصقات من 1 إلى 2 أسبوع.
                    <br />
                    مدة تجهيز المنتجات المعدنية والباتشات من 3 إلى 4 أسابيع.
                  </>
                ) : (
                  <>
                    Turnaround time on stickers is 1-2 weeks.
                    <br />
                    Turnaround time on metal products and patches is 3-4 weeks.
                  </>
                )}
              </p>
              <p>
                {isAr
                  ? "يمكننا الشحن إلى أي عنوان تقريباً في العالم. يرجى ملاحظة أن هناك قيوداً على بعض المنتجات، ولا يمكن شحن بعض المنتجات إلى وجهات دولية."
                  : "We can ship to virtually any address in the world. Note that there are restrictions on some products, and some products cannot be shipped to international destinations."}
              </p>
              <p>
                {isAr
                  ? "عند تقديم الطلب، سنقدر مواعيد الشحن والتسليم لك بناءً على توفر العناصر الخاصة بك وخيارات الشحن التي تختارها. بناءً على شركة الشحن التي تختارها، قد تظهر تقديرات تاريخ الشحن في صفحة عروض أسعار الشحن."
                  : "When you place an order, we will estimate shipping and delivery dates for you based on the availability of your items and the shipping options you choose. Depending on the shipping provider you choose, shipping date estimates may appear on the shipping quotes page."}
              </p>
              <p>
                {isAr
                  ? "يرجى أيضاً ملاحظة أن أسعار الشحن للعديد من العناصر التي نبيعها تعتمد على الوزن. يمكن العثور على وزن أي عنصر في صفحة تفاصيله. لتعكس سياسات شركات الشحن التي نستخدمها، سيتم تقريب جميع الأوزان إلى الرطل الكامل التالي."
                  : "Please also note that the shipping rates for many items we sell are weight-based. The weight of any such item can be found on its detail page. To reflect the policies of the shipping companies we use, all weights will be rounded up to the next full pound."}
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="text-lg font-bold text-[#222222]">
                {isAr ? "سياسة الإرجاع" : "Returns Policy"}
              </h4>
              <p>
                {isAr
                  ? "يمكنك إرجاع معظم العناصر الجديدة غير المفتوحة خلال 30 يوماً من التسليم لاسترداد كامل المبلغ. سندفع أيضاً تكاليف شحن الإرجاع إذا كان الإرجاع ناتجاً عن خطأ منا (تلقيت عنصراً غير صحيح أو معيباً، إلخ)."
                  : "You may return most new, unopened items within 30 days of delivery for a full refund. We'll also pay the return shipping costs if the return is a result of our error (you received an incorrect or defective item, etc.)."}
              </p>
              <p>
                {isAr
                  ? "يجب أن تتوقع استلام المبلغ المسترد خلال أربعة أسابيع من تسليم الطرد لشركة شحن الإرجاع، ومع ذلك ستستلم المبلغ بشكل أسرع في كثير من الحالات. تشمل هذه الفترة وقت النقل لاستلام الإرجاع (5 إلى 10 أيام عمل)، ووقت معالجة الإرجاع لدينا (3 إلى 5 أيام عمل)، ووقت البنك لمعالجة طلب الاسترداد (5 إلى 10 أيام عمل)."
                  : "You should expect to receive your refund within four weeks of giving your package to the return shipper, however, in many cases you will receive a refund more quickly. This time period includes the transit time for us to receive your return from the shipper (5 to 10 business days), the time it takes us to process your return once we receive it (3 to 5 business days), and the time it takes your bank to process our refund request (5 to 10 business days)."}
              </p>
              <p>
                {isAr
                  ? "إذا كنت بحاجة إلى إرجاع عنصر، قم ببساطة بتسجيل الدخول إلى حسابك وعرض الطلب باستخدام رابط 'Complete Orders' ضمن قائمة حسابي ثم انقر على زر Return Item(s). سنخطرك عبر البريد الإلكتروني باسترداد أموالك بمجرد استلام ومعالجة العنصر المرتجع."
                  : "If you need to return an item, simply login to your account, view the order using the 'Complete Orders' link under the My Account menu and click the Return Item(s) button. We'll notify you via e-mail of your refund once we've received and processed the returned item."}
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
