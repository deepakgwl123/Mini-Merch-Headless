import { ContactPageContent } from "@/components/ContactPageContent";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/pages/contact",
  title: "Contact Us",
  description:
    "Contact Mini-Merch for custom pins, patches, stickers, and free design help.",
});

export default function ContactPage() {
  return <ContactPageContent />;
}
