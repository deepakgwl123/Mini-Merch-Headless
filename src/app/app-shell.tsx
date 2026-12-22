import { gql } from "@shopify/hydrogen";
import { connection } from "next/server";
import type { ReactNode } from "react";

import { AnnouncementBar } from "@/components/AnnouncementBar";
import { CartDrawer } from "@/components/CartDrawer";
import { Footer } from "@/components/Footer";
import { Header, type HeaderNavItem } from "@/components/Header";
import { cartHandlers } from "@/lib/cart-handlers";
import { shopifyScriptsShop } from "@/lib/config";
import { getMessages, isRtlLanguage } from "@/lib/messages";
import { getStorefrontClient } from "@/lib/storefront";
import { Providers } from "./providers";

const MAIN_MENU_QUERY = gql(`
  query MainMenu(
    $handle: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    menu(handle: $handle) {
      items {
        id
        title
        url
        items {
          id
          title
          url
          items {
            id
            title
            url
          }
        }
      }
    }
  }
`);

function toRelativeMenuHref(rawUrl: string | null | undefined): string {
  if (!rawUrl) return "/";
  try {
    const parsed = new URL(rawUrl);
    if (
      parsed.hostname.endsWith(".myshopify.com") ||
      parsed.hostname.includes("mini-merch")
    ) {
      return `${parsed.pathname}${parsed.search}${parsed.hash}` || "/";
    }
    return rawUrl;
  } catch {
    return rawUrl.startsWith("/") ? rawUrl : `/${rawUrl}`;
  }
}

export async function AppShell({ children }: { children: ReactNode }) {
  await connection();

  const storefrontClient = await getStorefrontClient();
  const locale = storefrontClient.locale;
  const messages = getMessages(locale.language);
  const rtl = isRtlLanguage(locale.language);

  const cartData = cartHandlers
    .get({ storefrontClient })
    .then(({ data }) => data);

  let menuItems: HeaderNavItem[] = [];
  try {
    const { data } = await storefrontClient.graphql(MAIN_MENU_QUERY, {
      variables: { handle: "main-menu" },
    });
    menuItems = (data?.menu?.items ?? []).map((item) => ({
      label: item.title,
      href: toRelativeMenuHref(item.url),
      subItems:
        item.items && item.items.length > 0
          ? item.items.map((sub) => ({
              label: sub.title,
              href: toRelativeMenuHref(sub.url),
              subItems:
                sub.items && sub.items.length > 0
                  ? sub.items.map((nested) => ({
                      label: nested.title,
                      href: toRelativeMenuHref(nested.url),
                    }))
                  : undefined,
            }))
          : undefined,
    }));
  } catch {
    menuItems = [];
  }

  return (
    <Providers locale={locale} shop={shopifyScriptsShop} cartData={cartData}>
      <div
        dir={rtl ? "rtl" : "ltr"}
        lang={rtl ? "ar" : "en"}
        className="flex min-h-dvh flex-col"
      >
        <AnnouncementBar messages={messages} />
        <Header menuItems={menuItems} />
        <main className="flex-1">{children}</main>
        <Footer messages={messages} pathPrefix={locale.pathPrefix} />
        <CartDrawer />
      </div>
    </Providers>
  );
}
