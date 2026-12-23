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

const DOODLE_BG_SVG = `url("data:image/svg+xml,%3Csvg width='180' height='180' viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' stroke='%23d4dce3' stroke-width='1.5' opacity='0.55'%3E%3Ccircle cx='30' cy='30' r='12'/%3E%3Crect x='95' y='18' width='26' height='20' rx='4'/%3E%3Cpath d='M145 25l8 16h-16z'/%3E%3Cpath d='M25 95c0-8 12-8 12 0 0 8-12 14-12 14s-12-6-12-14c0-8 12-8 12 0z'/%3E%3Crect x='78' y='88' width='32' height='22' rx='6'/%3E%3Ccircle cx='148' cy='102' r='14'/%3E%3Cpath d='M35 152h24M47 140v24'/%3E%3Crect x='100' y='142' width='24' height='24' rx='12'/%3E%3Cpath d='M150 148l12 12m0-12l-12 12'/%3E%3C/g%3E%3C/svg%3E")`;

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
    <div
      className="min-h-[75vh] bg-white py-10 sm:py-14"
      style={{ backgroundImage: DOODLE_BG_SVG }}
    >
      <div className="mx-auto max-w-[960px] px-4 sm:px-6">
        {/* Centered Cyan-to-Ocean-Blue Gradient Card — matches live mini-merch.com/pages/privacy-policy */}
        <div className="bg-gradient-to-br from-[#47C7F4] via-[#2799C7] to-[#1D7CA6] px-6 py-10 shadow-[0_12px_36px_rgba(17,124,155,0.18)] sm:px-12 sm:py-12">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#111111] sm:text-[36px]">
            {title}
          </h1>

          {bodyHtml && (
            <div
              className="mt-5 space-y-3.5 text-[13.5px] leading-[1.75] text-[#14303D] [&_a]:font-semibold [&_a]:text-[#0D222B] [&_a]:underline [&_code]:rounded [&_code]:bg-white/30 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_code]:font-bold [&_code]:text-[#111111] [&_h2]:mt-6 [&_h2]:text-[16px] [&_h2]:font-bold [&_h2]:text-[#111111] [&_h3]:mt-5 [&_h3]:text-[15px] [&_h3]:font-bold [&_h3]:text-[#111111] [&_h4]:mt-5 [&_h4]:text-[15px] [&_h4]:font-semibold [&_h4]:text-[#111111] [&_li]:ms-5 [&_li]:list-disc [&_p]:mb-2.5 [&_strong]:font-semibold [&_strong]:text-[#111111] [&_ul]:space-y-1.5"
              dangerouslySetInnerHTML={{ __html: bodyHtml }}
            />
          )}

          {faqs && faqs.length > 0 && (
            <div className="mt-6 divide-y divide-[#111111]/15 border-t border-b border-[#111111]/15">
              {faqs.map((item) => (
                <details key={item.q} open className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-bold text-[#111111]">
                    <span>{item.q}</span>
                    <span className="text-lg font-normal text-[#111111]/70 transition group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-2 text-[13.5px] leading-[1.75] text-[#14303D]">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
