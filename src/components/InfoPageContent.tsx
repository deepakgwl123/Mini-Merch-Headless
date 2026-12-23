import { gql } from "@shopify/hydrogen";
import Link from "next/link";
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
  const prefix = locale.pathPrefix;
  const href = (p: string) => (p === "/" ? prefix || "/" : `${prefix}${p}`);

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
    <div className="min-h-[70vh] bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#111111] sm:text-4xl">
            {title}
          </h1>
          <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-[#35C5EF]" />
        </div>

        {bodyHtml && (
          <div
            className="mt-10 space-y-4 text-[15px] leading-[1.8] text-[#444444] [&_a]:font-semibold [&_a]:text-[#117C9B] [&_a]:underline [&_code]:rounded [&_code]:bg-[#DFF6FD] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_code]:font-bold [&_code]:text-[#117C9B] [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-[#111111] [&_h3]:mt-6 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-[#111111] [&_li]:ms-5 [&_li]:list-disc [&_p]:mb-3 [&_strong]:font-semibold [&_strong]:text-[#111111] [&_ul]:space-y-2"
            dangerouslySetInnerHTML={{ __html: bodyHtml }}
          />
        )}

        {faqs && faqs.length > 0 && (
          <div className="mt-10 divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white">
            {faqs.map((item) => (
              <details key={item.q} className="group p-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-[#111111]">
                  <span>{item.q}</span>
                  <span className="text-xl font-normal text-[#35C5EF] transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[#555555]">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        )}

        <div className="mt-12 rounded-2xl bg-[#F4F6F8] p-6 text-center sm:p-8">
          <p className="text-sm font-semibold text-[#222222]">
            {isAr
              ? "هل لديك أسئلة أخرى حول طلبك المخصص؟"
              : "Still have questions about your custom merch order?"}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={href("/pages/contact")}
              className="rounded-full bg-[#35C5EF] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#117C9B]"
            >
              {isAr ? "اتصل بنا" : "Contact Us"}
            </Link>
            <Link
              href={href("/pages/upload-your-design")}
              className="rounded-full border border-[#111111] bg-white px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#111111] transition hover:bg-[#111111] hover:text-white"
            >
              {isAr ? "ارفع تصميمك" : "Upload Your Design"}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
