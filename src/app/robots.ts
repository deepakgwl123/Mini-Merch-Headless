import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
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
