import Link from "next/link";

import type { Messages } from "@/lib/messages";

export function Footer({
  messages,
  pathPrefix,
}: {
  messages: Messages;
  pathPrefix: string;
}) {
  const href = (p: string) => (p === "/" ? pathPrefix || "/" : `${pathPrefix}${p}`);

  return (
    <footer className="border-t border-zinc-200 bg-[#222222] text-zinc-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link
            href={href("/")}
            className="inline-flex items-center gap-2"
          >
            <img
              src="/minimerch-logo.png"
              alt="Mini-Merch"
              className="h-16 w-auto rounded-lg bg-white/95 p-1.5 object-contain"
            />
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-zinc-400">
            {messages.footer.tagline}
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            {messages.footer.products}
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link
                href={href("/products/soft-enamel-pins")}
                className="transition hover:text-[#35C5EF]"
              >
                {messages.nav.pins}
              </Link>
            </li>
            <li>
              <Link
                href={href("/products/leather-patch")}
                className="transition hover:text-[#35C5EF]"
              >
                {messages.nav.patches}
              </Link>
            </li>
            <li>
              <Link
                href={href("/search?q=sticker")}
                className="transition hover:text-[#35C5EF]"
              >
                {messages.nav.stickers}
              </Link>
            </li>
            <li>
              <Link
                href={href("/search")}
                className="transition hover:text-[#35C5EF]"
              >
                {messages.nav.shopAll}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            {messages.footer.support}
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
            {messages.home.steps.map((s) => (
              <li key={s.num}>
                <span className="font-medium text-zinc-200">{s.num}:</span> {s.title}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            {messages.footer.contact}
          </h3>
          <div className="mt-4 space-y-2 text-sm text-zinc-400">
            <p>{messages.footer.address}</p>
            <p dir="ltr" className="text-start">
              <a
                href="tel:+16146867309"
                className="font-medium text-zinc-200 transition hover:text-[#35C5EF]"
              >
                {messages.footer.phone}
              </a>
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-zinc-800 px-6 py-5 text-center text-xs text-zinc-500">
        {messages.footer.copyright}
      </div>
    </footer>
  );
}
