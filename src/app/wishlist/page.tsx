import { WishlistPageContent } from "@/components/WishlistPageContent";

export const metadata = {
  title: "My Wishlist",
  description: "View your saved custom pins, patches, stickers, and merch.",
  robots: { index: false },
};

export default function WishlistPage() {
  return <WishlistPageContent />;
}
