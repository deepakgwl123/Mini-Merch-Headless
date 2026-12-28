import { gql } from "@shopify/hydrogen";
import { notFound } from "next/navigation";

import { ContactPageContent } from "@/components/ContactPageContent";
import { FaqAccordion } from "@/components/FaqAccordion";
import { JsonLd } from "@/components/JsonLd";
import { parseFaqSections } from "@/lib/faq";
import { fixHeadingOrder } from "@/lib/headings";
import { toDescription } from "@/lib/site";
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

const LIVE_PAGE_BG_URL =
  "https://mini-merch.com/cdn/shop/t/66/assets/page-bg.png?v=4510288657607339231792681899";

export async function InfoPageContent({ handle }: { handle: string }) {
  if (handle === "contact-us" || handle === "contact") {
    return <ContactPageContent />;
  }

  const storefront = await getStorefrontClient();

  const { data } = await storefront.graphql(PAGE_BY_HANDLE_QUERY, {
    variables: { handle },
  });

  const shopifyPage = data?.page;
  if (!shopifyPage) {
    notFound();
  }

  const title = shopifyPage.title || "";
  const bodyHtml = shopifyPage.body || "";

  if (handle === "faqs" || handle === "faq") {
    const faqs = parseFaqSections(bodyHtml);
    if (faqs.length > 0) {
      return (
        <div className="min-h-[65vh] bg-white py-10 sm:py-14">
          {handle !== "faqs" && (
            <JsonLd
              data={{
                "@context": "https://schema.org",
                "@type": "FAQPage",
                mainEntity: faqs.map((item) => ({
                  "@type": "Question",
                  name: item.q,
                  acceptedAnswer: { "@type": "Answer", text: toDescription(item.aHtml, 1000) },
                })),
              }}
            />
          )}
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <h1 className="mb-8 text-3xl font-extrabold tracking-tight text-[#111111] sm:text-4xl">
              {title}
            </h1>
            <FaqAccordion items={faqs} />
          </div>
        </div>
      );
    }
  }

  return (
    <div
      className="min-h-[75vh] bg-white py-10 sm:py-14"
      style={{
        backgroundImage: `url('${LIVE_PAGE_BG_URL}')`,
        backgroundRepeat: "repeat",
        backgroundPosition: "top center",
      }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Centered Cyan-to-Ocean-Blue Gradient Card — matches live mini-merch.com/pages/privacy-policy */}
        <div className="bg-gradient-to-br from-[#47C7F4] via-[#2799C7] to-[#1D7CA6] px-7 py-10 shadow-[0_12px_36px_rgba(17,124,155,0.18)] sm:px-14 sm:py-14">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#111111] sm:text-[42px]">
            {title}
          </h1>

          {bodyHtml && (
            <div
              className="mt-6 space-y-4 text-[15.5px] leading-[1.85] text-[#14303D] [&_a]:font-semibold [&_a]:text-[#0D222B] [&_a]:underline [&_code]:rounded [&_code]:bg-white/30 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-sm [&_code]:font-bold [&_code]:text-[#111111] [&_h2]:mt-7 [&_h2]:text-[20px] [&_h2]:font-bold [&_h2]:text-[#111111] [&_h3]:mt-6 [&_h3]:text-[18px] [&_h3]:font-bold [&_h3]:text-[#111111] [&_h4]:mt-6 [&_h4]:text-[18px] [&_h4]:font-semibold [&_h4]:text-[#111111] [&_li]:ms-5 [&_li]:list-disc [&_p]:mb-3 [&_strong]:font-semibold [&_strong]:text-[#111111] [&_ul]:space-y-1.5"
              dangerouslySetInnerHTML={{ __html: fixHeadingOrder(bodyHtml) }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
