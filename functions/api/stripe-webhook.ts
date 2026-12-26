/**
 * POST /api/stripe-webhook
 * Stripe calls this the moment a parent pays. It marks the order as paid in the private R2 bucket,
 * so the program on your PC knows it can make the full comic, and emails you.
 *
 * Settings in Cloudflare (Pages project > Settings > Variables and Secrets), then redeploy:
 *   STRIPE_WEBHOOK_SECRET (type: Secret)  the "Signing secret" (starts with whsec_) from Stripe > Webhooks
 *   RESEND_API_KEY / OWNER_EMAIL           optional, same as the order emails: you get a "Paid" email
 * Uses the same R2 binding as the order form: PHOTOS -> kidverse-photos.
 *
 * Files it writes:
 *   orders/<order-id>/paid.json        when the payment carries the order number (the site's pay button and
 *                                      the order email both add it as client_reference_id)
 *   payments/<checkout-session-id>.json when someone paid without an order number (you match it by email)
 */

import { SITE } from "../../lib/config";
import { metaOn, sendMetaEvent } from "../../lib/metaCapi";
import type { AdInfo, MetaEnv } from "../../lib/metaCapi";
import { gaServerOn, sendGaPurchase } from "../../lib/gaServer";
import type { GaEnv, GaInfo } from "../../lib/gaServer";

interface R2BucketLike {
  put(key: string, value: ArrayBuffer | string, options?: { httpMetadata?: { contentType?: string } }): Promise<unknown>;
  get?(key: string): Promise<{ text(): Promise<string> } | null>;
}

interface Env extends MetaEnv, GaEnv {
  PHOTOS?: R2BucketLike;
  STRIPE_WEBHOOK_SECRET?: string;
  RESEND_API_KEY?: string;
  OWNER_EMAIL?: string;
  EMAIL_FROM?: string;
}

type Ctx = { request: Request; env: Env; waitUntil?: (p: Promise<unknown>) => void };

const TOLERANCE_SECONDS = 300;
const ORDER_ID = /^[A-Za-z0-9_-]{1,200}$/;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

function hex(buf: ArrayBuffer): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Checks the Stripe-Signature header, so nobody else can mark an order as paid. */
async function verify(payload: string, header: string | null, secret: string, now = Date.now()): Promise<boolean> {
  if (!header) return false;
  let t = "";
  const sigs: string[] = [];
  for (const part of header.split(",")) {
    const [k, v] = part.split("=", 2).map((x) => x.trim());
    if (k === "t") t = v;
    if (k === "v1" && v) sigs.push(v);
  }
  if (!/^\d+$/.test(t) || sigs.length === 0) return false;
  if (Math.abs(now / 1000 - Number(t)) > TOLERANCE_SECONDS) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const expected = hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${t}.${payload}`)));
  return sigs.some((s) => safeEqual(s, expected));
}

async function tellOwner(env: Env, subject: string, lines: string[]): Promise<void> {
  if (!env.RESEND_API_KEY) return;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env.EMAIL_FROM || `${SITE.name} <${SITE.email}>`,
      to: [env.OWNER_EMAIL || SITE.email],
      subject,
      text: lines.join("\n"),
    }),
  });
  if (!res.ok) console.log("email failed", res.status, (await res.text()).slice(0, 300));
}

type Session = {
  id?: string;
  object?: string;
  client_reference_id?: string | null;
  payment_status?: string;
  amount_total?: number | null;
  currency?: string | null;
  payment_link?: string | null;
  customer_details?: { email?: string | null } | null;
  customer_email?: string | null;
};

export async function onRequestPost(ctx: Ctx): Promise<Response> {
  const { request, env } = ctx;
  if (!env.STRIPE_WEBHOOK_SECRET || !env.PHOTOS) return json({ ok: false, error: "not_set_up" }, 503);

  const payload = await request.text();
  if (payload.length > 512_000) return json({ ok: false, error: "too_big" }, 413);
  if (!(await verify(payload, request.headers.get("stripe-signature"), env.STRIPE_WEBHOOK_SECRET))) {
    return json({ ok: false, error: "bad_signature" }, 400);
  }

  let event: { id?: string; type?: string; data?: { object?: Session } };
  try {
    event = JSON.parse(payload);
  } catch {
    return json({ ok: false, error: "bad_json" }, 400);
  }

  const paidTypes = new Set(["checkout.session.completed", "checkout.session.async_payment_succeeded"]);
  const s = event.data?.object;
  if (!event.type || !paidTypes.has(event.type) || !s || s.object !== "checkout.session") return json({ ok: true, ignored: true });
  if (s.payment_status !== "paid" && s.payment_status !== "no_payment_required") return json({ ok: true, waiting: true });

  const email = (s.customer_details?.email || s.customer_email || "").toLowerCase();
  const amount = typeof s.amount_total === "number" ? (s.amount_total / 100).toFixed(2) : "?";
  const currency = (s.currency || "").toUpperCase();
  const orderId = s.client_reference_id && ORDER_ID.test(s.client_reference_id) ? s.client_reference_id : "";
  const record = {
    paidAt: new Date().toISOString(),
    stripeEvent: event.id ?? "",
    checkoutSession: s.id ?? "",
    paymentLink: s.payment_link ?? "",
    amount,
    currency,
    email,
    orderId,
  };

  const key = orderId ? `orders/${orderId}/paid.json` : `payments/${(s.id || event.id || crypto.randomUUID()).replace(/[^A-Za-z0-9_-]/g, "")}.json`;
  try {
    await env.PHOTOS.put(key, JSON.stringify(record, null, 2), { httpMetadata: { contentType: "application/json" } });
  } catch {
    return json({ ok: false, error: "save_failed" }, 500); // Stripe tries again later
  }

  const mail = tellOwner(
    env,
    orderId ? `Paid: order ${orderId} (${amount} ${currency})` : `Paid without an order number (${amount} ${currency})`,
    [
      `Amount: ${amount} ${currency}`,
      `Email: ${email || "-"}`,
      `Order: ${orderId || "none. Match it to an order by email."}`,
      `Stripe checkout: ${s.id ?? "-"}`,
    ],
  ).catch((e) => console.log("email error", String(e).slice(0, 300)));
  if (typeof ctx.waitUntil === "function") ctx.waitUntil(mail);
  else await mail;

  // Meta ad tracking: the Purchase, sent from here only (the browser never sends one). The event ID is the
  // Stripe checkout ID, so a webhook that Stripe sends twice still counts once. $0 test payments are skipped
  // unless META_TEST_EVENT_CODE is set (testing).
  const value = typeof s.amount_total === "number" ? s.amount_total / 100 : 0;
  if (metaOn(env) && (value > 0 || env.META_TEST_EVENT_CODE)) {
    const track = (async () => {
      let ad: AdInfo | null = null;
      if (orderId && env.PHOTOS?.get) {
        try {
          const obj = await env.PHOTOS.get(`meta/${orderId}.json`);
          if (obj) ad = JSON.parse(await obj.text()) as AdInfo;
        } catch {
          ad = null;
        }
      }
      await sendMetaEvent(env, {
        name: "Purchase",
        id: `purchase-${s.id || event.id || ""}`,
        email,
        ad,
        value,
        currency: s.currency || "usd",
        url: `${SITE.url}/thanks/`,
      });
    })();
    if (typeof ctx.waitUntil === "function") ctx.waitUntil(track);
    else await track;
  }

  // Google Analytics: the purchase, sent from here only. The Stripe checkout ID is the transaction ID, so Google
  // counts a webhook that Stripe sends twice only once. $0 test payments are skipped.
  if (gaServerOn(env) && value > 0) {
    const ga = (async () => {
      let info: GaInfo | null = null;
      if (orderId && env.PHOTOS?.get) {
        try {
          const obj = await env.PHOTOS.get(`ga/${orderId}.json`);
          if (obj) info = JSON.parse(await obj.text()) as GaInfo;
        } catch {
          info = null;
        }
      }
      await sendGaPurchase(env, { transactionId: s.id || event.id || "", value, currency: s.currency || "usd", info });
    })();
    if (typeof ctx.waitUntil === "function") ctx.waitUntil(ga);
    else await ga;
  }

  return json({ ok: true });
}

export async function onRequest(): Promise<Response> {
  return json({ ok: false, error: "use_post" }, 405);
}
