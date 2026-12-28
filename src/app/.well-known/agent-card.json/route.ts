import { SITE_CONTACT, SITE_DESCRIPTION, SITE_LOGO, SITE_NAME, SITE_URL } from "@/lib/site";

/** A2A agent card: tells AI agents what the store offers and where its machine-readable docs live. */
export function GET() {
  const card = {
    protocolVersion: "0.3.0",
    name: `${SITE_NAME} Storefront`,
    description: `${SITE_DESCRIPTION} Browse the catalog, compare options and start a custom order with a free art proof.`,
    url: SITE_URL,
    version: "1.0.0",
    iconUrl: `${SITE_URL}${SITE_LOGO}`,
    documentationUrl: `${SITE_URL}/agents.md`,
    provider: { organization: SITE_NAME, url: SITE_URL },
    capabilities: { streaming: false, pushNotifications: false },
    defaultInputModes: ["text/plain"],
    defaultOutputModes: ["text/html", "text/markdown", "application/json"],
    skills: [
      {
        id: "browse-catalog",
        name: "Browse the catalog",
        description: `Collections and products are listed in ${SITE_URL}/llms.txt and ${SITE_URL}/sitemap.xml; product pages carry Product JSON-LD with prices and availability.`,
        tags: ["catalog", "products", "pins", "patches", "stickers"],
        examples: ["Show me custom soft enamel pins", "What patch types do you make?"],
      },
      {
        id: "search-products",
        name: "Search products",
        description: `Full-text product search at ${SITE_URL}/search?q={term}.`,
        tags: ["search"],
        examples: ["Search for keychains"],
      },
      {
        id: "custom-order",
        name: "Start a custom order",
        description: `Pick options on a product page, upload artwork and check out; every order gets a free digital proof. Questions: ${SITE_CONTACT.email}.`,
        tags: ["order", "checkout", "custom"],
        examples: ["Order 100 hard enamel pins with my logo"],
      },
    ],
  };

  return Response.json(card, {
    headers: { "Cache-Control": "public, max-age=3600" },
  });
}
