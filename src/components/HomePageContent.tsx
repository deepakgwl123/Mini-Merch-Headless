import { gql } from "@shopify/hydrogen";
import Link from "next/link";

import { ClientReviewsSlider } from "@/components/ClientReviewsSlider";
import { JsonLd } from "@/components/JsonLd";
import { parseFaqSections } from "@/lib/faq";
import { getMessages } from "@/lib/messages";
import { SITE_NAME, SITE_URL, toDescription } from "@/lib/site";
import { getStorefrontClient } from "@/lib/storefront";

const HOME_CATALOG_QUERY = gql(`
  query HomeCatalog($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    homeHero: metaobject(
      handle: {
        type: "app--461502611457--home_hero_banner"
        handle: "main"
      }
    ) {
      fields {
        key
        value
        reference {
          ... on MediaImage {
            image {
              url
              altText
              width
              height
            }
          }
        }
      }
    }
    recentProjects: metaobjects(
      type: "app--461502611457--home_recent_project"
      first: 12
    ) {
      nodes {
        handle
        fields {
          key
          value
          reference {
            ... on MediaImage {
              image {
                url
                altText
              }
            }
          }
        }
      }
    }
    pin: product(handle: "soft-enamel-pins") {
      id
      handle
      title
      description
      vendor
      availableForSale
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
      vendor
      availableForSale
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
        vendor
        availableForSale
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
    faqPage: page(handle: "faqs") {
      body
    }
  }
`);

const RECENT_PROJECTS = [
  {
    titleEn: "Patches",
    titleAr: "الرقعة الجلدية",
    subtitleEn: "Patches for @campmanatawny",
    subtitleAr: "رقع مخصصة لـ @campmanatawny",
    ctaEn: "Shop Patches",
    ctaAr: "تسوق الرقع",
    image:
      "https://mini-merch.com/cdn/shop/files/Recent_Projects_Patch_800x.png?v=1686664434",
    href: "/products/leather-patch",
  },
  {
    titleEn: "Stickers",
    titleAr: "الملصقات",
    subtitleEn: "Try a sticker pack for retail",
    subtitleAr: "جرّب حزمة ملصقات للبيع بالتجزئة",
    ctaEn: "Shop Packs",
    ctaAr: "تسوق الحزم",
    image:
      "https://mini-merch.com/cdn/shop/files/4_800x.png?v=1712231054",
    href: "/search?q=",
  },
  {
    titleEn: "Shop All",
    titleAr: "تسوق الكل",
    subtitleEn: "Keychains for @drekkerbrewing",
    subtitleAr: "ميداليات مخصصة لـ @drekkerbrewing",
    ctaEn: "Shop All",
    ctaAr: "تسوق الكل",
    image:
      "https://mini-merch.com/cdn/shop/files/a1_800x.png?v=1666533632",
    href: "/products/soft-enamel-pins",
  },
];

const OUR_RANGE = [
  {
    labelEn: "Shop Pins",
    labelAr: "تسوق الدبابيس",
    image:
      "https://mini-merch.com/cdn/shop/files/Cap_Final_370X420.jpg?v=1665503516",
    href: "/collections/pins",
    tags: [
      { en: "Soft Enamel", ar: "مينا ناعم", href: "/products/soft-enamel-pins" },
      { en: "Hard Enamel", ar: "مينا صلب", href: "/products/soft-enamel-pins" },
      { en: "Acrylic", ar: "أكريليك", href: "/products/soft-enamel-pins" },
      { en: "Printed", ar: "مطبوع", href: "/products/soft-enamel-pins" },
    ],
  },
  {
    labelEn: "Shop Stickers",
    labelAr: "تسوق الملصقات",
    image:
      "https://mini-merch.com/cdn/shop/files/01__2__Updated_370X420.jpg?v=1665418613",
    href: "/collections/stickers",
    tags: [
      { en: "Die Cut", ar: "مقصوص بالقالب", href: "/collections/stickers" },
      { en: "Holographic", ar: "هولوجرافيك", href: "/collections/stickers" },
      { en: "Glow", ar: "مضيء", href: "/collections/stickers" },
      { en: "Sheets", ar: "أوراق", href: "/collections/stickers" },
    ],
  },
  {
    labelEn: "Shop Patches",
    labelAr: "تسوق الرقع",
    image:
      "https://mini-merch.com/cdn/shop/files/Denim_Patch_Final_370X420.jpg?v=1665500046",
    href: "/collections/patches",
    tags: [
      { en: "Embroidered", ar: "مطرزة", href: "/products/leather-patch" },
      { en: "PVC", ar: "PVC", href: "/products/leather-patch" },
      { en: "Leather", ar: "جلد", href: "/products/leather-patch" },
      { en: "Printed", ar: "مطبوعة", href: "/products/leather-patch" },
    ],
  },
  {
    labelEn: "Shop Coins",
    labelAr: "تسوق العملات",
    image:
      "https://cdn.shopify.com/s/files/1/0661/6468/7082/files/3_4.png?v=1747405974",
    href: "/products/soft-enamel-pins",
    tags: [
      { en: "Challenge Coins", ar: "عملات تذكارية", href: "/products/soft-enamel-pins" },
      { en: "Medals", ar: "ميداليات", href: "/products/soft-enamel-pins" },
      { en: "Ornaments", ar: "زينة", href: "/products/soft-enamel-pins" },
    ],
  },
  {
    labelEn: "Shop Keychains",
    labelAr: "تسوق الميداليات",
    image:
      "https://mini-merch.com/cdn/shop/files/backpack_final_370X420.png?v=1669147742",
    href: "/products/soft-enamel-pins",
    tags: [
      { en: "Enamel", ar: "مينا", href: "/products/soft-enamel-pins" },
      { en: "PVC", ar: "PVC", href: "/products/soft-enamel-pins" },
      { en: "Acrylic", ar: "أكريليك", href: "/products/soft-enamel-pins" },
      { en: "Embroidered", ar: "مطرز", href: "/products/soft-enamel-pins" },
    ],
  },
  {
    labelEn: "Shop Lanyards",
    labelAr: "تسوق الأربطة",
    image:
      "https://mini-merch.com/cdn/shop/files/mini-merch-lanyard_370X420.png?v=1666110727",
    href: "/search?q=",
    tags: [
      { en: "Dye Sub", ar: "سبليميشن", href: "/search?q=" },
      { en: "Woven", ar: "منسوج", href: "/search?q=" },
      { en: "Nylon", ar: "نايلون", href: "/search?q=" },
      { en: "Wrist", ar: "معصم", href: "/search?q=" },
    ],
  },
];

const CLIENT_REVIEWS = [
  {
    author: "Alejandra Robinson",
    initials: "AR",
    ago: "3 days ago",
    text: "Fast, easy service. Great communication. Great products and plenty of opportunities for customization.",
  },
  {
    author: "The LVAC",
    initials: "LV",
    ago: "4 days ago",
    text: "Ordered some soft enamel pins and was thrilled with the final product. Great price and excellent quality with superb communication.",
  },
  {
    author: "Michael Vinson",
    initials: "MV",
    ago: "4 days ago",
    text: "Simply put, these double post metal pins are amazing!",
  },
  {
    author: "James Ingrassia",
    initials: "JI",
    ago: "5 days ago",
    text: "Excellent customer service. Pin quality was great. Nice to have two pins on the back rather than 1.",
  },
];

export async function HomePageContent() {
  const storefront = await getStorefrontClient();
  const locale = storefront.locale;
  const isAr = locale.language === "AR";
  const messages = getMessages(locale.language);
  const prefix = locale.pathPrefix;
  const href = (p: string) => (p === "/" ? prefix || "/" : `${prefix}${p}`);

  const { data } = await storefront.graphql(HOME_CATALOG_QUERY);

  // Extract Hero Banner from Shopify Metaobject ("Home Hero Banner" → handle: main)
  const heroFields = new Map<
    string,
    {
      value?: string | null;
      imageUrl?: string;
      imageAlt?: string | null;
      imageWidth?: number | null;
      imageHeight?: number | null;
    }
  >();
  for (const f of data?.homeHero?.fields ?? []) {
    const img = f.reference && "image" in f.reference ? f.reference.image : undefined;
    heroFields.set(f.key, {
      value: f.value,
      imageUrl: img?.url,
      imageAlt: img?.altText,
      imageWidth: img?.width,
      imageHeight: img?.height,
    });
  }

  const heroHeading = isAr
    ? "مجموعة واسعة من المنتجات المخصصة،"
    : heroFields.get("heading")?.value || "A Wide Range of Custom,";
  const heroHighlighted = isAr
    ? "بجودة عالية"
    : heroFields.get("highlighted_heading")?.value || "High Quality Merch";
  const heroSubtitle = isAr
    ? messages.home.heroTagline
    : heroFields.get("subtitle")?.value || messages.home.heroTagline;
  const heroButtonText = isAr
    ? "تسوق الآن"
    : heroFields.get("button_text")?.value || "Shop Now";
  const heroButtonLink =
    heroFields.get("button_link")?.value || "/products/soft-enamel-pins";
  const heroImage = heroFields.get("hero_image");
  const heroImageUrl =
    heroImage?.imageUrl ||
    "https://mini-merch.com/cdn/shop/files/Keychain_fixed.png?v=1732294561";
  const [heroImageWidth, heroImageHeight] = heroImage?.imageUrl
    ? [heroImage.imageWidth ?? undefined, heroImage.imageHeight ?? undefined]
    : [480, 828];
  const heroImageAlt =
    heroFields.get("hero_image")?.imageAlt || "Custom High Quality Mini-Merch";

  // Extract Recent Projects from Shopify Metaobjects ("Home Recent Project")
  const fallbackProjectImageByHandle: Record<string, string> = {
    patches: RECENT_PROJECTS[0].image,
    stickers: RECENT_PROJECTS[1].image,
    "shop-all": RECENT_PROJECTS[2].image,
  };
  const shopifyProjects = (data?.recentProjects?.nodes ?? [])
    .map((node, index) => {
      const m = new Map<string, { value?: string | null; imageUrl?: string }>();
      for (const f of node.fields ?? []) {
        const img = f.reference && "image" in f.reference ? f.reference.image : undefined;
        m.set(f.key, {
          value: f.value,
          imageUrl: img?.url,
        });
      }
      const fallback = RECENT_PROJECTS[index] ?? RECENT_PROJECTS[0];
      return {
        key: node.handle,
        title: isAr ? fallback.titleAr : m.get("title")?.value || fallback.titleEn,
        subtitle: isAr
          ? fallback.subtitleAr
          : m.get("subtitle")?.value || fallback.subtitleEn,
        cta: isAr
          ? fallback.ctaAr
          : m.get("button_text")?.value || fallback.ctaEn,
        href: m.get("button_link")?.value || fallback.href,
        image:
          m.get("image")?.imageUrl ||
          fallbackProjectImageByHandle[node.handle] ||
          fallback.image,
        sortOrder: Number(m.get("sort_order")?.value ?? index + 1),
      };
    })
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const recentProjects =
    shopifyProjects.length > 0
      ? shopifyProjects
      : RECENT_PROJECTS.map((p) => ({
          key: p.titleEn,
          title: isAr ? p.titleAr : p.titleEn,
          subtitle: isAr ? p.subtitleAr : p.subtitleEn,
          cta: isAr ? p.ctaAr : p.ctaEn,
          href: p.href,
          image: p.image,
          sortOrder: 0,
        }));

  const bestSellers = (data?.products.nodes ?? []).filter(
    (p) => !p.handle.startsWith("addon-"),
  );

  const ldProducts = [data?.pin, data?.patch, ...bestSellers].filter(
    (p, i, all): p is NonNullable<typeof p> =>
      !!p && all.findIndex((o) => o?.id === p.id) === i,
  );
  const faqs = parseFaqSections(data?.faqPage?.body ?? "");
  const homeLd = {
    "@context": "https://schema.org",
    "@graph": [
      ...(ldProducts.length > 0
        ? [
            {
              "@type": "ItemList",
              name: messages.home.bestSellers,
              itemListElement: ldProducts.map((p, i) => {
                const url = `${SITE_URL}${prefix}/products/${p.handle}`;
                return {
                  "@type": "ListItem",
                  position: i + 1,
                  url,
                  item: {
                    "@type": "Product",
                    "@id": `${url}#product`,
                    name: p.title,
                    url,
                    description: toDescription(p.description, 300) || undefined,
                    image: p.featuredImage?.url,
                    brand: { "@type": "Brand", name: p.vendor || SITE_NAME },
                    offers: {
                      "@type": "Offer",
                      url,
                      price: p.priceRange.minVariantPrice.amount,
                      priceCurrency: p.priceRange.minVariantPrice.currencyCode,
                      availability: p.availableForSale
                        ? "https://schema.org/InStock"
                        : "https://schema.org/OutOfStock",
                      itemCondition: "https://schema.org/NewCondition",
                    },
                  },
                };
              }),
            },
          ]
        : []),
      ...(faqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              url: `${SITE_URL}${prefix}/pages/faqs`,
              mainEntity: faqs.map((item) => ({
                "@type": "Question",
                name: item.q,
                acceptedAnswer: { "@type": "Answer", text: toDescription(item.aHtml, 1000) },
              })),
            },
          ]
        : []),
    ],
  };

  const formatMoney = (amount: string) =>
    new Intl.NumberFormat(isAr ? "ar-US" : "en-US", {
      style: "currency",
      currency: "USD",
    }).format(Number(amount));

  return (
    <div className="bg-white text-[#222222]">
      {homeLd["@graph"].length > 0 && <JsonLd data={homeLd} />}
      {/* 1 & 2. Hero Banner + Overlapping Recent Projects — Pixel-matched to live mini-merch.com */}
      <section className="relative">
        {/* Cyan background band extending behind Hero + top half of Recent Projects */}
        <div className="bg-[#c0f5fe] pb-32 pt-10 lg:pb-36 lg:pt-14">
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid items-center gap-6 lg:grid-cols-12">
              <div className="text-start lg:col-span-8">
                <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight sm:text-5xl lg:text-[52px]">
                  <span className="block text-[#323232] lg:whitespace-nowrap">
                    {heroHeading}
                  </span>
                  <span className="mt-1 block text-[#0891B2]">
                    {heroHighlighted}
                  </span>
                </h1>

                <p className="mt-4 text-base font-medium text-[#222222] sm:text-lg">
                  {heroSubtitle}
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    href={href(heroButtonLink)}
                    className="inline-flex items-center justify-center rounded-lg bg-black px-8 py-3 text-sm font-bold text-white transition hover:bg-[#222222]"
                  >
                    {heroButtonText}
                  </Link>
                </div>
              </div>

              <div className="flex items-center justify-center lg:col-span-4 lg:justify-end">
                <img
                  src={heroImageUrl}
                  alt={heroImageAlt}
                  fetchPriority="high"
                  width={heroImageWidth}
                  height={heroImageHeight}
                  style={
                    heroImageHeight
                      ? ({ "--hero-h": `${heroImageHeight}px` } as React.CSSProperties)
                      : undefined
                  }
                  className={`max-h-[340px] w-auto object-contain drop-shadow-lg sm:max-h-[380px] ${
                    heroImageHeight
                      ? "h-[min(var(--hero-h),340px)] sm:h-[min(var(--hero-h),380px)]"
                      : ""
                  }`}
                />
              </div>
            </div>

            {/* Left-aligned "Recent Projects" heading sitting right on the cyan band */}
            <h2 className="mt-8 text-start text-xl font-bold tracking-tight text-[#323232] sm:text-2xl">
              {isAr ? "مشاريع حديثة" : "Recent Projects"}
            </h2>
          </div>
        </div>

        {/* Overlapping white rounded wrapper containing 3 horizontal project cards */}
        <div className="mx-auto -mt-28 max-w-7xl px-6 pb-16 lg:-mt-32">
          <div className="rounded-3xl bg-white p-4 shadow-sm sm:p-5">
            <div className="grid gap-4 md:grid-cols-3">
              {recentProjects.map((project) => (
                <Link
                  key={project.key}
                  href={href(project.href)}
                  className="group flex items-center justify-between gap-4 rounded-2xl bg-[#F4F5F7] p-5 transition hover:bg-[#EBF9FD]"
                >
                  <div className="flex min-w-0 flex-1 flex-col items-start justify-between self-stretch py-1 text-start">
                    <div>
                      <h3 className="text-xl font-extrabold text-[#111111]">
                        {project.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 sm:text-sm">
                        {project.subtitle}
                      </p>
                    </div>
                    <span className="mt-5 inline-flex max-w-full items-center justify-center rounded-lg bg-black px-4 py-2.5 text-center text-xs font-bold text-white transition group-hover:bg-[#35C5EF] group-hover:text-[#111111] min-[400px]:px-5">
                      {project.cta}
                    </span>
                  </div>

                  <div className="h-36 w-24 shrink-0 overflow-hidden rounded-2xl bg-zinc-200 min-[400px]:h-44 min-[400px]:w-32 sm:w-36">
                    <img
                      src={project.image}
                      alt={`${project.title} – ${project.subtitle}`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Our Range — Pixel-matched to live mini-merch.com (soft blue cards, teal top button, bottom white pill tags) */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="text-center text-3xl font-extrabold tracking-tight text-[#111111] sm:text-4xl">
            {messages.home.ourRange}
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {OUR_RANGE.map((item) => (
              <div
                key={item.labelEn}
                className="flex flex-col items-center rounded-2xl bg-[#E1F1FC] p-4 shadow-xs transition hover:shadow-md"
              >
                <Link
                  href={href(item.href)}
                  className="inline-flex items-center justify-center rounded-lg bg-[#2C7DA0] px-5 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#117C9B]"
                >
                  {isAr ? item.labelAr : item.labelEn}
                </Link>

                <Link
                  href={href(item.href)}
                  className="mt-3.5 block aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#C8EFFC]"
                >
                  <img
                    src={item.image}
                    alt={
                      isAr
                        ? item.labelAr
                        : `Custom ${item.labelEn.replace(/^Shop /, "").toLowerCase()} by Mini-Merch – ${item.tags.map((t) => t.en).join(", ")}`
                    }
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-bottom transition duration-500 hover:scale-105"
                  />
                </Link>

                <div className="mt-3.5 flex flex-wrap items-center justify-center gap-1.5">
                  {item.tags.map((tag) => (
                    <Link
                      key={tag.en}
                      href={href(tag.href)}
                      className="rounded-full bg-white px-3 py-1 text-[11px] font-medium text-[#2C7DA0] shadow-xs transition hover:bg-[#2C7DA0] hover:text-white"
                    >
                      {isAr ? tag.ar : tag.en}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. How to place your order? — Pixel-matched to live mini-merch.com screenshot */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <h2 className="text-center text-3xl font-bold tracking-tight text-[#222222] sm:text-4xl">
          {isAr ? "كيف تطلب منتجك؟" : "How to place your order?"}
        </h2>

        {/* Step numbers row with horizontal connector line */}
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
                {isAr ? "خطوة" : "Step"}
              </span>
            </div>
          ))}
        </div>

        {/* 3 cards: soft ice-blue outer cards + elevated white center card */}
        <div className="mt-8 grid gap-4 md:grid-cols-3 md:gap-2">
          {/* Step 1: Upload Any Design */}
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
              {isAr ? "ارفع أي تصميم" : "Upload Any Design"}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600">
              {isAr
                ? "أضف تصاميمك أو أعمالك الفنية إلى طلبك، أو دع فريق التصميم لدينا يصمم شيئاً جديداً!"
                : "Add your designs or artwork to your order, or have our design team create something new!"}
            </p>
          </div>

          {/* Step 2: Art Approval (elevated white card) */}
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
              {isAr ? "الموافقة على التصميم" : "Art Approval"}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600">
              {isAr
                ? "بعد تقديم طلبك، سيتم إرسال بروفة إنتاج عبر البريد الإلكتروني لتتمكن من المراجعة والتعديل حتى تصبح مثالية."
                : "After placing your order, a production proof will be sent via email. At this step, you can share feedback or adjust the artwork until it's perfect."}
            </p>
          </div>

          {/* Step 3: Production and Delivery */}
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
              {isAr ? "الإنتاج والتوصيل" : "Production and Delivery"}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600">
              {isAr
                ? "بمجرد استلام موافقتك على التصميم، يبدأ الإنتاج ويتم شحن منتجاتك لتصل في الموعد المحدد."
                : "Once we've received approval on the artwork, production will begin and your Mini-Merch will be sent out for on time delivery."}
            </p>
          </div>
        </div>

        <div className="mt-10 text-center">
          <Link
            href={href("/products/soft-enamel-pins")}
            className="inline-flex items-center justify-center rounded-lg bg-black px-10 py-3.5 text-sm font-bold text-white transition hover:bg-[#35C5EF] hover:text-white"
          >
            {isAr ? "تسوق الآن" : "Shop Now"}
          </Link>
        </div>
      </section>

      {/* 5. Best Sellers — Pixel-matched to live mini-merch.com screenshot */}
      <section className="bg-[#D4F3FC] py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-[#222222] sm:text-4xl">
              {messages.home.bestSellers}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-zinc-700">
              {isAr
                ? "اختر من بين مجموعة واسعة من المنتجات المخصصة عالية الجودة: دبابيس المينا الناعمة، الرقع الجلدية، الملصقات والمزيد."
                : "Choose from a wide range of quirky, high-quality merch. Create your own soft enamel pins, square or oval stickers, patches, keychains, sticker sheets, and more. Share your custom design and get your merch delivered on time."}
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                titleEn: "Embroidered Patch",
                titleAr: "رقعة مطرزة / جلدية",
                descEn:
                  "Patches include iron on backing, making them easy to attach to apparel.",
                descAr:
                  "رقع مخصصة عالية الجودة سهلة التثبيت على الملابس والقبعات والحقائب.",
                image:
                  "https://mini-merch.com/cdn/shop/files/Embroided_patch_800x.png?v=1665641292",
                href: "/products/leather-patch",
              },
              {
                titleEn: "Die Cut Sticker",
                titleAr: "ملصق مقصوص بالقالب",
                descEn:
                  "Stickers can be cut to any shape. UV protected and waterproof.",
                descAr:
                  "يمكن قص الملصقات بأي شكل. مقاومة للماء والأشعة فوق البنفسجية.",
                image:
                  "https://mini-merch.com/cdn/shop/files/Die_cut_sticker1_800x.png?v=1665557666",
                href: "/search?q=",
              },
              {
                titleEn: "Soft Enamel Pin",
                titleAr: "دبوس مينا ناعم",
                descEn:
                  "Bring brand elements to life with a highly collectable soft enamel pin.",
                descAr:
                  "أبرز هوية علامتك التجارية بدبوس مينا ناعم مخصص عالي الجودة.",
                image:
                  "https://mini-merch.com/cdn/shop/files/Soft_Enamel_Pin1_800x.png?v=1665557422",
                href: "/products/soft-enamel-pins",
              },
            ].map((item) => (
              <Link
                key={item.titleEn}
                href={href(item.href)}
                className="group flex flex-col rounded-2xl bg-white p-4 text-center shadow-[0_8px_28px_rgba(0,0,0,0.06)] transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div className="aspect-square w-full overflow-hidden rounded-xl bg-zinc-100">
                  <img
                    src={item.image}
                    alt={isAr ? item.titleAr : `Custom ${item.titleEn.toLowerCase()} by Mini-Merch`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col items-center justify-between px-3 pb-3 pt-5">
                  <div>
                    <h3 className="text-xl font-bold text-[#222222]">
                      {isAr ? item.titleAr : item.titleEn}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">
                      {isAr ? item.descAr : item.descEn}
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center justify-center rounded-lg bg-[#222222] px-6 py-2.5 text-xs font-bold text-white transition group-hover:bg-[#35C5EF] group-hover:text-white">
                    {isAr ? "تسوق الآن" : "Shop Now"}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Client Reviews — Interactive Slider matched to live mini-merch.com */}
      <ClientReviewsSlider title={messages.home.reviewsTitle} isAr={isAr} />

      {/* 7. Our Promise — Pixel-matched to live mini-merch.com (left-aligned white cards + cyan outline icons) */}
      <section className="bg-[#F8F9FA] py-16">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="text-center text-3xl font-bold tracking-tight text-[#222222] sm:text-4xl">
            {isAr ? "وعدنا لك" : "Our Promise"}
          </h2>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {/* Fastest Turnaround Time */}
            <div className="rounded-2xl bg-white p-8 text-start shadow-[0_8px_28px_rgba(0,0,0,0.05)]">
              <svg
                className="h-9 w-9 text-[#42B9E8]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
                <circle cx="16.5" cy="15.5" r="3" />
                <path d="M16.5 14v1.5l1 1" />
              </svg>
              <h3 className="mt-5 text-base font-bold text-[#222222]">
                {isAr ? "أسرع وقت للتنفيذ" : "Fastest Turnaround Time"}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                {isAr
                  ? "هل تحتاجها بسرعة؟ الشحن السريع متوفر."
                  : "Need them quick? Rush shipping is available."}
              </p>
            </div>

            {/* Get An Online Proof */}
            <div className="rounded-2xl bg-white p-8 text-start shadow-[0_8px_28px_rgba(0,0,0,0.05)]">
              <svg
                className="h-9 w-9 text-[#42B9E8]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              <h3 className="mt-5 text-base font-bold text-[#222222]">
                {isAr ? "بروفة تصميم عبر الإنترنت" : "Get An Online Proof"}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                {isAr
                  ? "راجع بروفة التصميم بعد الطلب مباشرة واطلب التعديلات حتى تكون راضياً تماماً."
                  : "Review your proof shortly after checkout and request changes until you are happy."}
              </p>
            </div>

            {/* Durable & Weatherproof */}
            <div className="rounded-2xl bg-white p-8 text-start shadow-[0_8px_28px_rgba(0,0,0,0.05)]">
              <svg
                className="h-9 w-9 text-[#42B9E8]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M22 12a10.06 10.06 0 0 0-20 0Z" />
                <path d="M12 12v8a2 2 0 0 0 4 0" />
                <path d="M12 2v1" />
              </svg>
              <h3 className="mt-5 text-base font-bold text-[#222222]">
                {isAr ? "متينة ومقاومة للعوامل الجوية" : "Durable & Weatherproof"}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                {isAr
                  ? "مواد عالية الجودة تحمي منتجاتك من الخدش والمطر وأشعة الشمس."
                  : "Thick, durable vinyl protects your Mini Merch from scratching, rain, and sunlight."}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
