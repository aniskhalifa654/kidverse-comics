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
  /** Optional faster post for a printed comic (FedEx 2 Day). Standard post is free. Must match the Stripe shipping rate. */
  expressShipping: 16.99,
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

export const FLAGS = {
  /** true = parents can buy the Printed Comic. Turn on only when the PC update (v27) runs with LULU_MODE=live. */
  printedOnSale: true,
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
  /** Plain words for pages that are built once (no exact date): FAQ, badges, terms. */
  printedArrives: "about 2 to 3 weeks after you pay (longer in December)",
} as const;

/**
 * How long a printed comic takes, in business days (Mon to Fri, not counting Christmas Day and New Year's Day).
 * Lulu (our print partner) says production takes 3 to 5 business days, and often 7 to 10 or more in the holiday
 * season (help.api.lulu.com, "What is the production time for an order?"). Shipping days are our own careful guess
 * for US ground delivery: change shipDays once real orders show the true times. Lulu's own estimate for each order
 * is emailed to the parent when the book goes to print.
 */
export const PRINT_TIMES = {
  makeDays: 1,
  productionDays: [3, 5] as const,
  holidayProductionDays: [7, 10] as const,
  shipDays: [3, 8] as const,
  /** Express (FedEx 2 Day, $16.99 at checkout): Lulu's sandbox says 1 to 2 days in transit; 1 to 3 to be careful. */
  expressShipDays: [1, 3] as const,
};

function isHolidaySeason(d: Date): boolean {
  const m = d.getMonth() + 1;
  const day = d.getDate();
  return (m === 11 && day >= 15) || m === 12 || (m === 1 && day <= 10);
}

function addBusinessDays(start: Date, days: number): Date {
  const d = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  let left = days;
  while (left > 0) {
    d.setDate(d.getDate() + 1);
    const wd = d.getDay();
    const closed = (d.getMonth() === 11 && d.getDate() === 25) || (d.getMonth() === 0 && d.getDate() === 1);
    if (wd !== 0 && wd !== 6 && !closed) left--;
  }
  return d;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Dec 29" */
export function shortDate(d: Date): string {
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

/**
 * When a printed comic paid for today should arrive: a range of dates, plus whether it misses Christmas.
 * Use it only in the browser or in a server function (the result depends on today's date).
 */
export function printArrival(paidOn: Date = new Date(), speed: "standard" | "express" = "standard"): {
  from: Date;
  to: Date;
  text: string;
  /** Even the earliest date is after Christmas Eve. */
  afterChristmas: boolean;
  /** The latest date is after Christmas Eve (it may still come before). */
  mayMissChristmas: boolean;
} {
  const prod = isHolidaySeason(paidOn) ? PRINT_TIMES.holidayProductionDays : PRINT_TIMES.productionDays;
  const ship = speed === "express" ? PRINT_TIMES.expressShipDays : PRINT_TIMES.shipDays;
  const from = addBusinessDays(paidOn, PRINT_TIMES.makeDays + prod[0] + ship[0]);
  const to = addBusinessDays(paidOn, PRINT_TIMES.makeDays + prod[1] + ship[1]);
  const xmas = new Date(paidOn.getFullYear(), 11, 24);
  const season = paidOn.getMonth() >= 10; // November or December: Christmas this year
  return {
    from,
    to,
    text: `${shortDate(from)} to ${shortDate(to)}`,
    afterChristmas: season && from > xmas,
    mayMissChristmas: season && to > xmas,
  };
}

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
  const promo = findPromo(code);
  if (!promo) return base;
  const off = promo.kind === "amount" ? promo.value : (base * promo.value) / 100;
  return Math.max(0, Math.round((base - off) * 100) / 100);
}
