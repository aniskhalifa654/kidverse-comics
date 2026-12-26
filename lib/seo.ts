/**
 * Everything Google reads: the list of public pages (sitemap), the gift pages, and true facts for structured data.
 * Only real products and real facts here. No ratings, no review counts, no fake numbers.
 */
import { PRICES, SITE } from "@/lib/config";

/**
 * Paste the code from Google Search Console here (the part inside content="..." of the HTML tag).
 * Empty = no verification tag on the page.
 */
export const GOOGLE_SITE_VERIFICATION = "0h2uNcd2l-q-6rMnSscAA0yt-4eZCiFjIpMw0vGD3I8";

/** Gift pages. Each one sells the same real Kids comic, written for what that buyer searches for. */
export const GIFT_PAGES = [
  { path: "/personalized-birthday-gift-for-kids/", label: "Birthday gift for kids" },
  { path: "/turn-your-child-into-a-superhero/", label: "Turn your child into a superhero" },
  { path: "/custom-comic-book-from-photo/", label: "Custom comic book from a photo" },
] as const;

/** Every public page that Google should know about. Order, review and thank-you pages stay out on purpose. */
export const SITEMAP_PATHS = ["/", ...GIFT_PAGES.map((p) => p.path), "/privacy/", "/terms/"];

export const ORGANIZATION_LD = {
  "@type": "Organization",
  "@id": `${SITE.url}/#organization`,
  name: SITE.name,
  url: SITE.url,
  email: SITE.email,
  logo: `${SITE.url}/og.jpg`,
};

/** Tells Google the site's name, so search results show "KidVerse Comics" as the site name. */
export const WEBSITE_LD = {
  "@type": "WebSite",
  "@id": `${SITE.url}/#website`,
  name: SITE.name,
  url: `${SITE.url}/`,
  publisher: { "@id": `${SITE.url}/#organization` },
};

/** True facts every offer shares: sent by email, free delivery, no change-of-mind returns. */
const DIGITAL_OFFER_FACTS = {
  // Digital PDF sent by email: free, no shipping.
  shippingDetails: {
    "@type": "OfferShippingDetails",
    shippingRate: { "@type": "MonetaryAmount", value: "0.00", currency: "USD" },
    shippingDestination: { "@type": "DefinedRegion", addressCountry: "US" },
    deliveryTime: {
      "@type": "ShippingDeliveryTime",
      handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "DAY" },
      transitTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 0, unitCode: "DAY" },
    },
  },
  // Each comic is made for one child, so no change-of-mind returns. Fixes and refunds for problems are in the Terms.
  hasMerchantReturnPolicy: {
    "@type": "MerchantReturnPolicy",
    applicableCountry: "US",
    returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
    merchantReturnLink: `${SITE.url}/terms/`,
  },
};

export const PRODUCT_LD = {
  "@type": "Product",
  "@id": `${SITE.url}/#product`,
  name: "Personalized superhero comic book for kids",
  brand: { "@type": "Brand", name: SITE.name },
  description:
    "A 7-page digital comic book (PDF) starring your child as the superhero, made from one photo, with a story written for their age (3 to 16). Free cover preview before you pay.",
  image: [`${SITE.url}/og.jpg`, `${SITE.url}/samples/ethan/cover.webp`, `${SITE.url}/samples/oliver/cover.webp`],
  offers: [
    {
      "@type": "Offer",
      name: "Full Digital Comic (PDF)",
      price: PRICES.digital.toFixed(2),
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      url: SITE.url,
      ...DIGITAL_OFFER_FACTS,
    },
    {
      "@type": "Offer",
      name: "Hero Card (PNG)",
      price: PRICES.heroCard.toFixed(2),
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      url: SITE.url,
      ...DIGITAL_OFFER_FACTS,
    },
  ],
};

/** FAQ structured data from the same questions the page shows. */
export function faqLd(items: readonly { q: string; a: string }[]) {
  return {
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function jsonLd(...nodes: object[]) {
  return JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }).replace(/</g, "\\u003c");
}
