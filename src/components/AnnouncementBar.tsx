import type { Messages } from "@/lib/messages";
import { SITE_SOCIAL } from "@/lib/site";

export function AnnouncementBar({ messages }: { messages: Messages }) {
  return (
    <aside
      aria-label="Announcements"
      className="border-b border-zinc-200/80 bg-[#F4F5F7] text-[11px] text-zinc-700 sm:text-xs"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
        {/* Left: Phone | Email */}
        <div className="hidden items-center gap-2.5 md:flex" dir="ltr">
          <a
            href="tel:+16146867309"
            className="-my-1 py-1 transition hover:text-[#117C9B]"
          >
            (614) 686-7309
          </a>
          <span className="text-zinc-500" aria-hidden="true">|</span>
          <a
            href="mailto:hello@mini-merch.com"
            className="-my-1 py-1 transition hover:text-[#117C9B]"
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
            href={SITE_SOCIAL.facebook}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold transition hover:text-[#35C5EF]"
          >
            <span aria-hidden="true">f</span>
            <span className="sr-only">Facebook</span>
          </a>
          <a
            href={SITE_SOCIAL.twitter}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold transition hover:text-[#35C5EF]"
          >
            <span aria-hidden="true">𝕏</span>
            <span className="sr-only">Twitter</span>
          </a>
          <a
            href={SITE_SOCIAL.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="transition hover:text-[#35C5EF]"
          >
            <span aria-hidden="true" className="font-symbol">◎</span>
            <span className="sr-only">Instagram</span>
          </a>
          <a
            href="https://mini-merch.com"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold transition hover:text-[#35C5EF]"
          >
            <span aria-hidden="true">P</span>
            <span className="sr-only">Pinterest</span>
          </a>
        </div>
      </div>
    </aside>
  );
}
