"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

import type { Messages } from "@/lib/messages";

const DAY_MS = 24 * 60 * 60 * 1000;
const subscribeNever = () => () => {};

/** Turnaround from the store's shipping FAQ: stickers 1–2 weeks, metal products and patches 3–4. */
export function turnaroundWeeks(titles: string[]): [number, number] {
  return titles.length > 0 && titles.every((t) => /sticker/i.test(t)) ? [1, 2] : [3, 4];
}

/** Titles of the products in the cart, leaving out add-on lines. */
export function productTitles(
  lines: Array<{
    attributes?: Array<{ key: string; value?: string | null }> | null;
    merchandise?: { title?: string; product?: { title?: string } } | null;
  }>,
): string[] {
  return lines
    .filter((line) => !line.attributes?.some((a) => a.key === "Add-on for"))
    .map((line) => line.merchandise?.product?.title ?? line.merchandise?.title ?? "");
}

/** Date range from today. Null on the server so the hydrated markup matches. */
function useShipWindow([minWeeks, maxWeeks]: [number, number], language: string) {
  return useSyncExternalStore(
    subscribeNever,
    () => {
      const format = new Intl.DateTimeFormat(language === "AR" ? "ar" : "en-US", {
        month: "short",
        day: "numeric",
      });
      const now = Date.now();
      return `${format.format(now + minWeeks * 7 * DAY_MS)}|${format.format(now + maxWeeks * 7 * DAY_MS)}`;
    },
    () => null,
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="mt-0.5 h-4 w-4 shrink-0 text-[#117C9B]"
    >
      <path d={path} />
    </svg>
  );
}

export function PurchaseAssurance({
  messages,
  language,
  pathPrefix,
  weeks,
  className = "",
}: {
  messages: Messages;
  language: string;
  pathPrefix: string;
  weeks: [number, number];
  className?: string;
}) {
  const m = messages.pdp;
  const shipWindow = useShipWindow(weeks, language);
  const [from, to] = shipWindow?.split("|") ?? [];

  return (
    <ul className={`space-y-2 text-start text-xs leading-relaxed text-zinc-600 ${className}`}>
      <li className="flex items-start gap-2">
        <Icon path="M3 6h11v9H3zM14 9h4l3 3v3h-7M7.5 18.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM17.5 18.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" />
        <span>
          <strong className="font-semibold text-[#222222]">{m.freeShipping}</strong>{" "}
          {m.freeShippingNote}
          <br />
          {m.shipsIn.replace("{weeks}", `${weeks[0]}–${weeks[1]}`)}
          {from && to ? ` (${m.shipsInEstimate.replace("{from}", from).replace("{to}", to)})` : ""}
        </span>
      </li>
      <li className="flex items-start gap-2">
        <Icon path="M6 11V8a6 6 0 0 1 12 0v3M5 11h14v10H5zM12 15v2" />
        <span>
          {m.trustSecure} · {m.trustProof}
        </span>
      </li>
      <li className="flex items-start gap-2">
        <Icon path="M3 12a9 9 0 1 0 3-6.7M3 4v4h4" />
        <span>
          {m.trustRefund}{" "}
          <Link
            href={`${pathPrefix}/pages/shipping-returns`}
            className="py-1 font-medium text-[#0e6c88] underline underline-offset-2 hover:text-[#117C9B]"
          >
            {m.returnsPolicy}
          </Link>
        </span>
      </li>
    </ul>
  );
}
