import { WishlistPageContent } from "@/components/WishlistPageContent";

export const metadata = {
  title: "قائمة المفضلة",
  description: "عرض المنتجات المحفوظة في قائمة المفضلة.",
  robots: { index: false },
};

export default function ArabicWishlistPage() {
  return <WishlistPageContent />;
}
