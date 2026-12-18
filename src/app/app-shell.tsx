import { connection } from "next/server";
import type { ReactNode } from "react";

import { AnnouncementBar } from "@/components/AnnouncementBar";
import { CartDrawer } from "@/components/CartDrawer";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { cartHandlers } from "@/lib/cart-handlers";
import { shopifyScriptsShop } from "@/lib/config";
import { getMessages, isRtlLanguage } from "@/lib/messages";
import { getStorefrontClient } from "@/lib/storefront";
import { Providers } from "./providers";

export async function AppShell({ children }: { children: ReactNode }) {
  await connection();

  const storefrontClient = await getStorefrontClient();
  const locale = storefrontClient.locale;
  const messages = getMessages(locale.language);
  const rtl = isRtlLanguage(locale.language);

  const cartData = cartHandlers
    .get({ storefrontClient })
    .then(({ data }) => data);

  return (
    <Providers locale={locale} shop={shopifyScriptsShop} cartData={cartData}>
      <div
        dir={rtl ? "rtl" : "ltr"}
        lang={rtl ? "ar" : "en"}
        className="flex min-h-dvh flex-col"
      >
        <AnnouncementBar messages={messages} />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer messages={messages} pathPrefix={locale.pathPrefix} />
        <CartDrawer />
      </div>
    </Providers>
  );
}
