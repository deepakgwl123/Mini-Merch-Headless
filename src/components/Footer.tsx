"use client";

import { useLocale } from "@shopify/hydrogen/react";
import Link from "next/link";

import { getMessages, type Messages } from "@/lib/messages";

export function Footer({
  messages: propMessages,
  pathPrefix: propPrefix,
  usefulLinks,
}: {
  messages?: Messages;
  pathPrefix?: string;
  usefulLinks?: { label: string; href: string }[];
} = {}) {
  const locale = useLocale();
  const isAr = locale.language === "AR";
  const messages = propMessages ?? getMessages(locale.language);
  const prefix = propPrefix ?? locale.pathPrefix;
  const href = (path: string) => (path === "/" ? prefix || "/" : `${prefix}${path}`);

  return (
    <footer className="bg-[#F4F6F8] text-[#222222]">
      {/* Free Shipping (USA ONLY) | Use Code: FREE_SHIPPING Promo Bar */}
      <div className="mx-auto max-w-7xl px-6 pt-12">
        <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-center gap-4 rounded-xl bg-white px-6 py-4 shadow-[0_4px_20px_rgba(0,0,0,0.04)] sm:gap-6">
          <span className="text-sm font-bold text-[#222222] sm:text-base">
            {isAr ? "شحن مجاني (الولايات المتحدة فقط)" : "Free Shipping (USA ONLY)"}
          </span>
          <span className="hidden h-5 w-px bg-zinc-300 sm:inline-block" aria-hidden="true" />
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-[#222222] sm:text-base">
              {isAr ? "استخدم الكود:" : "Use Code:"}
            </span>
            <span className="rounded-md border border-dashed border-[#35C5EF] bg-[#F5FCFF] px-4 py-1.5 font-mono text-xs font-bold tracking-wider text-[#35C5EF] sm:text-sm">
              FREE_SHIPPING
            </span>
          </div>
        </div>
      </div>

      {/* Main 4-Column Light Footer */}
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 text-start sm:grid-cols-2 lg:grid-cols-4">
        {/* Col 1: Brand + Tagline + Social */}
        <div>
          <Link href={href("/")} className="inline-flex items-center">
            <img
              src="/minimerch-logo.png"
              alt="Mini-Merch"
              className="h-12 w-auto object-contain"
            />
          </Link>
          <p className="mt-4 max-w-xs text-xs leading-relaxed text-zinc-600">
            {isAr
              ? "منتجات صغيرة بتأثير كبير. تساعد ميني ميرش الأفراد والشركات على إبراز علامتهم التجارية بمنتجات رائعة."
              : "Small merch can make a big impact. Mini-Merch exists to help individuals and businesses elevate their brand with great merchandise."}
          </p>
          <div className="mt-4 flex items-center gap-3 text-zinc-500">
            <a
              href="https://mini-merch.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-200 text-xs font-bold text-zinc-600 transition hover:bg-[#35C5EF] hover:text-white"
            >
              f
            </a>
            <a
              href="https://mini-merch.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Twitter"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-200 text-xs font-bold text-zinc-600 transition hover:bg-[#35C5EF] hover:text-white"
            >
              𝕏
            </a>
            <a
              href="https://mini-merch.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-200 text-xs font-bold text-zinc-600 transition hover:bg-[#35C5EF] hover:text-white"
            >
              ◎
            </a>
          </div>
        </div>

        {/* Col 2: Products */}
        <div>
          <h3 className="text-sm font-bold text-[#222222]">
            {messages.footer.products}
          </h3>
          <ul className="mt-3 space-y-2 text-xs text-zinc-600">
            <li>
              <Link href={href("/search?q=")} className="hover:text-[#117C9B]">
                {messages.nav.stickers}
              </Link>
            </li>
            <li>
              <Link
                href={href("/products/soft-enamel-pins")}
                className="hover:text-[#117C9B]"
              >
                {messages.nav.pins}
              </Link>
            </li>
            <li>
              <Link
                href={href("/products/leather-patch")}
                className="hover:text-[#117C9B]"
              >
                {messages.nav.patches}
              </Link>
            </li>
            <li>
              <Link
                href={href("/products/soft-enamel-pins")}
                className="hover:text-[#117C9B]"
              >
                {isAr ? "الميداليات" : "Keychains"}
              </Link>
            </li>
            <li>
              <Link
                href={href("/products/soft-enamel-pins")}
                className="hover:text-[#117C9B]"
              >
                {isAr ? "المغناطيس" : "Magnets"}
              </Link>
            </li>
            <li>
              <Link href={href("/cart")} className="hover:text-[#117C9B]">
                {isAr ? "سلة التسوق" : "Your Cart"}
              </Link>
            </li>
          </ul>
        </div>

        {/* Col 3: Useful Links — Shopify Footer Menu driven with Mini-Merch defaults */}
        <div>
          <h3 className="text-sm font-bold text-[#222222]">
            {isAr ? "روابط مفيدة" : "Useful Links"}
          </h3>
          <ul className="mt-3 space-y-2 text-xs text-zinc-600">
            {(usefulLinks && usefulLinks.length > 0
              ? usefulLinks
              : [
                  { label: isAr ? "المدونة" : "Blog", href: "/blogs/news" },
                  {
                    label: isAr ? "سياسة الخصوصية" : "Privacy Policy",
                    href: "/pages/privacy-policy",
                  },
                  {
                    label: isAr ? "الشحن والإرجاع" : "Shipping + Returns",
                    href: "/pages/shipping-returns",
                  },
                  {
                    label: isAr ? "سياسة الاسترداد" : "Return & Refund Policy",
                    href: "/pages/return-refund-policy",
                  },
                  {
                    label: isAr ? "الشروط والأحكام" : "Terms & Conditions",
                    href: "/pages/terms-conditions",
                  },
                  {
                    label: isAr ? "اتصل بنا" : "Contact Us",
                    href: "/pages/contact",
                  },
                  {
                    label: isAr ? "الأسئلة الشائعة" : "FAQs",
                    href: "/pages/faqs",
                  },
                ]
            ).map((item) => (
              <li key={`${item.label}-${item.href}`}>
                <Link href={href(item.href)} className="hover:text-[#117C9B]">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Col 4: Contact Us */}
        <div>
          <h3 className="text-sm font-bold text-[#222222]">
            {isAr ? "اتصل بنا" : "Contact Us"}
          </h3>
          <p className="mt-3 text-xs leading-relaxed text-zinc-600">
            Address: 7156 Weddington Rd. #120
            <br />
            Concord, NC 28027
          </p>
          <p className="mt-3 text-xs text-zinc-600">
            Phone:{" "}
            <a
              href="tel:+16146867309"
              className="font-semibold text-[#222222] hover:text-[#117C9B]"
              dir="ltr"
            >
              (614) 686-7309
            </a>
          </p>
        </div>
      </div>

      {/* Bottom Payment Badges Strip */}
      <div className="border-t border-zinc-200/80 py-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-2 px-6">
          {[
            { label: "AMEX", bg: "bg-[#2E77BC] text-white" },
            { label: "Apple Pay", bg: "bg-white text-black border border-zinc-300" },
            { label: "Discover", bg: "bg-white text-[#E55C20] border border-zinc-300" },
            { label: "G Pay", bg: "bg-white text-zinc-800 border border-zinc-300" },
            { label: "Mastercard", bg: "bg-white text-[#EB001B] border border-zinc-300" },
            { label: "PayPal", bg: "bg-white text-[#003087] border border-zinc-300" },
            { label: "Shop Pay", bg: "bg-[#5A31F4] text-white" },
            { label: "VISA", bg: "bg-white text-[#1A1F71] border border-zinc-300" },
          ].map((badge) => (
            <span
              key={badge.label}
              className={`inline-flex h-6 items-center justify-center rounded px-2 text-[10px] font-extrabold tracking-tight ${badge.bg}`}
            >
              {badge.label}
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
}
