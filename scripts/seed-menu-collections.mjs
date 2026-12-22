#!/usr/bin/env node
/**
 * Creates the Shopify collections that the Main menu links to
 * (/collections/pins, /collections/patches, ...), sets their images, and
 * publishes them to the Online Store. The header's mega menu reads each
 * collection's image from Shopify, so the client can change menu images
 * from Shopify Admin → Products → Collections.
 *
 * Idempotent: existing collections (by handle) are skipped.
 *
 * Usage:
 *   node scripts/seed-menu-collections.mjs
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

if (!STORE_DOMAIN || !CLIENT_ID || !CLIENT_SECRET) {
  console.error(
    "Missing NEXT_PUBLIC_STORE_DOMAIN, SHOPIFY_CLIENT_ID, or SHOPIFY_CLIENT_SECRET in .env.local",
  );
  process.exit(1);
}

/** Menu-level categories → collection handle + starter image (editable later in Shopify Admin). */
const MENU_COLLECTIONS = [
  {
    handle: "pins",
    title: "Pins",
    image:
      "https://mini-merch.com/cdn/shop/products/CopyofPIC14Resized_360x.png?v=1666651533",
  },
  {
    handle: "patches",
    title: "Patches",
    image:
      "https://mini-merch.com/cdn/shop/files/Recent_Projects_Patch_800x.png?v=1686664434",
  },
  {
    handle: "stickers",
    title: "Stickers",
    image:
      "https://mini-merch.com/cdn/shop/files/01__2__Updated_370X420.jpg?v=1665418613",
  },
  {
    handle: "keychains",
    title: "Keychains",
    image:
      "https://mini-merch.com/cdn/shop/files/Keychain_fixed.png?v=1665418613",
  },
  {
    handle: "magnets",
    title: "Magnets",
    image:
      "https://mini-merch.com/cdn/shop/files/67106CD2-DD4D-45C2-82A7-B4DA673E402C_360x.png?v=1761594879",
  },
];

let ADMIN_TOKEN = "";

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

async function findCollectionByHandle(handle) {
  const data = await adminGraphql(
    `query ($query: String!) {
      collections(first: 5, query: $query) {
        nodes { id handle title }
      }
    }`,
    { query: `handle:${handle}` },
  );
  return data.collections.nodes.find((c) => c.handle === handle) ?? null;
}

/** All sales-channel publications — matches how existing collections are published (Storefront API + Online Store). */
async function getAllPublicationIds() {
  const data = await adminGraphql(
    `query {
      publications(first: 50) {
        nodes { id name }
      }
    }`,
  );
  return data.publications.nodes.map((p) => p.id);
}

async function createCollection({ handle, title, image }) {
  const data = await adminGraphql(
    `mutation ($input: CollectionInput!) {
      collectionCreate(input: $input) {
        collection { id handle }
        userErrors { field message }
      }
    }`,
    {
      input: {
        handle,
        title,
        image: { src: image, altText: `${title} collection` },
      },
    },
  );
  const payload = data.collectionCreate;
  if (payload.userErrors?.length) {
    throw new Error(
      `collectionCreate(${handle}) failed: ${JSON.stringify(payload.userErrors)}`,
    );
  }
  return payload.collection;
}

async function publishToAllChannels(collectionId, publicationIds) {
  const data = await adminGraphql(
    `mutation ($id: ID!, $input: [PublicationInput!]!) {
      publishablePublish(id: $id, input: $input) {
        userErrors { field message }
      }
    }`,
    { id: collectionId, input: publicationIds.map((publicationId) => ({ publicationId })) },
  );
  const errors = data.publishablePublish.userErrors;
  if (errors?.length) {
    throw new Error(`publish failed: ${JSON.stringify(errors)}`);
  }
}

async function main() {
  console.log(`Authenticating with ${STORE_DOMAIN}…`);
  ADMIN_TOKEN = await getAdminToken();
  const publicationIds = await getAllPublicationIds();

  for (const def of MENU_COLLECTIONS) {
    let collection = await findCollectionByHandle(def.handle);
    if (collection) {
      console.log(`✓ /collections/${def.handle} already exists.`);
    } else {
      collection = await createCollection(def);
      console.log(`+ Created /collections/${def.handle} (${collection.id}).`);
    }
    await publishToAllChannels(collection.id, publicationIds);
    console.log(`  → published to ${publicationIds.length} sales channels.`);
  }

  console.log("Done.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
