import {
  createPredictiveSearchServerHandlers,
  createShopifyRequestContext,
  createStorefrontClient,
  handleShopifyRoutes,
} from "@shopify/hydrogen";
import { NextResponse, type NextRequest } from "next/server";

import { cartHandlers } from "@/lib/cart-handlers";
import { storefrontConfig } from "@/lib/config";
import { i18n } from "@/lib/i18n";
import { routeTemplates } from "@/lib/route-templates";

const predictiveSearchHandlers = createPredictiveSearchServerHandlers();

const CACHEABLE_PUBLIC_ASSETS = new Set([
  "/home-hero.webp",
  "/minimerch-logo-192.png",
  "/minimerch-logo.png",
]);

export async function proxy(request: NextRequest) {
  // Cart personalization marks every proxied response no-store. These images
  // are the same for every visitor, and the homepage hero preload only helps
  // when the browser can reuse that download.
  if (CACHEABLE_PUBLIC_ASSETS.has(request.nextUrl.pathname)) {
    const response = NextResponse.next();
    response.headers.set("Cache-Control", "public, max-age=31536000, immutable");
    return response;
  }

  const requestContext = createShopifyRequestContext({ request, i18n });

  const storefrontClient = createStorefrontClient({
    type: "public",
    requestContext,
    config: {
      storeDomain: storefrontConfig.storeDomain,
      publicStorefrontToken: storefrontConfig.publicStorefrontToken,
    },
  });

  // Hydrogen-owned routes: /api/cart, /api/predictive-search, /api/graphiql,
  // /admin, /checkout, ?variant= redirects, etc. Returns null when unmatched.
  const shopifyRoute = handleShopifyRoutes({
    request,
    requestContext,
    storefrontClient,
    routeTemplates,
    handlers: [cartHandlers, predictiveSearchHandlers],
  });
  if (shopifyRoute) return shopifyRoute;

  // Forward the original URL (x-storefront-url) so Server Components and
  // not-found.tsx can resolve the locale.
  const requestHeaders = requestContext.getForwardedRequestHeaders();
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  requestContext.markResponseAsPersonalized("cart");

  // Next.js drops a route handler's header when the proxy already set it, so
  // leave `Link` to the route (see hydrogen-request-handlers nextjs reference).
  const link = response.headers.get("link");
  requestContext.applyResponseHeaders(response.headers);
  if (link === null) response.headers.delete("link");
  else response.headers.set("link", link);

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|_next/data|favicon.ico).*)"],
};
