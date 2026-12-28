"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Hydrogen refreshes `checkoutUrl` (new `key` param) once Shopify consent loads, which can land
 * before a suspended cart boundary hydrates. React never patches attributes during hydration,
 * so the href is synced after mount instead.
 */
export function CheckoutLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (ref.current && ref.current.getAttribute("href") !== href) {
      ref.current.setAttribute("href", href);
    }
  }, [href]);

  return (
    <a ref={ref} href={href} className={className} suppressHydrationWarning>
      {children}
    </a>
  );
}
