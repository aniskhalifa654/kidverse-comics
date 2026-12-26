import type { Metadata } from "next";
import HomeShell from "@/components/HomeShell";
import { FAQ } from "@/components/FaqFooter";
import { PRODUCT_LD, faqLd, jsonLd } from "@/lib/seo";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(PRODUCT_LD, faqLd(FAQ)) }} />
      <HomeShell />
    </>
  );
}
