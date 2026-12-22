#!/usr/bin/env node
/**
 * Populates the Shopify online-store "Main menu" (handle: main-menu)
 * with the live Mini-Merch navigation (3 levels deep).
 *
 * Idempotent: updates the existing main-menu if present, otherwise creates it.
 *
 * Usage:
 *   node scripts/seed-main-menu.mjs
 */

import fs from "node:fs";
import path from "node:path";

const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  process.loadEnvFile(envPath);
}

const STORE_DOMAIN = process.env.NEXT_PUBLIC_STORE_DOMAIN;
const CLIENT_ID = process.env.SHOPIFY_CLIENT_ID;
const CLIENT_SECRET = process.env.SHOPIFY_CLIENT_SECRET;
const API_VERSION = "2026-10";
const MENU_HANDLE = "main-menu";
const MENU_TITLE = "Main menu";

if (!STORE_DOMAIN || !CLIENT_ID || !CLIENT_SECRET) {
  console.error(
    "Missing NEXT_PUBLIC_STORE_DOMAIN, SHOPIFY_CLIENT_ID, or SHOPIFY_CLIENT_SECRET in .env.local",
  );
  process.exit(1);
}

async function getAdminToken() {
  const res = await fetch(`https://${STORE_DOMAIN}/admin/oauth/access_token`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
    }),
  });
  if (!res.ok) {
    throw new Error(`Token exchange failed: ${res.status} ${await res.text()}`);
  }
  const data = await res.json();
  return data.access_token;
}

let ADMIN_TOKEN = "";

async function adminGraphql(query, variables = {}) {
  const res = await fetch(
    `https://${STORE_DOMAIN}/admin/api/${API_VERSION}/graphql.json`,
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "X-Shopify-Access-Token": ADMIN_TOKEN,
      },
      body: JSON.stringify({ query, variables }),
    },
  );
  const json = await res.json();
  if (json.errors) {
    throw new Error(`GraphQL errors: ${JSON.stringify(json.errors)}`);
  }
  return json.data;
}

/** Menu tree — mirrors the live mini-merch.com header (3 levels). */
const L = (title, url, children) => ({ title, url, children: children ?? [] });

const MENU_TREE = [
  L("Pins", "/collections/pins", [
    L("Soft Enamel Pins", "/products/soft-enamel-pins"),
    L("Hard Enamel Pins", "/collections/pins"),
    L("Acrylic Pins", "/collections/pins"),
    L("PVC Pins", "/collections/pins"),
    L("Die Struck Pins", "/collections/pins"),
    L("LED Pins", "/collections/pins"),
    L("Printed Pin", "/collections/pins"),
  ]),
  L("Patches", "/collections/patches", [
    L("Embroidered Patches", "/collections/patches"),
    L("PVC Patches", "/collections/patches"),
    L("Printed Patches", "/collections/patches"),
    L("Leather Patches", "/products/leather-patch"),
    L("Chenille Patches", "/collections/patches"),
  ]),
  L("Stickers", "/collections/stickers", [
    L("Die Cut Stickers", "/collections/stickers"),
    L("Circle Stickers", "/collections/stickers"),
    L("Oval Stickers", "/collections/stickers"),
    L("Square Stickers", "/collections/stickers"),
    L("Rectangle Stickers", "/collections/stickers"),
    L("Clear Sticker", "/collections/stickers"),
    L("Holographic Stickers", "/collections/stickers"),
    L("Static Window Cling", "/collections/stickers"),
    L("Sticker Roll", "/collections/stickers"),
    L("Sticker Packs", "/collections/stickers"),
    L("Sticker Sheet", "/collections/stickers"),
    L("Vinyl Decal", "/collections/stickers"),
    L("Glow in the Dark Stickers", "/collections/stickers"),
  ]),
  L("Keychains", "/collections/keychains", [
    L("Soft Enamel Keychains", "/collections/keychains"),
    L("Hard Enamel Keychains", "/collections/keychains"),
    L("Printed Keychains", "/collections/keychains"),
    L("PVC Keychains", "/collections/keychains"),
    L("Die Cast Keychains", "/collections/keychains"),
    L("Acrylic Keychains", "/collections/keychains"),
  ]),
  L("Magnets", "/collections/magnets", [
    L("Flat Vinyl Magnets", "/collections/magnets"),
    L("PVC Magnet", "/collections/magnets"),
    L("Metal Magnet", "/collections/magnets"),
    L("Acrylic Magnet", "/collections/magnets"),
    L("Die Cast Magnet", "/collections/magnets"),
  ]),
  L("More", "/search?q=", [
    L("Award Medals", "/search?q=medal", [
      L("Soft Enamel Medal", "/search?q=medal"),
      L("Hard Enamel Medal", "/search?q=medal"),
      L("Die Cast Medal", "/search?q=medal"),
    ]),
    L("Metal Jewelry", "/search?q=jewelry", [
      L("Earrings", "/search?q=jewelry"),
      L("Necklace + Charm", "/search?q=jewelry"),
    ]),
    L("Shoe Charms", "/search?q=charm"),
    L("Challenge Coins", "/search?q=coin"),
    L("Temporary Tattoos", "/search?q=tattoo", [
      L("Temporary Tattoos (Individual)", "/search?q=tattoo"),
      L("Temporary Tattoos (Sheet)", "/search?q=tattoo"),
    ]),
    L("Metal Buttons", "/search?q=button"),
    L("Golf Ball Markers", "/search?q=golf"),
    L("Lanyards", "/search?q=lanyard", [
      L("Dye Sub Lanyard", "/search?q=lanyard"),
      L("Nylon Lanyard", "/search?q=lanyard"),
      L("Woven Lanyard", "/search?q=lanyard"),
      L("Cord Lanyard", "/search?q=lanyard"),
      L("Wrist Lanyards", "/search?q=lanyard"),
    ]),
    L("Coasters", "/search?q=coaster", [
      L("Cardboard Coaster", "/search?q=coaster"),
      L("Ceramic Coasters", "/search?q=coaster"),
    ]),
    L("Holiday Ornaments", "/search?q=ornament", [
      L("Metal Ornament", "/search?q=ornament"),
      L("Acrylic Ornament", "/search?q=ornament"),
    ]),
  ]),
  L("Get a Quote", "/pages/upload-your-design"),
];

/** Converts the tree to Admin MenuItemCreateInput (recursive). */
function toMenuItemInput(node) {
  const input = {
    title: node.title,
    type: "HTTP",
    url: node.url,
  };
  if (node.children.length > 0) {
    input.items = node.children.map(toMenuItemInput);
  }
  return input;
}

async function findMainMenu() {
  const data = await adminGraphql(
    `query {
      menus(first: 50) {
        nodes { id handle title }
      }
    }`,
  );
  return data.menus.nodes.find((m) => m.handle === MENU_HANDLE) ?? null;
}

async function main() {
  console.log(`Authenticating with ${STORE_DOMAIN}…`);
  ADMIN_TOKEN = await getAdminToken();

  const items = MENU_TREE.map(toMenuItemInput);
  const existing = await findMainMenu();

  if (existing) {
    console.log(`Updating existing menu ${existing.id} (${existing.handle})…`);
    const data = await adminGraphql(
      `mutation ($id: ID!, $title: String!, $handle: String!, $items: [MenuItemUpdateInput!]!) {
        menuUpdate(id: $id, title: $title, handle: $handle, items: $items) {
          menu { id handle }
          userErrors { field message }
        }
      }`,
      { id: existing.id, title: MENU_TITLE, handle: MENU_HANDLE, items },
    );
    const errs = data.menuUpdate.userErrors;
    if (errs.length) throw new Error(JSON.stringify(errs));
    console.log("Updated:", data.menuUpdate.menu);
  } else {
    console.log("Creating main-menu…");
    const data = await adminGraphql(
      `mutation ($title: String!, $handle: String!, $items: [MenuItemCreateInput!]!) {
        menuCreate(title: $title, handle: $handle, items: $items) {
          menu { id handle }
          userErrors { field message }
        }
      }`,
      { title: MENU_TITLE, handle: MENU_HANDLE, items },
    );
    const errs = data.menuCreate.userErrors;
    if (errs.length) throw new Error(JSON.stringify(errs));
    console.log("Created:", data.menuCreate.menu);
  }

  console.log("Done. Refresh http://localhost:3000/ to verify.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
