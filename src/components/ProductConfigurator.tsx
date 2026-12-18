"use client";

import { useLocale } from "@shopify/hydrogen/react";
import { useMemo, useRef, useState } from "react";

import { useCartActions } from "@/lib/cart";
import { openCartDrawer } from "@/lib/cart-drawer";
import { getMessages, isRtlLanguage } from "@/lib/messages";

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
  addons: ProductAddonDTO[];
}

const SWATCH_COLORS: Record<string, string> = {
  Black: "#18181b",
  Silver: "#d4d4d8",
  Gold: "#eab308",
  White: "#ffffff",
  Rawhide: "#c2956e",
};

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
    product.quantityBreaks[0]?.minQty ?? 1,
  );
  const [selectedAddonIds, setSelectedAddonIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [customInstructions, setCustomInstructions] = useState("");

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

  const selectedVariant = useMemo(() => {
    return (
      product.variants.find((v) =>
        v.selectedOptions.every(
          (opt) => selectedOptions[opt.name] === opt.value,
        ),
      ) ?? product.variants[0]
    );
  }, [product.variants, selectedOptions]);

  const currencyCode = selectedVariant?.price.currencyCode ?? "USD";
  const baseUnitPrice = Number(selectedVariant?.price.amount ?? 0);

  // Active quantity break tier
  const activeTier = useMemo(() => {
    const sorted = [...product.quantityBreaks].sort(
      (a, b) => b.minQty - a.minQty,
    );
    return sorted.find((t) => quantity >= t.minQty) ?? product.quantityBreaks[0] ?? null;
  }, [product.quantityBreaks, quantity]);

  const firstTierUnitPrice =
    product.quantityBreaks[0]?.unitPrice ?? baseUnitPrice;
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
        (sum, addon) => sum + (addon.perUnit ? addon.price * quantity : addon.price),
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

    // Sync option selection to URL without full reload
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

  async function handleAddToCart(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedVariant) return;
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
      }

      const lines = [
        {
          merchandiseId: selectedVariant.id,
          quantity: Math.max(1, quantity),
          attributes,
        },
        ...selectedAddons.map((addon) => ({
          merchandiseId: addon.variantId,
          quantity: addon.perUnit ? Math.max(1, quantity) : 1,
          attributes: [{ key: "Add-on for", value: product.title }],
        })),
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
      openCartDrawer();
    } catch (err) {
      setCartError(
        err instanceof Error ? err.message : "Could not add to cart.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
      {/* Left: Image Gallery */}
      <div className="space-y-4 lg:sticky lg:top-24">
        <div className="aspect-square overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-50 p-6">
          {activeImageUrl ? (
            <img
              src={activeImageUrl}
              alt={selectedVariant?.image?.altText ?? product.title}
              className="h-full w-full object-contain transition duration-300"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm text-zinc-400">
              Mini-Merch
            </div>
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
                  className={`aspect-square overflow-hidden rounded-2xl border-2 bg-zinc-50 p-2 transition ${
                    isSelected
                      ? "border-zinc-950"
                      : "border-zinc-200 hover:border-zinc-400"
                  }`}
                >
                  <img
                    src={img.url}
                    alt={img.altText ?? product.title}
                    className="h-full w-full object-contain"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Right: Interactive Configurator Form */}
      <form onSubmit={handleAddToCart} className="space-y-7">
        {/* Title & Live Price */}
        <div>
          <h1 className="text-3xl font-black tracking-tight text-zinc-950 sm:text-4xl">
            {product.title}
          </h1>
          <div className="mt-3 flex flex-wrap items-baseline gap-3">
            <span className="text-2xl font-extrabold text-zinc-950">
              {formatMoney(discountedUnitPrice)}
            </span>
            <span className="text-sm font-medium text-zinc-500">
              {messages.pdp.perUnit}
            </span>
            {discountPercent > 0 && (
              <>
                <span className="text-sm text-zinc-400 line-through">
                  {formatMoney(baseUnitPrice)}
                </span>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                  −{discountPercent}%
                </span>
              </>
            )}
          </div>
        </div>

        {/* Option Selectors (Size, Plating, Color) */}
        <div className="space-y-5">
          {product.options.map((option) => {
            const isSwatch =
              option.name === "Plating" || option.name === "Color";
            const currentVal = selectedOptions[option.name];
            return (
              <div key={option.name}>
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold text-zinc-900">
                    {option.name}:{" "}
                    <span className="font-semibold text-[#117C9B]">
                      {currentVal}
                    </span>
                  </label>
                </div>
                {option.name === "Plating" && (
                  <p className="mt-1 text-xs text-zinc-500">
                    {messages.pdp.platingHint}
                  </p>
                )}
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {option.values.map((val) => {
                    const active = currentVal === val;
                    const swatchHex = SWATCH_COLORS[val];
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => handleOptionSelect(option.name, val)}
                        aria-pressed={active}
                        className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition ${
                          active
                            ? "border-zinc-950 bg-zinc-950 text-white shadow-xs"
                            : "border-zinc-300 bg-white text-zinc-800 hover:border-zinc-900"
                        }`}
                      >
                        {isSwatch && swatchHex && (
                          <span
                            className="h-4 w-4 rounded-full border border-zinc-400/70"
                            style={{ backgroundColor: swatchHex }}
                            aria-hidden="true"
                          />
                        )}
                        <span>{val}</span>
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
          <h2 className="text-base font-bold text-[#222222]">
            {messages.pdp.quantityBreaks}
          </h2>

          {product.quantityBreaks.length > 0 && (
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs">
              <table className="w-full text-start text-sm">
                <thead className="border-b border-zinc-200 text-xs font-bold text-[#222222]">
                  <tr>
                    <th className="w-12 py-3.5 ps-4" aria-label="Select" />
                    <th className="px-3 py-3.5 text-start">
                      {messages.pdp.qtyColumn}
                    </th>
                    <th className="px-3 py-3.5 text-start">
                      {messages.pdp.unitPriceColumn}
                    </th>
                    <th className="px-4 py-3.5 text-start">
                      {messages.pdp.discountColumn}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200/80">
                  {product.quantityBreaks.map((tier) => {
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
                        <td className="py-3.5 ps-4">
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
                        <td className="px-3 py-3.5 font-medium text-zinc-700">
                          {tier.minQty}
                        </td>
                        <td className="px-3 py-3.5 text-zinc-600">
                          {formatMoney(tierUnitPrice)}
                        </td>
                        <td className="px-4 py-3.5 font-bold text-[#222222]">
                          {formatMoney(tierTotal)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Custom Quantity Input */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-[#F5F5F5] px-4 py-2.5">
            <label
              htmlFor="pdp-quantity"
              className="text-xs font-semibold text-zinc-600"
            >
              {messages.pdp.quantity}
            </label>
            <div className="inline-flex items-center rounded-lg border border-zinc-300 bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(50, q - 1))}
                disabled={quantity <= 50}
                className="flex h-8 w-8 items-center justify-center text-sm font-bold text-zinc-700 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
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
                className="h-8 w-20 border-x border-zinc-200 text-center text-xs font-bold text-[#222222] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="flex h-8 w-8 items-center justify-center text-sm font-bold text-zinc-700 hover:bg-zinc-100"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Add-on & Upgrades (Live Mini-Merch Collapsible 2-Column Card) */}
        {product.addons.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-base font-bold text-[#222222]">
              {messages.pdp.addonsTitle}
            </h2>
            <details
              open
              className="group rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-[#222222] [&::-webkit-details-marker]:hidden">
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
                  return (
                    <label
                      key={addon.variantId}
                      className="flex cursor-pointer items-center gap-2.5 text-sm text-zinc-700 hover:text-[#222222]"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAddon(addon.variantId)}
                        className="h-4 w-4 shrink-0 rounded border-zinc-400 accent-[#35C5EF]"
                      />
                      <span className="leading-snug">
                        {label} -{" "}
                        <span className="font-semibold text-[#222222]">
                          {formatMoney(addon.price)}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </details>
          </div>
        )}

        {/* Artwork / Image Upload */}
        <div>
          <h2 className="text-sm font-bold text-zinc-900">
            {messages.pdp.artworkTitle}
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            {messages.pdp.artworkSub}
          </p>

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
              className="mt-3 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-300 bg-zinc-50 px-6 py-7 text-center transition hover:border-zinc-900 hover:bg-zinc-100/70"
            >
              <span className="text-2xl" aria-hidden="true">
                🎨
              </span>
              <p className="mt-2 text-sm font-semibold text-zinc-800">
                {uploading
                  ? messages.pdp.artworkUploading
                  : messages.pdp.artworkDrop}
              </p>
            </div>
          ) : (
            <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-emerald-300 bg-emerald-50/60 p-3.5">
              <div className="flex items-center gap-3 min-w-0">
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

          {uploadError && (
            <p role="alert" className="mt-2 text-xs font-medium text-red-600">
              {uploadError}
            </p>
          )}
        </div>

        {/* Custom Instructions */}
        <div>
          <label
            htmlFor="pdp-instructions"
            className="text-sm font-bold text-zinc-900"
          >
            {messages.pdp.customInstructions}
          </label>
          <p className="mt-0.5 text-xs text-zinc-500">
            {messages.pdp.customInstructionsHint}
          </p>
          <textarea
            id="pdp-instructions"
            rows={3}
            value={customInstructions}
            onChange={(e) => setCustomInstructions(e.target.value)}
            placeholder={messages.pdp.customInstructionsPlaceholder}
            className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none"
          />
        </div>

        {/* Live Total & Add to Cart CTA */}
        <div className="rounded-2xl border border-zinc-200 bg-[#222222] p-5 text-white">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-zinc-300">
              {messages.pdp.totalEstimate}
            </span>
            <span className="text-2xl font-black text-[#35C5EF]">
              {formatMoney(estimatedTotal)}
            </span>
          </div>
          {totalSavings > 0 && (
            <p className="mt-1 text-end text-xs font-semibold text-emerald-400">
              {messages.pdp.youSave} {formatMoney(totalSavings)}
            </p>
          )}

          {cartError && (
            <p role="alert" className="mt-3 text-xs text-red-400">
              {cartError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || uploading || !selectedVariant?.availableForSale}
            className="mt-4 flex w-full items-center justify-center rounded-full bg-[#35C5EF] px-6 py-3.5 text-sm font-extrabold text-[#111111] transition hover:bg-[#5cd2f3] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? messages.pdp.adding : messages.pdp.addToCart}
          </button>
        </div>
      </form>
    </div>
  );
}
