/**
 * The two buttons in the "KidVerse review" email that only Anis gets.
 *   /api/review-ok?d=<review>&s=<signature>   -> "Show it on the site"
 *   /api/review-ok?hide=<id>&s=<signature>    -> "Hide it again"
 * Opening the link only shows a page with one button (email scanners open links by themselves, so nothing changes
 * until a person presses the button). The signature proves the link came from the review email.
 * Shown reviews are saved in R2 under reviews/shown/ (live site) or reviews/test-shown/ (test links), and
 * /api/reviews reads them for the homepage.
 */
import { SITE } from "../../lib/config";
import { asReview, b64urlDecode, escapeHtml, reviewSecret, shownPrefix, starLine, verify } from "../../lib/reviews";
import type { Review } from "../../lib/reviews";

interface R2Like {
  put(key: string, value: string, options?: { httpMetadata?: { contentType?: string } }): Promise<unknown>;
  delete(key: string): Promise<void>;
}

interface Env {
  PHOTOS?: R2Like;
  RESEND_API_KEY?: string;
  REVIEW_SECRET?: string;
}

type Ctx = { request: Request; env: Env };

function page(title: string, body: string, status = 200): Response {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><title>${title} | KidVerse Comics</title></head>
<body style="font-family:Arial,Helvetica,sans-serif;background:#020617;color:#e2e8f0;display:grid;place-items:center;min-height:100vh;margin:0;padding:20px">
<div style="max-width:520px;text-align:center"><p style="font-size:28px;font-weight:bold;color:#fde047;margin:0 0 12px">${title}</p>${body}
<p style="margin-top:24px"><a style="color:#fff" href="/#reviews">See the reviews on the site</a> &middot; <a style="color:#fff" href="${SITE.url}">kidversecomics.com</a></p></div></body></html>`;
  return new Response(html, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}

function card(r: Review): string {
  const who = [r.name, r.place, r.age ? `child age ${r.age}` : ""].filter(Boolean).join(", ");
  return `<div style="text-align:left;border:2px solid #000;border-radius:12px;padding:14px;background:#fef9c3;color:#111;margin:12px 0">
<p style="margin:0;font-size:22px;color:#d97706">${starLine(r.stars)}</p>
<p style="margin:8px 0;white-space:pre-line">${escapeHtml(r.text)}</p><p style="margin:0;font-weight:bold">${escapeHtml(who)}</p></div>`;
}

const button = (label: string) =>
  `<form method="post"><button type="submit" style="font-size:18px;font-weight:bold;padding:12px 22px;border-radius:10px;border:2px solid #000;background:#fde047;color:#000;cursor:pointer">${label}</button></form>`;

type Parsed = { kind: "show"; review: Review } | { kind: "hide"; id: string } | null;

async function parse(request: Request, env: Env): Promise<Parsed> {
  const secret = reviewSecret(env);
  const q = new URL(request.url).searchParams;
  const s = q.get("s") ?? "";
  const hide = q.get("hide");
  if (hide) {
    return /^[a-z0-9]{8,40}$/.test(hide) && (await verify(secret, `hide:${hide}`, s)) ? { kind: "hide", id: hide } : null;
  }
  const d = q.get("d") ?? "";
  if (!d || d.length > 4000 || !(await verify(secret, `show:${d}`, s))) return null;
  try {
    const review = asReview(JSON.parse(b64urlDecode(d)));
    return review ? { kind: "show", review } : null;
  } catch {
    return null;
  }
}

const BAD = () => page("This link does not work", "<p>Please use the buttons in the review email exactly as they came.</p>", 400);

export async function onRequestGet({ request, env }: Ctx): Promise<Response> {
  const p = await parse(request, env);
  if (!p) return BAD();
  if (p.kind === "hide") return page("Hide this review?", `<p>It comes off the website within a minute.</p>${button("Hide it")}`);
  return page("Show this review on the site?", `${card(p.review)}${button("Show it on the site")}`);
}

export async function onRequestPost({ request, env }: Ctx): Promise<Response> {
  if (!env.PHOTOS) return page("Not ready", "<p>The website storage is not connected here.</p>", 503);
  const p = await parse(request, env);
  if (!p) return BAD();
  const prefix = shownPrefix(request.url);
  try {
    if (p.kind === "hide") {
      await env.PHOTOS.delete(`${prefix}${p.id}.json`);
      return page("Hidden", "<p>The review is off the website. The button in the email can show it again.</p>");
    }
    await env.PHOTOS.put(`${prefix}${p.review.id}.json`, JSON.stringify(p.review), {
      httpMetadata: { contentType: "application/json" },
    });
  } catch {
    return page("Something went wrong", "<p>Please try the button again in a minute.</p>", 500);
  }
  return page("Done! It's on the site", `${card(p.review)}<p>It shows in the Reviews part of the homepage within a minute.</p>`);
}
