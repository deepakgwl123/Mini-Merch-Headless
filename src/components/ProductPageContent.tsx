import { gql } from "@shopify/hydrogen";
import Link from "next/link";
import { notFound } from "next/navigation";

import { FaqAccordion } from "@/components/FaqAccordion";
import { JsonLd } from "@/components/JsonLd";
import { parseFaqSections } from "@/lib/faq";
import { getMessages } from "@/lib/messages";
import { SITE_NAME, SITE_URL, toDescription } from "@/lib/site";
import { getStorefrontClient } from "@/lib/storefront";
import {
  ProductConfigurator,
  type ProductAddonDTO,
  type ProductDetailDTO,
  type QuantityBreakTier,
} from "./ProductConfigurator";
import { ProductInfoTabs } from "./ProductInfoTabs";
import { YouMightAlsoLikeSlider } from "./YouMightAlsoLikeSlider";

const PRODUCT_DETAIL_QUERY = gql(`
  query ProductDetail($handle: String!, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      id
      handle
      title
      vendor
      description
      descriptionHtml
      options {
        name
        optionValues {
          name
        }
      }
      images(first: 10) {
        nodes {
          url
          altText
        }
      }
      variants(first: 60) {
        nodes {
          id
          title
          sku
          availableForSale
          price {
            amount
            currencyCode
          }
          image {
            url
            altText
          }
          selectedOptions {
            name
            value
          }
        }
      }
      quantityBreaks: metafield(namespace: "custom", key: "quantity_breaks") {
        value
      }
      variantQuantityBreaks: metafield(
        namespace: "custom"
        key: "quantity_breaks_by_variant"
      ) {
        value
      }
      addons: metafield(namespace: "custom", key: "addons") {
        value
      }
    }
    faqPage: page(handle: "faqs") {
      body
    }
  }
`);

function safeParseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

type PackedQuantityBreaks = {
  tiers?: QuantityBreakTier[];
  variants?: Record<string, QuantityBreakTier[]>;
};

// custom.quantity_breaks is either the legacy tier array or { tiers, variants }
// where variants maps each Shopify variant GID to its size-specific ITORIS tiers.
function resolveQuantityBreaks(
  rawProductTiers: string | null | undefined,
  rawLegacyVariantTiers: string | null | undefined,
): {
  quantityBreaks: QuantityBreakTier[];
  variantQuantityBreaks: Record<string, QuantityBreakTier[]>;
} {
  const parsed = safeParseJson<unknown>(rawProductTiers, []);
  const packed: PackedQuantityBreaks = Array.isArray(parsed)
    ? { tiers: parsed as QuantityBreakTier[] }
    : (parsed as PackedQuantityBreaks);
  const legacyVariants = safeParseJson<Record<string, QuantityBreakTier[]>>(
    rawLegacyVariantTiers,
    {},
  );
  return {
    quantityBreaks: packed.tiers ?? [],
    variantQuantityBreaks:
      packed.variants && Object.keys(packed.variants).length > 0
        ? packed.variants
        : legacyVariants,
  };
}

export async function ProductPageContent({
  handle,
  searchParams,
}: {
  handle: string;
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const storefront = await getStorefrontClient();
  const locale = storefront.locale;
  const messages = getMessages(locale.language);
  const prefix = locale.pathPrefix;

  const { data } = await storefront.graphql(PRODUCT_DETAIL_QUERY, {
    variables: { handle },
  });

  const rawProduct = data?.product;
  if (!rawProduct) {
    notFound();
  }

  const product: ProductDetailDTO = {
    id: rawProduct.id,
    handle: rawProduct.handle,
    title: rawProduct.title,
    descriptionHtml: rawProduct.descriptionHtml,
    images: rawProduct.images.nodes,
    options: rawProduct.options
      .filter(
        (o) =>
          !(
            o.name === "Title" &&
            o.optionValues.length === 1 &&
            o.optionValues[0].name === "Default Title"
          ),
      )
      .map((o) => ({
        name: o.name,
        values: o.optionValues.map((v) => v.name),
      })),
    variants: rawProduct.variants.nodes,
    ...resolveQuantityBreaks(
      rawProduct.quantityBreaks?.value,
      rawProduct.variantQuantityBreaks?.value,
    ),
    addons: safeParseJson<ProductAddonDTO[]>(rawProduct.addons?.value, []),
  };
  const faqs = parseFaqSections(data?.faqPage?.body ?? "");

  // Resolve initial variant from ?variant= or option query params, or sensible default
  const variantParam =
    typeof searchParams.variant === "string" ? searchParams.variant : undefined;

  let initialVariant =
    (variantParam &&
      product.variants.find(
        (v) =>
          v.id === variantParam || v.id.endsWith(`/${variantParam}`),
      )) ||
    product.variants.find((v) =>
      v.selectedOptions.every((opt) => searchParams[opt.name] === opt.value),
    );

  // Live Mini-Merch pins open on Size 1.5" (+ default plating); mirror that
  const LIVE_PIN_DEFAULT_PLATING: Record<string, string | null> = {
    "soft-enamel-pins": "Black",
    "hard-enamel-pins": "Black",
    "acrylic-pin": null,
    "pvc-pin": null,
    "die-struck-pin": "Antique Silver",
    "led-enamel-pins": "Black",
    "printed-pin": "Black",
  };

  if (!initialVariant && handle in LIVE_PIN_DEFAULT_PLATING) {
    const plating = LIVE_PIN_DEFAULT_PLATING[handle];
    // Plating is only a real variant option on some pins; ignore it otherwise
    const hasPlatingOption = product.options.some((o) => o.name === "Plating");
    initialVariant = product.variants.find(
      (v) =>
        v.selectedOptions.some((o) => o.name === "Size" && o.value === '1.5"') &&
        (plating === null ||
          !hasPlatingOption ||
          v.selectedOptions.some((o) => o.name === "Plating" && o.value === plating)),
    );
  } else if (!initialVariant && handle === "leather-patch") {
    initialVariant = product.variants.find(
      (v) =>
        v.selectedOptions.some((o) => o.name === "Color" && o.value === "White") &&
        v.selectedOptions.some((o) => o.name === "Size" && o.value === '3"'),
    );
  }

  const initialVariantId = initialVariant?.id ?? product.variants[0]?.id ?? "";

  const productUrl = `${SITE_URL}${prefix}/products/${product.handle}`;
  const priceValidUntil = `${new Date().getUTCFullYear() + 1}-12-31`;
  // Most variants have no SKU in Shopify; the variant ID is a stable identifier in its place
  const skuOf = (v: { id: string; sku?: string | null }) =>
    v.sku || `MM-${v.id.split("/").pop()}`;
  const productLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "@id": `${productUrl}#product`,
        name: product.title,
        url: productUrl,
        description: toDescription(rawProduct.description, 5000) || undefined,
        image: product.images.map((i) => i.url),
        brand: { "@type": "Brand", name: rawProduct.vendor || SITE_NAME },
        sku: rawProduct.variants.nodes[0] ? skuOf(rawProduct.variants.nodes[0]) : undefined,
        productID: rawProduct.id.split("/").pop(),
        offers: rawProduct.variants.nodes.map((v) => ({
          "@type": "Offer",
          url: `${productUrl}?variant=${v.id.split("/").pop()}`,
          name: v.title,
          sku: skuOf(v),
          price: v.price.amount,
          priceCurrency: v.price.currencyCode,
          availability: v.availableForSale
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
          itemCondition: "https://schema.org/NewCondition",
          priceValidUntil,
          seller: { "@type": "Organization", name: SITE_NAME },
          hasMerchantReturnPolicy: {
            "@type": "MerchantReturnPolicy",
            applicableCountry: "US",
            returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
            merchantReturnLink: `${SITE_URL}/pages/return-refund-policy`,
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: messages.pdp.breadcrumbHome, item: `${SITE_URL}${prefix || "/"}` },
          { "@type": "ListItem", position: 2, name: product.title, item: productUrl },
        ],
      },
    ],
  };

  return (
    <div>
      <JsonLd data={productLd} />
      {/* Top Product Section — soft #F3F8FB background matching live mini-merch.com */}
      <div className="bg-[#F3F8FB]">
        <div className="mx-auto max-w-7xl px-6 py-10">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="mb-6 text-xs text-zinc-500">
            <Link href={prefix || "/"} className="py-1.5 hover:text-zinc-900">
              {messages.pdp.breadcrumbHome}
            </Link>
            <span className="mx-2">/</span>
            <span className="font-semibold text-zinc-900">{product.title}</span>
          </nav>

          {/* Main Configurator */}
          <ProductConfigurator
            product={product}
            initialVariantId={initialVariantId}
          />
        </div>
      </div>

      {/* Lower Sections (Tabs, Steps, Events) — clean white background */}
      <div className="bg-white">
        <div className="mx-auto max-w-7xl px-6 pb-10">
          {/* 1. Product Info Tabs (Description | Shipping & Return | Reviews) */}
          <ProductInfoTabs
            productHandle={product.handle}
            descriptionHtml={product.descriptionHtml}
            shippingText={messages.pdp.shippingText}
            isAr={locale.language === "AR"}
          />

          {faqs.length > 0 && (
            <section className="mt-16">
              <h2 className="mb-8 text-center text-3xl font-bold tracking-tight text-[#222222] sm:text-4xl">
                {locale.language === "AR" ? "الأسئلة الشائعة" : "Frequently Asked Questions"}
              </h2>
              <div className="mx-auto max-w-4xl">
                <FaqAccordion items={faqs} />
              </div>
            </section>
          )}

      {/* 2. How to place your order? — Pixel-matched to live mini-merch.com */}
      <section className="mt-16 pt-4">
        <h2 className="text-center text-3xl font-bold tracking-tight text-[#222222] sm:text-4xl">
          {locale.language === "AR" ? "كيف تطلب منتجك؟" : "How to place your order?"}
        </h2>

        <div className="relative mt-12 grid grid-cols-3 text-center">
          <div
            className="pointer-events-none absolute top-3 left-[16.66%] right-[16.66%] h-px bg-zinc-200"
            aria-hidden="true"
          />
          {["1", "2", "3"].map((num) => (
            <div key={num} className="relative z-10 flex flex-col items-center">
              <span className="bg-white px-4 text-lg font-bold text-[#222222]">
                {num}
              </span>
              <span className="mt-1 text-xs font-medium text-zinc-500">
                {locale.language === "AR" ? "خطوة" : "Step"}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3 md:gap-2">
          <div className="flex flex-col items-center rounded-2xl bg-[#E4F4FC] px-8 py-12 text-center">
            <svg
              className="h-12 w-12 text-[#42B9E8]"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96ZM14 13v4h-4v-4H7l5-5 5 5h-3Z" />
            </svg>
            <h3 className="mt-6 text-lg font-bold text-[#222222]">
              {locale.language === "AR" ? "ارفع أي تصميم" : "Upload Any Design"}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600">
              {locale.language === "AR"
                ? "أضف تصاميمك أو أعمالك الفنية إلى طلبك، أو دع فريق التصميم لدينا يصمم شيئاً جديداً!"
                : "Add your designs or sketch to your order. Or have our design team create something new! Select your desired size and quantities plus any add ons or upgrades."}
            </p>
          </div>

          <div className="relative z-10 flex flex-col items-center rounded-2xl bg-white px-8 py-12 text-center shadow-[0_12px_36px_rgba(0,0,0,0.08)]">
            <svg
              className="h-12 w-12 text-[#42B9E8]"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="m23 12-2.44-2.79.34-3.69-3.61-.82-1.89-3.2L12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 12l2.44 2.79-.34 3.7 3.61.82L8.6 22.5l3.4-1.47 3.4 1.46 1.89-3.19 3.61-.82-.34-3.69L23 12Zm-12.91 4.72-3.8-3.81 1.48-1.48 2.32 2.33 5.85-5.87 1.48 1.48-7.33 7.35Z" />
            </svg>
            <h3 className="mt-6 text-lg font-bold text-[#222222]">
              {locale.language === "AR" ? "الموافقة على التصميم" : "Art Approval"}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600">
              {locale.language === "AR"
                ? "بعد تقديم طلبك، سيتم إرسال بروفة إنتاج عبر البريد الإلكتروني لتتمكن من المراجعة والتعديل حتى تصبح مثالية."
                : "After placing your order, a production proof will be sent via email. At this step, you can share feedback or adjust the artwork until it's perfect."}
            </p>
          </div>

          <div className="flex flex-col items-center rounded-2xl bg-[#E4F4FC] px-8 py-12 text-center">
            <svg
              className="h-12 w-12 text-[#42B9E8]"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2a3 3 0 0 0 6 0h6a3 3 0 0 0 6 0h2v-5l-3-4ZM6 18.5A1.5 1.5 0 1 1 6 15.5a1.5 1.5 0 0 1 0 3Zm13.5-9 1.96 2.5H17V9.5h2.5Zm-1.5 9a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Z" />
            </svg>
            <h3 className="mt-6 text-lg font-bold text-[#222222]">
              {locale.language === "AR" ? "الإنتاج والتوصيل" : "Production and Delivery"}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600">
              {locale.language === "AR"
                ? "بمجرد استلام موافقتك على التصميم، يبدأ الإنتاج ويتم شحن منتجاتك لتصل في الموعد المحدد."
                : "Once we've received approval on the artwork, production will begin and your Mini-Merch will be sent out for on time delivery."}
            </p>
          </div>
        </div>

        <div className="mt-10 text-center">
          <a
            href="#top"
            className="inline-flex items-center justify-center rounded-lg bg-black px-10 py-3.5 text-sm font-bold text-white transition hover:bg-[#35C5EF]"
          >
            {locale.language === "AR" ? "تسوق الآن" : "Shop Now"}
          </a>
        </div>
      </section>

      {/* 3. You Might also Like — Interactive Slider */}
      <YouMightAlsoLikeSlider prefix={prefix} isAr={locale.language === "AR"} />

      {/* 4. Why Mini Merch? — Larger icons & bold typography matched to live mini-merch.com */}
      <section className="mt-20 pb-8">
        <h2 className="text-center text-3xl font-bold tracking-tight text-[#222222] sm:text-4xl">
          {locale.language === "AR" ? "لماذا ميني ميرش؟" : "Why Mini Merch?"}
        </h2>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {[
            {
              labelEn: "Retail Ready Packaging",
              labelAr: "تغليف جاهز للبيع",
              icon: (
                <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z M3.3 7l8.7 5 8.7-5 M12 22V12" />
              ),
            },
            {
              labelEn: "Convert Sales at the Counter",
              labelAr: "زيادة المبيعات",
              icon: (
                <>
                  <circle cx="12" cy="12" r="9" />
                  <path d="M14.5 9.5a2.5 2.5 0 0 0-2.5-2h-1a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4h-1a2.5 2.5 0 0 1-2.5-2M12 6v12" />
                </>
              ),
            },
            {
              labelEn: "Make purchases memorable",
              labelAr: "تجربة لا تُنسى",
              icon: (
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
              ),
            },
            {
              labelEn: "Rush shipping available",
              labelAr: "شحن سريع متوفر",
              icon: (
                <>
                  <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
                  <path d="M15 18H9M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" />
                  <circle cx="17" cy="18" r="2" />
                  <circle cx="7" cy="18" r="2" />
                </>
              ),
            },
            {
              labelEn: "Testimonials",
              labelAr: "آراء العملاء",
              icon: (
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z M8 9h8 M8 13h6" />
              ),
            },
            {
              labelEn: "Perfect for Events!",
              labelAr: "مثالي للفعاليات!",
              icon: (
                <>
                  <path d="M3 9l1.5-5h15L21 9" />
                  <path d="M3 9v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9" />
                  <path d="M9 21v-6a3 3 0 0 1 6 0v6" />
                </>
              ),
            },
          ].map((tile) => (
            <div
              key={tile.labelEn}
              className="flex flex-col items-center rounded-2xl bg-[#F7F8FA] px-5 py-8 text-center"
            >
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-[#42B9E8] shadow-xs">
                <svg
                  className="h-10 w-10"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {tile.icon}
                </svg>
              </div>
              <p className="mt-5 text-sm font-bold leading-snug text-[#222222]">
                {locale.language === "AR" ? tile.labelAr : tile.labelEn}
              </p>
            </div>
          ))}
        </div>
      </section>
        </div>
      </div>
    </div>
  );
}
