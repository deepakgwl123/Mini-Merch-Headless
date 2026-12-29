"use client";

import { ShopPayButton, useLocale } from "@shopify/hydrogen/react";
import Link from "next/link";
import { Suspense } from "react";

import { useCart, useSuspenseCart } from "@/lib/cart";
import { getMessages } from "@/lib/messages";
import { getCartTieredSubtotal } from "@/lib/quantity-breaks";
import { BuyNowPayLater } from "./BuyNowPayLater";
import { CartLineItem } from "./CartLineItem";
import { CartUpsell } from "./CartUpsell";
import { CheckoutLink } from "./CheckoutLink";
import { ExpressCheckoutNote } from "./ExpressCheckoutNote";
import { PurchaseAssurance, productTitles, turnaroundWeeks } from "./PurchaseAssurance";

export function CartPageContent() {
  const locale = useLocale();
  const messages = getMessages(locale.language);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200 pb-6">
        <h1 className="text-3xl font-black tracking-tight text-[#222222] sm:text-4xl">
          {messages.cart.title}
        </h1>
        <Link
          href={locale.pathPrefix || "/"}
          className="py-1 text-sm font-semibold text-[#117C9B] transition hover:text-[#222222]"
        >
          ← {messages.cart.continueShopping}
        </Link>
      </div>

      <Suspense
        fallback={
          <p role="status" className="mt-10 text-sm text-zinc-500">
            {messages.cart.loading}
          </p>
        }
      >
        <CartPageBody />
      </Suspense>
    </div>
  );
}

function CartPageBody() {
  const locale = useLocale();
  const messages = getMessages(locale.language);
  const cart = useSuspenseCart((state) => state.data);
  const totalsPending = useCart(
    (state) => state.pending.cost === true || state.revalidating === true,
  );
  const lines = cart.lines.nodes;

  if (lines.length === 0) {
    return (
      <div className="mt-10 rounded-3xl border border-zinc-200 bg-[#F5F5F5] p-14 text-center">
        <p className="text-xl font-bold text-[#222222]">{messages.cart.empty}</p>
        <p className="mt-2 text-sm text-[#68686f]">{messages.cart.emptySub}</p>
        <Link
          href={locale.pathPrefix || "/"}
          className="mt-6 inline-flex rounded-full bg-[#35C5EF] px-7 py-3 text-sm font-bold text-[#111111] transition hover:bg-[#5cd2f3]"
        >
          {messages.cart.continueShopping}
        </Link>
      </div>
    );
  }

  const { subtotal: tieredSubtotal } = getCartTieredSubtotal(lines);
  const formatMoney = (amount: number) =>
    new Intl.NumberFormat(locale.language === "AR" ? "ar-US" : "en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  const formattedSubtotal = formatMoney(tieredSubtotal);

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start">
      <div className="lg:col-span-8">
        <ul className="rounded-3xl border border-zinc-200 bg-white px-6 py-2 shadow-xs">
          {lines.map((line) => (
            <CartLineItem key={line.id} line={line} />
          ))}
        </ul>
        <CartUpsell
          handlesInCart={lines.map((line) => line.merchandise?.product?.handle)}
          pathPrefix={locale.pathPrefix}
          language={locale.language}
          className="mt-6 rounded-3xl border border-zinc-200 bg-white px-6 py-4 shadow-xs"
        />
      </div>

      <aside className="rounded-3xl border border-zinc-200 bg-[#F5F5F5] p-7 shadow-xs lg:sticky lg:top-24 lg:col-span-4">
        <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
          <span className="text-sm font-semibold text-zinc-600">
            {messages.cart.subtotal} ({cart.totalQuantity})
          </span>
          <span
            className={`text-2xl font-black text-[#222222] ${
              totalsPending ? "opacity-50" : ""
            }`}
          >
            {formattedSubtotal}
          </span>
        </div>

        <BuyNowPayLater
          total={tieredSubtotal}
          formatMoney={formatMoney}
          language={locale.language}
          className="mt-3 text-end"
        />

        <p className="mt-3 text-xs leading-relaxed text-zinc-500">
          {messages.cart.shippingNote}
        </p>

        <div className="mt-4 rounded-2xl bg-[#EBF9FD] px-4 py-3 text-xs font-semibold text-[#117C9B]">
          {messages.announcement}
        </div>

        {cart.checkoutUrl && (
          <CheckoutLink
            href={cart.checkoutUrl}
            className="mt-6 flex w-full items-center justify-center rounded-full bg-[#35C5EF] px-6 py-3.5 text-sm font-extrabold text-[#111111] shadow-xs transition hover:bg-[#5cd2f3]"
          >
            {messages.cart.checkout}
          </CheckoutLink>
        )}
        <div className="mt-3">
          <ShopPayButton
            disabled={totalsPending}
            width="100%"
            borderRadius="9999px"
            accessibilityLabel={messages.pdp.shopPayLabel}
          />
          <ExpressCheckoutNote language={locale.language} className="mt-2" />
        </div>

        <PurchaseAssurance
          messages={messages}
          language={locale.language}
          pathPrefix={locale.pathPrefix}
          weeks={turnaroundWeeks(productTitles(lines))}
          className="mt-5 border-t border-zinc-200 pt-4"
        />
      </aside>
    </div>
  );
}
