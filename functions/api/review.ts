/**
 * POST /api/review   { name, place, age, stars, text, email, order, consent, website }
 *
 * A parent who got their comic sends a review from kidversecomics.com/review/.
 * Nothing goes on the website yet. The review is emailed to YOU (OWNER_EMAIL, else hello@kidversecomics.com)
 * with two buttons: "Show it on the site" and "Hide it again". Only your tap puts it on the homepage.
 * The parent's email is in your note (so you can check they are a real customer) but is never shown on the site.
 */
import { SITE } from "../../lib/config";
import { REVIEW_LIMITS, b64urlEncode, cleanLine, cleanText, escapeHtml, reviewSecret, sign, starLine } from "../../lib/reviews";
import type { Review } from "../../lib/reviews";

interface Env {
  RESEND_API_KEY?: string;
  REVIEW_SECRET?: string;
  OWNER_EMAIL?: string;
  EMAIL_FROM?: string;
}

type Ctx = { request: Request; env: Env };

const EMAIL_RE = /^[^\s@<>"']{1,64}@[^\s@<>"']{1,190}\.[a-z]{2,24}$/i;
const ORDER_RE = /^\d{14}-[a-f0-9]{8}$/;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

function newId(): string {
  const b = crypto.getRandomValues(new Uint8Array(8));
  return Date.now().toString(36) + [...b].map((x) => x.toString(16).padStart(2, "0")).join("").slice(0, 10);
}

export async function onRequestPost({ request, env }: Ctx): Promise<Response> {
  const secret = reviewSecret(env);
  if (!secret || !env.RESEND_API_KEY) return json({ ok: false, error: "not_enabled" }, 503);
  if (Number(request.headers.get("content-length") ?? "0") > 6000) return json({ ok: false, error: "too_big" }, 413);
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ ok: false, error: "bad_request" }, 400);
  }
  if (typeof body.website === "string" && body.website.trim()) return json({ ok: true }); // spam trap

  const stars = Number(body.stars);
  const review: Review = {
    id: newId(),
    name: cleanLine(body.name, REVIEW_LIMITS.name),
    place: cleanLine(body.place, REVIEW_LIMITS.place),
    age: /^\d{1,2}$/.test(String(body.age ?? "")) ? String(body.age) : "",
    stars: Number.isInteger(stars) && stars >= 1 && stars <= 5 ? stars : 0,
    text: cleanText(body.text, REVIEW_LIMITS.text),
    at: new Date().toISOString(),
  };
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const order = typeof body.order === "string" && ORDER_RE.test(body.order) ? body.order : "";
  if (!review.stars) return json({ ok: false, error: "bad_stars" }, 400);
  if (!review.name) return json({ ok: false, error: "bad_name" }, 400);
  if (review.text.length < REVIEW_LIMITS.minText) return json({ ok: false, error: "bad_text" }, 400);
  if (!EMAIL_RE.test(email)) return json({ ok: false, error: "bad_email" }, 400);
  if (body.consent !== true) return json({ ok: false, error: "no_consent" }, 400);

  const origin = new URL(request.url).origin;
  const d = b64urlEncode(JSON.stringify(review));
  const show = `${origin}/api/review-ok?d=${d}&s=${await sign(secret, `show:${d}`)}`;
  const hide = `${origin}/api/review-ok?hide=${review.id}&s=${await sign(secret, `hide:${review.id}`)}`;
  const who = [review.name, review.place, review.age ? `child age ${review.age}` : ""].filter(Boolean).join(", ");

  const text = [
    `A parent sent a review. It is NOT on the website yet.`,
    ``,
    `${starLine(review.stars)} (${review.stars} of 5)`,
    `"${review.text}"`,
    `- ${who}`,
    ``,
    `Their email (never shown on the site): ${email}`,
    `Order number they came from: ${order || "not given"}`,
    `Check this email is one of your customers (search your inbox or Stripe for it).`,
    ``,
    `Show it on the site: ${show}`,
    `Hide it again later: ${hide}`,
    ``,
    `Show every real review, low stars too. Only skip spam, rude words, or a review that shares a child's full name or address.`,
  ].join("\n");
  const btn = (href: string, label: string, bg: string) =>
    `<a href="${escapeHtml(href)}" style="display:inline-block;margin:6px 8px 6px 0;padding:12px 18px;border-radius:10px;background:${bg};color:#000;font-weight:bold;text-decoration:none;border:2px solid #000">${label}</a>`;
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;color:#111;max-width:560px">
<p><b>A parent sent a review.</b> It is not on the website yet.</p>
<div style="border:2px solid #000;border-radius:12px;padding:14px;background:#fffbe6">
<p style="margin:0;font-size:22px;color:#d97706">${starLine(review.stars)}</p>
<p style="margin:8px 0;white-space:pre-line">${escapeHtml(review.text)}</p>
<p style="margin:0;font-weight:bold">${escapeHtml(who)}</p></div>
<p style="font-size:14px;color:#444">Their email (never shown on the site): ${escapeHtml(email)}<br>Order number: ${escapeHtml(order || "not given")}<br>
Check this email is one of your customers (search your inbox or Stripe for it).</p>
<p>${btn(show, "Show it on the site", "#fde047")}${btn(hide, "Hide it again", "#e2e8f0")}</p>
<p style="font-size:13px;color:#555">Show every real review, low stars too. Only skip spam, rude words, or a review that shares a child's full name or address.</p></div>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env.EMAIL_FROM || `${SITE.name} <${SITE.email}>`,
      to: [env.OWNER_EMAIL || SITE.email],
      reply_to: email,
      subject: `KidVerse review: ${review.stars} stars from ${review.name}`,
      text,
      html,
    }),
  });
  if (!res.ok) {
    console.log("review email failed", res.status);
    return json({ ok: false, error: "send_failed" }, 502);
  }
  return json({ ok: true });
}

export async function onRequest(): Promise<Response> {
  return json({ ok: false, error: "use_post" }, 405);
}
