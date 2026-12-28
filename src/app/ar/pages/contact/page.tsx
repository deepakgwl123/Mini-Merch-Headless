import { ContactPageContent } from "@/components/ContactPageContent";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/pages/contact",
  prefix: "/ar",
  title: "تواصل معنا",
  description: "تواصل مع ميني ميرش للحصول على تصميم مجاني وعرض سعر.",
});

export default function ArabicContactPage() {
  return <ContactPageContent />;
}
