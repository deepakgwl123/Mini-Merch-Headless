import { gql } from "@shopify/hydrogen";
import { notFound } from "next/navigation";

import { ContactPageContent } from "@/components/ContactPageContent";
import { JsonLd } from "@/components/JsonLd";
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

function parseFaqSections(html: string): { q: string; aHtml: string }[] {
  const matches = [...html.matchAll(/<h[2-4][^>]*>([\s\S]*?)<\/h[2-4]>/gi)];
  if (matches.length === 0) return [];
  const items: { q: string; aHtml: string }[] = [];
  for (let i = 0; i < matches.length; i++) {
    const m = matches[i];
    const q = m[1].replace(/<[^>]+>/g, "").trim();
    const start = (m.index ?? 0) + m[0].length;
    const end = i + 1 < matches.length ? (matches[i + 1].index ?? html.length) : html.length;
    const aHtml = html.slice(start, end).trim();
    if (q) items.push({ q, aHtml });
  }
  return items;
}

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
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <h1 className="mb-8 text-3xl font-extrabold tracking-tight text-[#111111] sm:text-4xl">
              {title}
            </h1>
            <div className="space-y-4">
              {faqs.map((item) => (
                <details
                  key={item.q}
                  className="group overflow-hidden rounded border border-zinc-200 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.03)]"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 bg-[#F9FAFB] px-6 py-4 text-[15px] font-semibold text-[#222222] transition hover:text-[#117C9B] group-open:border-b group-open:border-zinc-200 group-open:bg-white">
                    <span>{item.q}</span>
                    <span
                      aria-hidden="true"
                      className="flex h-6 w-6 shrink-0 items-center justify-center text-lg font-normal text-zinc-500 transition-transform duration-200 group-open:rotate-45 group-open:text-[#117C9B]"
                    >
                      +
                    </span>
                  </summary>
                  <div
                    className="px-6 py-5 text-[14.5px] leading-[1.8] text-[#555555] [&_a]:font-semibold [&_a]:text-[#117C9B] [&_a]:underline [&_p]:mb-2"
                    dangerouslySetInnerHTML={{ __html: item.aHtml }}
                  />
                </details>
              ))}
            </div>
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
              dangerouslySetInnerHTML={{ __html: bodyHtml }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
