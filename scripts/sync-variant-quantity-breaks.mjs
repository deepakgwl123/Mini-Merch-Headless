#!/usr/bin/env node
/**
 * Copies each variant's quantity-break tiers onto that variant.
 *
 * Checkout Functions cannot read a product metafield larger than 10,000 bytes.
 * Soft Enamel's packed custom.quantity_breaks table is larger than that, so the
 * discount function reads custom.quantity_breaks on the variant instead.
 * The product page and cart keep reading the existing product metafields.
 *
 * Re-run this after changing quantity-break prices:
 *   node scripts/sync-variant-quantity-breaks.mjs
 */

import fs from "node:fs";
import path from "node:path";

const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) process.loadEnvFile(envPath);

const STORE_DOMAIN = process.env.NEXT_PUBLIC_STORE_DOMAIN;
const CLIENT_ID = process.env.SHOPIFY_CLIENT_ID;
const CLIENT_SECRET = process.env.SHOPIFY_CLIENT_SECRET;
const API_VERSION = "2026-10";

if (!STORE_DOMAIN || !CLIENT_ID || !CLIENT_SECRET) {
  console.error(
    "Missing NEXT_PUBLIC_STORE_DOMAIN, SHOPIFY_CLIENT_ID, or SHOPIFY_CLIENT_SECRET in .env.local",
  );
  process.exit(1);
}

function isTier(value) {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof value.minQty === "number" &&
    typeof value.discountPercent === "number"
  );
}

function tiersFrom(value) {
  if (!Array.isArray(value)) return [];
  return value.filter(isTier).sort((a, b) => a.minQty - b.minQty);
}

function parseJson(raw) {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function resolveCartTiers(rawProductBreaks, rawVariantBreaks, variantId) {
  const packed = parseJson(rawProductBreaks);
  const variants =
    packed && typeof packed === "object" && !Array.isArray(packed)
      ? packed.variants
      : undefined;
  const variantTiers = variantId ? tiersFrom(variants?.[variantId]) : [];
  if (variantTiers.length) return variantTiers;

  if (rawVariantBreaks && variantId) {
    const legacy = parseJson(rawVariantBreaks);
    const fromLegacy = tiersFrom(legacy?.[variantId]);
    if (fromLegacy.length) return fromLegacy;
  }

  if (Array.isArray(packed)) return tiersFrom(packed);
  if (packed && typeof packed === "object") return tiersFrom(packed.tiers);
  return [];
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
  const json = await res.json();
  if (!json.access_token) {
    throw new Error("Could not get an Admin API token");
  }
  return json.access_token;
}

async function admin(token, query, variables) {
  const res = await fetch(
    `https://${STORE_DOMAIN}/admin/api/${API_VERSION}/graphql.json`,
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "X-Shopify-Access-Token": token,
      },
      body: JSON.stringify({ query, variables }),
    },
  );
  const json = await res.json();
  if (json.errors?.length) {
    throw new Error(json.errors.map((error) => error.message).join("; "));
  }
  return json.data;
}

async function ensureVariantDefinition(token) {
  const data = await admin(
    token,
    `mutation($definition: MetafieldDefinitionInput!) {
      metafieldDefinitionCreate(definition: $definition) {
        createdDefinition { id }
        userErrors { field message code }
      }
    }`,
    {
      definition: {
        name: "Quantity Breaks",
        namespace: "custom",
        key: "quantity_breaks",
        type: "json",
        ownerType: "PRODUCTVARIANT",
        description:
          "Quantity-break tiers for this variant, copied from the product quantity-break metafields for checkout.",
      },
    },
  );
  const errors = data.metafieldDefinitionCreate.userErrors.filter(
    (error) => error.code !== "TAKEN",
  );
  if (errors.length) {
    throw new Error(errors.map((error) => error.message).join("; "));
  }
}

async function loadProducts(token) {
  const products = [];
  let cursor = null;
  do {
    const data = await admin(
      token,
      `query($cursor: String) {
        products(first: 50, after: $cursor) {
          pageInfo { hasNextPage endCursor }
          nodes {
            handle
            quantityBreaks: metafield(namespace: "custom", key: "quantity_breaks") { value }
            variantQuantityBreaks: metafield(namespace: "custom", key: "quantity_breaks_by_variant") { value }
            variants(first: 100) { nodes { id } }
          }
        }
      }`,
      { cursor },
    );
    products.push(...data.products.nodes);
    cursor = data.products.pageInfo.hasNextPage
      ? data.products.pageInfo.endCursor
      : null;
  } while (cursor);
  return products;
}

async function setMetafields(token, metafields) {
  for (let i = 0; i < metafields.length; i += 25) {
    const batch = metafields.slice(i, i + 25);
    const data = await admin(
      token,
      `mutation($metafields: [MetafieldsSetInput!]!) {
        metafieldsSet(metafields: $metafields) {
          userErrors { field message }
        }
      }`,
      { metafields: batch },
    );
    if (data.metafieldsSet.userErrors.length) {
      throw new Error(
        data.metafieldsSet.userErrors.map((error) => error.message).join("; "),
      );
    }
  }
}

const token = await getAdminToken();
await ensureVariantDefinition(token);
const products = await loadProducts(token);
const metafields = [];

for (const product of products) {
  const productBreaks = product.quantityBreaks?.value;
  const legacyBreaks = product.variantQuantityBreaks?.value;
  if (!productBreaks && !legacyBreaks) continue;

  let wrote = 0;
  for (const variant of product.variants.nodes) {
    const tiers = resolveCartTiers(productBreaks, legacyBreaks, variant.id);
    if (!tiers.length) continue;
    const value = JSON.stringify(tiers);
    if (Buffer.byteLength(value) > 10000) {
      throw new Error(`${product.handle} variant tiers exceed 10000 bytes`);
    }
    metafields.push({
      ownerId: variant.id,
      namespace: "custom",
      key: "quantity_breaks",
      type: "json",
      value,
    });
    wrote += 1;
  }
  console.log(`${product.handle}: copied tiers onto ${wrote} variants`);
}

await setMetafields(token, metafields);
console.log(`Updated ${metafields.length} variant quantity-break metafields`);
