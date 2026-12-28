import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
    rules: [
      {
        userAgent: "*",
        disallow: [
          "/admin",
          "/cart",
          "/account",
          "/checkout",
          "/buy/",
          "/api/",
          "/__shopify",
          "/search",
          "/collections/*sort_by*",
          "/collections/*filter*&*filter*",
          // Arabic locale prefix
          "/ar/cart",
          "/ar/account",
          "/ar/search",
          "/ar/api/",
        ],
      },
      {
        userAgent: "adsbot-google",
        disallow: ["/cart", "/account", "/checkout", "/search"],
      },
    ],
  };
}
