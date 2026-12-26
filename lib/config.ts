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

/**
 * Must match the promotion codes you create in Stripe (same names, same amounts).
 * The code names are NOT written here, so nobody can read them in the website's files.
 * Each key is promoKey("THECODE"). To add a code, run this in the project folder and copy the key:
 *   node -e "let h=0x811c9dc5;for(const c of 'kv:'+process.argv[1].toUpperCase()){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0}console.log(h.toString(36))" NEWCODE
 * The order form and functions/api/order.ts both check codes with findPromo, so this is the only list.
 */
const PROMO_CODES: Record<string, PromoCode> = {
  "1cyfqrs": { label: "Launch offer", kind: "amount", value: 5, note: "$5 off, first 20 orders" },
  "1ts6ut3": { label: "Sibling and friend offer", kind: "percent", value: 25, note: "25% off" },
};

/** A short scrambled key for a promo code, so the real code names are not in the page files. */
export function promoKey(code: string): string {
  let h = 0x811c9dc5;
  for (const c of "kv:" + code.trim().toUpperCase()) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h.toString(36);
}

/** The offer for a typed code, or null when the code is not valid. */
export function findPromo(code: string | null | undefined): PromoCode | null {
  if (!code || !code.trim()) return null;
  return PROMO_CODES[promoKey(code)] ?? null;
}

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

/**
 * Meta (Facebook/Instagram) ad tracking. Paste the Pixel ID from Meta Events Manager here (only digits).
 * Empty = no Pixel on the site and no events sent to Meta. The Pixel ID is not secret.
 * The server half also needs META_CAPI_TOKEN in Cloudflare (see lib/metaCapi.ts).
 */
export const META = {
  pixelId: "1895026258182864",
};

/**
 * Google Analytics 4 (free). Paste the Measurement ID from Google Analytics here (it starts with G-).
 * Empty = no Google Analytics on the site and nothing sent to Google.
 * Purchases are sent from the server (functions/api/stripe-webhook.ts) and also need GA4_API_SECRET in Cloudflare
 * (see lib/gaServer.ts). The Measurement ID is not secret.
 * Never sent to Google: the child's photo, name, age, story choices, the parent's email or the order page's key.
 */
export const GA4 = {
  measurementId: "",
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
  before: "/likeness/emma-photo.webp",
  after: "/likeness/emma-hero.webp",
  /** Line under the slider. Change it if you ever use a real customer's photos. */
  note: "Sample made with an AI-generated photo (Emma), not a real customer. The hero was drawn by the real KidVerse system. Real photos of children are only shown with a parent's written permission.",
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
  "Your child's photo is never sent to ChatGPT, Gemini or any outside AI company. We draw every hero privately, with our own AI software. The photo is deleted as soon as your comic is done, and always within 3 days.";

export function money(n: number): string {
  return `$${n.toFixed(2)}`;
}

/** Price after a promo code. Never goes below zero. */
export function priceWithCode(base: number, code: string | null): number {
  if (!code) return base;
  const promo = findPromo(code);
  if (!promo) return base;
  const off = promo.kind === "amount" ? promo.value : (base * promo.value) / 100;
  return Math.max(0, Math.round((base - off) * 100) / 100);
}
