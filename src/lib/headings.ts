/**
 * Shopify rich text often skips heading levels (an h4 straight after the page's h1/h2).
 * Each heading gets the level one below its nearest higher heading, written as
 * `aria-level` so the tag, and so the styling, stays the same.
 */
export function fixHeadingOrder(html: string, parentLevel = 1): string {
  const open: Array<{ tag: number; level: number }> = [];
  return html.replace(/<h([1-6])(\s[^>]*)?>/gi, (match, rawTag: string, attrs = "") => {
    const tag = Number(rawTag);
    while (open.length && open[open.length - 1].tag >= tag) open.pop();
    const level = (open.length ? open[open.length - 1].level : parentLevel) + 1;
    open.push({ tag, level });
    if (level === tag || /\saria-level=/i.test(attrs)) return match;
    return `<h${rawTag}${attrs} aria-level="${level}">`;
  });
}
