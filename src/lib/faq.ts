/** Splits Shopify FAQ page HTML into question/answer pairs on its <h2>–<h4> headings. */
export function parseFaqSections(html: string): { q: string; aHtml: string }[] {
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
