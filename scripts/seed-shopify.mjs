#!/usr/bin/env node
/**
 * Idempotent Shopify Admin API seed script for Headless Mini-Merch.
 *
 * Creates:
 *  - Metafield definitions: custom.quantity_breaks, custom.addons (PUBLIC_READ on Storefront API)
 *  - Paid add-on products (clutch upgrades, backcard, adhesive backing, rush production)
 *  - PDP 1: Soft Enamel Pin (handle: soft-enamel-pins) with Size x Plating variants, images, metafields & Arabic translations
 *  - PDP 2: Leather Patch (handle: leather-patch) with Color x Size variants, images, metafields & Arabic translations
 *  - Publishes all seeded products to Headless & Online Store channels
 *
 * Usage:
 *   node scripts/seed-shopify.mjs
 */

import fs from "node:fs";
import path from "node:path";

// Load .env.local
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
  if (!res.ok || json.errors) {
    throw new Error(
      `Admin GraphQL error: ${JSON.stringify(json.errors ?? json, null, 2)}`,
    );
  }
  return json.data;
}

async function ensureMetafieldDefinition({ name, namespace, key, type, description }) {
  const existing = await adminGraphql(
    `query ($namespace: String!, $key: String!) {
      metafieldDefinitions(first: 1, ownerType: PRODUCT, namespace: $namespace, key: $key) {
        nodes { id name key access { storefront } }
      }
    }`,
    { namespace, key },
  );

  if (existing.metafieldDefinitions.nodes.length > 0) {
    console.log(`✓ Metafield definition ${namespace}.${key} already exists`);
    return existing.metafieldDefinitions.nodes[0].id;
  }

  const res = await adminGraphql(
    `mutation ($definition: MetafieldDefinitionInput!) {
      metafieldDefinitionCreate(definition: $definition) {
        createdDefinition { id key }
        userErrors { field message }
      }
    }`,
    {
      definition: {
        name,
        namespace,
        key,
        type,
        description,
        ownerType: "PRODUCT",
        access: { storefront: "PUBLIC_READ" },
      },
    },
  );

  const errs = res.metafieldDefinitionCreate.userErrors;
  if (errs.length) {
    throw new Error(`metafieldDefinitionCreate(${key}): ${JSON.stringify(errs)}`);
  }
  console.log(`+ Created metafield definition ${namespace}.${key}`);
  return res.metafieldDefinitionCreate.createdDefinition.id;
}

async function getPublicationIds() {
  const data = await adminGraphql(`query {
    publications(first: 20) {
      nodes { id name }
    }
  }`);
  const pubs = data.publications.nodes;
  console.log(
    `Found ${pubs.length} publications: ${pubs.map((p) => p.name).join(", ")}`,
  );
  return pubs.map((p) => p.id);
}

async function publishProduct(productId, publicationIds) {
  if (!publicationIds.length) return;
  const res = await adminGraphql(
    `mutation ($id: ID!, $input: [PublicationInput!]!) {
      publishablePublish(id: $id, input: $input) {
        userErrors { field message }
      }
    }`,
    {
      id: productId,
      input: publicationIds.map((publicationId) => ({ publicationId })),
    },
  );
  if (res.publishablePublish.userErrors.length) {
    console.warn(
      `  publish warnings for ${productId}:`,
      res.publishablePublish.userErrors,
    );
  }
}

async function findProductByHandle(handle) {
  const data = await adminGraphql(
    `query ($handle: String!) {
      productByHandle(handle: $handle) {
        id
        handle
        title
        variants(first: 50) {
          nodes { id title price }
        }
      }
    }`,
    { handle },
  );
  return data.productByHandle;
}

async function upsertProduct({
  handle,
  title,
  descriptionHtml,
  vendor = "Mini-Merch",
  productType,
  tags = [],
  productOptions,
  variants,
  files = [],
  metafields = [],
}) {
  const existing = await findProductByHandle(handle);

  const input = {
    ...(existing ? { id: existing.id } : {}),
    handle,
    title,
    descriptionHtml,
    vendor,
    productType,
    tags,
    status: "ACTIVE",
    productOptions,
    variants,
    ...(files.length ? { files } : {}),
    metafields,
  };

  const res = await adminGraphql(
    `mutation ($input: ProductSetInput!) {
      productSet(synchronous: true, input: $input) {
        product {
          id
          handle
          title
          variants(first: 50) {
            nodes { id title price }
          }
        }
        userErrors { field message }
      }
    }`,
    { input },
  );

  const errs = res.productSet.userErrors;
  if (errs.length) {
    throw new Error(`productSet(${handle}): ${JSON.stringify(errs)}`);
  }
  const product = res.productSet.product;
  console.log(
    `${existing ? "↻ Updated" : "+ Created"} product "${product.title}" (${product.handle}) — ${product.variants.nodes.length} variants`,
  );
  return product;
}

async function registerArabicTranslation(productId, { title, body_html }) {
  // Fetch translatable digests first
  const digData = await adminGraphql(
    `query ($id: ID!) {
      translatableResource(resourceId: $id) {
        translatableContent { key digest }
      }
    }`,
    { id: productId },
  );
  const content = digData.translatableResource?.translatableContent ?? [];
  const digestByKey = Object.fromEntries(content.map((c) => [c.key, c.digest]));

  const translations = [];
  if (title && digestByKey.title) {
    translations.push({
      locale: "ar",
      key: "title",
      value: title,
      translatableContentDigest: digestByKey.title,
    });
  }
  if (body_html && digestByKey.body_html) {
    translations.push({
      locale: "ar",
      key: "body_html",
      value: body_html,
      translatableContentDigest: digestByKey.body_html,
    });
  }
  if (!translations.length) return;

  const res = await adminGraphql(
    `mutation ($resourceId: ID!, $translations: [TranslationInput!]!) {
      translationsRegister(resourceId: $resourceId, translations: $translations) {
        userErrors { field message }
      }
    }`,
    { resourceId: productId, translations },
  );
  if (res.translationsRegister.userErrors.length) {
    console.warn(
      `  translation warnings for ${productId}:`,
      res.translationsRegister.userErrors,
    );
  } else {
    console.log(`  ✓ Registered Arabic translation for ${productId}`);
  }
}

async function main() {
  console.log(`Connecting to ${STORE_DOMAIN} (Admin API ${API_VERSION})...`);
  ADMIN_TOKEN = await getAdminToken();
  console.log("✓ Admin token acquired");

  // 1. Metafield definitions
  await ensureMetafieldDefinition({
    name: "Quantity Breaks",
    namespace: "custom",
    key: "quantity_breaks",
    type: "json",
    description: "Tiered bulk pricing rules [{ minQty, discountPercent, label }]",
  });
  await ensureMetafieldDefinition({
    name: "Product Add-ons",
    namespace: "custom",
    key: "addons",
    type: "json",
    description: "Optional paid add-ons linked to add-on product variants",
  });

  // 2. Publications
  const publicationIds = await getPublicationIds();

  // 3. Add-on products (100% matched to live mini-merch.com)
  const addonSpecs = [
    {
      handle: "addon-rubber-clutch",
      title: "Rubber Clutch",
      titleAr: "قفل مطاطي",
      descriptionHtml: "<p>Soft rubber pin clutch backing (included free).</p>",
      price: "0.00",
      perUnit: true,
    },
    {
      handle: "addon-metal-butterfly-clutch",
      title: "Metal Butterfly Clutch",
      titleAr: "قفل معدني فراشة",
      descriptionHtml: "<p>Classic metal butterfly pin clutch (included free).</p>",
      price: "0.00",
      perUnit: true,
    },
    {
      handle: "addon-locking-clutch",
      title: "Locking Back Clutch",
      titleAr: "قفل خلفي محكم",
      descriptionHtml: "<p>Heavy-duty locking pin clutch for extra security.</p>",
      price: "0.55",
      perUnit: true,
    },
    {
      handle: "addon-back-stamp",
      title: "Back Stamp",
      titleAr: "ختم خلفي",
      descriptionHtml: "<p>Custom raised or recessed logo stamp on the back of your pin.</p>",
      price: "0.40",
      perUnit: true,
    },
    {
      handle: "addon-custom-backcard",
      title: "Backing Cards",
      titleAr: "بطاقات خلفية مخصصة",
      descriptionHtml: "<p>Full-color branded backing card for retail presentation.</p>",
      price: "0.80",
      perUnit: true,
    },
    {
      handle: "addon-magnet-clutch",
      title: "Magnet Back",
      titleAr: "خلفية مغناطيسية",
      descriptionHtml: "<p>No-hole magnetic backing for jackets and shirts.</p>",
      price: "0.40",
      perUnit: true,
    },
    {
      handle: "addon-laser-engraved",
      title: "Laser Engraved",
      titleAr: "نقش بالليزر",
      descriptionHtml: "<p>Precision laser engraving on the back of each pin.</p>",
      price: "0.40",
      perUnit: true,
    },
    {
      handle: "addon-velcro-backing",
      title: "Velcro Backing",
      titleAr: "خلفية فيلكرو",
      descriptionHtml: "<p>Hook-and-loop Velcro backing for easy attachment to gear and hats.</p>",
      price: "0.08",
      perUnit: true,
    },
  ];

  const addonMap = {};
  for (const spec of addonSpecs) {
    const product = await upsertProduct({
      handle: spec.handle,
      title: spec.title,
      descriptionHtml: spec.descriptionHtml,
      productType: "Add-on",
      tags: ["addon"],
      productOptions: [{ name: "Title", values: [{ name: "Default Title" }] }],
      variants: [
        {
          optionValues: [{ optionName: "Title", name: "Default Title" }],
          price: spec.price,
          inventoryPolicy: "CONTINUE",
        },
      ],
    });
    await publishProduct(product.id, publicationIds);
    await registerArabicTranslation(product.id, { title: spec.titleAr });
    addonMap[spec.handle] = {
      handle: spec.handle,
      title: spec.title,
      titleAr: spec.titleAr,
      variantId: product.variants.nodes[0].id,
      price: Number(spec.price),
      perUnit: spec.perUnit,
    };
  }

  // 4. PDP 1: Soft Enamel Pin (all 9 sizes from mini-merch.com, $4.25 base, Plating-linked images)
  const pinSizes = ['0.75"', '1"', '1.25"', '1.5"', '2"', '2.5"', '3"', '4"', '5"'];
  const pinPlatings = ["Black", "Silver", "Gold"];
  const pinPlatingImage = {
    Black:
      "https://cdn.shopify.com/s/files/1/0661/6468/7082/products/CopyofPIC14Resized.png?v=1666651533",
    Silver:
      "https://cdn.shopify.com/s/files/1/0661/6468/7082/products/IMG_5342copy.png?v=1666640431",
    Gold:
      "https://cdn.shopify.com/s/files/1/0661/6468/7082/products/Gold_plated_pin_v1.png?v=1666651161",
  };

  const pinVariants = [];
  for (const size of pinSizes) {
    for (const plating of pinPlatings) {
      pinVariants.push({
        optionValues: [
          { optionName: "Size", name: size },
          { optionName: "Plating", name: plating },
        ],
        price: "4.75",
        inventoryPolicy: "CONTINUE",
        file: {
          originalSource: pinPlatingImage[plating],
          contentType: "IMAGE",
          alt: `Soft Enamel Pin - ${plating} Plating`,
        },
      });
    }
  }

  const pinQtyBreaks = [
    { minQty: 50, discountPercent: 0, unitPrice: 4.75, label: "50" },
    { minQty: 100, discountPercent: 17, unitPrice: 3.95, label: "100" },
    { minQty: 150, discountPercent: 19, unitPrice: 3.85, label: "150" },
    { minQty: 250, discountPercent: 24, unitPrice: 3.6, label: "250" },
    { minQty: 500, discountPercent: 31, unitPrice: 3.3, label: "500" },
    { minQty: 800, discountPercent: 35, unitPrice: 3.1, label: "800" },
    { minQty: 1500, discountPercent: 44, unitPrice: 2.68, label: "1500" },
    { minQty: 2500, discountPercent: 53, unitPrice: 2.25, label: "2500" },
    { minQty: 10000, discountPercent: 63, unitPrice: 1.75, label: "10000" },
  ];

  const pinAddons = [
    addonMap["addon-rubber-clutch"],
    addonMap["addon-metal-butterfly-clutch"],
    addonMap["addon-locking-clutch"],
    addonMap["addon-back-stamp"],
    addonMap["addon-custom-backcard"],
    addonMap["addon-magnet-clutch"],
    addonMap["addon-laser-engraved"],
  ];

  const pinProduct = await upsertProduct({
    handle: "soft-enamel-pins",
    title: "Soft Enamel Pin",
    descriptionHtml:
      "<p>Custom Soft Enamel Pins are a creative way to showcase your designs! Made with raised die-struck metal and recessed enamel, they work with all designs and logos.</p><ul><li>Durable die-struck metal craftsmanship</li><li>Black, Silver, or Gold metal plating</li><li>Rubber or metal clutch included; locking &amp; magnet upgrades available</li><li>Free online art proof before production</li></ul>",
    productType: "Pins",
    tags: ["bestseller", "pins", "custom"],
    productOptions: [
      { name: "Size", values: pinSizes.map((name) => ({ name })) },
      { name: "Plating", values: pinPlatings.map((name) => ({ name })) },
    ],
    variants: pinVariants,
    files: [
      {
        originalSource:
          "https://cdn.shopify.com/s/files/1/0661/6468/7082/products/CopyofPIC14Resized.png?v=1666651533",
        contentType: "IMAGE",
        alt: "Soft Enamel Pin - Black Plating",
      },
      {
        originalSource:
          "https://cdn.shopify.com/s/files/1/0661/6468/7082/products/IMG_5342copy.png?v=1666640431",
        contentType: "IMAGE",
        alt: "Soft Enamel Pin - Silver Plating",
      },
      {
        originalSource:
          "https://cdn.shopify.com/s/files/1/0661/6468/7082/products/Gold_plated_pin_v1.png?v=1666651161",
        contentType: "IMAGE",
        alt: "Soft Enamel Pin - Gold Plating",
      },
    ],
    metafields: [
      {
        namespace: "custom",
        key: "quantity_breaks",
        type: "json",
        value: JSON.stringify(pinQtyBreaks),
      },
      {
        namespace: "custom",
        key: "addons",
        type: "json",
        value: JSON.stringify(pinAddons),
      },
    ],
  });
  await publishProduct(pinProduct.id, publicationIds);
  await registerArabicTranslation(pinProduct.id, {
    title: "دبوس مينا ناعم مخصص",
    body_html:
      "<p>دبابيس المينا الناعمة المخصصة طريقة إبداعية لعرض تصاميمك! مصنوعة من معدن بارز وتناسب جميع الشعارات والتصاميم.</p><ul><li>جودة معدنية متينة عالية الدقة</li><li>خيارات طلاء أسود أو فضي أو ذهبي</li><li>مراجعة تصميم رقمية مجانية قبل الإنتاج</li></ul>",
  });

  // 5. PDP 2: Leather Patch
  const patchColors = ["White", "Rawhide", "Black"];
  const patchSizes = ['2"', '3"', '4"', '5"', '6"', '7"', '8"'];
  const patchSizePrice = {
    '2"': 3.8,
    '3"': 4.0,
    '4"': 4.0,
    '5"': 4.2,
    '6"': 5.3,
    '7"': 5.9,
    '8"': 6.35,
  };

  const patchVariants = [];
  for (const color of patchColors) {
    for (const size of patchSizes) {
      patchVariants.push({
        optionValues: [
          { optionName: "Color", name: color },
          { optionName: "Size", name: size },
        ],
        price: patchSizePrice[size].toFixed(2),
        inventoryPolicy: "CONTINUE",
      });
    }
  }

  const patchQtyBreaks = [
    { minQty: 50, discountPercent: 0, label: "50" },
    { minQty: 100, discountPercent: 10, label: "100" },
    { minQty: 150, discountPercent: 15, label: "150" },
    { minQty: 250, discountPercent: 22, label: "250" },
    { minQty: 500, discountPercent: 30, label: "500" },
    { minQty: 800, discountPercent: 35, label: "800" },
    { minQty: 1500, discountPercent: 42, label: "1500" },
    { minQty: 2500, discountPercent: 50, label: "2500" },
    { minQty: 10000, discountPercent: 60, label: "10000" },
  ];

  const patchAddons = [
    addonMap["addon-velcro-backing"],
  ];

  const patchProduct = await upsertProduct({
    handle: "leather-patch",
    title: "Leather Patch",
    descriptionHtml:
      "<p>Crafted from premium leather, our custom patches are available in an array of sizes and shapes. Artisanal embossing presses your custom logo into supple leather for a timeless look on hats, jackets, and bags.</p><ul><li>Precision laser-cut &amp; embossed leather</li><li>Available in White, Rawhide, and Black</li><li>Sew-on recommended; peel-and-stick adhesive backing available</li><li>Turnaround time: 2–3 weeks</li></ul>",
    productType: "Patches",
    tags: ["bestseller", "patches", "custom"],
    productOptions: [
      { name: "Color", values: patchColors.map((name) => ({ name })) },
      { name: "Size", values: patchSizes.map((name) => ({ name })) },
    ],
    variants: patchVariants,
    files: [
      {
        originalSource:
          "https://cdn.shopify.com/s/files/1/0661/6468/7082/products/10Acopy.png?v=1667213153",
        contentType: "IMAGE",
        alt: "Leather Patch - Rawhide",
      },
      {
        originalSource:
          "https://cdn.shopify.com/s/files/1/0661/6468/7082/files/Patch_Leather1_Google.png?v=1761839484",
        contentType: "IMAGE",
        alt: "Leather Patch - White & Black",
      },
      {
        originalSource:
          "https://cdn.shopify.com/s/files/1/0661/6468/7082/files/Patch_Leather2_Google.png?v=1761839484",
        contentType: "IMAGE",
        alt: "Leather Patch - Hat Application",
      },
    ],
    metafields: [
      {
        namespace: "custom",
        key: "quantity_breaks",
        type: "json",
        value: JSON.stringify(patchQtyBreaks),
      },
      {
        namespace: "custom",
        key: "addons",
        type: "json",
        value: JSON.stringify(patchAddons),
      },
    ],
  });
  await publishProduct(patchProduct.id, publicationIds);
  await registerArabicTranslation(patchProduct.id, {
    title: "رقعة جلدية مخصصة",
    body_html:
      "<p>مصنوعة من جلد فاخر، تتوفر الرقع الجلدية المخصصة بمقاسات وأشكال متنوعة مع نقش دقيق لشعارك.</p><ul><li>جلد فاخر محفور بدقة</li><li>متوفرة باللون الأبيض والجلد الطبيعي والأسود</li><li>مناسبة للقبعات والسترات والحقائب</li></ul>",
  });

  console.log("\n✅ Seed complete!");
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
