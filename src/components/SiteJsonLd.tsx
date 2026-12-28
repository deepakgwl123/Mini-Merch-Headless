import { JsonLd } from "@/components/JsonLd";
import {
  SITE_CONTACT,
  SITE_DESCRIPTION,
  SITE_LOGO,
  SITE_NAME,
  SITE_SOCIAL,
  SITE_URL,
  absoluteUrl,
} from "@/lib/site";

/** Organization + WebSite (with site search) for the home page. */
export function SiteJsonLd({ prefix = "" }: { prefix?: string }) {
  const home = `${SITE_URL}${prefix || "/"}`;
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Organization",
            "@id": `${SITE_URL}/#organization`,
            name: SITE_NAME,
            url: SITE_URL,
            logo: absoluteUrl(SITE_LOGO),
            description: SITE_DESCRIPTION,
            email: SITE_CONTACT.email,
            telephone: SITE_CONTACT.telephone,
            sameAs: Object.values(SITE_SOCIAL),
            address: {
              "@type": "PostalAddress",
              streetAddress: SITE_CONTACT.streetAddress,
              addressLocality: SITE_CONTACT.addressLocality,
              addressRegion: SITE_CONTACT.addressRegion,
              postalCode: SITE_CONTACT.postalCode,
              addressCountry: SITE_CONTACT.addressCountry,
            },
            contactPoint: {
              "@type": "ContactPoint",
              contactType: "customer service",
              email: SITE_CONTACT.email,
              telephone: SITE_CONTACT.telephone,
              areaServed: "US",
            },
          },
          {
            "@type": "WebSite",
            "@id": `${SITE_URL}/#website`,
            name: SITE_NAME,
            url: home,
            inLanguage: prefix ? "ar" : "en",
            publisher: { "@id": `${SITE_URL}/#organization` },
            potentialAction: {
              "@type": "SearchAction",
              target: {
                "@type": "EntryPoint",
                urlTemplate: `${SITE_URL}${prefix}/search?q={search_term_string}`,
              },
              "query-input": "required name=search_term_string",
            },
          },
        ],
      }}
    />
  );
}
