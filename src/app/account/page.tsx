import { AccountPageContent } from "@/components/AccountPageContent";

export const metadata = {
  title: "Account",
  description: "Sign in or create an account to view your Mini-Merch orders.",
  robots: { index: false },
};

export default function AccountPage() {
  return <AccountPageContent />;
}
