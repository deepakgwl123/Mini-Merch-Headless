import { gql } from "@shopify/hydrogen";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getMessages } from "@/lib/messages";
import { getStorefrontClient } from "@/lib/storefront";
import {
  ProductConfigurator,
  type ProductAddonDTO,
  type ProductDetailDTO,
  type QuantityBreakTier,
} from "./ProductConfigurator";

const PRODUCT_DETAIL_QUERY = gql(`
  query ProductDetail($handle: String!, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      id
      handle
      title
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
      addons: metafield(namespace: "custom", key: "addons") {
        value
      }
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
    quantityBreaks: safeParseJson<QuantityBreakTier[]>(
      rawProduct.quantityBreaks?.value,
      [],
    ),
    addons: safeParseJson<ProductAddonDTO[]>(rawProduct.addons?.value, []),
  };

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

  if (!initialVariant && handle === "soft-enamel-pins") {
    initialVariant = product.variants.find(
      (v) =>
        v.selectedOptions.some((o) => o.name === "Size" && o.value === '1.5"') &&
        v.selectedOptions.some((o) => o.name === "Plating" && o.value === "Black"),
    );
  } else if (!initialVariant && handle === "leather-patch") {
    initialVariant = product.variants.find(
      (v) =>
        v.selectedOptions.some((o) => o.name === "Color" && o.value === "White") &&
        v.selectedOptions.some((o) => o.name === "Size" && o.value === '3"'),
    );
  }

  const initialVariantId = initialVariant?.id ?? product.variants[0]?.id ?? "";

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-zinc-500">
        <Link href={prefix || "/"} className="hover:text-zinc-900">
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

      {/* Product Details & Shipping Accordion */}
      <section className="mt-16 grid gap-8 border-t border-zinc-200 pt-12 lg:grid-cols-2">
        <div>
          <h2 className="text-xl font-black text-zinc-950">
            {messages.pdp.descriptionTitle}
          </h2>
          <div
            className="prose prose-sm mt-4 max-w-none text-zinc-700 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:ps-5"
            dangerouslySetInnerHTML={{ __html: product.descriptionHtml }}
          />
        </div>

        <div className="space-y-4">
          <details
            open
            className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5"
          >
            <summary className="cursor-pointer text-base font-bold text-zinc-950">
              {messages.pdp.shippingTitle}
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600">
              {messages.pdp.shippingText}
            </p>
          </details>
        </div>
      </section>

      {/* 3-Step Order Process */}
      <section className="mt-16 border-t border-zinc-200 pt-12">
        <h2 className="text-center text-2xl font-black tracking-tight text-zinc-950">
          {messages.home.howItWorks}
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {messages.home.steps.map((step, idx) => (
            <div
              key={step.num}
              className="rounded-3xl border border-zinc-200 bg-white p-6"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#35C5EF] text-sm font-black text-[#111111]">
                {idx + 1}
              </span>
              <p className="mt-3 text-xs font-bold uppercase tracking-wider text-zinc-400">
                {step.num}
              </p>
              <h3 className="mt-1 text-lg font-bold text-zinc-950">
                {step.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
