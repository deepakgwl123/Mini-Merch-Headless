import { AccountPageContent } from "@/components/AccountPageContent";

export const metadata = {
  title: "حسابي",
  description: "سجّل الدخول أو أنشئ حساباً لعرض طلباتك.",
  robots: { index: false },
};

export default function ArAccountPage() {
  return <AccountPageContent />;
}
