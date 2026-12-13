/**
 * One place for everything you may need to change.
 * Prices, promo codes, promises and the three Stripe payment links live here.
 */

export const SITE = {
  name: "KidVerse Comics",
  url: "https://kidversecomics.com",
  email: "hello@kidversecomics.com",
} as const;

export const PRICES = {
  heroCard: 4.99,
  digital: 14.99,
  printed: 29.99,
} as const;

export type PromoCode = {
  label: string;
  kind: "amount" | "percent";
  value: number;
  note: string;
};

/** Must match the promotion codes you create in Stripe (same names, same amounts). */
export const PROMO_CODES: Record<string, PromoCode> = {
  LAUNCH5: { label: "Launch offer", kind: "amount", value: 5, note: "$5 off, first 20 orders" },
  HERO25: { label: "Sibling and friend offer", kind: "percent", value: 25, note: "25% off" },
};

/**
 * Paste your three live links from Stripe here (they start with https://buy.stripe.com/).
 * The homepage does not show buy buttons yet: customers pay AFTER they see the free preview, using the link
 * in your preview email. Keeping the links here means the next step (the /thanks page and the order script)
 * can read them from one place.
 */
export const PAYMENT_LINKS: Record<"heroCard" | "digital" | "printed", string> = {
  heroCard: "https://buy.stripe.com/aFa28s9B15Oy7we9Vq0Ny01",
  digital: "https://buy.stripe.com/4gM7sM5kL4Ku2bUd7C0Ny00",
  printed: "https://buy.stripe.com/fZubJ214v2CmbMud7C0Ny02",
};

export const FLAGS = {
  /** Flip to true in January, after you have held the test booklet. */
  printedOnSale: false,
  /** Set to true after you add the /privacy and /terms pages. Until then the footer hides those links. */
  legalPagesReady: true,
};

/**
 * Real before/after photos for the slider ("photo to hero").
 * Leave both empty to show the drawn example.
 * Put files in /public/likeness/ and write the path, for example "/likeness/before.jpg".
 * Only use a child's photo if the parent has given you written permission.
 */
export const LIKENESS = {
  before: "/likeness/jayden-photo.jpg",
  after: "/likeness/jayden-hero.jpg",
  /** Line under the slider. Change it if you ever use a real customer's photos. */
  note: "Sample made with an AI-generated child (Jayden), not a real customer. Real photos of children are only shown with a parent's written permission.",
};

/** The promises printed on the page. Only change them if you can keep them. */
export const PROMISES = {
  previewHours: 24,
  comicHours: 24,
  photoDeleteDays: 3,
  printedShipsFrom: "January",
  printedShipsTo: "the United States",
} as const;

/**
 * The photo promise, word for word, shown next to the photo upload, in the FAQ and on the Privacy page.
 * It is true because: heroes are drawn on our own PC (ComfyUI + Ollama, nothing sent to an AI company),
 * the PC deletes the photo (and the bucket copy) when the comic is delivered, and the bucket deletes
 * everything after 3 days anyway.
 */
export const PHOTO_PROMISE =
  "Your child's photo never goes to ChatGPT, Gemini or any big AI company. We draw every hero with our own AI on our own computer. The photo is deleted as soon as your comic is done, and always within 3 days.";

export function money(n: number): string {
  return `$${n.toFixed(2)}`;
}

/** Price after a promo code. Never goes below zero. */
export function priceWithCode(base: number, code: string | null): number {
  if (!code) return base;
  const promo = PROMO_CODES[code.toUpperCase()];
  if (!promo) return base;
  const off = promo.kind === "amount" ? promo.value : (base * promo.value) / 100;
  return Math.max(0, Math.round((base - off) * 100) / 100);
}
