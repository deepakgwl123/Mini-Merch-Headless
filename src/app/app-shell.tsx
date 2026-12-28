import { gql } from "@shopify/hydrogen";
import { cacheLife } from "next/cache";
import { connection } from "next/server";
import type { ReactNode } from "react";

import { AnnouncementBar } from "@/components/AnnouncementBar";
import { CartDrawer } from "@/components/CartDrawer";
import { Footer } from "@/components/Footer";
import {
  Header,
  type HeaderMenuStyle,
  type HeaderNavItem,
} from "@/components/Header";
import { cartHandlers } from "@/lib/cart-handlers";
import { shopifyScriptsShop } from "@/lib/config";
import { getMessages, isRtlLanguage } from "@/lib/messages";
import { createLocaleStorefrontClient, getStorefrontClient } from "@/lib/storefront";
import { Providers } from "./providers";

const MAIN_MENU_QUERY = gql(`
  query MainMenuAndStyle(
    $handle: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    headerSettings: metaobject(
      handle: {
        type: "app--461502611457--header_settings"
        handle: "main"
      }
    ) {
      field(key: "menu_layout") {
        value
      }
    }
    shop {
      headerMenuStyle: metafield(namespace: "custom", key: "header_menu_style") {
        value
      }
    }
    footerMenu: menu(handle: "footer") {
      items {
        id
        title
        url
      }
    }
    menu(handle: $handle) {
      title
      items {
        id
        title
        url
        resource {
          __typename
          ... on Collection {
            image {
              url
              altText
            }
          }
          ... on Product {
            featuredImage {
              url
              altText
            }
          }
        }
        items {
          id
          title
          url
          resource {
            __typename
            ... on Collection {
              image {
                url
                altText
              }
            }
            ... on Product {
              featuredImage {
                url
                altText
              }
            }
          }
          items {
            id
            title
            url
            resource {
              __typename
              ... on Collection {
                image {
                  url
                  altText
                }
              }
              ... on Product {
                featuredImage {
                  url
                  altText
                }
              }
            }
          }
        }
      }
    }
    products(first: 20) {
      nodes {
        handle
        featuredImage {
          url
        }
      }
    }
  }
`);

/** Fetches each top-level menu collection's Shopify image by handle (managed in Shopify Admin → Collections). */
async function fetchCollectionImagesByHandle(
  storefrontClient: Awaited<ReturnType<typeof getStorefrontClient>>,
  handles: string[],
): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  if (handles.length === 0) return map;

  const fields = handles
    .map(
      (handle, i) =>
        `c${i}: collection(handle: ${JSON.stringify(handle)}) { image { url } }`,
    )
    .join("\n");

  const { data } = await storefrontClient.graphql(`query MenuCollectionImages { ${fields} }`, {
    variables: {},
  });

  const dataRecord = data as unknown as
    | Record<string, { image?: { url?: string } | null } | null>
    | undefined;
  handles.forEach((handle, i) => {
    const url = dataRecord?.[`c${i}`]?.image?.url;
    if (url) map.set(handle, url);
  });
  return map;
}

const FALLBACK_IMAGES: Record<string, string> = {
  "soft enamel": "https://mini-merch.com/cdn/shop/products/CopyofPIC14Resized_360x.png?v=1666651533",
  "hard enamel": "https://mini-merch.com/cdn/shop/files/67106CD2-DD4D-45C2-82A7-B4DA673E402C_360x.png?v=1761594879",
  acrylic: "https://mini-merch.com/cdn/shop/files/IMG-3098_360x.png?v=1761595359",
  pvc: "https://mini-merch.com/cdn/shop/products/Pin_WBResized_360x.png?v=1665476837",
  "die struck": "https://mini-merch.com/cdn/shop/products/die_struck_pinResized_360x.png?v=1665476553",
  led: "https://mini-merch.com/cdn/shop/files/Untitled_design_360x.png?v=1762784221",
  printed: "https://mini-merch.com/cdn/shop/products/Printed_Pin1_360x.png?v=1669914282",
  leather: "https://mini-merch.com/cdn/shop/files/Denim_Patch_Final_370X420.jpg?v=1665500046",
  embroidered: "https://mini-merch.com/cdn/shop/files/Recent_Projects_Patch_800x.png?v=1686664434",
  chenille: "https://mini-merch.com/cdn/shop/files/Recent_Projects_Patch_800x.png?v=1686664434",
  woven: "https://mini-merch.com/cdn/shop/files/Denim_Patch_Final_370X420.jpg?v=1665500046",
  patch: "https://mini-merch.com/cdn/shop/files/Recent_Projects_Patch_800x.png?v=1686664434",
  sticker: "https://mini-merch.com/cdn/shop/files/01__2__Updated_370X420.jpg?v=1665418613",
  holographic: "https://mini-merch.com/cdn/shop/files/01__2__Updated_370X420.jpg?v=1665418613",
  keychain: "https://mini-merch.com/cdn/shop/files/Keychain_fixed.png?v=1665418613",
  magnet: "https://mini-merch.com/cdn/shop/files/67106CD2-DD4D-45C2-82A7-B4DA673E402C_360x.png?v=1761594879",
  pin: "https://mini-merch.com/cdn/shop/products/CopyofPIC14Resized_360x.png?v=1666651533",
  more: "https://cdn.shopify.com/s/files/1/0661/6468/7082/files/3_4.png?v=1747405974",
};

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

function extractResourceImage(
  resource:
    | {
        __typename?: string;
        image?: { url: string } | null;
        featuredImage?: { url: string } | null;
      }
    | null
    | undefined,
  href: string,
  title: string,
  productImageByHandle: Map<string, string>,
): string | undefined {
  if (resource?.featuredImage?.url) return resource.featuredImage.url;
  if (resource?.image?.url) return resource.image.url;

  // Match /products/<handle> to live Shopify product image even for HTTP menu links
  const prodMatch = href.match(/^\/products\/([^/?#]+)/);
  if (prodMatch) {
    const fromStore = productImageByHandle.get(prodMatch[1]);
    if (fromStore) return fromStore;
  }

  // Fallback by keyword so every Mega Menu panel always displays a crisp image
  const lower = title.toLowerCase();
  for (const [key, url] of Object.entries(FALLBACK_IMAGES)) {
    if (lower.includes(key)) return url;
  }
  return undefined;
}

function resolveMenuStyle(raw: string | null | undefined): HeaderMenuStyle {
  const normalized = (
    raw ||
    process.env.NEXT_PUBLIC_HEADER_MENU_STYLE ||
    "dropdown"
  )
    .trim()
    .toLowerCase();
  return normalized.includes("mega") ? "mega" : "dropdown";
}

/** Menus are the same for every visitor of a locale, so they're cached instead of fetched per request. */
async function getShellNavigation(pathPrefix: string) {
  "use cache";
  cacheLife("hours");

  const storefrontClient = createLocaleStorefrontClient(pathPrefix);

  let menuItems: HeaderNavItem[] = [];
  let usefulLinks: { label: string; href: string }[] = [];
  let defaultMenuStyle: HeaderMenuStyle = resolveMenuStyle(undefined);

  try {
    const { data } = await storefrontClient.graphql(MAIN_MENU_QUERY, {
      variables: { handle: "main-menu" },
    });

    const styleFromMetaobject = data?.headerSettings?.field?.value;
    const menuTitleLower = (data?.menu?.title ?? "").toLowerCase();
    const styleFromMenuTitle = menuTitleLower.includes("dropdown")
      ? "dropdown"
      : menuTitleLower.includes("mega")
        ? "mega"
        : undefined;
    defaultMenuStyle = resolveMenuStyle(
      styleFromMetaobject ??
        styleFromMenuTitle ??
        data?.shop?.headerMenuStyle?.value,
    );

    const productImageByHandle = new Map<string, string>();
    for (const p of data?.products?.nodes ?? []) {
      if (p.featuredImage?.url) {
        productImageByHandle.set(p.handle, p.featuredImage.url);
      }
    }

    // Shopify collection images for top-level menu items (managed in Shopify Admin → Collections)
    const topLevelCollectionHandles = Array.from(
      new Set(
        (data?.menu?.items ?? [])
          .map((item) => toRelativeMenuHref(item.url).match(/^\/collections\/([^/?#]+)/)?.[1])
          .filter((h): h is string => Boolean(h)),
      ),
    );
    const collectionImageByHandle = await fetchCollectionImagesByHandle(
      storefrontClient,
      topLevelCollectionHandles,
    );

    menuItems = (data?.menu?.items ?? []).map((item) => {
      const itemHref = toRelativeMenuHref(item.url);
      const collectionMatch = itemHref.match(/^\/collections\/([^/?#]+)/);
      // Top-level menu items use their linked collection's Shopify image
      const res = item.resource as
        | { image?: { url?: string } | null; featuredImage?: { url?: string } | null }
        | null
        | undefined;
      const topLevelImage =
        (res?.image?.url ??
          res?.featuredImage?.url ??
          (collectionMatch
            ? collectionImageByHandle.get(collectionMatch[1])
            : undefined)) ??
        extractResourceImage(
          item.resource,
          itemHref,
          item.title,
          productImageByHandle,
        );
      return {
        label: item.title,
        href: itemHref,
        image: topLevelImage,
        subItems:
          item.items && item.items.length > 0
            ? item.items.map((sub) => {
                const subHref = toRelativeMenuHref(sub.url);
                return {
                  label: sub.title,
                  href: subHref,
                  image: extractResourceImage(
                    sub.resource,
                    subHref,
                    sub.title,
                    productImageByHandle,
                  ),
                  subItems:
                    sub.items && sub.items.length > 0
                      ? sub.items.map((nested) => {
                          const nestedHref = toRelativeMenuHref(nested.url);
                          return {
                            label: nested.title,
                            href: nestedHref,
                            image: extractResourceImage(
                              nested.resource,
                              nestedHref,
                              nested.title,
                              productImageByHandle,
                            ),
                          };
                        })
                      : undefined,
                };
              })
            : undefined,
      };
    });
    const rawFooterItems = data?.footerMenu?.items ?? [];
    if (rawFooterItems.length > 0) {
      usefulLinks = rawFooterItems
        .filter((item) => item?.title && item?.url)
        .map((item) => ({
          label: item.title,
          href: toRelativeMenuHref(item.url),
        }));
    }
  } catch {
    menuItems = [];
  }

  return { menuItems, usefulLinks, defaultMenuStyle };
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

  const { menuItems, usefulLinks, defaultMenuStyle } = await getShellNavigation(
    locale.pathPrefix,
  );

  return (
    <Providers locale={locale} shop={shopifyScriptsShop} cartData={cartData}>
      <div
        dir={rtl ? "rtl" : "ltr"}
        lang={rtl ? "ar" : "en"}
        className="flex min-h-dvh flex-col"
      >
        <AnnouncementBar messages={messages} />
        <Header menuItems={menuItems} defaultMenuStyle={defaultMenuStyle} />
        <main className="flex-1">{children}</main>
        <Footer
          messages={messages}
          pathPrefix={locale.pathPrefix}
          usefulLinks={usefulLinks}
        />
        <CartDrawer />
      </div>
    </Providers>
  );
}
