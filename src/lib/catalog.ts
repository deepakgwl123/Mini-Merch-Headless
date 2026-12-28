import "server-only";

import { gql } from "@shopify/hydrogen";

import { getStorefrontClient } from "./storefront";

const MENU_LINKS_QUERY = gql(`
  query MenuLinks {
    main: menu(handle: "main-menu") {
      items {
        url
        items {
          url
          items {
            url
          }
        }
      }
    }
    footer: menu(handle: "footer") {
      items {
        url
      }
    }
  }
`);

type Entry = { handle: string; title: string; description: string; updatedAt?: string };
export type PublicCatalog = { collections: Entry[]; products: Entry[]; pages: Entry[] };

type MenuItem = { url?: string | null; items?: MenuItem[] };
const flatten = (items: MenuItem[] = []): string[] =>
  items.flatMap((i) => [i.url || "", ...flatten(i.items)]);

const handlesOf = (paths: string[], kind: string) => [
  ...new Set(
    paths
      .map((p) => new RegExp(`^(?:/ar)?/${kind}/([^/?#]+)$`).exec(p)?.[1])
      .filter((h): h is string => Boolean(h)),
  ),
];

/**
 * What shoppers can reach from the store's menus: menu collections and their products, menu products and pages.
 * The Shopify store also holds test, sample and add-on items that should not be listed for search engines.
 */
export async function getPublicCatalog(): Promise<PublicCatalog> {
  const storefront = await getStorefrontClient();
  const { data } = await storefront.graphql(MENU_LINKS_QUERY, { variables: {} });
  const paths = [...flatten(data?.main?.items), ...flatten(data?.footer?.items)].map((u) => {
    try {
      return new URL(u, "https://x.invalid").pathname;
    } catch {
      return "";
    }
  });
  const collections = handlesOf(paths, "collections").filter((h) => h !== "all");
  const products = handlesOf(paths, "products");
  const pages = handlesOf(paths, "pages");
  if (!collections.length && !products.length && !pages.length) {
    return { collections: [], products: [], pages: [] };
  }

  const fields = [
    ...collections.map(
      (h, i) =>
        `c${i}: collection(handle: ${JSON.stringify(h)}) { handle title description updatedAt products(first: 100) { nodes { handle title description updatedAt } } }`,
    ),
    ...products.map(
      (h, i) => `p${i}: product(handle: ${JSON.stringify(h)}) { handle title description updatedAt }`,
    ),
    ...pages.map(
      (h, i) => `g${i}: page(handle: ${JSON.stringify(h)}) { handle title bodySummary updatedAt }`,
    ),
  ].join("\n");
  const { data: found } = await storefront.graphql(`query PublicCatalog { ${fields} }`, {
    variables: {},
  });
  const record = (found ?? {}) as unknown as Record<string, Record<string, unknown> | null>;
  const entry = (n: Record<string, unknown> | null | undefined): Entry | null =>
    n?.handle
      ? {
          handle: String(n.handle),
          title: String(n.title || n.handle),
          description: String(n.description || n.bodySummary || ""),
          updatedAt: n.updatedAt ? String(n.updatedAt) : undefined,
        }
      : null;

  const byHandle = new Map<string, Entry>();
  const collectionEntries: Entry[] = [];
  collections.forEach((_, i) => {
    const c = record[`c${i}`];
    const e = entry(c);
    if (e) collectionEntries.push(e);
    const nodes = ((c?.products as { nodes?: Record<string, unknown>[] } | undefined)?.nodes ?? []);
    for (const n of nodes) {
      const p = entry(n);
      if (p && !byHandle.has(p.handle)) byHandle.set(p.handle, p);
    }
  });
  products.forEach((_, i) => {
    const p = entry(record[`p${i}`]);
    if (p && !byHandle.has(p.handle)) byHandle.set(p.handle, p);
  });
  const pageEntries = pages.map((_, i) => entry(record[`g${i}`])).filter((e): e is Entry => Boolean(e));

  return { collections: collectionEntries, products: [...byHandle.values()], pages: pageEntries };
}
