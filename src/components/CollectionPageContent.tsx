import { gql } from "@shopify/hydrogen";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getStorefrontClient } from "@/lib/storefront";

const COLLECTION_QUERY = gql(`
  query CollectionByHandle(
    $handle: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      id
      handle
      title
      description
      image {
        url
        altText
      }
      products(first: 24) {
        nodes {
          id
          handle
          title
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
  }
`);

interface CuratedProductCard {
  id: string;
  titleEn: string;
  titleAr: string;
  href: string;
  image: string;
}

interface CuratedCollectionConfig {
  handle: string;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  stylesIntroEn: string;
  stylesIntroAr: string;
  stylesEn: string[];
  stylesAr: string[];
  heroImage: string;
  products: CuratedProductCard[];
}

const CURATED_COLLECTIONS: Record<string, CuratedCollectionConfig> = {
  pins: {
    handle: "pins",
    titleEn: "Pins",
    titleAr: "الدبابيس",
    descriptionEn:
      "Elevate your brand's visibility with Mini-Merch's custom pins. Whether you're promoting a business, commemorating an event, or fostering team spirit, our custom pins are the perfect solution. They can be used for a variety of purposes and are amazing accessories when attached to any bag or outfit as well!",
    descriptionAr:
      "ارتقِ بظهور علامتك التجارية مع دبابيس ميني ميرش المخصصة. سواء كنت تروّج لعملك أو تخلّد مناسبة أو تعزّز روح الفريق، دبابيسنا المخصصة هي الحل المثالي وتضيف لمسة رائعة لأي حقيبة أو ملابس!",
    stylesIntroEn:
      "These custom pins are available in a variety of styles such as:",
    stylesIntroAr: "تتوفر هذه الدبابيس المخصصة بمجموعة متنوعة من الأنماط مثل:",
    stylesEn: [
      "Soft Enamel",
      "Hard Enamel",
      "Acrylic",
      "PVC",
      "Die Struck",
      "LED + Enamel",
      "Printed",
    ],
    stylesAr: [
      "مينا ناعم",
      "مينا صلب",
      "أكريليك",
      "PVC",
      "معدن بارز (Die Struck)",
      "LED + مينا",
      "مطبوع",
    ],
    heroImage:
      "https://mini-merch.com/cdn/shop/collections/girl-flag-pins-new_bab9cec5-af28-45f8-b5fe-eb6ce8a64d07.png?v=1662115324",
    products: [
      {
        id: "soft-enamel-pin",
        titleEn: "Soft Enamel Pin",
        titleAr: "دبوس مينا ناعم",
        href: "/products/soft-enamel-pins",
        image:
          "https://mini-merch.com/cdn/shop/products/CopyofPIC14Resized_360x.png?v=1666651533",
      },
      {
        id: "hard-enamel-pin",
        titleEn: "Hard Enamel Pin",
        titleAr: "دبوس مينا صلب",
        href: "/products/soft-enamel-pins",
        image:
          "https://mini-merch.com/cdn/shop/files/67106CD2-DD4D-45C2-82A7-B4DA673E402C_360x.png?v=1761594879",
      },
      {
        id: "acrylic-pin",
        titleEn: "Acrylic Pin",
        titleAr: "دبوس أكريليك",
        href: "/products/soft-enamel-pins",
        image:
          "https://mini-merch.com/cdn/shop/files/IMG-3098_360x.png?v=1761595359",
      },
      {
        id: "pvc-pin",
        titleEn: "PVC Pin",
        titleAr: "دبوس PVC",
        href: "/products/soft-enamel-pins",
        image:
          "https://mini-merch.com/cdn/shop/products/Pin_WBResized_360x.png?v=1665476837",
      },
      {
        id: "die-struck-pin",
        titleEn: "Die Struck Pin",
        titleAr: "دبوس معدن بارز",
        href: "/products/soft-enamel-pins",
        image:
          "https://mini-merch.com/cdn/shop/products/die_struck_pinResized_360x.png?v=1665476553",
      },
      {
        id: "led-enamel-pin",
        titleEn: "LED + Enamel Pin",
        titleAr: "دبوس LED + مينا",
        href: "/products/soft-enamel-pins",
        image:
          "https://mini-merch.com/cdn/shop/files/Untitled_design_360x.png?v=1762784221",
      },
      {
        id: "printed-pin",
        titleEn: "Printed Pin",
        titleAr: "دبوس مطبوع",
        href: "/products/soft-enamel-pins",
        image:
          "https://mini-merch.com/cdn/shop/products/Printed_Pin1_360x.png?v=1669914282",
      },
    ],
  },
  patches: {
    handle: "patches",
    titleEn: "Patches",
    titleAr: "الرقع",
    descriptionEn:
      "Make your apparel, hats, and bags stand out with Mini-Merch's custom patches. Crafted with durable materials and crisp detail, our patches are built to represent your brand with style.",
    descriptionAr:
      "اجعل ملابسك وقبعاتك وحقائبك مميزة مع رقع ميني ميرش المخصصة المصنوعة من خامات متينة وتفاصيل دقيقة تعكس هوية علامتك التجارية.",
    stylesIntroEn:
      "These custom patches are available in a variety of styles such as:",
    stylesIntroAr: "تتوفر هذه الرقع المخصصة بمجموعة متنوعة من الأنماط مثل:",
    stylesEn: ["Leather", "Embroidered", "PVC", "Woven", "Printed"],
    stylesAr: ["جلد", "مطرزة", "PVC", "منسوجة", "مطبوعة"],
    heroImage:
      "https://mini-merch.com/cdn/shop/collections/girl-flag-pins-new_bab9cec5-af28-45f8-b5fe-eb6ce8a64d07.png?v=1662115324",
    products: [
      {
        id: "leather-patch",
        titleEn: "Leather Patch",
        titleAr: "رقعة جلدية",
        href: "/products/leather-patch",
        image:
          "https://mini-merch.com/cdn/shop/products/CopyofPIC14Resized_360x.png?v=1666651533",
      },
      {
        id: "embroidered-patch",
        titleEn: "Embroidered Patch",
        titleAr: "رقعة مطرزة",
        href: "/products/leather-patch",
        image:
          "https://mini-merch.com/cdn/shop/products/Pin_WBResized_360x.png?v=1665476837",
      },
      {
        id: "pvc-patch",
        titleEn: "PVC Patch",
        titleAr: "رقعة PVC",
        href: "/products/leather-patch",
        image:
          "https://mini-merch.com/cdn/shop/products/die_struck_pinResized_360x.png?v=1665476553",
      },
    ],
  },
  stickers: {
    handle: "stickers",
    titleEn: "Stickers",
    titleAr: "الملصقات",
    descriptionEn:
      "Turn any surface into a brand moment with weatherproof custom stickers from Mini-Merch. Available in die-cut, holographic, glow-in-the-dark, and sticker sheets.",
    descriptionAr:
      "حوّل أي سطح إلى مساحة لعلامتك التجارية مع ملصقات ميني ميرش المخصصة المقاومة للعوامل الجوية.",
    stylesIntroEn:
      "These custom stickers are available in a variety of styles such as:",
    stylesIntroAr: "تتوفر هذه الملصقات المخصصة بمجموعة متنوعة من الأنماط مثل:",
    stylesEn: ["Die Cut", "Holographic", "Glow in the Dark", "Sticker Sheets"],
    stylesAr: ["مقصوصة بالقالب", "هولوجرافيك", "مضيئة في الظلام", "أوراق ملصقات"],
    heroImage:
      "https://mini-merch.com/cdn/shop/collections/girl-flag-pins-new_bab9cec5-af28-45f8-b5fe-eb6ce8a64d07.png?v=1662115324",
    products: [
      {
        id: "die-cut-sticker",
        titleEn: "Die Cut Stickers",
        titleAr: "ملصقات مقصوصة بالقالب",
        href: "/products/soft-enamel-pins",
        image:
          "https://mini-merch.com/cdn/shop/products/Printed_Pin1_360x.png?v=1669914282",
      },
      {
        id: "holographic-sticker",
        titleEn: "Holographic Stickers",
        titleAr: "ملصقات هولوجرافيك",
        href: "/products/soft-enamel-pins",
        image:
          "https://mini-merch.com/cdn/shop/files/Untitled_design_360x.png?v=1762784221",
      },
      {
        id: "sticker-sheets",
        titleEn: "Sticker Sheets",
        titleAr: "أوراق ملصقات",
        href: "/products/soft-enamel-pins",
        image:
          "https://mini-merch.com/cdn/shop/files/IMG-3098_360x.png?v=1761595359",
      },
    ],
  },
  keychains: {
    handle: "keychains",
    titleEn: "Keychains",
    titleAr: "الميداليات",
    descriptionEn:
      "Keep your brand in your customers' hands every day with durable custom keychains crafted in enamel, PVC, acrylic, and embroidered finishes.",
    descriptionAr:
      "اجعل علامتك التجارية في أيدي عملائك كل يوم مع ميداليات المفاتيح المخصصة عالية الجودة.",
    stylesIntroEn:
      "These custom keychains are available in a variety of styles such as:",
    stylesIntroAr: "تتوفر هذه الميداليات المخصصة بمجموعة متنوعة من الأنماط مثل:",
    stylesEn: ["Enamel", "PVC", "Acrylic", "Embroidered"],
    stylesAr: ["مينا", "PVC", "أكريليك", "مطرزة"],
    heroImage:
      "https://mini-merch.com/cdn/shop/collections/girl-flag-pins-new_bab9cec5-af28-45f8-b5fe-eb6ce8a64d07.png?v=1662115324",
    products: [
      {
        id: "enamel-keychain",
        titleEn: "Enamel Keychain",
        titleAr: "ميدالية مينا",
        href: "/products/soft-enamel-pins",
        image:
          "https://mini-merch.com/cdn/shop/products/CopyofPIC14Resized_360x.png?v=1666651533",
      },
      {
        id: "pvc-keychain",
        titleEn: "PVC Keychain",
        titleAr: "ميدالية PVC",
        href: "/products/soft-enamel-pins",
        image:
          "https://mini-merch.com/cdn/shop/products/Pin_WBResized_360x.png?v=1665476837",
      },
      {
        id: "acrylic-keychain",
        titleEn: "Acrylic Keychain",
        titleAr: "ميدالية أكريليك",
        href: "/products/soft-enamel-pins",
        image:
          "https://mini-merch.com/cdn/shop/files/IMG-3098_360x.png?v=1761595359",
      },
    ],
  },
  magnets: {
    handle: "magnets",
    titleEn: "Magnets",
    titleAr: "المغناطيس",
    descriptionEn:
      "Promote your brand on fridges, lockers, and whiteboards with vibrant custom magnets from Mini-Merch.",
    descriptionAr:
      "روّج لعلامتك التجارية على الثلاجات والخزائن مع مغناطيس ميني ميرش المخصص بألوان زاهية.",
    stylesIntroEn:
      "These custom magnets are available in a variety of styles such as:",
    stylesIntroAr: "يتوفر هذا المغناطيس المخصص بمجموعة متنوعة من الأنماط مثل:",
    stylesEn: ["Enamel", "PVC", "Acrylic", "Printed"],
    stylesAr: ["مينا", "PVC", "أكريليك", "مطبوع"],
    heroImage:
      "https://mini-merch.com/cdn/shop/collections/girl-flag-pins-new_bab9cec5-af28-45f8-b5fe-eb6ce8a64d07.png?v=1662115324",
    products: [
      {
        id: "enamel-magnet",
        titleEn: "Enamel Magnet",
        titleAr: "مغناطيس مينا",
        href: "/products/soft-enamel-pins",
        image:
          "https://mini-merch.com/cdn/shop/files/67106CD2-DD4D-45C2-82A7-B4DA673E402C_360x.png?v=1761594879",
      },
      {
        id: "pvc-magnet",
        titleEn: "PVC Magnet",
        titleAr: "مغناطيس PVC",
        href: "/products/soft-enamel-pins",
        image:
          "https://mini-merch.com/cdn/shop/products/Pin_WBResized_360x.png?v=1665476837",
      },
      {
        id: "printed-magnet",
        titleEn: "Printed Magnet",
        titleAr: "مغناطيس مطبوع",
        href: "/products/soft-enamel-pins",
        image:
          "https://mini-merch.com/cdn/shop/products/Printed_Pin1_360x.png?v=1669914282",
      },
    ],
  },
};

export async function CollectionPageContent({ handle }: { handle: string }) {
  const storefront = await getStorefrontClient();
  const locale = storefront.locale;
  const isAr = locale.language === "AR";
  const prefix = locale.pathPrefix;
  const href = (p: string) => (p === "/" ? prefix || "/" : `${prefix}${p}`);

  const normalizedHandle = handle.toLowerCase();
  const curated = CURATED_COLLECTIONS[normalizedHandle];

  const { data } = await storefront.graphql(COLLECTION_QUERY, {
    variables: { handle: normalizedHandle },
  });

  const shopifyCollection = data?.collection ?? null;

  if (!shopifyCollection && !curated) {
    notFound();
  }

  const title = curated
    ? isAr
      ? curated.titleAr
      : curated.titleEn
    : (shopifyCollection?.title ?? handle);

  const description = curated
    ? isAr
      ? curated.descriptionAr
      : curated.descriptionEn
    : (shopifyCollection?.description ?? "");

  const stylesIntro = curated
    ? isAr
      ? curated.stylesIntroAr
      : curated.stylesIntroEn
    : null;

  const styles = curated ? (isAr ? curated.stylesAr : curated.stylesEn) : [];

  const heroImage =
    shopifyCollection?.image?.url ??
    curated?.heroImage ??
    "https://mini-merch.com/cdn/shop/collections/girl-flag-pins-new_bab9cec5-af28-45f8-b5fe-eb6ce8a64d07.png?v=1662115324";

  // Prefer live Shopify collection products when populated (excluding hidden add-on SKUs);
  // otherwise render the curated Mini-Merch collection items linked to our real PDPs.
  const shopifyProducts = (shopifyCollection?.products.nodes ?? []).filter(
    (p) => !p.handle.startsWith("addon-"),
  );

  const cards =
    shopifyProducts.length > 0 && !curated
      ? shopifyProducts.map((p) => ({
          id: p.id,
          title: p.title,
          href: `/products/${p.handle}`,
          image: p.featuredImage?.url ?? "",
        }))
      : curated
        ? curated.products.map((item) => ({
            id: item.id,
            title: isAr ? item.titleAr : item.titleEn,
            href: item.href,
            image: item.image,
          }))
        : [];

  return (
    <div className="bg-white">
      {/* Top Collection Hero (Exact match to live mini-merch.com/collections/pins) */}
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-10 sm:px-6 lg:pt-14">
        <div className="grid items-center gap-8 md:grid-cols-12 md:gap-12">
          {/* Left: Collection Illustration */}
          <div className="flex items-center justify-center md:col-span-5">
            <img
              src={heroImage}
              alt={title}
              className="max-h-72 w-auto object-contain sm:max-h-80"
            />
          </div>

          {/* Right: Title with cyan accent underline, description & style bullets */}
          <div className="md:col-span-7">
            <div className="border-b border-zinc-200">
              <h1 className="inline-block border-b-2 border-[#35C5EF] pb-2.5 text-3xl font-normal tracking-tight text-[#222222] sm:text-4xl">
                {title}
              </h1>
            </div>

            {description && (
              <p className="mt-7 text-[15px] leading-7 text-[#333333]">
                {description}
              </p>
            )}

            {stylesIntro && styles.length > 0 && (
              <div className="mt-6 text-[15px] leading-7 text-[#333333]">
                <p>{stylesIntro}</p>
                <ul className="mt-3 list-disc space-y-1.5 ps-6 text-[#333333]">
                  {styles.map((style) => (
                    <li key={style}>{style}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Product Grid (Exact match to live mini-merch.com 3-column ice-blue cards + white Shop Now button) */}
      <section className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 lg:pb-24">
        {cards.length === 0 ? (
          <p className="py-12 text-center text-sm text-zinc-500">
            {isAr
              ? "لا توجد منتجات في هذه المجموعة حالياً."
              : "No products found in this collection yet."}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-x-9 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((card) => (
              <Link
                key={card.id}
                href={href(card.href)}
                className="group flex flex-col items-center text-center"
              >
                {/* Soft ice-blue rounded card container */}
                <div className="relative flex aspect-[4/3.6] w-full flex-col items-center justify-between overflow-hidden rounded-[22px] bg-[#DFF6FD] px-6 pb-6 pt-6 transition duration-300 group-hover:shadow-md">
                  <div className="flex flex-1 items-center justify-center overflow-hidden">
                    {card.image ? (
                      <img
                        src={card.image}
                        alt={card.title}
                        className="max-h-44 w-auto object-contain transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <span className="text-sm font-semibold text-[#117C9B]">
                        Mini-Merch
                      </span>
                    )}
                  </div>

                  {/* White pill Shop Now button */}
                  <span className="mt-3 inline-flex items-center justify-center rounded-2xl bg-white px-9 py-3 text-[15px] font-semibold text-[#111111] shadow-[0_2px_10px_rgba(0,0,0,0.05)] transition duration-200 group-hover:bg-[#35C5EF] group-hover:text-white">
                    {isAr ? "تسوق الآن" : "Shop Now"}
                  </span>
                </div>

                {/* Centered Product Title underneath */}
                <h2 className="mt-4 text-[17px] font-semibold text-[#222222] transition group-hover:text-[#117C9B]">
                  {card.title}
                </h2>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
