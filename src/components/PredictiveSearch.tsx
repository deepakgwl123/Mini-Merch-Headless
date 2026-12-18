"use client";

import { getPredictiveSearchItemUrl } from "@shopify/hydrogen";
import {
  PredictiveSearchProvider,
  useLocale,
  usePredictiveSearch,
  usePredictiveSearchActions,
  usePredictiveSearchForm,
} from "@shopify/hydrogen/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { getMessages } from "@/lib/messages";
import { routeTemplates } from "@/lib/route-templates";

export function PredictiveSearch() {
  return (
    <PredictiveSearchProvider limit={5}>
      <PredictiveSearchInner />
    </PredictiveSearchProvider>
  );
}

function PredictiveSearchInner() {
  const locale = useLocale();
  const messages = getMessages(locale.language);
  const { status, result, error } = usePredictiveSearch();
  const { clear } = usePredictiveSearchActions();
  const { formProps, register } = usePredictiveSearchForm();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const queryInputProps = register("query");
  const products = result.items.products.filter(
    (p) => !p.handle.startsWith("addon-"),
  );
  const collections = result.items.collections;
  const queries = result.items.queries;
  const hasTerm = result.term.trim().length > 0;
  const showDropdown =
    open && (status === "loading" || status === "error" || hasTerm);

  const formatMoney = (amount: string, currencyCode: string) =>
    new Intl.NumberFormat(locale.language === "AR" ? "ar-US" : "en-US", {
      style: "currency",
      currency: "USD",
    }).format(Number(amount));

  return (
    <div ref={containerRef} className="relative w-full max-w-xs lg:max-w-sm">
      <form
        {...formProps()}
        role="search"
        className="relative flex items-center"
        onSubmit={() => setOpen(false)}
      >
        <input
          {...queryInputProps}
          type="search"
          aria-label={messages.nav.searchLabel}
          placeholder={messages.nav.searchPlaceholder}
          onFocus={(e) => {
            queryInputProps.onFocus?.(e);
            setOpen(true);
          }}
          onChange={(e) => {
            queryInputProps.onChange?.(e);
            setOpen(true);
          }}
          className="w-full rounded-full border border-zinc-300 bg-zinc-50 py-2 ps-4 pe-10 text-sm text-zinc-900 placeholder:text-zinc-500 transition focus:border-zinc-900 focus:bg-white focus:outline-none"
        />
        <button
          type="submit"
          aria-label={messages.nav.searchLabel}
          className="absolute end-2.5 flex h-7 w-7 items-center justify-center rounded-full text-zinc-500 transition hover:text-zinc-900"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            className="h-4 w-4"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" strokeLinecap="round" />
          </svg>
        </button>
      </form>

      {showDropdown && (
        <div className="absolute start-0 end-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl">
          {status === "loading" && (
            <p className="px-4 py-4 text-sm text-zinc-500" role="status">
              {messages.search.loading}
            </p>
          )}

          {status === "error" && (
            <p className="px-4 py-4 text-sm text-red-600" role="alert">
              {error ?? "Search failed"}
            </p>
          )}

          {status !== "loading" && status !== "error" && hasTerm && (
            <>
              {products.length === 0 &&
              collections.length === 0 &&
              queries.length === 0 ? (
                <p className="px-4 py-5 text-sm text-zinc-500">
                  {messages.search.noResults}
                </p>
              ) : (
                <div className="max-h-96 divide-y divide-zinc-100 overflow-y-auto">
                  {queries.length > 0 && (
                    <div className="p-3">
                      <p className="px-2 pb-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                        {messages.search.suggestions}
                      </p>
                      <ul className="space-y-1">
                        {queries.map((q) => {
                          const href = getPredictiveSearchItemUrl(q, {
                            routes: routeTemplates,
                            pathPrefix: locale.pathPrefix,
                          });
                          return (
                            <li key={q.text}>
                              <Link
                                href={href}
                                onClick={() => {
                                  setOpen(false);
                                  clear();
                                }}
                                className="block rounded-lg px-2 py-1.5 text-sm text-zinc-700 hover:bg-zinc-100"
                              >
                                {q.text}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}

                  {products.length > 0 && (
                    <div className="p-3">
                      <p className="px-2 pb-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                        {messages.search.products}
                      </p>
                      <ul className="space-y-1">
                        {products.map((product) => {
                          const href = getPredictiveSearchItemUrl(product, {
                            routes: routeTemplates,
                            term: result.term,
                            pathPrefix: locale.pathPrefix,
                          });
                          const firstVariant =
                            product.selectedOrFirstAvailableVariant;
                          const img = firstVariant?.image;
                          const price = firstVariant?.price;
                          return (
                            <li key={product.id}>
                              <Link
                                href={href}
                                onClick={() => {
                                  setOpen(false);
                                  clear();
                                }}
                                className="flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-zinc-50"
                              >
                                {img ? (
                                  <img
                                    src={img.url}
                                    alt={img.altText ?? product.title}
                                    className="h-11 w-11 shrink-0 rounded-lg border border-zinc-200 object-cover"
                                  />
                                ) : (
                                  <div className="h-11 w-11 shrink-0 rounded-lg bg-zinc-100" />
                                )}
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-sm font-medium text-zinc-900">
                                    {product.title}
                                  </p>
                                  {price && (
                                    <p className="text-xs text-zinc-500">
                                      {formatMoney(
                                        price.amount,
                                        price.currencyCode,
                                      )}
                                    </p>
                                  )}
                                </div>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}

                  {collections.length > 0 && (
                    <div className="p-3">
                      <p className="px-2 pb-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                        {messages.search.collections}
                      </p>
                      <ul className="space-y-1">
                        {collections.map((col) => {
                          const href = getPredictiveSearchItemUrl(col, {
                            routes: routeTemplates,
                            term: result.term,
                            pathPrefix: locale.pathPrefix,
                          });
                          return (
                            <li key={col.id}>
                              <Link
                                href={href}
                                onClick={() => {
                                  setOpen(false);
                                  clear();
                                }}
                                className="block rounded-lg px-2 py-1.5 text-sm text-zinc-700 hover:bg-zinc-100"
                              >
                                {col.title}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              <div className="border-t border-zinc-100 bg-zinc-50 px-4 py-2.5">
                <Link
                  href={`${locale.pathPrefix}/search?q=${encodeURIComponent(result.term)}`}
                  onClick={() => setOpen(false)}
                  className="text-xs font-semibold text-zinc-900 hover:text-[#117C9B]"
                >
                  {messages.search.viewAll} →
                </Link>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
