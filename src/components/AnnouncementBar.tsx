import type { Messages } from "@/lib/messages";

export function AnnouncementBar({ messages }: { messages: Messages }) {
  return (
    <div className="bg-[#35C5EF] px-4 py-2 text-center text-xs font-bold tracking-wide text-[#111111] sm:text-sm">
      {messages.announcement}
    </div>
  );
}
