export type LocaleCode = "EN" | "AR";

export function isRtlLanguage(language: string | undefined): boolean {
  return language?.toUpperCase() === "AR";
}

export interface Messages {
  announcement: string;
  nav: {
    pins: string;
    patches: string;
    stickers: string;
    keychains: string;
    shopAll: string;
    cart: string;
    searchPlaceholder: string;
    searchLabel: string;
    switchLang: string;
  };
  search: {
    loading: string;
    noResults: string;
    products: string;
    collections: string;
    suggestions: string;
    viewAll: string;
    resultsFor: string;
  };
  cart: {
    title: string;
    close: string;
    empty: string;
    emptySub: string;
    continueShopping: string;
    subtotal: string;
    shippingNote: string;
    checkout: string;
    remove: string;
    loading: string;
    artwork: string;
    viewCart: string;
  };
  home: {
    heroEyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    heroTagline: string;
    ctaPins: string;
    ctaPatches: string;
    tiles: {
      patchesTitle: string;
      patchesSub: string;
      stickersTitle: string;
      stickersSub: string;
      shopAllTitle: string;
      shopAllSub: string;
    };
    ourRange: string;
    rangeLinks: {
      pins: string;
      patches: string;
      stickers: string;
      keychains: string;
      magnets: string;
      all: string;
    };
    howItWorks: string;
    steps: [
      { num: string; title: string; desc: string },
      { num: string; title: string; desc: string },
      { num: string; title: string; desc: string },
    ];
    bestSellers: string;
    bestSellersDesc: string;
    customizeNow: string;
    fromPrice: string;
    reviewsTitle: string;
    postedOnGoogle: string;
    usps: [
      { title: string; desc: string },
      { title: string; desc: string },
      { title: string; desc: string },
    ];
  };
  footer: {
    tagline: string;
    products: string;
    support: string;
    contact: string;
    address: string;
    phone: string;
    copyright: string;
  };
  pdp: {
    perUnit: string;
    platingHint: string;
    quantity: string;
    quantityBreaks: string;
    qtyColumn: string;
    discountColumn: string;
    unitPriceColumn: string;
    addonsTitle: string;
    addonsSub: string;
    perUnitAddon: string;
    flatAddon: string;
    artworkTitle: string;
    artworkSub: string;
    artworkDrop: string;
    artworkUploading: string;
    artworkUploaded: string;
    artworkRemove: string;
    customInstructions: string;
    customInstructionsHint: string;
    customInstructionsPlaceholder: string;
    totalEstimate: string;
    youSave: string;
    addToCart: string;
    adding: string;
    descriptionTitle: string;
    shippingTitle: string;
    shippingText: string;
    breadcrumbHome: string;
    shopPayLabel: string;
    freeShipping: string;
    freeShippingNote: string;
    shipsIn: string;
    shipsInEstimate: string;
    trustSecure: string;
    trustProof: string;
    trustRefund: string;
    returnsPolicy: string;
  };
}

const en: Messages = {
  announcement: "Free Shipping (USA ONLY) • Use Code: FREE_SHIPPING",
  nav: {
    pins: "Pins",
    patches: "Patches",
    stickers: "Stickers",
    keychains: "Keychains",
    shopAll: "Shop All",
    cart: "Cart",
    searchPlaceholder: "Search pins, patches, merch…",
    searchLabel: "Search products",
    switchLang: "العربية",
  },
  search: {
    loading: "Searching…",
    noResults: "No matching products found.",
    products: "Products",
    collections: "Collections",
    suggestions: "Suggestions",
    viewAll: "View all results",
    resultsFor: "Search results for",
  },
  cart: {
    title: "Your Cart",
    close: "Close cart",
    empty: "Your cart is empty",
    emptySub: "Start customizing pins or leather patches to add them here.",
    continueShopping: "Continue Shopping",
    subtotal: "Subtotal",
    shippingNote: "Shipping, taxes, and discount codes calculated at checkout.",
    checkout: "Proceed to Checkout",
    remove: "Remove",
    loading: "Loading cart…",
    artwork: "Artwork",
    viewCart: "View full cart",
  },
  home: {
    heroEyebrow: "Custom Merch Made Simple",
    heroTitle: "A Wide Range of Custom, High Quality Merch",
    heroSubtitle: "Create your own soft enamel pins, leather patches, stickers, and keychains with free online proofs.",
    heroTagline: "Small merch. Big impact.",
    ctaPins: "Order Soft Enamel Pins",
    ctaPatches: "Order Leather Patches",
    tiles: {
      patchesTitle: "Patches",
      patchesSub: "Custom embossed leather & embroidered patches",
      stickersTitle: "Stickers",
      stickersSub: "Try a weatherproof sticker pack for retail",
      shopAllTitle: "Shop All",
      shopAllSub: "Pins, patches, keychains & custom promos",
    },
    ourRange: "Our Range",
    rangeLinks: {
      pins: "Shop Pins",
      patches: "Shop Patches",
      stickers: "Shop Stickers",
      keychains: "Shop Keychains",
      magnets: "Shop Magnets",
      all: "Shop All",
    },
    howItWorks: "How to place your order?",
    steps: [
      {
        num: "1 Step",
        title: "Upload Any Design",
        desc: "Add your designs or artwork to your order, or have our design team create something new!",
      },
      {
        num: "2 Step",
        title: "Art Approval",
        desc: "After placing your order, a production proof will be sent via email. Share feedback until it's perfect.",
      },
      {
        num: "3 Step",
        title: "Production and Delivery",
        desc: "Once we've received approval on the artwork, production begins and your Mini-Merch ships on time.",
      },
    ],
    bestSellers: "Best Sellers",
    bestSellersDesc:
      "Choose from a wide range of quirky, high-quality merch. Create your own soft enamel pins, leather patches, stickers, and more.",
    customizeNow: "Customize Now",
    fromPrice: "From",
    reviewsTitle: "Client Reviews",
    postedOnGoogle: "Posted on Google",
    usps: [
      {
        title: "Fastest Turnaround Time",
        desc: "Need them quick? Rush production and expedited shipping are available.",
      },
      {
        title: "Get An Online Proof",
        desc: "Review your production proof shortly after checkout and request changes until you are happy.",
      },
      {
        title: "Durable & Weatherproof",
        desc: "Premium metals, genuine leather, and thick vinyl protect your Mini-Merch for years.",
      },
    ],
  },
  footer: {
    tagline: "Small merch. Big impact. Custom enamel pins, leather patches, stickers, and promotional goods.",
    products: "Products",
    support: "How It Works",
    contact: "Contact",
    address: "7156 Weddington Rd. #120 Concord, NC 28027",
    phone: "(614) 686-7309",
    copyright: "© 2026 Mini-Merch Headless Demo. All Rights Reserved.",
  },
  pdp: {
    perUnit: "/ Unit",
    platingHint:
      "Plating on pins is the color of the metal itself. Choose between black, silver, or gold metal plating.",
    quantity: "Custom Quantity",
    quantityBreaks: "Quantity - Order more, save more!",
    qtyColumn: "Quantity",
    discountColumn: "Total",
    unitPriceColumn: "Unit Price",
    addonsTitle: "Add-on & Upgrades",
    addonsSub: "Add on and Upgrades",
    perUnitAddon: "/ unit",
    flatAddon: "flat",
    artworkTitle: "Upload Your Artwork / Design",
    artworkSub: "PNG, JPG, WebP, SVG, or PDF (max 5 MB). Free online proof before production.",
    artworkDrop: "Click or drag & drop your artwork here",
    artworkUploading: "Uploading artwork…",
    artworkUploaded: "Artwork attached",
    artworkRemove: "Remove file",
    customInstructions: "Custom Instructions",
    customInstructionsHint:
      "Don't worry, you can change your upgrades and instructions later as well.",
    customInstructionsPlaceholder:
      "Color notes, backing preferences, deadline, or special requests…",
    totalEstimate: "Estimated Total",
    youSave: "You save",
    addToCart: "Add to Cart",
    adding: "Adding to Cart…",
    descriptionTitle: "Product Details",
    shippingTitle: "Shipping & Turnaround",
    shippingText:
      "Turnaround time on stickers is 1–2 weeks. Turnaround time on metal products and patches is 3–4 weeks. Rush production is available as an add-on.",
    breadcrumbHome: "Home",
    shopPayLabel: "Buy with Shop Pay",
    freeShipping: "Free US shipping",
    freeShippingNote: "with code FREE_SHIPPING. Other countries: calculated at checkout.",
    shipsIn: "Ships in {weeks} weeks",
    shipsInEstimate: "estimated {from} – {to}",
    trustSecure: "Secure, encrypted checkout",
    trustProof: "Free digital art proof before production",
    trustRefund: "Full refund if there's no shipping update within 30 days.",
    returnsPolicy: "Shipping & returns",
  },
};

const ar: Messages = {
  announcement: "شحن مجاني (الولايات المتحدة فقط) • استخدم الكود: FREE_SHIPPING",
  nav: {
    pins: "الدبابيس",
    patches: "الرقع الجلدية",
    stickers: "الملصقات",
    keychains: "سلاسل المفاتيح",
    shopAll: "تسوق الكل",
    cart: "السلة",
    searchPlaceholder: "ابحث عن الدبابيس، الرقع، المنتجات…",
    searchLabel: "ابحث عن المنتجات",
    switchLang: "English",
  },
  search: {
    loading: "جاري البحث…",
    noResults: "لم يتم العثور على منتجات مطابقة.",
    products: "المنتجات",
    collections: "المجموعات",
    suggestions: "اقتراحات",
    viewAll: "عرض جميع النتائج",
    resultsFor: "نتائج البحث عن",
  },
  cart: {
    title: "سلة التسوق",
    close: "إغلاق السلة",
    empty: "سلة التسوق فارغة",
    emptySub: "ابدأ بتخصيص الدبابيس أو الرقع الجلدية لإضافتها هنا.",
    continueShopping: "متابعة التسوق",
    subtotal: "المجموع الفرعي",
    shippingNote: "يتم احتساب الشحن والضرائب وأكواد الخصم عند الدفع.",
    checkout: "إتمام الطلب",
    remove: "إزالة",
    loading: "جاري تحميل السلة…",
    artwork: "التصميم المرفق",
    viewCart: "عرض السلة كاملة",
  },
  home: {
    heroEyebrow: "منتجات مخصصة بكل سهولة",
    heroTitle: "مجموعة واسعة من المنتجات المخصصة عالية الجودة",
    heroSubtitle: "صمم دبابيس المينا الناعمة والرقع الجلدية والملصقات وسلاسل المفاتيح مع مراجعة تصميم رقمية مجانية.",
    heroTagline: "منتجات صغيرة. تأثير كبير.",
    ctaPins: "اطلب دبابيس المينا الناعمة",
    ctaPatches: "اطلب الرقع الجلدية",
    tiles: {
      patchesTitle: "الرقع",
      patchesSub: "رقع جلدية محفورة ومطرزة مخصصة",
      stickersTitle: "الملصقات",
      stickersSub: "جرب حزمة ملصقات مقاومة للماء والعوامل الجوية",
      shopAllTitle: "تسوق الكل",
      shopAllSub: "دبابيس ورقع وسلاسل مفاتيح وهدايا ترويجية",
    },
    ourRange: "مجموعتنا",
    rangeLinks: {
      pins: "تسوق الدبابيس",
      patches: "تسوق الرقع",
      stickers: "تسوق الملصقات",
      keychains: "تسوق سلاسل المفاتيح",
      magnets: "تسوق المغناطيس",
      all: "تسوق الكل",
    },
    howItWorks: "كيف تطلب منتجك؟",
    steps: [
      {
        num: "الخطوة 1",
        title: "ارفع أي تصميم",
        desc: "أضف تصميمك أو شعارك إلى الطلب، أو دع فريق التصميم لدينا يبتكر لك شيئاً جديداً!",
      },
      {
        num: "الخطوة 2",
        title: "اعتماد التصميم",
        desc: "بعد تأكيد الطلب، نرسل لك نسخة معاينة للإنتاج عبر البريد الإلكتروني لتعديلها حتى تصبح مثالية.",
      },
      {
        num: "الخطوة 3",
        title: "الإنتاج والتوصيل",
        desc: "بمجرد اعتماد التصميم، يبدأ الإنتاج ويتم شحن منتجاتك في الوقت المحدد.",
      },
    ],
    bestSellers: "الأكثر مبيعاً",
    bestSellersDesc:
      "اختر من بين مجموعة واسعة من المنتجات المخصصة عالية الجودة. صمم دبابيس المينا الناعمة والرقع الجلدية والملصقات والمزيد.",
    customizeNow: "خصص الآن",
    fromPrice: "ابتداءً من",
    reviewsTitle: "آراء العملاء",
    postedOnGoogle: "نُشر على Google",
    usps: [
      {
        title: "أسرع وقت تنفيذ",
        desc: "تحتاجها بسرعة؟ يتوفر الإنتاج السريع والشحن المستعجل.",
      },
      {
        title: "معاينة رقمية مجانية",
        desc: "راجع تصميم الإنتاج بعد الطلب واطلب التعديلات حتى تكون راضياً تماماً.",
      },
      {
        title: "متينة ومقاومة للطقس",
        desc: "معادن عالية الجودة وجلد فاخر وفينيل سميك لحماية منتجاتك لسنوات.",
      },
    ],
  },
  footer: {
    tagline: "منتجات صغيرة. تأثير كبير. دبابيس مينا مخصصة ورقع جلدية وملصقات ومنتجات ترويجية.",
    products: "المنتجات",
    support: "كيف نعمل",
    contact: "تواصل معنا",
    address: "7156 Weddington Rd. #120 Concord, NC 28027",
    phone: "(614) 686-7309",
    copyright: "© 2026 Mini-Merch Headless Demo. جميع الحقوق محفوظة.",
  },
  pdp: {
    perUnit: "/ قطعة",
    platingHint:
      "الطلاء هو لون المعدن نفسه. اختر بين الطلاء الأسود أو الفضي أو الذهبي.",
    quantity: "كمية مخصصة",
    quantityBreaks: "الكمية - اطلب أكثر ووفر أكثر!",
    qtyColumn: "الكمية",
    discountColumn: "الإجمالي",
    unitPriceColumn: "سعر القطعة",
    addonsTitle: "الإضافات والترقيات",
    addonsSub: "الإضافات والترقيات الاختيارية",
    perUnitAddon: "/ قطعة",
    flatAddon: "ثابت",
    artworkTitle: "ارفع التصميم / الشعار",
    artworkSub: "PNG أو JPG أو WebP أو SVG أو PDF (الحد الأقصى 5 ميجابايت). معاينة رقمية مجانية قبل الإنتاج.",
    artworkDrop: "انقر أو اسحب التصميم هنا للرفع",
    artworkUploading: "جاري رفع التصميم…",
    artworkUploaded: "تم إرفاق التصميم",
    artworkRemove: "إزالة الملف",
    customInstructions: "تعليمات مخصصة",
    customInstructionsHint:
      "لا تقلق، يمكنك تعديل الترقيات والتعليمات لاحقاً أيضاً.",
    customInstructionsPlaceholder:
      "ملاحظات الألوان، التثبيت، الموعد المطلوب، أو أي طلبات خاصة…",
    totalEstimate: "الإجمالي التقديري",
    youSave: "توفر",
    addToCart: "أضف إلى السلة",
    adding: "جاري الإضافة…",
    descriptionTitle: "تفاصيل المنتج",
    shippingTitle: "الشحن ومدة التنفيذ",
    shippingText:
      "مدة تنفيذ الملصقات 1–2 أسبوع. مدة تنفيذ المنتجات المعدنية والرقع الجلدية 3–4 أسابيع. يتوفر الإنتاج السريع كإضافة اختيارية.",
    breadcrumbHome: "الرئيسية",
    shopPayLabel: "اشترِ باستخدام Shop Pay",
    freeShipping: "شحن مجاني داخل الولايات المتحدة",
    freeShippingNote: "باستخدام الكود FREE_SHIPPING. الدول الأخرى: تُحسب عند الدفع.",
    shipsIn: "يُشحن خلال {weeks} أسابيع",
    shipsInEstimate: "التاريخ المتوقع {from} – {to}",
    trustSecure: "دفع آمن ومشفّر",
    trustProof: "نموذج تصميم رقمي مجاني قبل الإنتاج",
    trustRefund: "استرداد كامل إذا لم يصلك تحديث للشحن خلال 30 يوماً.",
    returnsPolicy: "الشحن والإرجاع",
  },
};

export function getMessages(language: string | undefined): Messages {
  return isRtlLanguage(language) ? ar : en;
}
