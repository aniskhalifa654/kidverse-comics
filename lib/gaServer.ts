/**
 * Google Analytics 4 from the server (Measurement Protocol). The Stripe webhook uses it to record each payment,
 * because parents often pay later from the preview email, on a page that never loads Google Analytics.
 *
 * Turned on only when BOTH are set:
 *   GA4.measurementId in lib/config.ts (starts with G-; not secret)
 *   GA4_API_SECRET (type: Secret) in Cloudflare > Workers & Pages > kidverse-comics > Settings > Variables and
 *     Secrets. Made in Google Analytics > Admin > Data streams > (the website) > Measurement Protocol API secrets > Create.
 *
 * Sent to Google for a payment: a random visitor ID (from the visitor's own Analytics cookie when we have it, so
 * Google can tell where they came from), the Stripe payment ID, the amount and which product it was.
 * Never sent: the child's photo, name, age or story, the parent's email, or any order key.
 */

import { GA4, PRICES } from "./config";

export interface GaEnv {
  GA4_API_SECRET?: string;
}

/** What /api/order saves as ga/<order-id>.json (outside orders/, so the PC never downloads it). */
export type GaInfo = {
  cid?: string;
  sid?: string;
  /** The visitor asked not to be tracked (Global Privacy Control). Then the payment is not sent to Google at all. */
  optOut?: boolean;
};

export function gaServerOn(env: GaEnv): boolean {
  return /^G-[A-Z0-9]{4,20}$/.test(GA4.measurementId) && !!env.GA4_API_SECRET;
}

/** Only Google's own ID shapes are kept: "123456789.1700000000" and "1700000000". Anything else is dropped. */
export function gaInfoFrom(form: FormData, optOut: boolean): GaInfo {
  if (optOut) return { optOut: true };
  const cid = String(form.get("ga_cid") ?? "");
  const sid = String(form.get("ga_sid") ?? "");
  return {
    ...(/^\d{1,20}\.\d{1,20}$/.test(cid) ? { cid } : {}),
    ...(/^\d{1,20}$/.test(sid) ? { sid } : {}),
  };
}

/** A fresh random visitor ID in Google's format, for a payment we cannot link to a visit. */
function randomCid(): string {
  const n = crypto.getRandomValues(new Uint32Array(1))[0];
  return `${n}.${Math.floor(Date.now() / 1000)}`;
}

/** Which product a payment was, from its amount (promo codes only lower the Digital/Printed price). */
export function productOf(value: number): { item_id: string; item_name: string } {
  if (value <= PRICES.heroCard + 0.001) return { item_id: "hero-card", item_name: "Hero Card" };
  if (value <= PRICES.digital + 0.001) return { item_id: "digital-comic", item_name: "Full Digital Comic" };
  return { item_id: "printed-comic", item_name: "Printed Comic" };
}

/** Sends one purchase to Google Analytics. Never throws: tracking must never break a payment. */
export async function sendGaPurchase(
  env: GaEnv,
  p: { transactionId: string; value: number; currency: string; info: GaInfo | null },
): Promise<void> {
  try {
    if (!gaServerOn(env) || p.info?.optOut) return;
    const params: Record<string, unknown> = {
      transaction_id: p.transactionId.slice(0, 100),
      value: Math.round(p.value * 100) / 100,
      currency: (p.currency || "usd").toUpperCase(),
      items: [{ ...productOf(p.value), price: Math.round(p.value * 100) / 100, quantity: 1 }],
      engagement_time_msec: 1,
    };
    if (p.info?.sid) params.session_id = p.info.sid;
    const body = { client_id: p.info?.cid || randomCid(), events: [{ name: "purchase", params }] };
    const url =
      `https://www.google-analytics.com/mp/collect?measurement_id=${encodeURIComponent(GA4.measurementId)}` +
      `&api_secret=${encodeURIComponent(env.GA4_API_SECRET!)}`;
    const res = await fetch(url, { method: "POST", body: JSON.stringify(body) });
    if (!res.ok) console.log("ga purchase failed", res.status);
  } catch (e) {
    console.log("ga purchase error", String(e).slice(0, 200));
  }
}
