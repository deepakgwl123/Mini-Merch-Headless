export function FaqAccordion({ items }: { items: { q: string; aHtml: string }[] }) {
  return (
    <div className="space-y-4">
      {items.map((item) => (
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
  );
}
