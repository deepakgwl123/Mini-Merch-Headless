"use client";

import { useLocale } from "@shopify/hydrogen/react";
import Link from "next/link";

import { getMessages, type Messages } from "@/lib/messages";
import { SITE_SOCIAL } from "@/lib/site";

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
      <div className="mx-auto max-w-7xl px-6 pt-14">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-4 rounded-2xl bg-white px-8 py-5 shadow-[0_4px_24px_rgba(0,0,0,0.05)] sm:gap-7">
          <span className="text-base font-bold text-[#222222] sm:text-lg">
            {isAr ? "شحن مجاني (الولايات المتحدة فقط)" : "Free Shipping (USA ONLY)"}
          </span>
          <span className="hidden h-6 w-px bg-zinc-300 sm:inline-block" aria-hidden="true" />
          <div className="flex items-center gap-3.5">
            <span className="text-base font-bold text-[#222222] sm:text-lg">
              {isAr ? "استخدم الكود:" : "Use Code:"}
            </span>
            <span className="rounded-lg border border-dashed border-[#35C5EF] bg-[#F5FCFF] px-5 py-2 font-mono text-sm font-bold tracking-wider text-[#117C9B] sm:text-base">
              FREE_SHIPPING
            </span>
          </div>
        </div>
      </div>

      {/* Main 4-Column Light Footer */}
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 text-start sm:grid-cols-2 lg:grid-cols-4 lg:gap-14">
        {/* Col 1: Brand + Tagline + Social */}
        <div>
          <Link href={href("/")} className="inline-flex items-center">
            <img
              src="/minimerch-logo-192.png"
              alt="Mini-Merch"
              width={195}
              height={192}
              loading="lazy"
              decoding="async"
              className="h-14 w-auto object-contain"
            />
          </Link>
          <p className="mt-5 max-w-xs text-[15px] leading-7 text-zinc-600">
            {isAr
              ? "منتجات صغيرة بتأثير كبير. تساعد ميني ميرش الأفراد والشركات على إبراز علامتهم التجارية بمنتجات رائعة."
              : "Small merch can make a big impact. Mini-Merch exists to help individuals and businesses elevate their brand with great merchandise."}
          </p>
          <div className="mt-6 flex items-center gap-3.5 text-zinc-500">
            <a
              href={SITE_SOCIAL.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-200/90 text-sm font-bold text-zinc-700 transition hover:bg-[#35C5EF] hover:text-white"
            >
              <span aria-hidden="true">f</span>
              <span className="sr-only">Facebook</span>
            </a>
            <a
              href={SITE_SOCIAL.twitter}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-200/90 text-sm font-bold text-zinc-700 transition hover:bg-[#35C5EF] hover:text-white"
            >
              <span aria-hidden="true">𝕏</span>
              <span className="sr-only">Twitter</span>
            </a>
            <a
              href={SITE_SOCIAL.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-200/90 text-sm font-bold text-zinc-700 transition hover:bg-[#35C5EF] hover:text-white"
            >
              <span aria-hidden="true" className="font-symbol">◎</span>
              <span className="sr-only">Instagram</span>
            </a>
          </div>
        </div>

        {/* Col 2: Products */}
        <div>
          <h2 className="text-base font-bold tracking-tight text-[#1A1A1A] sm:text-[17px]">
            {messages.footer.products}
          </h2>
          <ul className="mt-5 space-y-3 text-[15px] text-zinc-600">
            <li>
              <Link href={href("/search?q=")} className="py-1 transition hover:text-[#117C9B]">
                {messages.nav.stickers}
              </Link>
            </li>
            <li>
              <Link
                href={href("/products/soft-enamel-pins")}
                className="py-1 transition hover:text-[#117C9B]"
              >
                {messages.nav.pins}
              </Link>
            </li>
            <li>
              <Link
                href={href("/products/leather-patch")}
                className="py-1 transition hover:text-[#117C9B]"
              >
                {messages.nav.patches}
              </Link>
            </li>
            <li>
              <Link
                href={href("/products/soft-enamel-pins")}
                className="py-1 transition hover:text-[#117C9B]"
              >
                {isAr ? "الميداليات" : "Keychains"}
              </Link>
            </li>
            <li>
              <Link
                href={href("/products/soft-enamel-pins")}
                className="py-1 transition hover:text-[#117C9B]"
              >
                {isAr ? "المغناطيس" : "Magnets"}
              </Link>
            </li>
            <li>
              <Link href={href("/cart")} className="py-1 transition hover:text-[#117C9B]">
                {isAr ? "سلة التسوق" : "Your Cart"}
              </Link>
            </li>
          </ul>
        </div>

        {/* Col 3: Useful Links — Shopify Footer Menu driven with Mini-Merch defaults */}
        <div>
          <h2 className="text-base font-bold tracking-tight text-[#1A1A1A] sm:text-[17px]">
            {isAr ? "روابط مفيدة" : "Useful Links"}
          </h2>
          <ul className="mt-5 space-y-3 text-[15px] text-zinc-600">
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
                <Link href={href(item.href)} className="py-1 transition hover:text-[#117C9B]">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Col 4: Contact Us */}
        <div>
          <h2 className="text-base font-bold tracking-tight text-[#1A1A1A] sm:text-[17px]">
            {isAr ? "اتصل بنا" : "Contact Us"}
          </h2>
          <p className="mt-5 text-[15px] leading-7 text-zinc-600">
            Address: 7156 Weddington Rd. #120
            <br />
            Concord, NC 28027
          </p>
          <p className="mt-4 text-[15px] text-zinc-600">
            Phone:{" "}
            <a
              href="tel:+16146867309"
              className="py-1 font-semibold text-[#222222] transition hover:text-[#117C9B]"
              dir="ltr"
            >
              (614) 686-7309
            </a>
          </p>
        </div>
      </div>

      {/* Bottom Payment Badges Strip */}
      <div className="border-t border-zinc-200/80 py-7">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-2.5 px-6">
          {[
            { label: "AMEX", bg: "bg-[#2E77BC] text-white" },
            { label: "Apple Pay", bg: "bg-white text-black border border-zinc-300" },
            { label: "Discover", bg: "bg-white text-[#c94a14] border border-zinc-300" },
            { label: "G Pay", bg: "bg-white text-zinc-800 border border-zinc-300" },
            { label: "Mastercard", bg: "bg-white text-[#EB001B] border border-zinc-300" },
            { label: "PayPal", bg: "bg-white text-[#003087] border border-zinc-300" },
            { label: "Shop Pay", bg: "bg-[#5A31F4] text-white" },
            { label: "VISA", bg: "bg-white text-[#1A1F71] border border-zinc-300" },
          ].map((badge) => (
            <span
              key={badge.label}
              className={`inline-flex h-7 items-center justify-center rounded px-3 text-[11px] font-extrabold tracking-tight ${badge.bg}`}
            >
              {badge.label}
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
}
