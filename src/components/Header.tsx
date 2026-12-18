"use client";

import { useLocale } from "@shopify/hydrogen/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useCart } from "@/lib/cart";
import { CART_DRAWER_ID, openCartDrawer } from "@/lib/cart-drawer";
import { getMessages, isRtlLanguage } from "@/lib/messages";
import { PredictiveSearch } from "./PredictiveSearch";

export function Header() {
  const locale = useLocale();
  const pathname = usePathname() || "/";
  const messages = getMessages(locale.language);
  const rtl = isRtlLanguage(locale.language);
  const totalQuantity = useCart((state) => state.data.totalQuantity);

  const prefix = locale.pathPrefix;
  const href = (p: string) => (p === "/" ? prefix || "/" : `${prefix}${p}`);

  // Full-page locale switch URL (Hydrogen Markets requires full reload on locale switch)
  const strippedPath =
    pathname === "/ar"
      ? "/"
      : pathname.startsWith("/ar/")
        ? pathname.slice(3)
        : pathname;
  const switchLocaleHref = rtl
    ? strippedPath || "/"
    : strippedPath === "/"
      ? "/ar"
      : `/ar${strippedPath}`;

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Brand */}
        <Link
          href={href("/")}
          className="inline-flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-[#222222] sm:text-xl"
        >
          <img
            src="/minimerch-logo.png"
            alt="Mini-Merch"
            className="h-14 w-auto object-contain sm:h-16"
          />
        </Link>

        {/* Primary Nav */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-6 text-sm font-semibold text-zinc-700 md:flex"
        >
          <Link
            href={href("/products/soft-enamel-pins")}
            className="transition hover:text-zinc-950"
          >
            {messages.nav.pins}
          </Link>
          <Link
            href={href("/products/leather-patch")}
            className="transition hover:text-zinc-950"
          >
            {messages.nav.patches}
          </Link>
          <Link
            href={href("/search?q=sticker")}
            className="transition hover:text-zinc-950"
          >
            {messages.nav.stickers}
          </Link>
          <Link
            href={href("/search")}
            className="transition hover:text-zinc-950"
          >
            {messages.nav.shopAll}
          </Link>
        </nav>

        {/* Right utilities: Search, Language Switcher, Cart */}
        <div className="flex flex-1 items-center justify-end gap-3 md:flex-initial">
          <div className="hidden sm:block sm:w-56 lg:w-72">
            <PredictiveSearch />
          </div>

          {/* Language Switcher (plain <a> for full-page reload per Hydrogen Markets) */}
          <a
            href={switchLocaleHref}
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 px-3 py-1.5 text-xs font-semibold text-zinc-800 transition hover:border-zinc-900 hover:bg-zinc-50"
          >
            <span aria-hidden="true">🌐</span>
            <span>{messages.nav.switchLang}</span>
          </a>

          {/* Cart Trigger: progressive enhancement anchor -> opens <dialog#cart-drawer> */}
          <a
            href={href("/cart")}
            onClick={(e) => {
              e.preventDefault();
              openCartDrawer();
            }}
            aria-controls={CART_DRAWER_ID}
            aria-haspopup="dialog"
            className="relative inline-flex items-center gap-2 rounded-full bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M6 6h15l-1.5 9h-12z" strokeLinejoin="round" />
              <circle cx="9" cy="20" r="1.25" />
              <circle cx="18" cy="20" r="1.25" />
              <path d="M6 6 5 3H2" strokeLinecap="round" />
            </svg>
            <span className="hidden sm:inline">{messages.nav.cart}</span>
            <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-[#35C5EF] px-1.5 text-[11px] font-bold text-[#111111]">
              {totalQuantity}
            </span>
          </a>
        </div>
      </div>

      {/* Mobile Search bar */}
      <div className="border-t border-zinc-100 px-4 py-2 sm:hidden">
        <PredictiveSearch />
      </div>
    </header>
  );
}
