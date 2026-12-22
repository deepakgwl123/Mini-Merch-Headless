"use client";

import { useLocale } from "@shopify/hydrogen/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { useCart } from "@/lib/cart";
import { CART_DRAWER_ID, openCartDrawer } from "@/lib/cart-drawer";
import { getMessages, isRtlLanguage } from "@/lib/messages";
import { useWishlist } from "@/lib/wishlist";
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

export type HeaderMenuStyle = "dropdown" | "mega";

export interface HeaderSubItem {
  label: string;
  href: string;
  image?: string;
  subItems?: Array<{ label: string; href: string; image?: string }>;
}

export interface HeaderNavItem {
  label: string;
  href: string;
  image?: string;
  subItems?: HeaderSubItem[];
}

export function Header({
  menuItems,
  defaultMenuStyle = "dropdown",
}: {
  menuItems?: HeaderNavItem[];
  defaultMenuStyle?: HeaderMenuStyle;
}) {
  const locale = useLocale();
  const pathname = usePathname() || "/";
  const messages = getMessages(locale.language);
  const rtl = isRtlLanguage(locale.language);
  const isAr = locale.language === "AR";
  const totalQuantity = useCart((state) => state.data.totalQuantity);
  const { count: wishlistCount } = useWishlist();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState<HeaderMenuStyle>(defaultMenuStyle);
  const [activeMegaLabel, setActiveMegaLabel] = useState<string | null>(null);
  const [hoveredPreview, setHoveredPreview] = useState<{
    label: string;
    href: string;
    image?: string;
  } | null>(null);

  // Allow instant client preview via ?menu=mega or ?menu=dropdown (persisted in session)
  useEffect(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      const param = sp.get("menu")?.toLowerCase();
      if (param === "mega" || param === "dropdown") {
        setMenuStyle(param);
        window.sessionStorage.setItem("minimerch_menu_style", param);
      } else {
        const saved = window.sessionStorage.getItem("minimerch_menu_style");
        if (saved === "mega" || saved === "dropdown") {
          setMenuStyle(saved);
        } else {
          setMenuStyle(defaultMenuStyle);
        }
      }
    } catch {
      setMenuStyle(defaultMenuStyle);
    }
  }, [defaultMenuStyle, pathname]);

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

  const defaultNavItems: HeaderNavItem[] = [
    {
      label: isAr ? "دبابيس" : "Pins",
      href: "/collections/pins",
      subItems: [
        { label: isAr ? "دبابيس مينا ناعم" : "Soft Enamel Pins", href: "/products/soft-enamel-pins" },
        { label: isAr ? "دبابيس مينا صلب" : "Hard Enamel Pins", href: "/collections/pins" },
        { label: isAr ? "دبابيس أكريليك" : "Acrylic Pins", href: "/collections/pins" },
        { label: isAr ? "دبابيس PVC" : "PVC Pins", href: "/collections/pins" },
        { label: isAr ? "دبابيس معدن بارز" : "Die Struck Pins", href: "/collections/pins" },
        { label: isAr ? "دبابيس LED" : "LED Pins", href: "/collections/pins" },
        { label: isAr ? "دبابيس مطبوعة" : "Printed Pin", href: "/collections/pins" },
      ],
    },
    {
      label: isAr ? "رقع" : "Patches",
      href: "/collections/patches",
      subItems: [
        { label: isAr ? "رقع مطرزة" : "Embroidered Patches", href: "/collections/patches" },
        { label: isAr ? "رقع PVC" : "PVC Patches", href: "/collections/patches" },
        { label: isAr ? "رقع مطبوعة" : "Printed Patches", href: "/collections/patches" },
        { label: isAr ? "رقع جلدية" : "Leather Patches", href: "/products/leather-patch" },
        { label: isAr ? "رقع شينيل" : "Chenille Patches", href: "/collections/patches" },
      ],
    },
    {
      label: isAr ? "ملصقات" : "Stickers",
      href: "/collections/stickers",
      subItems: [
        { label: isAr ? "ملصقات مقصوصة بالقالب" : "Die Cut Stickers", href: "/collections/stickers" },
        { label: isAr ? "ملصقات دائرية" : "Circle Stickers", href: "/collections/stickers" },
        { label: isAr ? "ملصقات بيضاوية" : "Oval Stickers", href: "/collections/stickers" },
        { label: isAr ? "ملصقات مربعة" : "Square Stickers", href: "/collections/stickers" },
        { label: isAr ? "ملصقات مستطيلة" : "Rectangle Stickers", href: "/collections/stickers" },
        { label: isAr ? "ملصقات شفافة" : "Clear Sticker", href: "/collections/stickers" },
        { label: isAr ? "ملصقات هولوجرافيك" : "Holographic Stickers", href: "/collections/stickers" },
        { label: isAr ? "ملصقات نوافذ ثابتة" : "Static Window Cling", href: "/collections/stickers" },
        { label: isAr ? "رول ملصقات" : "Sticker Roll", href: "/collections/stickers" },
        { label: isAr ? "باقات ملصقات" : "Sticker Packs", href: "/collections/stickers" },
        { label: isAr ? "ورقة ملصقات" : "Sticker Sheet", href: "/collections/stickers" },
        { label: isAr ? "فينيل ديكال" : "Vinyl Decal", href: "/collections/stickers" },
        { label: isAr ? "ملصقات مضيئة في الظلام" : "Glow in the Dark Stickers", href: "/collections/stickers" },
      ],
    },
    {
      label: isAr ? "ميداليات" : "Keychains",
      href: "/collections/keychains",
      subItems: [
        { label: isAr ? "ميداليات مينا ناعم" : "Soft Enamel Keychains", href: "/collections/keychains" },
        { label: isAr ? "ميداليات مينا صلب" : "Hard Enamel Keychains", href: "/collections/keychains" },
        { label: isAr ? "ميداليات مطبوعة" : "Printed Keychains", href: "/collections/keychains" },
        { label: isAr ? "ميداليات PVC" : "PVC Keychains", href: "/collections/keychains" },
        { label: isAr ? "ميداليات معدنية" : "Die Cast Keychains", href: "/collections/keychains" },
        { label: isAr ? "ميداليات أكريليك" : "Acrylic Keychains", href: "/collections/keychains" },
      ],
    },
    {
      label: isAr ? "مغناطيس" : "Magnets",
      href: "/collections/magnets",
      subItems: [
        { label: isAr ? "مغناطيس فينيل مسطح" : "Flat Vinyl Magnets", href: "/collections/magnets" },
        { label: isAr ? "مغناطيس PVC" : "PVC Magnet", href: "/collections/magnets" },
        { label: isAr ? "مغناطيس معدني" : "Metal Magnet", href: "/collections/magnets" },
        { label: isAr ? "مغناطيس أكريليك" : "Acrylic Magnet", href: "/collections/magnets" },
        { label: isAr ? "مغناطيس مصبوب" : "Die Cast Magnet", href: "/collections/magnets" },
      ],
    },
    {
      label: isAr ? "المزيد" : "More",
      href: "/search?q=",
      subItems: [
        {
          label: isAr ? "ميداليات الجوائز" : "Award Medals",
          href: "/search?q=medal",
          subItems: [
            { label: isAr ? "ميدالية مينا ناعم" : "Soft Enamel Medal", href: "/search?q=medal" },
            { label: isAr ? "ميدالية مينا صلب" : "Hard Enamel Medal", href: "/search?q=medal" },
            { label: isAr ? "ميدالية معدنية مصبوبة" : "Die Cast Medal", href: "/search?q=medal" },
          ],
        },
        {
          label: isAr ? "مجوهرات معدنية" : "Metal Jewelry",
          href: "/search?q=jewelry",
          subItems: [
            { label: isAr ? "أقراط" : "Earrings", href: "/search?q=jewelry" },
            { label: isAr ? "قلادة + تعليقة" : "Necklace + Charm", href: "/search?q=jewelry" },
          ],
        },
        { label: isAr ? "إكسسوارات الأحذية" : "Shoe Charms", href: "/search?q=charm" },
        { label: isAr ? "عملات تذكارية" : "Challenge Coins", href: "/search?q=coin" },
        {
          label: isAr ? "وشم مؤقت" : "Temporary Tattoos",
          href: "/search?q=tattoo",
          subItems: [
            { label: isAr ? "وشم مؤقت (فردي)" : "Temporary Tattoos (Individual)", href: "/search?q=tattoo" },
            { label: isAr ? "وشم مؤقت (ورقة)" : "Temporary Tattoos (Sheet)", href: "/search?q=tattoo" },
          ],
        },
        { label: isAr ? "أزرار معدنية" : "Metal Buttons", href: "/search?q=button" },
        { label: isAr ? "علامات كرة الجولف" : "Golf Ball Markers", href: "/search?q=golf" },
        {
          label: isAr ? "حبال العنق" : "Lanyards",
          href: "/search?q=lanyard",
          subItems: [
            { label: isAr ? "حبل عنق سبليميشن" : "Dye Sub Lanyard", href: "/search?q=lanyard" },
            { label: isAr ? "حبل عنق نايلون" : "Nylon Lanyard", href: "/search?q=lanyard" },
            { label: isAr ? "حبل عنق منسوج" : "Woven Lanyard", href: "/search?q=lanyard" },
            { label: isAr ? "حبل عنق مجدول" : "Cord Lanyard", href: "/search?q=lanyard" },
            { label: isAr ? "حبال المعصم" : "Wrist Lanyards", href: "/search?q=lanyard" },
          ],
        },
        {
          label: isAr ? "قواعد الأكواب" : "Coasters",
          href: "/search?q=coaster",
          subItems: [
            { label: isAr ? "قاعدة كوب كرتون" : "Cardboard Coaster", href: "/search?q=coaster" },
            { label: isAr ? "قواعد أكواب سيراميك" : "Ceramic Coasters", href: "/search?q=coaster" },
          ],
        },
        {
          label: isAr ? "زينة الأعياد" : "Holiday Ornaments",
          href: "/search?q=ornament",
          subItems: [
            { label: isAr ? "زينة معدنية" : "Metal Ornament", href: "/search?q=ornament" },
            { label: isAr ? "زينة أكريليك" : "Acrylic Ornament", href: "/search?q=ornament" },
          ],
        },
      ],
    },
    {
      label: isAr ? "اطلب عرض سعر" : "Get a Quote",
      href: "/pages/upload-your-design",
    },
  ];

  const hasMiniMerchMenu =
    menuItems &&
    menuItems.some((m) =>
      ["pins", "patches", "stickers", "دبابيس", "رقع"].includes(
        m.label.trim().toLowerCase(),
      ),
    );

  const navItems = hasMiniMerchMenu ? menuItems : defaultNavItems;
  const activeMegaItem =
    menuStyle === "mega" && activeMegaLabel
      ? navItems.find(
          (item) =>
            item.label === activeMegaLabel &&
            item.subItems &&
            item.subItems.length > 0,
        ) ?? null
      : null;

  return (
    <header
      className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white"
      onMouseLeave={() => {
        setActiveMegaLabel(null);
        setHoveredPreview(null);
      }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Left: Brand Logo */}
        <Link href={href("/")} className="inline-flex shrink-0 items-center">
          <img
            src="/minimerch-logo.png"
            alt="Mini-Merch"
            className="h-14 w-auto object-contain sm:h-16"
          />
        </Link>

        {/* Center: Live Mini-Merch Navigation Menu (Option 1: Classic 3-Level Dropdown OR Option 2: Mega Menu) */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-7 text-[15px] font-medium text-[#222222] lg:flex xl:gap-10"
        >
          {navItems.map((item) =>
            item.subItems && item.subItems.length > 0 ? (
              menuStyle === "mega" ? (
                <div
                  key={item.label}
                  className="relative py-2"
                  onMouseEnter={() => {
                    setActiveMegaLabel(item.label);
                    setHoveredPreview({
                      label: item.label,
                      href: item.href,
                      image:
                        item.image ??
                        item.subItems?.find((s) => s.image)?.image,
                    });
                  }}
                >
                  <Link
                    href={href(item.href)}
                    onClick={() => setActiveMegaLabel(null)}
                    className={`inline-flex items-center gap-1 transition hover:text-[#117C9B] ${
                      activeMegaLabel === item.label
                        ? "font-semibold text-[#117C9B]"
                        : ""
                    }`}
                  >
                    <span>{item.label}</span>
                    <span
                      className={`inline-flex transition-transform duration-200 ${
                        activeMegaLabel === item.label ? "rotate-180 text-[#35C5EF]" : ""
                      }`}
                    >
                      <ChevronDown />
                    </span>
                  </Link>
                  <span
                    className={`pointer-events-none absolute inset-x-0 -bottom-[13px] h-[2.5px] rounded-full bg-[#35C5EF] transition-all duration-200 ${
                      activeMegaLabel === item.label
                        ? "scale-x-100 opacity-100"
                        : "scale-x-0 opacity-0"
                    }`}
                  />
                </div>
              ) : (
              <div key={item.label} className="group relative py-2">
                <Link
                  href={href(item.href)}
                  className="inline-flex items-center gap-1 transition hover:text-[#117C9B]"
                >
                  <span>{item.label}</span>
                  <ChevronDown />
                </Link>

                {/* Hover Dropdown Panel (supports 3rd-level flyout sub-menus) */}
                <div className="pointer-events-none invisible absolute start-0 top-full z-50 min-w-[230px] translate-y-1 pt-2 opacity-0 transition duration-150 group-hover:pointer-events-auto group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                  <ul className="rounded-xl border border-zinc-200/90 bg-white py-2 shadow-lg">
                    {item.subItems.map((sub) =>
                      sub.subItems && sub.subItems.length > 0 ? (
                        <li key={sub.label} className="group/sub relative">
                          <Link
                            href={href(sub.href)}
                            className="flex items-center justify-between gap-3 px-4 py-2 text-[13.5px] font-normal text-[#333333] transition hover:bg-[#DFF6FD]/70 hover:text-[#117C9B]"
                          >
                            <span>{sub.label}</span>
                            <svg
                              viewBox="0 0 20 20"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={1.75}
                              className="h-3.5 w-3.5 shrink-0 text-zinc-400 rtl:rotate-180"
                              aria-hidden="true"
                            >
                              <path
                                d="m8 6 4 4-4 4"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </Link>

                          {/* 3rd-level Flyout Panel */}
                          <div className="pointer-events-none invisible absolute start-full top-0 z-50 min-w-[230px] ps-1 opacity-0 transition duration-150 group-hover/sub:pointer-events-auto group-hover/sub:visible group-hover/sub:opacity-100 group-focus-within/sub:pointer-events-auto group-focus-within/sub:visible group-focus-within/sub:opacity-100">
                            <ul className="rounded-xl border border-zinc-200/90 bg-white py-2 shadow-lg">
                              {sub.subItems.map((nested) => (
                                <li key={nested.label}>
                                  <Link
                                    href={href(nested.href)}
                                    className="block px-4 py-2 text-[13.5px] font-normal text-[#333333] transition hover:bg-[#DFF6FD]/70 hover:text-[#117C9B]"
                                  >
                                    {nested.label}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </li>
                      ) : (
                        <li key={sub.label}>
                          <Link
                            href={href(sub.href)}
                            className="block px-4 py-2 text-[13.5px] font-normal text-[#333333] transition hover:bg-[#DFF6FD]/70 hover:text-[#117C9B]"
                          >
                            {sub.label}
                          </Link>
                        </li>
                      ),
                    )}
                  </ul>
                </div>
              </div>
              )
            ) : (
              <Link
                key={item.label}
                href={href(item.href)}
                onMouseEnter={() => {
                  setActiveMegaLabel(null);
                  setHoveredPreview(null);
                }}
                className="inline-flex items-center gap-1 py-2 transition hover:text-[#117C9B]"
              >
                <span>{item.label}</span>
              </Link>
            ),
          )}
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
            href={href("/wishlist")}
            aria-label={
              wishlistCount > 0 ? `Wishlist (${wishlistCount})` : "Wishlist"
            }
            className="relative hidden h-9 w-9 items-center justify-center rounded-full transition hover:bg-zinc-100 sm:inline-flex"
          >
            <svg
              viewBox="0 0 24 24"
              fill={wishlistCount > 0 ? "#ef4444" : "none"}
              stroke={wishlistCount > 0 ? "#ef4444" : "currentColor"}
              strokeWidth={1.8}
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path
                d="M12 20.5s-7-4.5-9-8.8C1.5 8.5 3.6 5 7 5c2 0 3.5 1.1 5 3 1.5-1.9 3-3 5-3 3.4 0 5.5 3.5 4 6.7-2 4.3-9 8.8-9 8.8Z"
                strokeLinejoin="round"
              />
            </svg>
            {wishlistCount > 0 && (
              <span className="absolute -end-0.5 -top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#35C5EF] px-1 text-[10px] font-bold text-white">
                {wishlistCount}
              </span>
            )}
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

      {/* Option 2: Premium Floating Full-Width Shopify-Driven Mega Menu */}
      {activeMegaItem && activeMegaItem.subItems && (() => {
        const subs = activeMegaItem.subItems;
        const hasNestedGroups = subs.some(
          (s) => s.subItems && s.subItems.length > 0,
        );
        const preview = hoveredPreview ?? {
          label: activeMegaItem.label,
          href: activeMegaItem.href,
          image: activeMegaItem.image ?? subs.find((s) => s.image)?.image,
        };

        return (
          <>
            {/* Frosted backdrop overlay (no page jump!) */}
            <div
              className="fixed inset-x-0 bottom-0 top-[88px] z-30 hidden bg-slate-950/20 backdrop-blur-[2px] lg:block"
              onMouseEnter={() => {
                setActiveMegaLabel(null);
                setHoveredPreview(null);
              }}
              aria-hidden="true"
            />

            <div className="absolute inset-x-0 top-full z-50 hidden border-t border-zinc-200/80 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.14)] lg:block">
              <div className="mx-auto max-w-7xl px-6 pb-6 pt-7">
                <div className="grid grid-cols-12 gap-7">
                  {/* Left: Dynamic Shopify Menu Content */}
                  <div className="col-span-9">
                    {/* Top Category Header Bar */}
                    <div className="mb-5 flex items-end justify-between border-b border-zinc-100 pb-3.5">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#117C9B]">
                          {isAr ? "تصفح الفئة" : "Explore Collection"}
                        </span>
                        <h3 className="mt-0.5 text-xl font-bold tracking-tight text-[#111111]">
                          <Link
                            href={href(activeMegaItem.href)}
                            onClick={() => setActiveMegaLabel(null)}
                            className="transition hover:text-[#117C9B]"
                          >
                            {activeMegaItem.label}
                          </Link>
                        </h3>
                      </div>
                      <Link
                        href={href(activeMegaItem.href)}
                        onClick={() => setActiveMegaLabel(null)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF9FE] px-4 py-1.5 text-xs font-bold text-[#117C9B] transition hover:bg-[#35C5EF] hover:text-white"
                      >
                        <span>
                          {isAr ? "عرض الكل" : `Shop All ${activeMegaItem.label}`}
                        </span>
                        <span aria-hidden="true">→</span>
                      </Link>
                    </div>

                    {hasNestedGroups ? (
                      /* 3-Level Studio Category Cards Grid (e.g. More) */
                      <div className="grid grid-cols-4 gap-3.5">
                        {subs.map((group) => (
                          <div
                            key={group.label}
                            onMouseEnter={() =>
                              setHoveredPreview({
                                label: group.label,
                                href: group.href,
                                image: group.image ?? activeMegaItem.image,
                              })
                            }
                            className="group/col rounded-2xl border border-zinc-100 bg-zinc-50/70 p-3.5 transition duration-150 hover:border-[#35C5EF]/60 hover:bg-[#F3FCFF] hover:shadow-xs"
                          >
                            <Link
                              href={href(group.href)}
                              onClick={() => setActiveMegaLabel(null)}
                              className="flex items-center gap-2 text-[13.5px] font-bold text-[#111111] transition group-hover/col:text-[#117C9B]"
                            >
                              <span className="h-2 w-2 shrink-0 rounded-full bg-[#35C5EF]" />
                              <span>{group.label}</span>
                            </Link>
                            {group.subItems && group.subItems.length > 0 ? (
                              <ul className="mt-2.5 space-y-1 ps-4">
                                {group.subItems.map((nested) => (
                                  <li key={nested.label}>
                                    <Link
                                      href={href(nested.href)}
                                      onClick={() => setActiveMegaLabel(null)}
                                      onMouseEnter={() =>
                                        setHoveredPreview({
                                          label: nested.label,
                                          href: nested.href,
                                          image:
                                            nested.image ??
                                            group.image ??
                                            activeMegaItem.image,
                                        })
                                      }
                                      className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[12.5px] text-zinc-600 transition hover:bg-white hover:text-[#117C9B]"
                                    >
                                      <span>{nested.label}</span>
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <Link
                                href={href(group.href)}
                                onClick={() => setActiveMegaLabel(null)}
                                className="mt-2 inline-flex items-center gap-1 ps-4 text-[12px] font-medium text-[#117C9B]/80 transition hover:text-[#117C9B]"
                              >
                                <span>{isAr ? "تصفح" : "Explore"}</span>
                                <span aria-hidden="true">→</span>
                              </Link>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      /* 2-Level Interactive Visual Product Cards Grid (Pins, Patches, Stickers, etc.) */
                      <div className="grid grid-cols-4 gap-3.5">
                        {subs.map((sub) => {
                          const isSelected = hoveredPreview?.label === sub.label;
                          return (
                            <Link
                              key={sub.label}
                              href={href(sub.href)}
                              onClick={() => setActiveMegaLabel(null)}
                              onMouseEnter={() =>
                                setHoveredPreview({
                                  label: sub.label,
                                  href: sub.href,
                                  image: sub.image ?? activeMegaItem.image,
                                })
                              }
                              className={`group/card flex flex-col rounded-2xl border p-3 transition duration-200 ${
                                isSelected
                                  ? "border-[#35C5EF] bg-[#F2FCFF] shadow-sm"
                                  : "border-zinc-100 bg-white hover:border-[#35C5EF]/70 hover:bg-[#F5FCFF] hover:shadow-sm"
                              }`}
                            >
                              <div className="flex h-24 w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#EEFAFE] to-[#D7F4FC] p-3">
                                {sub.image ? (
                                  <img
                                    src={sub.image}
                                    alt={sub.label}
                                    className="max-h-full max-w-full object-contain drop-shadow-xs transition duration-300 group-hover/card:scale-110"
                                  />
                                ) : (
                                  <span className="text-xs font-bold text-[#117C9B]">
                                    {sub.label}
                                  </span>
                                )}
                              </div>
                              <div className="mt-2.5 flex items-center justify-between gap-2 px-0.5">
                                <span className="line-clamp-1 text-[13px] font-semibold text-[#1A1A1A] transition group-hover/card:text-[#117C9B]">
                                  {sub.label}
                                </span>
                                <span
                                  aria-hidden="true"
                                  className="text-xs font-bold text-[#35C5EF] opacity-0 transition group-hover/card:translate-x-0.5 group-hover/card:opacity-100"
                                >
                                  →
                                </span>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Right: Hero Live Spotlight Card */}
                  <div className="relative col-span-3 flex flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-b from-[#E6F8FE] via-[#D8F4FC] to-[#C8EFFB] p-5 text-center ring-1 ring-[#35C5EF]/25">
                    <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/40 blur-2xl" />
                    <div className="relative z-10 flex justify-center">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#117C9B] shadow-2xs">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#35C5EF]" />
                        {isAr ? "تصميم مخصص" : "Custom Made"}
                      </span>
                    </div>

                    <div className="relative z-10 my-3 flex flex-1 items-center justify-center py-2">
                      {preview.image ? (
                        <img
                          src={preview.image}
                          alt={preview.label}
                          className="max-h-44 w-auto object-contain drop-shadow-[0_12px_20px_rgba(17,124,155,0.22)] transition duration-300"
                        />
                      ) : (
                        <span className="text-base font-bold text-[#117C9B]">
                          Mini-Merch
                        </span>
                      )}
                    </div>

                    <div className="relative z-10">
                      <p className="text-base font-bold text-[#111111]">
                        {preview.label}
                      </p>
                      <p className="mt-1 text-[11.5px] font-medium text-[#117C9B]">
                        {isAr
                          ? "تصميم مجاني • شحن سريع"
                          : "Free Artwork • No Minimums"}
                      </p>
                      <Link
                        href={href(preview.href)}
                        onClick={() => setActiveMegaLabel(null)}
                        className="mt-3.5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#111111] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#117C9B]"
                      >
                        <span>{isAr ? "تسوق الآن" : "Shop Now"}</span>
                        <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Brand Trust & Instant Quote Bar */}
              <div className="border-t border-zinc-100 bg-zinc-50/90">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
                  <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-zinc-600">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="font-bold text-[#117C9B]">✓</span>
                      {isAr ? "تصميم رقمي مجاني" : "Free Digital Artwork Proof"}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="font-bold text-[#117C9B]">✓</span>
                      {isAr ? "بدون حد أدنى للطلب" : "No Minimum Order"}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="font-bold text-[#117C9B]">✓</span>
                      {isAr ? "جودة مضمونة 100%" : "100% Quality Guarantee"}
                    </span>
                  </div>

                  <Link
                    href={href("/pages/upload-your-design")}
                    onClick={() => setActiveMegaLabel(null)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#35C5EF] px-4 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#117C9B]"
                  >
                    <span>
                      {isAr ? "ارفع تصميمك واحصل على عرض سعر" : "Upload Your Design — Get a Quote"}
                    </span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </div>
          </>
        );
      })()}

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
