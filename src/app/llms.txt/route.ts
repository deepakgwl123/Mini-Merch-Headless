import { getPublicCatalog } from "@/lib/catalog";
import { SITE_CONTACT, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

const oneLine = (text: string | null | undefined, max = 160) => {
  const t = String(text || "").replace(/\s+/g, " ").trim();
  return t.length > max ? `${t.slice(0, max - 1)}…` : t;
};

const line = (title: string, path: string, note?: string) =>
  `- [${title}](${SITE_URL}${path})${note ? `: ${note}` : ""}`;

/** Markdown summary of the store for AI assistants (https://llmstxt.org). */
export async function GET() {
  const catalog = await getPublicCatalog();

  const body = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    `${SITE_NAME} makes custom enamel pins, patches, stickers, keychains and magnets for individuals and businesses. Every order includes a free digital art proof before production. Contact: ${SITE_CONTACT.email}, ${SITE_CONTACT.telephone}.`,
    "",
    "## Collections",
    ...catalog.collections.map((c) => line(c.title, `/collections/${c.handle}`, oneLine(c.description))),
    "",
    "## Products",
    ...catalog.products.map((p) => line(p.title, `/products/${p.handle}`, oneLine(p.description))),
    "",
    "## Policies and help",
    ...catalog.pages.map((p) => line(p.title, `/pages/${p.handle}`)),
    line("Upload your design", "/pages/upload-your-design", "Send artwork and request a free quote"),
    "",
    "## Optional",
    line("Sitemap", "/sitemap.xml"),
    line("Arabic storefront", "/ar"),
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
