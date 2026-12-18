import { gql } from "@shopify/hydrogen";
import Link from "next/link";

import { getMessages } from "@/lib/messages";
import { getStorefrontClient } from "@/lib/storefront";

const HOME_CATALOG_QUERY = gql(`
  query HomeCatalog($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    pin: product(handle: "soft-enamel-pins") {
      id
      handle
      title
      description
      featuredImage {
        url
        altText
      }
      priceRange {
        minVariantPrice {
          amount
          currencyCode
        }
      }
    }
    patch: product(handle: "leather-patch") {
      id
      handle
      title
      description
      featuredImage {
        url
        altText
      }
      priceRange {
        minVariantPrice {
          amount
          currencyCode
        }
      }
    }
    products(first: 12, query: "tag:bestseller -tag:addon") {
      nodes {
        id
        handle
        title
        description
        featuredImage {
          url
          altText
        }
        priceRange {
          minVariantPrice {
            amount
            currencyCode
          }
        }
      }
    }
  }
`);

const CLIENT_REVIEWS = [
  {
    author: "The LVAC",
    text: "Ordered some soft enamel pins and was thrilled with the final product. Great price and excellent quality with superb communication and customer service.",
  },
  {
    author: "Michael Vinson",
    text: "Simply put, these double post metal pins are amazing!",
  },
  {
    author: "James Ingrassia",
    text: "Excellent customer service. Pin quality was great. Nice to have two pins on the back rather than 1. Colors bright.",
  },
  {
    author: "Delaney Glen Farm",
    text: "We absolutely love our products every single time! They are so down to earth, personable and happy to help us make our ideas a reality. 100 out of 10 - recommend!",
  },
];

export async function HomePageContent() {
  const storefront = await getStorefrontClient();
  const locale = storefront.locale;
  const messages = getMessages(locale.language);
  const prefix = locale.pathPrefix;
  const href = (p: string) => (p === "/" ? prefix || "/" : `${prefix}${p}`);

  const { data } = await storefront.graphql(HOME_CATALOG_QUERY);

  const pin = data?.pin;
  const patch = data?.patch;
  // Only Mini-Merch products tagged "bestseller" (sample store products are excluded).
  const bestSellers = (data?.products.nodes ?? []).filter(
    (p) => !p.handle.startsWith("addon-"),
  );

  const formatMoney = (amount: string, currencyCode: string) =>
    new Intl.NumberFormat(locale.language === "AR" ? "ar-US" : "en-US", {
      style: "currency",
      currency: "USD",
    }).format(Number(amount));

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-[#222222] text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <span className="inline-flex items-center rounded-full bg-[#35C5EF]/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#35C5EF]">
              {messages.home.heroEyebrow}
            </span>
            <h1 className="mt-5 text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              {messages.home.heroTitle}
            </h1>
            <p className="mt-4 text-lg font-semibold text-[#35C5EF]">
              {messages.home.heroTagline}
            </p>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-zinc-300">
              {messages.home.heroSubtitle}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={href("/products/soft-enamel-pins")}
                className="inline-flex items-center justify-center rounded-full bg-[#35C5EF] px-6 py-3.5 text-sm font-bold text-[#111111] transition hover:bg-[#5cd2f3]"
              >
                {messages.home.ctaPins}
              </Link>
              <Link
                href={href("/products/leather-patch")}
                className="inline-flex items-center justify-center rounded-full border border-zinc-600 bg-[#2d2d2d] px-6 py-3.5 text-sm font-bold text-white transition hover:border-[#35C5EF] hover:text-[#35C5EF]"
              >
                {messages.home.ctaPatches}
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {pin && (
              <Link
                href={href("/products/soft-enamel-pins")}
                className="group overflow-hidden rounded-3xl border border-zinc-700 bg-[#2b2b2b] p-5 transition hover:border-[#35C5EF]"
              >
                <div className="aspect-square overflow-hidden rounded-2xl bg-white p-3">
                  {pin.featuredImage && (
                    <img
                      src={pin.featuredImage.url}
                      alt={pin.featuredImage.altText ?? pin.title}
                      className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                    />
                  )}
                </div>
                <p className="mt-4 text-sm font-bold text-white">{pin.title}</p>
                <p className="mt-1 text-xs font-medium text-[#35C5EF]">
                  {messages.home.fromPrice}{" "}
                  {formatMoney(
                    pin.priceRange.minVariantPrice.amount,
                    pin.priceRange.minVariantPrice.currencyCode,
                  )}
                </p>
              </Link>
            )}
            {patch && (
              <Link
                href={href("/products/leather-patch")}
                className="group overflow-hidden rounded-3xl border border-zinc-700 bg-[#2b2b2b] p-5 transition hover:border-[#35C5EF]"
              >
                <div className="aspect-square overflow-hidden rounded-2xl bg-white p-3">
                  {patch.featuredImage && (
                    <img
                      src={patch.featuredImage.url}
                      alt={patch.featuredImage.altText ?? patch.title}
                      className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                    />
                  )}
                </div>
                <p className="mt-4 text-sm font-bold text-white">
                  {patch.title}
                </p>
                <p className="mt-1 text-xs font-medium text-[#35C5EF]">
                  {messages.home.fromPrice}{" "}
                  {formatMoney(
                    patch.priceRange.minVariantPrice.amount,
                    patch.priceRange.minVariantPrice.currencyCode,
                  )}
                </p>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* 2. Featured Category Tiles */}
      <section className="mx-auto max-w-7xl px-6 py-14">
        <div className="grid gap-6 md:grid-cols-3">
          <Link
            href={href("/products/leather-patch")}
            className="group relative overflow-hidden rounded-3xl bg-[#EBF9FD] p-8 transition hover:shadow-lg"
          >
            <h2 className="text-2xl font-extrabold text-[#222222]">
              {messages.home.tiles.patchesTitle}
            </h2>
            <p className="mt-2 text-sm text-zinc-600">
              {messages.home.tiles.patchesSub}
            </p>
            <span className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-[#117C9B] group-hover:text-[#222222]">
              {messages.home.customizeNow} →
            </span>
          </Link>

          <Link
            href={href("/products/soft-enamel-pins")}
            className="group relative overflow-hidden rounded-3xl bg-[#F5F5F5] p-8 transition hover:shadow-lg"
          >
            <h2 className="text-2xl font-extrabold text-[#222222]">
              {messages.home.tiles.stickersTitle}
            </h2>
            <p className="mt-2 text-sm text-zinc-600">
              {messages.home.tiles.stickersSub}
            </p>
            <span className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-[#117C9B] group-hover:text-[#222222]">
              {messages.home.customizeNow} →
            </span>
          </Link>

          <Link
            href={href("/search")}
            className="group relative overflow-hidden rounded-3xl bg-[#222222] p-8 text-white transition hover:shadow-lg"
          >
            <h2 className="text-2xl font-extrabold">
              {messages.home.tiles.shopAllTitle}
            </h2>
            <p className="mt-2 text-sm text-zinc-300">
              {messages.home.tiles.shopAllSub}
            </p>
            <span className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-[#35C5EF]">
              {messages.home.rangeLinks.all} →
            </span>
          </Link>
        </div>
      </section>

      {/* 3. Our Range Quick Links */}
      <section className="border-y border-zinc-200 bg-zinc-50 py-10">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="text-center text-sm font-bold uppercase tracking-widest text-zinc-500">
            {messages.home.ourRange}
          </h2>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {[
              { label: messages.home.rangeLinks.pins, to: "/products/soft-enamel-pins" },
              { label: messages.home.rangeLinks.patches, to: "/products/leather-patch" },
              { label: messages.home.rangeLinks.stickers, to: "/search?q=sticker" },
              { label: messages.home.rangeLinks.keychains, to: "/search?q=keychain" },
              { label: messages.home.rangeLinks.magnets, to: "/search?q=magnet" },
              { label: messages.home.rangeLinks.all, to: "/search" },
            ].map((item) => (
              <Link
                key={item.label}
                href={href(item.to)}
                className="rounded-full border border-zinc-300 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-900 transition hover:border-zinc-950 hover:bg-zinc-950 hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. 3-Step Order Process */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <h2 className="text-center text-3xl font-black tracking-tight text-zinc-950">
          {messages.home.howItWorks}
        </h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {messages.home.steps.map((step, idx) => (
            <div
              key={step.num}
              className="rounded-3xl border border-zinc-200 bg-white p-7 shadow-xs"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#35C5EF] text-base font-black text-[#111111]">
                {idx + 1}
              </span>
              <p className="mt-4 text-xs font-bold uppercase tracking-wider text-zinc-400">
                {step.num}
              </p>
              <h3 className="mt-1 text-xl font-bold text-zinc-950">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Best Sellers (Live from Storefront API) */}
      <section className="bg-zinc-50 py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-black tracking-tight text-zinc-950">
              {messages.home.bestSellers}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600">
              {messages.home.bestSellersDesc}
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {bestSellers.map((product) => (
              <Link
                key={product.id}
                href={href(`/products/${product.handle}`)}
                className="group flex flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-white transition hover:border-zinc-900 hover:shadow-md"
              >
                <div className="aspect-square overflow-hidden bg-zinc-100 p-4">
                  {product.featuredImage ? (
                    <img
                      src={product.featuredImage.url}
                      alt={product.featuredImage.altText ?? product.title}
                      className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-sm font-bold text-zinc-400">
                      Mini-Merch
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-base font-bold text-[#222222] group-hover:text-[#117C9B]">
                    {product.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-zinc-600">
                    {product.description}
                  </p>
                  <div className="mt-4 flex items-center justify-between pt-3 border-t border-zinc-100">
                    <span className="text-sm font-extrabold text-[#222222]">
                      {messages.home.fromPrice}{" "}
                      {formatMoney(
                        product.priceRange.minVariantPrice.amount,
                        product.priceRange.minVariantPrice.currencyCode,
                      )}
                    </span>
                    <span className="text-xs font-bold text-[#117C9B]">
                      {messages.home.customizeNow} →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Client Reviews */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <h2 className="text-center text-3xl font-black tracking-tight text-zinc-950">
          {messages.home.reviewsTitle}
        </h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {CLIENT_REVIEWS.map((review) => (
            <article
              key={review.author}
              className="flex flex-col justify-between rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs"
            >
              <div>
                <div className="flex gap-0.5 text-amber-400" aria-label="5 stars">
                  {"★★★★★"}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-zinc-700">
                  “{review.text}”
                </p>
              </div>
              <div className="mt-5 border-t border-zinc-100 pt-3">
                <p className="text-sm font-bold text-zinc-950">
                  {review.author}
                </p>
                <p className="text-xs text-zinc-400">
                  {messages.home.postedOnGoogle}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 7. USP Strip */}
      <section className="border-t border-zinc-200 bg-[#35C5EF] text-[#111111]">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 md:grid-cols-3">
          {messages.home.usps.map((usp) => (
            <div key={usp.title}>
              <h3 className="text-lg font-black">{usp.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-900/80">
                {usp.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
