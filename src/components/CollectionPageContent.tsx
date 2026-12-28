import { gql } from "@shopify/hydrogen";
import { notFound } from "next/navigation";

import {
  CollectionProductGrid,
  type CollectionCardItem,
} from "@/components/CollectionProductGrid";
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
          variants(first: 1) {
            nodes {
              id
              sku
            }
          }
        }
      }
    }
    pinProduct: product(handle: "soft-enamel-pins") {
      vendor
      availableForSale
      images(first: 4) {
        nodes {
          url
        }
      }
      variants(first: 1) {
        nodes {
          id
          sku
        }
      }
    }
    patchProduct: product(handle: "leather-patch") {
      vendor
      availableForSale
      images(first: 4) {
        nodes {
          url
        }
      }
      variants(first: 1) {
        nodes {
          id
          sku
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
  price?: number;
  compareAtPrice?: number;
  onSale?: boolean;
  descriptionEn?: string;
  descriptionAr?: string;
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
        price: 4.25,
        compareAtPrice: 4.68,
        onSale: true,
        descriptionEn:
          "Vibrant colors with raised metal edges for a textured, classic lapel pin finish.",
        descriptionAr: "ألوان زاهية وحواف معدنية بارزة لمظهر كلاسيكي فاخر.",
      },
      {
        id: "hard-enamel-pin",
        titleEn: "Hard Enamel Pin",
        titleAr: "دبوس مينا صلب",
        href: "/products/soft-enamel-pins",
        image:
          "https://mini-merch.com/cdn/shop/files/67106CD2-DD4D-45C2-82A7-B4DA673E402C_360x.png?v=1761594879",
        price: 4.68,
        descriptionEn:
          "Smooth, polished jewelry-grade enamel surface built for lasting durability.",
        descriptionAr: "سطح أملس ومصقول بجودة المجوهرات لمتانة تدوم طويلاً.",
      },
      {
        id: "acrylic-pin",
        titleEn: "Acrylic Pin",
        titleAr: "دبوس أكريليك",
        href: "/products/soft-enamel-pins",
        image:
          "https://mini-merch.com/cdn/shop/files/IMG-3098_360x.png?v=1761595359",
        price: 2.0,
        descriptionEn:
          "Lightweight, full-color printed acrylic pins with crisp custom die-cut shapes.",
        descriptionAr: "دبابيس أكريليك خفيفة الوزن بطباعة كاملة الألوان وقص دقيق.",
      },
      {
        id: "pvc-pin",
        titleEn: "PVC Pin",
        titleAr: "دبوس PVC",
        href: "/products/soft-enamel-pins",
        image:
          "https://mini-merch.com/cdn/shop/products/Pin_WBResized_360x.png?v=1665476837",
        price: 6.57,
        descriptionEn:
          "Flexible, waterproof soft PVC pins with bold multi-layered 3D detail.",
        descriptionAr: "دبابيس PVC مرنة ومقاومة للماء بتفاصيل ثلاثية الأبعاد.",
      },
      {
        id: "die-struck-pin",
        titleEn: "Die Struck Pin",
        titleAr: "دبوس معدن بارز",
        href: "/products/soft-enamel-pins",
        image:
          "https://mini-merch.com/cdn/shop/products/die_struck_pinResized_360x.png?v=1665476553",
        price: 6.57,
        descriptionEn:
          "Classic all-metal stamped lapel pins with recessed sandblasted texture.",
        descriptionAr: "دبابيس معدنية كلاسيكية بتفاصيل محفورة بدقة عالية.",
      },
      {
        id: "led-enamel-pin",
        titleEn: "LED + Enamel Pin",
        titleAr: "دبوس LED + مينا",
        href: "/products/soft-enamel-pins",
        image:
          "https://mini-merch.com/cdn/shop/files/Untitled_design_360x.png?v=1762784221",
        price: 5.91,
        descriptionEn:
          "Eye-catching custom enamel pins with built-in glowing LED lights.",
        descriptionAr: "دبابيس مينا مخصصة مزودة بإضاءة LED ملفتة للنظر.",
      },
      {
        id: "printed-pin",
        titleEn: "Printed Pin",
        titleAr: "دبوس مطبوع",
        href: "/products/soft-enamel-pins",
        image:
          "https://mini-merch.com/cdn/shop/products/Printed_Pin1_360x.png?v=1669914282",
        price: 4.23,
        descriptionEn:
          "Offset-printed metal pins ideal for gradients, photos, and intricate artwork.",
        descriptionAr: "دبابيس معدنية مطبوعة مثالية للتدرجات اللونية والتصاميم الدقيقة.",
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

  const pinVariant = data?.pinProduct?.variants.nodes[0];
  const patchVariant = data?.patchProduct?.variants.nodes[0];
  const pinGallery = (data?.pinProduct?.images.nodes ?? []).map((i) => i.url);
  const patchGallery = (data?.patchProduct?.images.nodes ?? []).map((i) => i.url);

  const cards: CollectionCardItem[] =
    shopifyProducts.length > 0 && !curated
      ? shopifyProducts.map((p) => ({
          id: p.id,
          title: p.title,
          href: `/products/${p.handle}`,
          image: p.featuredImage?.url ?? "",
          price: Number(p.priceRange.minVariantPrice.amount) || 4.25,
          vendor: p.vendor || "miniaturemerchandise",
          sku: p.variants.nodes[0]?.sku || "N/A",
          availableForSale: p.availableForSale,
          defaultVariantId: p.variants.nodes[0]?.id,
        }))
      : curated
        ? curated.products.map((item) => {
            const isPatch = item.href.includes("leather-patch");
            const fallbackGallery = isPatch ? patchGallery : pinGallery;
            const isPrimaryProduct =
              item.id === "soft-enamel-pin" || item.id === "leather-patch";
            const gallery =
              isPrimaryProduct && fallbackGallery.length > 0
                ? fallbackGallery.slice(0, 4)
                : [
                    item.image,
                    ...fallbackGallery.slice(1),
                  ].slice(0, 4);
            return {
              id: item.id,
              title: isAr ? item.titleAr : item.titleEn,
              href: item.href,
              image: item.image,
              gallery,
              price: item.price ?? 4.25,
              compareAtPrice: item.compareAtPrice,
              onSale: item.onSale,
              description: isAr ? item.descriptionAr : item.descriptionEn,
              vendor:
                (isPatch
                  ? data?.patchProduct?.vendor
                  : data?.pinProduct?.vendor) || "miniaturemerchandise",
              sku:
                (isPatch ? patchVariant?.sku : pinVariant?.sku) || "N/A",
              availableForSale: isPatch
                ? (data?.patchProduct?.availableForSale ?? true)
                : (data?.pinProduct?.availableForSale ?? true),
              defaultVariantId: isPatch ? patchVariant?.id : pinVariant?.id,
            };
          })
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
              fetchPriority="high"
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

      {/* Product Grid + ChangeView + Sorting + Quick View */}
      <section className="mx-auto max-w-6xl px-4 pb-20 pt-4 sm:px-6 lg:pb-24">
        <CollectionProductGrid
          items={cards}
          isAr={isAr}
          pathPrefix={prefix}
        />
      </section>
    </div>
  );
}
