import type { Metadata } from "next";
import OrderPage from "@/components/OrderPage";

export const metadata: Metadata = {
  title: "Your order | KidVerse Comics",
  robots: { index: false, follow: false },
  // The page address holds the order's secret key: never send it to other sites.
  referrer: "no-referrer",
};

export default function Order() {
  return <OrderPage />;
}
