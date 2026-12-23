export interface BlogArticleItem {
  id: string;
  handle: string;
  title: string;
  author: string;
  publishedAt: string;
  excerpt: string;
  contentHtml: string;
  imageUrl: string;
  imageAlt: string;
  tags: string[];
}

// Default placeholder articles created by Shopify when a blog is first set up.
// These are hidden on the storefront so only real content is shown.
const DUMMY_TITLE_PATTERN = /^(first blog post|what is lorem ipsum|test blog|testing)/i;

export function isDummyBlogArticle(title: string): boolean {
  return DUMMY_TITLE_PATTERN.test(title.trim());
}
