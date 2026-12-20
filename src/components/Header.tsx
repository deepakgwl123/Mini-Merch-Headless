"use client";

import { useLocale } from "@shopify/hydrogen/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { useCart } from "@/lib/cart";
import { CART_DRAWER_ID, openCartDrawer } from "@/lib/cart-drawer";
import { getMessages, isRtlLanguage } from "@/lib/messages";
import { PredictiveSearch } from "./PredictiveSearch";

function ChevronDown() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      className="h-3.5 w-3.5 text-zinc-400"
      aria-hidden="true"
    >
      <path d="m6 8 4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Header() {
  const locale = useLocale();
  const pathname = usePathname() || "/";
  const messages = getMessages(locale.language);
  const rtl = isRtlLanguage(locale.language);
  const isAr = locale.language === "AR";
  const totalQuantity = useCart((state) => state.data.totalQuantity);
  const [searchOpen, setSearchOpen] = useState(false);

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

  const navItems = [
    {
      label: isAr ? "دبابيس" : "Pins",
      href: "/products/soft-enamel-pins",
      hasDropdown: true,
    },
    {
      label: isAr ? "رقع" : "Patches",
      href: "/products/leather-patch",
      hasDropdown: true,
    },
    {
      label: isAr ? "ملصقات" : "Stickers",
      href: "/search?q=",
      hasDropdown: true,
    },
    {
      label: isAr ? "ميداليات" : "Keychains",
      href: "/products/soft-enamel-pins",
      hasDropdown: true,
    },
    {
      label: isAr ? "مغناطيس" : "Magnets",
      href: "/products/soft-enamel-pins",
      hasDropdown: true,
    },
    {
      label: isAr ? "المزيد" : "More",
      href: "/search?q=",
      hasDropdown: true,
    },
    {
      label: isAr ? "اطلب عرض سعر" : "Get a Quote",
      href: "/products/soft-enamel-pins",
      hasDropdown: false,
    },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Left: Brand Logo */}
        <Link href={href("/")} className="inline-flex shrink-0 items-center">
          <img
            src="/minimerch-logo.png"
            alt="Mini-Merch"
            className="h-14 w-auto object-contain sm:h-16"
          />
        </Link>

        {/* Center: Live Mini-Merch Navigation Menu */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-6 text-sm font-medium text-[#222222] lg:flex"
        >
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={href(item.href)}
              className="inline-flex items-center gap-1 transition hover:text-[#117C9B]"
            >
              <span>{item.label}</span>
              {item.hasDropdown && <ChevronDown />}
            </Link>
          ))}
        </nav>

        {/* Right: Minimalist Icon Group (Search, Wishlist, Cart, Account, Language) */}
        <div className="flex items-center gap-3.5 text-[#222222] sm:gap-4">
          {/* Search Toggle Icon */}
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Toggle search"
            aria-expanded={searchOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-zinc-100"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              className="h-5 w-5"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" strokeLinecap="round" />
            </svg>
          </button>

          {/* Wishlist Icon */}
          <Link
            href={href("/products/soft-enamel-pins")}
            aria-label="Wishlist"
            className="hidden h-9 w-9 items-center justify-center rounded-full transition hover:bg-zinc-100 sm:inline-flex"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path
                d="M12 20.5s-7-4.5-9-8.8C1.5 8.5 3.6 5 7 5c2 0 3.5 1.1 5 3 1.5-1.9 3-3 5-3 3.4 0 5.5 3.5 4 6.7-2 4.3-9 8.8-9 8.8Z"
                strokeLinejoin="round"
              />
            </svg>
          </Link>

          {/* Cart Icon with Superscript Badge -> opens <dialog#cart-drawer> */}
          <a
            href={href("/cart")}
            onClick={(e) => {
              e.preventDefault();
              openCartDrawer();
            }}
            aria-controls={CART_DRAWER_ID}
            aria-haspopup="dialog"
            aria-label={messages.nav.cart}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-zinc-100"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M6 6h15l-1.5 9h-12z" strokeLinejoin="round" />
              <circle cx="9" cy="20" r="1.25" />
              <circle cx="18" cy="20" r="1.25" />
              <path d="M6 6 5 3H2" strokeLinecap="round" />
            </svg>
            <span className="absolute -end-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#222222] px-1 text-[10px] font-bold text-white">
              {totalQuantity}
            </span>
          </a>

          {/* Account Icon */}
          <Link
            href={href("/cart")}
            aria-label="Account"
            className="hidden h-9 w-9 items-center justify-center rounded-full transition hover:bg-zinc-100 sm:inline-flex"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              className="h-5 w-5"
              aria-hidden="true"
            >
              <circle cx="12" cy="8.5" r="3.5" />
              <path d="M5 19.5c1.5-3.2 4.2-4.5 7-4.5s5.5 1.3 7 4.5" strokeLinecap="round" />
            </svg>
          </Link>

          {/* Compact Language Switcher (EN / العربية) */}
          <a
            href={switchLocaleHref}
            className="inline-flex items-center gap-1 rounded-full border border-zinc-300 px-2.5 py-1 text-[11px] font-semibold text-zinc-700 transition hover:border-[#222222] hover:bg-zinc-50"
          >
            <span>{messages.nav.switchLang}</span>
          </a>
        </div>
      </div>

      {/* Expandable Predictive Search Bar when Search icon is clicked */}
      {searchOpen && (
        <div className="border-t border-zinc-200 bg-zinc-50 px-4 py-3">
          <div className="mx-auto max-w-2xl">
            <PredictiveSearch />
          </div>
        </div>
      )}
    </header>
  );
}
