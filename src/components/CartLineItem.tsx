"use client";

import { useLocale } from "@shopify/hydrogen/react";
import Link from "next/link";
import { useState } from "react";

import { useCart, useCartActions, useCartForm } from "@/lib/cart";
import { closeCartDrawer } from "@/lib/cart-drawer";
import { shopifyImageUrl } from "@/lib/image";
import { getMessages } from "@/lib/messages";
import { getCartLinePricing } from "@/lib/quantity-breaks";

interface CartLineLike {
  id: string;
  quantity: number;
  attributes?: ReadonlyArray<{ key: string; value?: string | null }>;
  cost?: {
    totalAmount?: { amount: string; currencyCode: string };
  };
  merchandise?: {
    id?: string;
    title?: string;
    price?: { amount: string; currencyCode: string };
    image?: { url: string; altText?: string | null } | null;
    product?: {
      title?: string;
      handle?: string;
      quantityBreaks?: { value?: string | null } | null;
      variantQuantityBreaks?: { value?: string | null } | null;
    };
    selectedOptions?: ReadonlyArray<{ name: string; value: string }>;
  };
}

export function CartLineItem({ line }: { line: CartLineLike }) {
  const locale = useLocale();
  const messages = getMessages(locale.language);
  const { formProps, register } = useCartForm();
  const { refresh } = useCartActions();
  const allLines = useCart((state) => state.data.lines?.nodes ?? []);
  const pendingLines = useCart((state) => state.pending.lines);
  const [removingWithAddons, setRemovingWithAddons] = useState(false);
  const isPending = pendingLines.has(line.id) || removingWithAddons;

  const merchandise = line.merchandise;
  const productTitle =
    merchandise?.product?.title ?? merchandise?.title ?? "Product";
  const addonForParent = (line.attributes ?? [])
    .find((a) => a.key.trim().toLowerCase() === "add-on for")
    ?.value?.trim();
  const isAddonLine = Boolean(addonForParent);

  const selectedAddonsList = (
    (line.attributes ?? []).find(
      (a) => a.key.trim().toLowerCase() === "selected add-ons",
    )?.value ?? ""
  )
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  // When removing a main product, find its linked add-on lines to remove together
  const linkedAddonIds = isAddonLine
    ? []
    : (allLines ?? [])
        .filter((other) => {
          if (other.id === line.id) return false;
          const addonFor = (other.attributes ?? []).find(
            (a) => a.key.trim().toLowerCase() === "add-on for",
          )?.value;
          if (
            !addonFor ||
            addonFor.trim().toLowerCase() !== productTitle.trim().toLowerCase()
          ) {
            return false;
          }
          // If this parent lists Selected Add-ons, only remove matching add-ons
          if (selectedAddonsList.length > 0) {
            const otherTitle = (
              other.merchandise?.product?.title ??
              other.merchandise?.title ??
              ""
            )
              .trim()
              .toLowerCase();
            return selectedAddonsList.includes(otherTitle);
          }
          // If this parent has no Selected Add-ons, only remove if no other line has the same title
          const sameProductLines = (allLines ?? []).filter(
            (l) =>
              (l.merchandise?.product?.title ?? l.merchandise?.title ?? "")
                .trim()
                .toLowerCase() === productTitle.trim().toLowerCase(),
          );
          return sameProductLines.length <= 1;
        })
        .map((other) => other.id);

  // When removing an add-on line, find parent line(s) whose "Selected Add-ons" lists this add-on
  const parentUpdatesForAddon = !isAddonLine
    ? []
    : (allLines ?? [])
        .filter((other) => {
          if (other.id === line.id) return false;
          const otherTitle = (
            other.merchandise?.product?.title ??
            other.merchandise?.title ??
            ""
          )
            .trim()
            .toLowerCase();
          if (otherTitle !== addonForParent!.toLowerCase()) return false;
          const attr = (other.attributes ?? []).find(
            (a) => a.key.trim().toLowerCase() === "selected add-ons",
          );
          if (!attr?.value) return false;
          return attr.value
            .split(",")
            .map((s) => s.trim().toLowerCase())
            .includes(productTitle.trim().toLowerCase());
        })
        .map((parent) => {
          const updatedAttrs: Array<{ key: string; value: string }> = [];
          for (const attr of parent.attributes ?? []) {
            if (!attr.value) continue;
            if (attr.key.trim().toLowerCase() === "selected add-ons") {
              const remaining = attr.value
                .split(",")
                .map((s) => s.trim())
                .filter(
                  (s) =>
                    s.length > 0 &&
                    s.toLowerCase() !== productTitle.trim().toLowerCase(),
                );
              if (remaining.length > 0) {
                updatedAttrs.push({
                  key: attr.key,
                  value: remaining.join(", "),
                });
              }
            } else {
              updatedAttrs.push({ key: attr.key, value: attr.value });
            }
          }
          // Prevent Shopify from collapsing/dropping a duplicate line with the same variant & empty attributes
          const hasSameVariantWithoutAttrs = (allLines ?? []).some(
            (other) =>
              other.id !== parent.id &&
              other.id !== line.id &&
              other.merchandise?.id &&
              other.merchandise.id === parent.merchandise?.id &&
              (other.attributes ?? []).filter((a) => Boolean(a.value)).length === 0,
          );
          if (updatedAttrs.length === 0 && hasSameVariantWithoutAttrs) {
            updatedAttrs.push({
              key: "_line",
              value: parent.id.slice(-8),
            });
          }
          return {
            id: parent.id,
            quantity: parent.quantity,
            attributes: updatedAttrs,
          };
        });
  const handle = merchandise?.product?.handle;
  const minQty = 50;
  const canDecrease = line.quantity > minQty;
  const selectedOptions = (merchandise?.selectedOptions ?? []).filter(
    (o) => !(o.name === "Title" && o.value === "Default Title"),
  );
  const visibleAttrs = (line.attributes ?? []).filter(
    (a) => a.value && !a.key.startsWith("_"),
  );
  const pricing = getCartLinePricing(line);

  const moneyFmt = new Intl.NumberFormat(
    locale.language === "AR" ? "ar-US" : "en-US",
    {
      style: "currency",
      currency: "USD",
    },
  );
  const formattedTotal = moneyFmt.format(pricing.lineTotal);
  const formattedUnit = moneyFmt.format(pricing.unitPrice);

  return (
    <li
      className={`flex gap-4 border-b border-zinc-100 py-4 last:border-b-0 ${
        isPending ? "opacity-60" : ""
      }`}
    >
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50">
        {merchandise?.image ? (
          <img
            src={shopifyImageUrl(merchandise.image.url, { width: 200 })}
            alt={merchandise.image.altText ?? productTitle}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-zinc-400">
            MM
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          {handle && !handle.startsWith("addon-") ? (
            <Link
              href={`${locale.pathPrefix}/products/${handle}`}
              onClick={closeCartDrawer}
              className="truncate text-sm font-semibold text-zinc-900 hover:text-[#117C9B]"
            >
              {productTitle}
            </Link>
          ) : (
            <span className="truncate text-sm font-semibold text-zinc-900">
              {productTitle}
            </span>
          )}
          <div className="shrink-0 text-end">
            <span className="block text-sm font-semibold text-zinc-900">
              {formattedTotal}
            </span>
            {pricing.activeTier && (
              <span className="block text-[11px] font-medium text-zinc-500">
                {formattedUnit} {messages.pdp.perUnit}
              </span>
            )}
          </div>
        </div>

        {selectedOptions.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-zinc-500">
            {selectedOptions.map((opt) => (
              <span key={opt.name}>
                {opt.name}: <strong className="font-medium text-zinc-700">{opt.value}</strong>
              </span>
            ))}
          </div>
        )}

        {visibleAttrs.length > 0 && (
          <div className="mt-2 space-y-1 rounded-lg bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-600">
            {visibleAttrs.map((attr) => {
              const rawVal = attr.value ?? "";
              // Rewrite legacy /uploads/ paths to /api/uploads/ without double-prefixing
              const val = rawVal.includes("/api/uploads/")
                ? rawVal
                : rawVal.replace(/\/uploads\/([^/]+)$/, "/api/uploads/$1");
              const isImageUrl =
                /^https?:\/\//i.test(val) || val.startsWith("/api/uploads/");
              return (
                <div key={attr.key} className="flex items-center gap-2">
                  <span className="font-medium text-zinc-700">{attr.key}:</span>
                  {isImageUrl ? (
                    <a
                      href={val}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[#117C9B] underline hover:text-[#222222]"
                    >
                      <img
                        src={val}
                        alt={messages.cart.artwork}
                        className="h-8 w-8 rounded border border-zinc-200 bg-white object-cover"
                      />
                      <span>{messages.cart.artwork}</span>
                    </a>
                  ) : (
                    <span className="truncate">{val}</span>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <form
          {...formProps()}
          className="mt-3 flex items-center justify-between gap-2"
        >
          <button {...register("set")} />
          <input type="hidden" {...register("lineId", { value: line.id })} />

          <div className="inline-flex items-center rounded-lg border border-zinc-300 bg-white">
            <button
              type="submit"
              {...register("decrease")}
              disabled={isPending || !canDecrease}
              title={!canDecrease ? `Minimum quantity is ${minQty}` : "Decrease quantity"}
              aria-label="Decrease quantity"
              className="flex h-7 w-7 items-center justify-center text-sm font-medium text-zinc-700 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              −
            </button>
            <input
              {...register("quantity", {
                value: line.quantity,
                interactive: true,
              })}
              min={minQty}
              aria-label="Quantity"
              className="h-7 w-12 border-x border-zinc-200 bg-transparent text-center text-xs font-semibold text-zinc-900 focus:outline-none"
            />
            <button
              type="submit"
              {...register("increase")}
              disabled={isPending}
              aria-label="Increase quantity"
              className="flex h-7 w-7 items-center justify-center text-sm font-medium text-zinc-700 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              +
            </button>
          </div>

          {linkedAddonIds.length > 0 || parentUpdatesForAddon.length > 0 ? (
            <button
              type="button"
              onClick={async () => {
                setRemovingWithAddons(true);
                try {
                  const res = await fetch(`${locale.pathPrefix}/api/cart`, {
                    method: "POST",
                    headers: {
                      "content-type": "application/json",
                      accept: "application/json",
                    },
                    body: JSON.stringify({
                      lines: [line.id, ...linkedAddonIds].map((id) => ({
                        id,
                        quantity: 0,
                      })),
                    }),
                  });
                  if (res.ok && parentUpdatesForAddon.length > 0) {
                    await fetch(`${locale.pathPrefix}/api/cart`, {
                      method: "POST",
                      headers: {
                        "content-type": "application/json",
                        accept: "application/json",
                      },
                      body: JSON.stringify({
                        lines: parentUpdatesForAddon,
                      }),
                    });
                  }
                  if (res.ok) {
                    refresh();
                  }
                } finally {
                  setRemovingWithAddons(false);
                }
              }}
              disabled={isPending}
              className="text-xs font-medium text-zinc-500 transition hover:text-red-600 disabled:opacity-40"
            >
              {messages.cart.remove}
            </button>
          ) : (
            <button
              type="submit"
              {...register("remove")}
              disabled={isPending}
              className="text-xs font-medium text-zinc-500 transition hover:text-red-600 disabled:opacity-40"
            >
              {messages.cart.remove}
            </button>
          )}
        </form>
      </div>
    </li>
  );
}
