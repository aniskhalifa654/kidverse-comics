/**
 * POST /api/order
 * Cloudflare Pages Function. Receives the order form, saves the photo and the order details in a
 * private R2 bucket, and answers JSON.
 *
 * It needs ONE setting in Cloudflare (Pages project > Settings > Bindings > R2 bucket):
 *   Variable name: PHOTOS     Bucket: kidverse-photos
 * Until that binding exists, this function answers 503 and the website tells the visitor to email instead.
 *
 * Files in the bucket (one folder per order):
 *   orders/<order-id>/photo.<jpg|png|webp>
 *   orders/<order-id>/order.json      (also holds viewKey: the secret the order page uses to show the preview)
 *   orders/<order-id>/preview.jpg + preview_status.json   put there later by the program on your PC (see /api/preview)
 * Set an R2 lifecycle rule on the bucket to delete objects after 3 days (see the step-by-step plan).
 *
 * Automatic emails (optional, free Resend account). Add these in Cloudflare
 * (Pages project > Settings > Variables and Secrets), then redeploy:
 *   RESEND_API_KEY  (type: Secret)  the key from resend.com  -> turns the emails on
 *   OWNER_EMAIL     (type: Text)    where YOU get the "new order" email (default hello@kidversecomics.com)
 *   EMAIL_FROM      (type: Text)    optional, default "KidVerse Comics <hello@kidversecomics.com>"
 * Without RESEND_API_KEY no email is sent and the order still works exactly as before.
 * An email problem never stops an order: the order is saved first, emails are sent after.
 */

import { FLAGS, PAYMENT_LINKS, PHOTO_PROMISE, PROMISES, SITE, findPromo } from "../../lib/config";
import { adInfoFrom, gpc, metaOn, sendMetaEvent } from "../../lib/metaCapi";
import type { MetaEnv } from "../../lib/metaCapi";
import { gaInfoFrom, gaServerOn } from "../../lib/gaServer";
import type { GaEnv } from "../../lib/gaServer";

interface R2ObjectBody {
  key: string;
}

interface R2BucketLike {
  put(key: string, value: ArrayBuffer | string, options?: { httpMetadata?: { contentType?: string } }): Promise<R2ObjectBody>;
}

interface Env extends MetaEnv, GaEnv {
  PHOTOS?: R2BucketLike;
  RESEND_API_KEY?: string;
  OWNER_EMAIL?: string;
  EMAIL_FROM?: string;
}

type Ctx = { request: Request; env: Env; waitUntil?: (p: Promise<unknown>) => void };

const MAX_PHOTO_BYTES = 10 * 1024 * 1024;
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const EDITIONS = new Set(["kids", "dad", "teacher", "grandparent"]);
const PLANS = new Set(["heroCard", "digital", "printed"]);

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

/** Keep only plain, short text. Stops HTML or giant strings from reaching your files. */
function clean(value: FormDataEntryValue | null, max = 80): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f<>]/g, " ").trim().slice(0, max);
}

/** Looks at the first bytes to make sure the file really is the picture type it says it is. */
function sniff(bytes: Uint8Array): string | null {
  if (bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length > 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  if (
    bytes.length > 12 &&
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  )
    return "image/webp";
  return null;
}

/** 32 random hex characters. Only the browser that placed the order gets it, to see its own preview. */
function viewKey(): string {
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  return [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
}

function orderId(): string {
  const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14); // 20261210173000
  const rnd = crypto.randomUUID().replace(/-/g, "").slice(0, 8);
  return `${stamp}-${rnd}`;
}

type OrderDetails = {
  id: string;
  createdAt: string;
  plan: string;
  promo: string;
  parentEmail: string;
  name: string;
  age: string;
  hero: string;
  genre: string;
  power: string;
  villain: string;
  /** Optional note from the parent, printed on the page after the cover (the PC reads these two names). */
  message?: string;
  messageFrom?: string;
  photoFile: string;
  viewKey?: string;
};

const PLAN_NAMES: Record<string, string> = {
  heroCard: "Hero Card",
  digital: "Digital comic (PDF)",
  printed: "Printed comic + digital copy",
};

/** Makes text safe to put inside an email's HTML. */
function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Same Stripe link the "Pay for your comic" button uses, with the order filled in. Empty if that format is not on sale. */
function payLink(o: OrderDetails): string {
  if (o.plan === "printed" && !FLAGS.printedOnSale) return "";
  const link = PAYMENT_LINKS[o.plan as keyof typeof PAYMENT_LINKS];
  if (!link) return "";
  const q = new URLSearchParams();
  q.set("prefilled_email", o.parentEmail);
  if (o.promo && o.plan !== "heroCard") q.set("prefilled_promo_code", o.promo);
  q.set("client_reference_id", o.id);
  return `${link}?${q.toString()}`;
}

async function sendEmail(env: Env, msg: { to: string; subject: string; html: string; text: string; replyTo?: string }) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env.EMAIL_FROM || `${SITE.name} <${SITE.email}>`,
      to: [msg.to],
      subject: msg.subject,
      html: msg.html,
      text: msg.text,
      reply_to: msg.replyTo || SITE.email,
    }),
  });
  if (!res.ok) console.log("email failed", res.status, (await res.text()).slice(0, 300));
}

/** "We got your photo" to the parent + "New order" to you. Never throws. */
async function sendOrderEmails(env: Env, o: OrderDetails): Promise<void> {
  if (!env.RESEND_API_KEY) return;
  const hero = o.name || "your hero";
  const pay = payLink(o);
  const planName = PLAN_NAMES[o.plan] ?? o.plan;

  const parentText = [
    `Hi!`,
    ``,
    `Thank you for your KidVerse Comics order. We got ${hero}'s photo and we are making the hero now.`,
    ``,
    `What happens next:`,
    `1. Your free cover preview arrives at this email, usually within an hour (up to ${PROMISES.previewHours} hours on busy days).`,
    `2. If you love it, pay and the full comic arrives as a PDF within ${PROMISES.comicHours} hours.`,
    `3. ${PHOTO_PROMISE}`,
    ``,
    `You picked: ${planName}${o.promo ? ` (code ${o.promo})` : ""}`,
    pay ? `Pay any time with this link: ${pay}` : ``,
    ``,
    `Questions? Just reply to this email.`,
    ``,
    `KidVerse Comics`,
    SITE.url,
    `Order number: ${o.id}`,
  ].join("\n");

  const parentHtml = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;color:#1b1b3a;max-width:560px">
<p style="font-size:22px;font-weight:bold;color:#5b2bd6;margin:0 0 12px">Your hero is on the way!</p>
<p>Thank you for your KidVerse Comics order. We got <b>${esc(hero)}</b>'s photo and we are making the hero now.</p>
<p style="margin-bottom:4px"><b>What happens next</b></p>
<ol style="margin-top:0">
<li>Your free cover preview arrives at this email, usually within an hour (up to ${PROMISES.previewHours} hours on busy days).</li>
<li>If you love it, pay and the full comic arrives as a PDF within ${PROMISES.comicHours} hours.</li>
<li>${esc(PHOTO_PROMISE)}</li>
</ol>
<p>You picked: <b>${esc(planName)}</b>${o.promo ? ` (code ${esc(o.promo)})` : ""}</p>
${pay ? `<p><a href="${esc(pay)}" style="display:inline-block;background:#ffd23f;color:#1b1b3a;font-weight:bold;padding:12px 20px;border-radius:10px;text-decoration:none">Pay for your comic</a></p>` : ""}
<p>Questions? Just reply to this email.</p>
<p style="color:#666;font-size:13px">KidVerse Comics &middot; <a href="${SITE.url}">${SITE.url.replace("https://", "")}</a><br>Order number: ${esc(o.id)}</p>
</div>`;

  const rows: [string, string][] = [
    ["Order", o.id],
    ["Time (UTC)", o.createdAt],
    ["Format", planName],
    ["Promo code", o.promo || "none"],
    ["Parent email", o.parentEmail],
    ["Child name", o.name],
    ["Age", o.age],
    ["Message", o.message ? `${o.message}${o.messageFrom ? ` (from ${o.messageFrom})` : ""}` : "(none, default note)"],
    ["Hero", o.hero],
    ["Adventure", o.genre],
    ["Power", o.power],
    ["Story", o.villain],
  ];
  const ownerText =
    rows.map(([k, v]) => `${k}: ${v}`).join("\n") +
    `\n\nOn your PC: double-click 0_GET_NEW_ORDERS.bat, then 2_MAKE_PREVIEW.bat.`;
  const ownerHtml = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px">
<p style="font-size:18px;font-weight:bold">New KidVerse order</p>
<table cellpadding="4" style="border-collapse:collapse">${rows
    .map(([k, v]) => `<tr><td style="color:#666">${esc(k)}</td><td><b>${esc(v || "-")}</b></td></tr>`)
    .join("")}</table>
<p>On your PC: double-click <b>0_GET_NEW_ORDERS.bat</b>, then <b>2_MAKE_PREVIEW.bat</b>.</p>
</div>`;

  const jobs = [
    sendEmail(env, {
      to: o.parentEmail,
      subject: `We got ${hero}'s photo! Your KidVerse hero is on the way`,
      html: parentHtml,
      text: parentText,
    }),
    sendEmail(env, {
      to: env.OWNER_EMAIL || SITE.email,
      subject: `New order: ${o.name || "no name"} (${planName})`,
      html: ownerHtml,
      text: ownerText,
      replyTo: o.parentEmail,
    }),
  ];
  const results = await Promise.allSettled(jobs);
  for (const r of results) if (r.status === "rejected") console.log("email error", String(r.reason).slice(0, 300));
}

export async function onRequestPost(ctx: Ctx): Promise<Response> {
  const { request, env } = ctx;
  if (!env.PHOTOS) {
    return json({ ok: false, error: "orders_not_enabled" }, 503);
  }

  const length = Number(request.headers.get("content-length") ?? "0");
  if (length > MAX_PHOTO_BYTES + 200_000) return json({ ok: false, error: "too_big" }, 413);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ ok: false, error: "bad_form" }, 400);
  }

  // Spam trap: real people never fill this hidden box. Pretend it worked.
  if (clean(form.get("website"), 5) !== "") return json({ ok: true });

  const email = clean(form.get("email"), 120).toLowerCase();
  const edition = clean(form.get("edition"), 20);
  const plan = clean(form.get("plan"), 20);
  const promo = clean(form.get("promo"), 20).toUpperCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ ok: false, error: "bad_email" }, 400);
  if (edition !== "kids") return json({ ok: false, error: "edition_not_open" }, 400);
  if (!PLANS.has(plan)) return json({ ok: false, error: "bad_plan" }, 400);
  if (promo && !findPromo(promo)) return json({ ok: false, error: "bad_promo" }, 400);

  const photo = form.get("photo");
  if (!(photo instanceof File)) return json({ ok: false, error: "no_photo" }, 400);
  if (photo.size === 0 || photo.size > MAX_PHOTO_BYTES) return json({ ok: false, error: "bad_photo_size" }, 413);

  const bytes = new Uint8Array(await photo.arrayBuffer());
  const kind = sniff(bytes);
  if (!kind || !TYPES[kind]) return json({ ok: false, error: "bad_photo_type" }, 400);

  const id = orderId();
  const key = viewKey();
  const folder = `orders/${id}`;

  const details = {
    id,
    createdAt: new Date().toISOString(),
    edition,
    plan,
    promo,
    parentEmail: email,
    name: clean(form.get("name"), 30),
    age: clean(form.get("age"), 10),
    hero: clean(form.get("hero"), 10),
    genre: clean(form.get("genre"), 40),
    power: clean(form.get("power"), 60),
    villain: clean(form.get("villain"), 60),
    message: clean(form.get("message"), 200),
    messageFrom: clean(form.get("messageFrom"), 40),
    photoFile: `photo.${TYPES[kind]}`,
    parentConfirmed: true,
    viewKey: key,
  };

  try {
    await env.PHOTOS.put(`${folder}/photo.${TYPES[kind]}`, bytes.buffer as ArrayBuffer, { httpMetadata: { contentType: kind } });
    await env.PHOTOS.put(`${folder}/order.json`, JSON.stringify(details, null, 2), { httpMetadata: { contentType: "application/json" } });
  } catch {
    return json({ ok: false, error: "save_failed" }, 500);
  }

  // Emails go out after the answer, so they never slow down or break the order.
  const mail = sendOrderEmails(env, details).catch((e) => console.log("email error", String(e).slice(0, 300)));
  if (typeof ctx.waitUntil === "function") ctx.waitUntil(mail);
  else await mail;

  // Meta ad tracking (only when switched on, see lib/metaCapi.ts). Kept in meta/<id>.json, NOT in orders/,
  // so the PC never downloads it; the Stripe webhook reads it when this parent pays.
  if (metaOn(env) && !gpc(request)) {
    const ad = adInfoFrom(request);
    const track = (async () => {
      try {
        await env.PHOTOS!.put(`meta/${id}.json`, JSON.stringify(ad), { httpMetadata: { contentType: "application/json" } });
      } catch (e) {
        console.log("meta info not saved", String(e).slice(0, 200));
      }
      await sendMetaEvent(env, { name: "Lead", id: `lead-${id}`, email, ad, contentName: plan, url: `${SITE.url}/` });
    })();
    if (typeof ctx.waitUntil === "function") ctx.waitUntil(track);
    else await track;
  }

  // Google Analytics: keep this visitor's random Analytics IDs (never personal details) as ga/<id>.json, outside
  // orders/ so the PC never downloads it. The Stripe webhook reads it when this parent pays (lib/gaServer.ts).
  if (gaServerOn(env)) {
    const info = gaInfoFrom(form, gpc(request));
    const save = env.PHOTOS!.put(`ga/${id}.json`, JSON.stringify(info), { httpMetadata: { contentType: "application/json" } }).catch((e) =>
      console.log("ga info not saved", String(e).slice(0, 200)),
    );
    if (typeof ctx.waitUntil === "function") ctx.waitUntil(save);
    else await save;
  }

  return json({ ok: true, id, viewKey: key });
}

/** Anything other than POST gets a clear answer instead of a confusing page. */
export async function onRequest(): Promise<Response> {
  return json({ ok: false, error: "use_post" }, 405);
}
