import type { Messages } from "@/lib/messages";

export function AnnouncementBar({ messages }: { messages: Messages }) {
  return (
    <div className="border-b border-zinc-200/80 bg-[#F4F5F7] text-[11px] text-zinc-700 sm:text-xs">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
        {/* Left: Phone | Email */}
        <div className="hidden items-center gap-2.5 md:flex" dir="ltr">
          <a
            href="tel:+16146867309"
            className="transition hover:text-[#117C9B]"
          >
            (614) 686-7309
          </a>
          <span className="text-zinc-300">|</span>
          <a
            href="mailto:hello@mini-merch.com"
            className="transition hover:text-[#117C9B]"
          >
            hello@mini-merch.com
          </a>
        </div>

        {/* Center: Announcement */}
        <div className="mx-auto text-center font-medium text-[#222222] md:mx-0">
          {messages.announcement}
        </div>

        {/* Right: Social icons */}
        <div className="hidden items-center gap-3 text-zinc-700 md:flex">
          <a
            href="https://mini-merch.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook"
            className="font-bold transition hover:text-[#35C5EF]"
          >
            f
          </a>
          <a
            href="https://mini-merch.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Twitter"
            className="font-bold transition hover:text-[#35C5EF]"
          >
            𝕏
          </a>
          <a
            href="https://mini-merch.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="transition hover:text-[#35C5EF]"
          >
            ◎
          </a>
          <a
            href="https://mini-merch.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Pinterest"
            className="font-bold transition hover:text-[#35C5EF]"
          >
            P
          </a>
        </div>
      </div>
    </div>
  );
}
