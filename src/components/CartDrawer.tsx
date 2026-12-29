"use client";

import { ShopPayButton, useLocale } from "@shopify/hydrogen/react";
import Link from "next/link";
import { Suspense } from "react";

import { useCart, useSuspenseCart } from "@/lib/cart";
import { CART_DRAWER_ID, closeCartDrawer } from "@/lib/cart-drawer";
import { getMessages } from "@/lib/messages";
import { getCartTieredSubtotal } from "@/lib/quantity-breaks";
import { BuyNowPayLater } from "./BuyNowPayLater";
import { CartLineItem } from "./CartLineItem";
import { CartUpsell } from "./CartUpsell";
import { CheckoutLink } from "./CheckoutLink";
import { ExpressCheckoutNote } from "./ExpressCheckoutNote";

export function CartDrawer() {
  const locale = useLocale();
  const messages = getMessages(locale.language);

  return (
    <dialog
      id={CART_DRAWER_ID}
      aria-labelledby="cart-drawer-title"
      closedby="any"
      className="flex-col"
    >
      <div className="flex h-full flex-col">
        {/* Zone 1: Header */}
        <header className="flex shrink-0 items-center justify-between border-b border-zinc-200 px-5 py-4">
          <h2
            id="cart-drawer-title"
            className="text-lg font-bold text-zinc-900"
          >
            {messages.cart.title}
          </h2>
          <button
            type="button"
            aria-label={messages.cart.close}
            onClick={closeCartDrawer}
            className="flex h-9 w-9 items-center justify-center rounded-full text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>
        </header>

        <CartErrorBanner />

        <Suspense
          fallback={
            <div className="flex flex-1 items-center justify-center p-6">
              <p role="status" className="text-sm text-zinc-500">
                {messages.cart.loading}
              </p>
            </div>
          }
        >
          <CartDrawerBody />
        </Suspense>
      </div>
    </dialog>
  );
}

function CartErrorBanner() {
  const networkErrors = useCart((state) => state.errors.network);
  if (!networkErrors || networkErrors.length === 0) return null;

  return (
    <div
      role="alert"
      className="shrink-0 border-b border-red-200 bg-red-50 px-5 py-2.5 text-xs text-red-700"
    >
      {networkErrors.map((e) => e.message).join(" · ")}
    </div>
  );
}

function CartDrawerBody() {
  const locale = useLocale();
  const messages = getMessages(locale.language);
  const cart = useSuspenseCart((state) => state.data);
  const totalsPending = useCart(
    (state) => state.pending.cost === true || state.revalidating === true,
  );

  const lines = cart.lines.nodes;

  if (lines.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-zinc-100 text-zinc-400">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            className="h-7 w-7"
            aria-hidden="true"
          >
            <path d="M6 6h15l-1.5 9h-12z" strokeLinejoin="round" />
            <circle cx="9" cy="20" r="1.25" />
            <circle cx="18" cy="20" r="1.25" />
            <path d="M6 6 5 3H2" strokeLinecap="round" />
          </svg>
        </div>
        <p className="mt-4 text-base font-semibold text-zinc-900">
          {messages.cart.empty}
        </p>
        <p className="mt-1 text-sm text-zinc-500">{messages.cart.emptySub}</p>
        <button
          type="button"
          onClick={closeCartDrawer}
          className="mt-6 rounded-full bg-zinc-950 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800"
        >
          {messages.cart.continueShopping}
        </button>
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
    <>
      {/* Zone 2: Scrollable Body */}
      <div className="flex-1 overflow-y-auto">
        <ul className="px-5">
          {lines.map((line) => (
            <CartLineItem key={line.id} line={line} />
          ))}
        </ul>
      </div>

      {/* Zone 3: Pinned Footer */}
      <footer className="shrink-0 border-t border-zinc-200 bg-zinc-50 px-5 py-4">
        <div className="flex items-center justify-between text-base font-bold text-zinc-900">
          <span>{messages.cart.subtotal}</span>
          <span className={totalsPending ? "opacity-50" : ""}>
            {formattedSubtotal}
          </span>
        </div>
        <BuyNowPayLater
          total={tieredSubtotal}
          formatMoney={formatMoney}
          language={locale.language}
          className="mt-1 text-end"
        />
        <p className="mt-1 text-xs text-zinc-500">
          {messages.cart.shippingNote}
        </p>

        <CartUpsell
          handlesInCart={lines.map((line) => line.merchandise?.product?.handle)}
          pathPrefix={locale.pathPrefix}
          language={locale.language}
          className="mt-3"
        />

        <div className="mt-4 flex flex-col gap-2">
          {cart.checkoutUrl && (
            <CheckoutLink
              href={cart.checkoutUrl}
              className="flex w-full items-center justify-center rounded-full bg-[#35C5EF] px-5 py-3 text-sm font-bold text-[#111111] transition hover:bg-[#5cd2f3]"
            >
              {messages.cart.checkout}
            </CheckoutLink>
          )}
          <ShopPayButton
            disabled={totalsPending}
            width="100%"
            borderRadius="9999px"
            accessibilityLabel={messages.pdp.shopPayLabel}
          />
          <ExpressCheckoutNote language={locale.language} />
          <Link
            href={`${locale.pathPrefix}/cart`}
            onClick={closeCartDrawer}
            className="text-center text-xs font-medium text-zinc-600 underline hover:text-zinc-900"
          >
            {messages.cart.viewCart}
          </Link>
        </div>
      </footer>
    </>
  );
}
