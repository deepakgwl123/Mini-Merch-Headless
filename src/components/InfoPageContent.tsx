import { gql } from "@shopify/hydrogen";
import { notFound } from "next/navigation";

import { ContactPageContent } from "@/components/ContactPageContent";
import { MINI_MERCH_PAGES } from "@/lib/mini-merch-pages";
import { getStorefrontClient } from "@/lib/storefront";

const PAGE_BY_HANDLE_QUERY = gql(`
  query ShopifyPageByHandle(
    $handle: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    page(handle: $handle) {
      id
      handle
      title
      body
    }
  }
`);

export async function InfoPageContent({ handle }: { handle: string }) {
  if (handle === "contact-us" || handle === "contact") {
    return <ContactPageContent />;
  }

  const storefront = await getStorefrontClient();
  const locale = storefront.locale;
  const isAr = locale.language === "AR";

  const { data } = await storefront.graphql(PAGE_BY_HANDLE_QUERY, {
    variables: { handle },
  });

  const shopifyPage = data?.page;
  const fallback = MINI_MERCH_PAGES[handle];

  if (!shopifyPage && !fallback) {
    notFound();
  }

  const title =
    shopifyPage?.title || (isAr ? fallback?.titleAr : fallback?.title) || "";
  const bodyHtml = shopifyPage?.body || fallback?.bodyHtml || "";
  const faqs = !shopifyPage?.body ? fallback?.faqs : undefined;

  return (
    <div className="min-h-[65vh] bg-white py-10 sm:py-14">
      <div className="mx-auto max-w-[1220px] px-4 sm:px-6">
        {/* Left-aligned clean editorial heading — matches live mini-merch.com/pages/* */}
        <h1 className="text-2xl font-bold tracking-tight text-[#222222] sm:text-3xl">
          {title}
        </h1>

        {bodyHtml && (
          <div
            className="mt-6 space-y-4 text-[14px] leading-[1.8] text-[#555555] [&_a]:text-[#117C9B] [&_a]:underline [&_code]:rounded [&_code]:bg-[#DFF6FD] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_code]:font-bold [&_code]:text-[#117C9B] [&_h2]:mt-7 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-[#222222] [&_h3]:mt-6 [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-[#222222] [&_h4]:mt-6 [&_h4]:text-[15px] [&_h4]:font-bold [&_h4]:text-[#222222] [&_li]:ms-5 [&_li]:list-disc [&_p]:mb-3 [&_strong]:font-semibold [&_strong]:text-[#222222] [&_ul]:space-y-1.5"
            dangerouslySetInnerHTML={{ __html: bodyHtml }}
          />
        )}

        {faqs && faqs.length > 0 && (
          <div className="mt-6 divide-y divide-zinc-200 border-t border-b border-zinc-200">
            {faqs.map((item) => (
              <details key={item.q} open className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-bold text-[#222222]">
                  <span>{item.q}</span>
                  <span className="text-lg font-normal text-zinc-400 transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-2.5 text-[14px] leading-[1.8] text-[#555555]">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
