"use client";

import type {
  ShopifyMatchedLocale,
  ShopifyScriptsShop,
} from "@shopify/hydrogen";
import { LocaleProvider, ShopifyScripts } from "@shopify/hydrogen/react";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { CartProvider } from "@/lib/cart";
import type { cartHandlers } from "@/lib/cart-handlers";
import { isRtlLanguage } from "@/lib/messages";
import { routeTemplates } from "@/lib/route-templates";

// Guard against Next.js 16 Turbopack dev-mode negative-timestamp TypeError on `[Prefetch]` performance.measure calls
if (
  process.env.NODE_ENV === "development" &&
  typeof window !== "undefined" &&
  typeof window.performance?.measure === "function"
) {
  const origMeasure = window.performance.measure.bind(window.performance);
  window.performance.measure = ((...args: Parameters<Performance["measure"]>) => {
    try {
      return origMeasure(...args);
    } catch (err) {
      if (
        err instanceof TypeError &&
        String(err.message).includes("cannot have a negative time stamp")
      ) {
        return undefined as unknown as PerformanceMeasure;
      }
      throw err;
    }
  }) as Performance["measure"];
}

type CartData = Awaited<ReturnType<typeof cartHandlers.get>>["data"];

export function Providers({
  locale,
  shop,
  cartData,
  children,
}: {
  locale: ShopifyMatchedLocale;
  shop: ShopifyScriptsShop;
  cartData: Promise<CartData>;
  children: ReactNode;
}) {
  const router = useRouter();
  const rtl = isRtlLanguage(locale.language);

  useEffect(() => {
    document.documentElement.dir = rtl ? "rtl" : "ltr";
    document.documentElement.lang = rtl ? "ar" : "en";
  }, [rtl]);

  return (
    <LocaleProvider locale={locale}>
      <ShopifyScripts
        shop={shop}
        i18n={locale}
        routes={routeTemplates}
        navigate={(url) => router.push(url)}
      />
      <CartProvider initialData={cartData}>{children}</CartProvider>
    </LocaleProvider>
  );
}
