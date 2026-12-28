"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import type { BlogArticleItem } from "@/lib/blog";

const PAGE_SIZE = 6;

export function BlogListClient({
  blogHandle,
  blogTitle,
  articles,
  allTags,
  prefix,
  isAr,
}: {
  blogHandle: string;
  blogTitle: string;
  articles: BlogArticleItem[];
  allTags: string[];
  prefix: string;
  isAr: boolean;
}) {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(() => searchParams.get("q") ?? "");
  const [activeTag, setActiveTag] = useState<string | null>(
    () => searchParams.get("tag"),
  );
  const [page, setPage] = useState(1);

  useEffect(() => {
    const q = searchParams.get("q");
    const t = searchParams.get("tag");
    if (q !== null) setSearch(q);
    if (t !== null) setActiveTag(t);
  }, [searchParams]);

  const href = (p: string) => (p === "/" ? prefix || "/" : `${prefix}${p}`);

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(isAr ? "ar-US" : "en-US", {
      year: "numeric",
      month: "long",
      day: "2-digit",
    });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter((a) => {
      if (activeTag) {
        const hasTag = a.tags.some(
          (t) => t.toLowerCase() === activeTag.toLowerCase(),
        );
        if (!hasTag) return false;
      }
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.author.toLowerCase().includes(q)
      );
    });
  }, [articles, search, activeTag]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const pageArticles = filtered.slice(startIdx, startIdx + PAGE_SIZE);

  return (
    <div className="min-h-[75vh] bg-white py-10 sm:py-14">
      <div className="mx-auto max-w-[1220px] px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* LEFT MAIN COLUMN: 2-Column Editorial Grid (matches live mini-merch.com/blogs/news) */}
          <div className="lg:col-span-8">
            <h1 className="mb-8 text-3xl font-extrabold tracking-tight text-[#111111] sm:text-4xl">
              {blogTitle}
            </h1>
            {(activeTag || search.trim()) && (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-md border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-xs text-zinc-600">
                <span>
                  {activeTag
                    ? `${isAr ? "الوسم" : "Tag"}: "${activeTag}"`
                    : `${isAr ? "نتائج البحث عن" : "Search"}: "${search.trim()}"`}{" "}
                  ({filtered.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTag(null);
                    setSearch("");
                    setPage(1);
                  }}
                  className="font-semibold text-[#117C9B] hover:underline"
                >
                  {isAr ? "مسح الفلتر" : "Clear filter"}
                </button>
              </div>
            )}

            {pageArticles.length === 0 ? (
              <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-6 py-16 text-center text-sm text-zinc-600">
                {isAr
                  ? "لم يتم العثور على مقالات مطابقة."
                  : "No matching blog posts found."}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2">
                {pageArticles.map((article) => {
                  const articleUrl = href(
                    `/blogs/${blogHandle}/${article.handle}`,
                  );
                  return (
                    <article key={article.id} className="group flex flex-col">
                      <Link
                        href={articleUrl}
                        className="block overflow-hidden bg-zinc-100"
                      >
                        {article.imageUrl ? (
                          <img
                            src={article.imageUrl}
                            alt={article.imageAlt || article.title}
                            className="h-auto w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                          />
                        ) : (
                          <div className="flex aspect-[16/10] w-full items-center justify-center bg-[#DFF6FD] text-sm font-bold text-[#117C9B]">
                            Mini-Merch
                          </div>
                        )}
                      </Link>

                      <h2 className="mt-4 text-[18px] font-semibold leading-snug text-[#222222] transition group-hover:text-[#117C9B]">
                        <Link href={articleUrl}>{article.title}</Link>
                      </h2>

                      <p className="mt-1.5 text-[12px] text-zinc-500">
                        {article.author ? (
                          <>
                            {isAr ? "بواسطة" : "By"}{" "}
                            <span className="text-[#117C9B]">
                              {article.author}
                            </span>{" "}
                            /{" "}
                          </>
                        ) : null}
                        {formatDate(article.publishedAt)}
                      </p>

                      {article.excerpt && (
                        <p className="mt-3 flex-1 text-[13.5px] leading-[1.65] text-[#555555]">
                          {article.excerpt}
                        </p>
                      )}

                      <div className="mt-5">
                        <Link
                          href={articleUrl}
                          className="inline-block rounded border border-zinc-300 bg-white px-5 py-2 text-[12px] font-semibold text-[#222222] transition hover:border-[#111111] hover:bg-[#111111] hover:text-white"
                        >
                          {isAr ? "اقرأ المزيد" : "Read More"}
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Pagination Bar — matches screenshot bottom bar */}
            {filtered.length > 0 && (
              <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200 pt-6">
                <div className="flex items-center gap-2">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setPage(num)}
                        className={`flex h-9 w-9 items-center justify-center border text-xs font-semibold transition ${
                          num === safePage
                            ? "border-[#111111] bg-white text-[#111111]"
                            : "border-zinc-200 bg-white text-zinc-500 hover:border-zinc-400"
                        }`}
                      >
                        {num}
                      </button>
                    ),
                  )}
                  {safePage < totalPages && (
                    <button
                      type="button"
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      aria-label="Next page"
                      className="flex h-9 w-9 items-center justify-center border border-zinc-200 bg-white text-xs text-zinc-600 transition hover:border-zinc-400"
                    >
                      ›
                    </button>
                  )}
                </div>

                <p className="text-xs text-zinc-500">
                  {isAr
                    ? `عرض ${startIdx + 1}-${Math.min(startIdx + PAGE_SIZE, filtered.length)} من ${filtered.length} نتائج`
                    : `Showing ${startIdx + 1}-${Math.min(startIdx + PAGE_SIZE, filtered.length)} of ${filtered.length} Results`}
                </p>
              </div>
            )}
          </div>

          {/* RIGHT SIDEBAR — matches screenshot: Search, Recent Articles, Categories, Articles Tags */}
          <aside className="space-y-9 lg:col-span-4 lg:border-s lg:border-zinc-100 lg:ps-8">
            {/* Search our blogs */}
            <div className="relative">
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder={isAr ? "ابحث في المدونة" : "Search our blogs"}
                aria-label={isAr ? "ابحث في المدونة" : "Search our blogs"}
                className="w-full rounded border border-zinc-200 bg-white py-2.5 pe-10 ps-3.5 text-sm text-zinc-800 placeholder:text-zinc-500 focus:border-[#35C5EF] focus:outline-none"
              />
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-600"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </div>

            {/* Recent Articles */}
            <div>
              <h3 className="border-b border-zinc-200 pb-2 text-sm font-bold text-[#111111]">
                {isAr ? "أحدث المقالات" : "Recent Articles"}
              </h3>
              <ul className="mt-3 divide-y divide-zinc-100">
                {articles.slice(0, 6).map((item) => (
                  <li key={item.id} className="py-3">
                    <Link
                      href={href(`/blogs/${blogHandle}/${item.handle}`)}
                      className="-my-1 block py-1 text-[13px] font-medium leading-snug text-[#333333] transition hover:text-[#117C9B]"
                    >
                      {item.title}
                    </Link>
                    <p className="mt-1 text-[11px] text-[#68686f]">
                      {formatDate(item.publishedAt)}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Categories */}
            <div>
              <h3 className="border-b border-zinc-200 pb-2 text-sm font-bold text-[#111111]">
                {isAr ? "التصنيفات" : "Categories"}
              </h3>
              <ul className="mt-3 space-y-2 text-[13px] text-zinc-600">
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTag(null);
                      setSearch("");
                      setPage(1);
                    }}
                    className="-my-1 py-1 transition hover:text-[#117C9B]"
                  >
                    {blogTitle} ({articles.length})
                  </button>
                </li>
              </ul>
            </div>

            {/* Articles Tags */}
            {allTags.length > 0 && (
              <div>
                <h3 className="border-b border-zinc-200 pb-2 text-sm font-bold text-[#111111]">
                  {isAr ? "وسوم المقالات" : "Articles Tags"}
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {allTags.map((tag) => {
                    const selected =
                      activeTag?.toLowerCase() === tag.toLowerCase();
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => {
                          setActiveTag(selected ? null : tag);
                          setPage(1);
                        }}
                        className={`rounded px-2.5 py-1 text-[12px] transition ${
                          selected
                            ? "bg-[#35C5EF] font-semibold text-white"
                            : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 hover:text-zinc-900"
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
