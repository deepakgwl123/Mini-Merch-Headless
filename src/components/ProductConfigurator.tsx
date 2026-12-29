"use client";

import { ShopPayButton, useLocale } from "@shopify/hydrogen/react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { useCartActions } from "@/lib/cart";
import { openCartDrawer } from "@/lib/cart-drawer";
import { shopifyImageUrl } from "@/lib/image";
import { getMessages, isRtlLanguage } from "@/lib/messages";
import { BuyNowPayLater } from "./BuyNowPayLater";
import { ExpressCheckoutNote } from "./ExpressCheckoutNote";
import { PurchaseAssurance, turnaroundWeeks } from "./PurchaseAssurance";

export interface ProductVariantDTO {
  id: string;
  title: string;
  availableForSale: boolean;
  price: { amount: string; currencyCode: string };
  image?: { url: string; altText?: string | null } | null;
  selectedOptions: Array<{ name: string; value: string }>;
}

export interface ProductOptionDTO {
  name: string;
  values: string[];
}

export interface QuantityBreakTier {
  minQty: number;
  discountPercent: number;
  unitPrice?: number;
  label: string;
}

export interface ProductAddonDTO {
  handle: string;
  title: string;
  titleAr?: string;
  variantId: string;
  price: number;
  perUnit: boolean;
}

export interface ProductDetailDTO {
  id: string;
  handle: string;
  title: string;
  descriptionHtml: string;
  images: Array<{ url: string; altText?: string | null }>;
  options: ProductOptionDTO[];
  variants: ProductVariantDTO[];
  quantityBreaks: QuantityBreakTier[];
  variantQuantityBreaks?: Record<string, QuantityBreakTier[]>;
  addons: ProductAddonDTO[];
}

const ADDON_POPUP_IMAGES: Record<string, string> = {
  "Rubber Clutch":
    "https://cdn.shopify.com/s/files/1/0661/6468/7082/files/RubberClutchResized_480x480.jpg?v=1666534884",
  "Metal Butterfly Clutch":
    "https://cdn.shopify.com/s/files/1/0661/6468/7082/files/MetalButterflyClutch_480x480.png?v=1666534523",
  "Locking Back Clutch":
    "https://cdn.shopify.com/s/files/1/0661/6468/7082/files/LockingBackClutch_480x480.png?v=1666534734",
  "Back Stamp":
    "https://cdn.shopify.com/s/files/1/0661/6468/7082/files/backstamp_480x480.jpg?v=1666534591",
  "Backing Cards":
    "https://cdn.shopify.com/s/files/1/0661/6468/7082/files/BackingCard_Pins_480x480.png?v=1666534627",
  "Magnet Back":
    "https://cdn.shopify.com/s/files/1/0661/6468/7082/files/MagnetBack_480x480.png?v=1666534694",
  "Laser Engraved":
    "https://cdn.shopify.com/s/files/1/0661/6468/7082/files/LaserEngraving_480x480.png?v=1666534663",
  "Velcro Backing":
    "https://cdn.shopify.com/s/files/1/0661/6468/7082/files/VelcroBacking_Patch_Resized_480x480.jpg?v=1666534993",
};

interface InfoModalState {
  title: string;
  description?: string;
  imageUrl?: string;
}

export function ProductConfigurator({
  product,
  initialVariantId,
}: {
  product: ProductDetailDTO;
  initialVariantId: string;
}) {
  const locale = useLocale();
  const messages = getMessages(locale.language);
  const rtl = isRtlLanguage(locale.language);
  const { refresh } = useCartActions();

  const initialVariant =
    product.variants.find((v) => v.id === initialVariantId) ??
    product.variants[0];

  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(
    () =>
      Object.fromEntries(
        (initialVariant?.selectedOptions ?? []).map((o) => [o.name, o.value]),
      ),
  );
  const [activeImageUrl, setActiveImageUrl] = useState<string>(
    initialVariant?.image?.url ?? product.images[0]?.url ?? "",
  );
  const [quantity, setQuantity] = useState<number>(
    product.quantityBreaks[0]?.minQty ?? 50,
  );
  const [selectedAddonIds, setSelectedAddonIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [addonNotes, setAddonNotes] = useState<Record<string, string>>({});
  const [customInstructions, setCustomInstructions] = useState("");

  // Modals: image zoom & info popups (Plating Options + Add-on ?)
  const [zoomOpen, setZoomOpen] = useState(false);
  const [infoModal, setInfoModal] = useState<InfoModalState | null>(null);

  // Artwork upload state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [artworkFile, setArtworkFile] = useState<{
    url: string;
    previewUrl: string;
    filename: string;
    isImage: boolean;
  } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Add-to-cart state
  const [submitting, setSubmitting] = useState(false);
  const [cartError, setCartError] = useState<string | null>(null);

  // Mobile sticky add-to-cart: shown while the main button is off-screen
  const addToCartRef = useRef<HTMLButtonElement>(null);
  const [showStickyBar, setShowStickyBar] = useState(false);
  useEffect(() => {
    const el = addToCartRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) =>
      setShowStickyBar(!entry.isIntersecting),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const selectedVariant = useMemo(() => {
    return (
      product.variants.find((v) =>
        v.selectedOptions.every(
          (opt) => selectedOptions[opt.name] === opt.value,
        ),
      ) ?? product.variants[0]
    );
  }, [product.variants, selectedOptions]);

  const baseUnitPrice = Number(selectedVariant?.price.amount ?? 0);

  // Tiers are per-size on live Mini-Merch (ITORIS); fall back to product-level tiers
  const activeBreaks = useMemo<QuantityBreakTier[]>(
    () =>
      (selectedVariant &&
        product.variantQuantityBreaks?.[selectedVariant.id]) ||
      product.quantityBreaks,
    [product.variantQuantityBreaks, product.quantityBreaks, selectedVariant],
  );

  // Active quantity break tier
  const activeTier = useMemo(() => {
    const sorted = [...activeBreaks].sort((a, b) => b.minQty - a.minQty);
    return (
      sorted.find((t) => quantity >= t.minQty) ?? activeBreaks[0] ?? null
    );
  }, [activeBreaks, quantity]);

  const firstTierUnitPrice =
    activeBreaks[0]?.unitPrice ?? baseUnitPrice;
  const discountPercent = activeTier?.discountPercent ?? 0;
  const discountedUnitPrice =
    activeTier?.unitPrice !== undefined
      ? activeTier.unitPrice
      : baseUnitPrice * (1 - discountPercent / 100);

  // Add-ons total
  const selectedAddons = useMemo(
    () => product.addons.filter((a) => selectedAddonIds.has(a.variantId)),
    [product.addons, selectedAddonIds],
  );

  const addonsTotal = useMemo(
    () =>
      selectedAddons.reduce(
        (sum, addon) =>
          sum + (addon.perUnit ? addon.price * quantity : addon.price),
        0,
      ),
    [selectedAddons, quantity],
  );

  const itemsTotal = discountedUnitPrice * quantity;
  const estimatedTotal = itemsTotal + addonsTotal;
  const totalSavings = Math.max(
    0,
    (firstTierUnitPrice - discountedUnitPrice) * quantity,
  );

  const formatMoney = (amount: number) =>
    new Intl.NumberFormat(rtl ? "ar-US" : "en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);

  function handleOptionSelect(name: string, value: string) {
    const next = { ...selectedOptions, [name]: value };
    setSelectedOptions(next);

    const matched = product.variants.find((v) =>
      v.selectedOptions.every((opt) => next[opt.name] === opt.value),
    );
    if (matched?.image?.url) {
      setActiveImageUrl(matched.image.url);
    }

    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      for (const [k, v] of Object.entries(next)) {
        url.searchParams.set(k, v);
      }
      url.searchParams.delete("variant");
      window.history.replaceState({}, "", url.toString());
    }
  }

  function toggleAddon(variantId: string) {
    setSelectedAddonIds((prev) => {
      const next = new Set(prev);
      if (next.has(variantId)) next.delete(variantId);
      else next.add(variantId);
      return next;
    });
  }

  async function handleFileUpload(file: File) {
    setUploadError(null);
    setUploading(true);
    const localPreview = file.type.startsWith("image/")
      ? URL.createObjectURL(file)
      : "";

    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Upload failed");
      }
      setArtworkFile({
        url: json.url,
        previewUrl: localPreview || json.url,
        filename: json.filename,
        isImage: file.type.startsWith("image/"),
      });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  /** Adds the configured product (artwork, add-ons, notes) to the cart; false if it failed. */
  async function addConfiguredItemsToCart(): Promise<boolean> {
    if (!selectedVariant) return false;
    setCartError(null);
    setSubmitting(true);

    try {
      const attributes: Array<{ key: string; value: string }> = [];
      if (artworkFile?.url) {
        attributes.push({ key: "Artwork URL", value: artworkFile.url });
        attributes.push({ key: "Artwork File", value: artworkFile.filename });
      }
      if (customInstructions.trim()) {
        attributes.push({
          key: "Custom Instructions",
          value: customInstructions.trim(),
        });
      }
      if (discountPercent > 0 && activeTier) {
        attributes.push({
          key: "Bulk Tier",
          value: `${activeTier.label} (${discountPercent}% off — ${formatMoney(discountedUnitPrice)}/unit)`,
        });
      }
      if (selectedAddons.length > 0) {
        attributes.push({
          key: "Selected Add-ons",
          value: selectedAddons.map((a) => a.title).join(", "),
        });
        for (const addon of selectedAddons) {
          const note = addonNotes[addon.variantId]?.trim();
          if (note) {
            attributes.push({
              key: `${addon.title} Note`,
              value: note,
            });
          }
        }
      }

      const lines = [
        {
          merchandiseId: selectedVariant.id,
          quantity: Math.max(50, quantity),
          attributes,
        },
        ...selectedAddons.map((addon) => {
          const note = addonNotes[addon.variantId]?.trim();
          const addonAttrs: Array<{ key: string; value: string }> = [
            { key: "Add-on for", value: product.title },
          ];
          if (note) {
            addonAttrs.push({ key: "Note", value: note });
          }
          return {
            merchandiseId: addon.variantId,
            quantity: addon.perUnit ? Math.max(50, quantity) : 1,
            attributes: addonAttrs,
          };
        }),
      ];

      const res = await fetch(`${locale.pathPrefix}/api/cart`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify({ intent: "add", lines }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Could not add to cart.");
      }

      refresh();
      return true;
    } catch (err) {
      setCartError(
        err instanceof Error ? err.message : "Could not add to cart.",
      );
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAddToCart(e: React.FormEvent) {
    e.preventDefault();
    if (await addConfiguredItemsToCart()) openCartDrawer();
  }

  // Shop Pay's own link would check out the bare variant and drop the artwork and add-ons,
  // so the configured items go into the cart first and the cart checks out with Shop Pay.
  async function handleShopPayClick(e: React.MouseEvent) {
    const anchor = e.nativeEvent
      .composedPath()
      .find((node): node is HTMLAnchorElement => node instanceof HTMLAnchorElement);
    if (!anchor?.href) return;
    e.preventDefault();
    if (await addConfiguredItemsToCart()) window.location.assign(anchor.href);
  }

  // Order options so Plating/Color appears before Size (matching live mini-merch.com)
  const orderedOptions = useMemo(() => {
    const priority = (name: string) =>
      name === "Plating" || name === "Color" ? 0 : name === "Size" ? 1 : 2;
    return [...product.options].sort((a, b) => priority(a.name) - priority(b.name));
  }, [product.options]);

  const imageAlt = (url: string | null | undefined) => {
    const index = product.images.findIndex((img) => img.url === url);
    const shopifyAlt = (
      index >= 0 ? product.images[index].altText : selectedVariant?.image?.altText
    )?.trim();
    if (
      shopifyAlt &&
      shopifyAlt.length >= 5 &&
      shopifyAlt.toLowerCase() !== product.title.trim().toLowerCase()
    ) {
      return shopifyAlt;
    }
    return `Custom ${product.title} made by Mini-Merch${index > 0 ? ` – view ${index + 1}` : ""}`;
  };

  const shortIntro = useMemo(() => {
    const plain = product.descriptionHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const firstSentence = plain.split(/(?<=[.!])\s+/).slice(0, 2).join(" ");
    return firstSentence.slice(0, 180);
  }, [product.descriptionHtml]);

  return (
    <div id="top" className="grid gap-10 lg:grid-cols-2 lg:items-start">
      {/* Left: Image Gallery with Zoom Button */}
      <div className="space-y-4 lg:sticky lg:top-24">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#E3F6FC] p-6">
          {activeImageUrl ? (
            <img
              src={shopifyImageUrl(activeImageUrl, { width: 1000 })}
              srcSet={[500, 800, 1000, 1400]
                .map((w) => `${shopifyImageUrl(activeImageUrl, { width: w })} ${w}w`)
                .join(", ")}
              sizes="(min-width: 1280px) 592px, (min-width: 1024px) 45vw, 100vw"
              alt={imageAlt(activeImageUrl)}
              fetchPriority="high"
              onClick={() => setZoomOpen(true)}
              className="h-full w-full cursor-zoom-in object-contain transition duration-300"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm text-zinc-400">
              Mini-Merch
            </div>
          )}

          {/* 1. Image Zoom Icon Button */}
          {activeImageUrl && (
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label="Zoom product image"
              className="absolute bottom-4 end-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#222222] shadow-md transition hover:scale-105 hover:bg-[#35C5EF] hover:text-white"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
              </svg>
            </button>
          )}
        </div>

        {product.images.length > 1 && (
          <div className="grid grid-cols-4 gap-3">
            {product.images.map((img) => {
              const isSelected = img.url === activeImageUrl;
              return (
                <button
                  key={img.url}
                  type="button"
                  onClick={() => setActiveImageUrl(img.url)}
                  className={`aspect-square overflow-hidden rounded-xl border-2 bg-[#E3F6FC] p-2 transition ${
                    isSelected
                      ? "border-[#117C9B]"
                      : "border-transparent hover:border-[#35C5EF]"
                  }`}
                >
                  <img
                    src={shopifyImageUrl(img.url, { width: 300 })}
                    alt={imageAlt(img.url)}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Right: Live Mini-Merch Style Interactive Configurator Form */}
      <form id="pdp-add-to-cart" onSubmit={handleAddToCart} className="space-y-6 text-start">
        {/* Title & Short Intro */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#222222] sm:text-4xl">
            {product.title}
          </h1>
          {shortIntro && (
            <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">
              {shortIntro}
            </p>
          )}
        </div>

        {/* 2 & 3. Option Selectors: Plating/Color Radios + ? Popup, Size Dropdown */}
        <div className="space-y-5">
          {orderedOptions.map((option) => {
            const currentVal = selectedOptions[option.name] ?? option.values[0];

            // Size -> Compact inline select dropdown (matching live mini-merch.com)
            if (option.name === "Size") {
              return (
                <div key={option.name} className="flex items-center gap-4">
                  <label
                    htmlFor="pdp-size-select"
                    className="text-sm font-bold text-[#222222]"
                  >
                    {rtl ? "المقاس" : "Size"}
                  </label>
                  <select
                    id="pdp-size-select"
                    value={currentVal}
                    onChange={(e) =>
                      handleOptionSelect(option.name, e.target.value)
                    }
                    className="min-w-28 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm font-medium text-[#222222] shadow-2xs focus:border-[#117C9B] focus:outline-none"
                  >
                    {option.values.map((val) => (
                      <option key={val} value={val}>
                        {val}
                      </option>
                    ))}
                  </select>
                </div>
              );
            }

            // Plating / Color -> Inline Radio Options + ? Info Popup
            const isPlating = option.name === "Plating";
            return (
              <div key={option.name}>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold text-[#222222]">
                    {isPlating
                      ? rtl
                        ? "خيارات الطلاء"
                        : "Plating Options"
                      : option.name}
                  </span>
                  {isPlating && (
                    <button
                      type="button"
                      onClick={() =>
                        setInfoModal({
                          title: rtl ? "خيارات الطلاء" : "Plating Options",
                          description: rtl
                            ? "الطلاء على الدبابيس هو لون المعدن نفسه. اختر بين الطلاء الأسود أو الفضي أو الذهبي. تتوفر خيارات طلاء أخرى عند الطلب."
                            : "Plating on pins is the color of the metal itself. Choose between black, silver, or gold metal plating. Other plating options are available upon request.",
                        })
                      }
                      aria-label="About Plating Options"
                      className="group -m-1 inline-flex h-6 w-6 items-center justify-center rounded-full"
                    >
                      <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-zinc-400 text-[10px] font-bold text-zinc-500 transition group-hover:border-[#117C9B] group-hover:text-[#117C9B]">
                        ?
                      </span>
                    </button>
                  )}
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-5">
                  {option.values.map((val) => {
                    const active = currentVal === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => handleOptionSelect(option.name, val)}
                        aria-pressed={active}
                        className="-my-1 inline-flex items-center gap-2 py-1 text-sm text-zinc-700 transition hover:text-[#222222]"
                      >
                        <span
                          className={`inline-flex h-5 w-5 items-center justify-center rounded-full border transition ${
                            active
                              ? "border-[#2C7DA0] bg-[#2C7DA0] text-white"
                              : "border-zinc-400 bg-white"
                          }`}
                        >
                          {active && (
                            <svg
                              className="h-3 w-3"
                              viewBox="0 0 20 20"
                              fill="currentColor"
                              aria-hidden="true"
                            >
                              <path
                                fillRule="evenodd"
                                d="M16.704 5.29a1 1 0 0 1 .006 1.414l-7.25 7.3a1 1 0 0 1-1.42-.004l-3.75-3.78a1 1 0 1 1 1.42-1.41l3.04 3.066 6.54-6.582a1 1 0 0 1 1.414-.004Z"
                                clipRule="evenodd"
                              />
                            </svg>
                          )}
                        </span>
                        <span className={active ? "font-semibold text-[#222222]" : ""}>
                          {val}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Quantity - Order more, save more! (Live Mini-Merch Radio Card) */}
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-[#222222]">
            {messages.pdp.quantityBreaks}
          </h2>

          {activeBreaks.length > 0 && (
            <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs">
              <table className="w-full text-start text-sm">
                <thead className="border-b border-zinc-200 text-xs font-bold text-[#222222]">
                  <tr>
                    <th className="w-12 py-3 ps-4">
                      <span className="sr-only">Select</span>
                    </th>
                    <th className="px-3 py-3 text-start">
                      {messages.pdp.qtyColumn}
                    </th>
                    <th className="px-3 py-3 text-start">
                      {messages.pdp.unitPriceColumn}
                    </th>
                    <th className="px-4 py-3 text-start">
                      {messages.pdp.discountColumn}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200/70">
                  {activeBreaks.map((tier) => {
                    const isSelected = activeTier?.minQty === tier.minQty;
                    const tierUnitPrice =
                      tier.unitPrice !== undefined
                        ? tier.unitPrice
                        : baseUnitPrice * (1 - tier.discountPercent / 100);
                    const tierTotal = tierUnitPrice * tier.minQty;
                    return (
                      <tr
                        key={tier.minQty}
                        onClick={() => setQuantity(tier.minQty)}
                        className={`cursor-pointer transition ${
                          isSelected
                            ? "bg-[#EBF9FD]"
                            : "bg-white hover:bg-zinc-50"
                        }`}
                      >
                        <td className="py-3 ps-4">
                          <span
                            className={`inline-flex h-5 w-5 items-center justify-center rounded-full border-2 transition ${
                              isSelected
                                ? "border-[#117C9B] bg-white"
                                : "border-zinc-400 bg-white"
                            }`}
                          >
                            {isSelected && (
                              <span className="h-2.5 w-2.5 rounded-full bg-[#35C5EF]" />
                            )}
                          </span>
                        </td>
                        <td className="px-3 py-3 font-medium text-zinc-700">
                          {tier.minQty}
                        </td>
                        <td className="px-3 py-3 text-zinc-600">
                          {formatMoney(tierUnitPrice)}
                        </td>
                        <td className="px-4 py-3 font-bold text-[#222222]">
                          {formatMoney(tierTotal)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* 4. Custom Quantity & Live Unit Price Row */}
          <div className="grid grid-cols-2 items-center gap-4 rounded-xl border border-zinc-200 bg-white px-4 py-3 shadow-2xs">
            <div className="flex flex-wrap items-center gap-2.5">
              <label
                htmlFor="pdp-quantity"
                className="text-xs font-bold text-[#222222]"
              >
                {rtl ? "كمية مخصصة:" : "Custom Quantity:"}
              </label>
              <div className="inline-flex items-center rounded-lg border border-zinc-300 bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(50, q - 1))}
                  disabled={quantity <= 50}
                  className="flex h-8 w-7 items-center justify-center text-sm font-bold text-zinc-700 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  −
                </button>
                <input
                  id="pdp-quantity"
                  type="number"
                  min={50}
                  max={10000}
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(Math.max(50, Number(e.target.value) || 50))
                  }
                  className="h-8 w-16 border-x border-zinc-200 text-center text-xs font-bold text-[#222222] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="flex h-8 w-7 items-center justify-center text-sm font-bold text-zinc-700 hover:bg-zinc-100"
                >
                  +
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 text-xs">
              <span className="font-bold text-[#222222]">
                {rtl ? "سعر القطعة:" : "Unit Price:"}
              </span>
              <span className="font-semibold text-[#117C9B]">
                {formatMoney(discountedUnitPrice)} / {rtl ? "قطعة" : "Unit"}
              </span>
            </div>
          </div>
        </div>

        {/* 5. Artwork / Image Upload + "Or email us your artwork later" */}
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml,application/pdf"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFileUpload(f);
            }}
          />

          {!artworkFile ? (
            <div
              role="button"
              tabIndex={0}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const f = e.dataTransfer.files?.[0];
                if (f) handleFileUpload(f);
              }}
              className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-5 text-center transition hover:border-[#35C5EF] hover:bg-[#F5FCFF]"
            >
              <svg
                className="h-7 w-7 text-zinc-300"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96ZM14 13v4h-4v-4H7l5-5 5 5h-3Z" />
              </svg>
              <p className="mt-1.5 text-xs font-medium text-zinc-600">
                {uploading ? messages.pdp.artworkUploading : "JPEG, PNG, PDF"}
              </p>
              <span className="mt-1 text-xs font-semibold text-[#117C9B] underline">
                {rtl ? "اختر ملفاً" : "Choose file"}
              </span>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50/60 p-3.5">
              <div className="flex min-w-0 items-center gap-3">
                {artworkFile.isImage ? (
                  <img
                    src={artworkFile.previewUrl}
                    alt={artworkFile.filename}
                    className="h-12 w-12 shrink-0 rounded-lg border border-zinc-200 bg-white object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white text-xs font-bold text-zinc-600">
                    PDF
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-xs font-bold text-emerald-800">
                    ✓ {messages.pdp.artworkUploaded}
                  </p>
                  <p className="truncate text-xs text-zinc-700">
                    {artworkFile.filename}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setArtworkFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                className="shrink-0 text-xs font-semibold text-red-600 hover:underline"
              >
                {messages.pdp.artworkRemove}
              </button>
            </div>
          )}

          {/* Or email us your artwork later -> navigates to Cart page */}
          <div className="mt-2.5 text-center">
            <Link
              href={`${locale.pathPrefix}/cart`}
              className="py-1.5 text-xs font-medium text-[#0e6c88] underline transition hover:text-[#222222]"
            >
              {rtl
                ? "أو أرسل لنا تصميمك عبر البريد الإلكتروني لاحقاً"
                : "Or email us your artwork later"}
            </Link>
          </div>

          {uploadError && (
            <p role="alert" className="mt-2 text-xs font-medium text-red-600">
              {uploadError}
            </p>
          )}
        </div>

        {/* 6. Add-on & Upgrades (Collapsible 2-Column Card + ? Popups + Per-Addon Note Inputs) */}
        {product.addons.length > 0 && (
          <div className="space-y-2.5">
            <h2 className="text-sm font-bold text-[#222222]">
              {messages.pdp.addonsTitle}
            </h2>
            <details
              open
              className="group rounded-xl border border-zinc-200 bg-white p-5 shadow-xs"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium text-[#222222] [&::-webkit-details-marker]:hidden">
                <span>{messages.pdp.addonsSub}</span>
                <span className="text-lg font-light text-zinc-500 transition group-open:hidden">
                  +
                </span>
                <span className="hidden text-lg font-light text-zinc-500 transition group-open:inline">
                  −
                </span>
              </summary>

              <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-3.5 sm:grid-cols-2">
                {product.addons.map((addon) => {
                  const checked = selectedAddonIds.has(addon.variantId);
                  const label = rtl && addon.titleAr ? addon.titleAr : addon.title;
                  const popupImg = ADDON_POPUP_IMAGES[addon.title];

                  return (
                    <div key={addon.variantId} className="space-y-2">
                      <div className="flex items-center gap-2">
                        <label className="relative -my-1 flex cursor-pointer items-center gap-2 py-1 text-xs text-zinc-700 hover:text-[#222222] sm:text-sm">
                          {/* The real checkbox spans the whole label so the tap target isn't just the 16px box */}
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleAddon(addon.variantId)}
                            className="peer absolute inset-0 m-0 h-full w-full cursor-pointer opacity-0"
                          />
                          <span
                            aria-hidden="true"
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#117c9b] ${
                              checked
                                ? "border-[#2C7DA0] bg-[#2C7DA0]"
                                : "border-[#767676] bg-white"
                            }`}
                          >
                            {checked && (
                              <svg viewBox="0 0 16 16" className="h-3 w-3 text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M3.5 8.5l3 3 6-7" />
                              </svg>
                            )}
                          </span>
                          <span className="leading-snug">
                            {label} -{" "}
                            <span className="font-semibold text-[#222222]">
                              {formatMoney(addon.price)}
                            </span>
                          </span>
                        </label>

                        {/* Add-on ? Info Popup Button */}
                        <button
                          type="button"
                          onClick={() =>
                            setInfoModal({
                              title: label,
                              imageUrl: popupImg,
                              description: popupImg
                                ? undefined
                                : `${label} (+${formatMoney(addon.price)} per unit)`,
                            })
                          }
                          aria-label={`About ${addon.title}`}
                          className="group -m-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                        >
                          <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-zinc-400 text-[10px] font-bold text-zinc-500 transition group-hover:border-[#117C9B] group-hover:text-[#117C9B]">
                            ?
                          </span>
                        </button>
                      </div>

                      {/* Note input shown when add-on is checked -> persisted to Cart & Checkout */}
                      {checked && (
                        <input
                          type="text"
                          value={addonNotes[addon.variantId] ?? ""}
                          onChange={(e) =>
                            setAddonNotes((prev) => ({
                              ...prev,
                              [addon.variantId]: e.target.value,
                            }))
                          }
                          placeholder={rtl ? "ملاحظة" : "Note"}
                          className="w-full rounded-md border border-zinc-400 bg-white px-3 py-1.5 text-xs text-[#222222] placeholder:text-zinc-400 focus:border-[#117C9B] focus:outline-none"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </details>
          </div>
        )}

        {/* 7. Custom Instructions (Collapsible Accordion Card matched to live mini-merch.com) */}
        <div>
          <details className="group rounded-xl border border-zinc-200 bg-white p-4 shadow-xs">
            <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium text-[#222222] [&::-webkit-details-marker]:hidden">
              <span>{messages.pdp.customInstructions}</span>
              <span className="text-lg font-light text-zinc-500 transition group-open:hidden">
                +
              </span>
              <span className="hidden text-lg font-light text-zinc-500 transition group-open:inline">
                −
              </span>
            </summary>
            <textarea
              id="pdp-instructions"
              rows={3}
              value={customInstructions}
              onChange={(e) => setCustomInstructions(e.target.value)}
              placeholder={messages.pdp.customInstructionsPlaceholder}
              className="mt-3 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-[#222222] placeholder:text-zinc-400 focus:border-[#117C9B] focus:outline-none"
            />
          </details>
          <p className="mt-2 text-xs text-zinc-500">
            {messages.pdp.customInstructionsHint}
          </p>
        </div>

        {/* Live Total & Black Add to Cart Button (Matched to live mini-merch.com) */}
        <div className="flex flex-col items-end gap-3 pt-2">
          <div className="flex items-baseline gap-2.5">
            <span className="text-2xl font-extrabold text-[#222222]">
              {formatMoney(estimatedTotal)}
            </span>
            <span className="text-xs font-medium text-zinc-600">
              {formatMoney(discountedUnitPrice)}/ {rtl ? "قطعة" : "Unit"}
            </span>
          </div>

          <BuyNowPayLater
            total={estimatedTotal}
            formatMoney={formatMoney}
            language={locale.language}
            className="max-w-xs text-end"
          />

          {totalSavings > 0 && (
            <p className="text-xs font-semibold text-emerald-700">
              {messages.pdp.youSave} {formatMoney(totalSavings)}
            </p>
          )}

          {cartError && (
            <p role="alert" className="text-xs text-red-600">
              {cartError}
            </p>
          )}

          <button
            ref={addToCartRef}
            type="submit"
            disabled={submitting || uploading || !selectedVariant?.availableForSale}
            className="inline-flex min-w-52 items-center justify-center gap-2 rounded-lg bg-[#111111] px-8 py-3.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#35C5EF] hover:text-[#111111] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 6h15l-1.5 9h-12z" />
              <circle cx="9" cy="20" r="1.25" />
              <circle cx="18" cy="20" r="1.25" />
              <path d="M6 6 5 3H2" />
            </svg>
            <span>
              {submitting ? messages.pdp.adding : messages.pdp.addToCart}
            </span>
          </button>

          {selectedVariant && (
            <div className="flex w-52 flex-col items-stretch gap-1.5">
              <div onClickCapture={handleShopPayClick}>
                <ShopPayButton
                  disabled={submitting || uploading || !selectedVariant.availableForSale}
                  width="100%"
                  borderRadius="8px"
                  accessibilityLabel={messages.pdp.shopPayLabel}
                />
              </div>
              <ExpressCheckoutNote language={locale.language} />
            </div>
          )}

          <PurchaseAssurance
            messages={messages}
            language={locale.language}
            pathPrefix={locale.pathPrefix}
            weeks={turnaroundWeeks([product.title])}
            className="mt-2 w-full border-t border-zinc-200 pt-4"
          />
        </div>
      </form>

      <div
        aria-hidden={!showStickyBar}
        inert={!showStickyBar}
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200 bg-white/95 px-4 py-3 shadow-[0_-6px_20px_rgba(0,0,0,0.08)] backdrop-blur-sm transition-transform duration-200 lg:hidden ${
          showStickyBar ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <div className="min-w-0 text-start">
            <p className="truncate text-xs font-medium text-zinc-600">{product.title}</p>
            <p className="text-base font-extrabold text-[#222222]">
              {formatMoney(estimatedTotal)}
              <span className="ms-1.5 text-[11px] font-medium text-zinc-600">
                {quantity} × {formatMoney(discountedUnitPrice)}
              </span>
            </p>
            {cartError && (
              <p className="truncate text-[11px] text-red-600">{cartError}</p>
            )}
          </div>
          <button
            type="submit"
            form="pdp-add-to-cart"
            disabled={submitting || uploading || !selectedVariant?.availableForSale}
            className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#111111] px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-[#35C5EF] hover:text-[#111111] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? messages.pdp.adding : messages.pdp.addToCart}
          </button>
        </div>
      </div>

      {/* Lightbox Modal: Product Image Zoom */}
      {zoomOpen && activeImageUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed product image"
          onClick={() => setZoomOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] max-w-3xl overflow-hidden rounded-2xl bg-white p-6 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              aria-label="Close zoom"
              className="absolute end-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-zinc-100 text-lg font-bold text-zinc-700 hover:bg-zinc-200"
            >
              ×
            </button>
            <img
              src={activeImageUrl}
              alt={imageAlt(activeImageUrl)}
              className="max-h-[78vh] w-auto object-contain"
            />
          </div>
        </div>
      )}

      {/* Info Modal: Plating Options & Add-on (?) Popups */}
      {infoModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={infoModal.title}
          onClick={() => setInfoModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
              <h3 className="text-xl font-bold text-[#222222]">
                {infoModal.title}
              </h3>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                aria-label="Close popup"
                className="flex h-8 w-8 items-center justify-center rounded-full text-xl text-zinc-600 transition hover:bg-zinc-100 hover:text-[#222222]"
              >
                ×
              </button>
            </div>

            <div className="mt-5 text-center">
              {infoModal.imageUrl && (
                <img
                  src={infoModal.imageUrl}
                  alt={infoModal.title}
                  className="mx-auto max-h-72 w-auto object-contain"
                />
              )}
              {infoModal.description && (
                <p className="mt-2 text-sm leading-relaxed text-zinc-700">
                  {infoModal.description}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
