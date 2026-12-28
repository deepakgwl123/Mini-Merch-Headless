/**
 * Public site identity used for canonical URLs, sitemap, robots and structured data.
 * Set NEXT_PUBLIC_SITE_URL to the production domain; Vercel's production URL is the fallback.
 */
const vercelHost =
  process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (vercelHost ? `https://${vercelHost}` : "http://localhost:3000")
).replace(/\/+$/, "");

export const SITE_NAME = "Mini-Merch";

export const SITE_DESCRIPTION =
  "Create your own custom soft enamel pins, leather patches, stickers, and merch with free online art proofs.";

export const SITE_LOGO = "/minimerch-logo.png";

export const SITE_CONTACT = {
  email: "hello@mini-merch.com",
  telephone: "+1-614-686-7309",
  streetAddress: "7156 Weddington Rd. #120",
  addressLocality: "Concord",
  addressRegion: "NC",
  postalCode: "28027",
  addressCountry: "US",
};

export const SITE_SOCIAL = {
  facebook: "https://www.facebook.com/people/Mini-Merch/100064292014223/",
  twitter: "https://twitter.com/miniaturemerch",
  instagram: "https://www.instagram.com/miniaturemerch/",
};

export const absoluteUrl = (path: string) =>
  path.startsWith("http") ? path : `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

/** Plain text from Shopify HTML, trimmed to a meta-description length. */
export function toDescription(html: string | null | undefined, max = 160): string {
  const text = String(html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 80 ? cut.lastIndexOf(" ") : cut.length)}…`;
}
