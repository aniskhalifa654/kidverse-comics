/**
 * Meta Conversions API: sends ad events from the server (Cloudflare functions), so Meta can see which ads
 * lead to free previews and payments, even when the parent pays a day later from an email.
 *
 * Turned on only when BOTH are set:
 *   META.pixelId in lib/config.ts  (the Pixel ID, a number from Meta Events Manager; it is not secret)
 *   META_CAPI_TOKEN                 (type: Secret) in Cloudflare > Workers & Pages > kidverse-comics >
 *                                    Settings > Variables and Secrets. Made in Events Manager > Settings >
 *                                    Conversions API > Generate access token.
 * Optional:
 *   META_TEST_EVENT_CODE (Text)     the code from Events Manager > Test events, while you test. Remove after.
 *   META_API_VERSION     (Text)     default v25.0
 *
 * Never sent to Meta: the child's photo, name, age or story choices.
 * Sent: a hashed (scrambled, SHA-256) email, the browser's IP address and user agent, the Meta cookies
 * (_fbp/_fbc) and, for payments, the amount.
 */

import { META, SITE } from "./config";

export interface MetaEnv {
  META_CAPI_TOKEN?: string;
  META_TEST_EVENT_CODE?: string;
  META_API_VERSION?: string;
}

/** What /api/order saves (as meta/<order-id>.json, outside orders/ so the PC never downloads it). */
export type AdInfo = {
  fbp?: string;
  fbc?: string;
  ip?: string;
  ua?: string;
  at?: string;
};

export function metaOn(env: MetaEnv): boolean {
  return /^\d{5,20}$/.test(META.pixelId) && !!env.META_CAPI_TOKEN;
}

export async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text.trim().toLowerCase()));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** The value of one cookie from a Cookie header, or "". */
export function cookie(header: string | null, name: string): string {
  if (!header) return "";
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("=")).slice(0, 200);
  }
  return "";
}

/** The browser said "do not sell or share my data" (Global Privacy Control). We then send nothing to Meta. */
export function gpc(request: Request): boolean {
  return request.headers.get("sec-gpc") === "1";
}

export function adInfoFrom(request: Request): AdInfo {
  const c = request.headers.get("cookie");
  return {
    fbp: cookie(c, "_fbp"),
    fbc: cookie(c, "_fbc"),
    ip: (request.headers.get("cf-connecting-ip") || "").slice(0, 64),
    ua: (request.headers.get("user-agent") || "").slice(0, 400),
    at: new Date().toISOString(),
  };
}

export type ServerEvent = {
  name: "Lead" | "Purchase" | "InitiateCheckout";
  id: string;
  email?: string;
  ad?: AdInfo | null;
  value?: number;
  currency?: string;
  url?: string;
  contentName?: string;
};

/** Sends one event to Meta. Never throws: an ad-tracking problem must never break an order or a payment. */
export async function sendMetaEvent(env: MetaEnv, e: ServerEvent): Promise<void> {
  if (!metaOn(env)) return;
  try {
    const user: Record<string, unknown> = {};
    if (e.email) user.em = [await sha256(e.email)];
    if (e.ad?.fbp) user.fbp = e.ad.fbp;
    if (e.ad?.fbc) user.fbc = e.ad.fbc;
    if (e.ad?.ip) user.client_ip_address = e.ad.ip;
    if (e.ad?.ua) user.client_user_agent = e.ad.ua;
    user.country = [await sha256("us")];

    const custom: Record<string, unknown> = {};
    if (typeof e.value === "number") {
      custom.value = Math.round(e.value * 100) / 100;
      custom.currency = (e.currency || "USD").toUpperCase();
    }
    if (e.contentName) custom.content_name = e.contentName;

    const body: Record<string, unknown> = {
      data: [
        {
          event_name: e.name,
          event_time: Math.floor(Date.now() / 1000),
          event_id: e.id,
          action_source: "website",
          event_source_url: e.url || `${SITE.url}/`,
          user_data: user,
          custom_data: custom,
        },
      ],
    };
    if (env.META_TEST_EVENT_CODE) body.test_event_code = env.META_TEST_EVENT_CODE;

    const version = /^v\d+\.\d+$/.test(env.META_API_VERSION || "") ? env.META_API_VERSION : "v25.0";
    const url = `https://graph.facebook.com/${version}/${META.pixelId}/events?access_token=${encodeURIComponent(env.META_CAPI_TOKEN || "")}`;
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!res.ok) console.log("meta event failed", e.name, res.status, (await res.text()).slice(0, 300));
  } catch (err) {
    console.log("meta event error", e.name, String(err).slice(0, 300));
  }
}
