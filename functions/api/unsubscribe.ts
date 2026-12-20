/**
 * /api/unsubscribe?id=<order-id>&key=<view key>
 * The "stop these emails" link in the reminder emails the PC sends after a free preview.
 * GET shows a page with one button (so email scanners that open links do not unsubscribe anyone by mistake).
 * POST (the button, or the email app's own one-click Unsubscribe) writes orders/<id>/no_reminders.json,
 * and the PC sends no more reminders for that order.
 * Uses the same R2 binding as the order form: PHOTOS -> kidverse-photos.
 */

import { SITE } from "../../lib/config";

interface R2BucketLike {
  put(key: string, value: string, options?: { httpMetadata?: { contentType?: string } }): Promise<unknown>;
  get(key: string): Promise<{ text(): Promise<string> } | null>;
}

interface Env {
  PHOTOS?: R2BucketLike;
}

type Ctx = { request: Request; env: Env };

const ID = /^\d{14}-[a-f0-9]{8}$/;
const KEY = /^[a-f0-9]{32}$/;

function page(title: string, body: string, status = 200): Response {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><title>${title} | KidVerse Comics</title></head>
<body style="font-family:Arial,Helvetica,sans-serif;background:#020617;color:#e2e8f0;display:grid;place-items:center;min-height:100vh;margin:0;padding:20px">
<div style="max-width:480px;text-align:center"><p style="font-size:28px;font-weight:bold;color:#fde047;margin:0 0 12px">${title}</p>${body}
<p style="margin-top:24px"><a style="color:#fff" href="${SITE.url}">kidversecomics.com</a></p></div></body></html>`;
  return new Response(html, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}

function ids(request: Request): { id: string; key: string } | null {
  const q = new URL(request.url).searchParams;
  const id = q.get("id") ?? "";
  const key = q.get("key") ?? "";
  return ID.test(id) && KEY.test(key) ? { id, key } : null;
}

export async function onRequestGet(ctx: Ctx): Promise<Response> {
  const p = ids(ctx.request);
  if (!p) return page("Link not complete", "<p>This link is missing a part. Reply to any KidVerse email with “stop” and we will stop.</p>", 400);
  const action = `/api/unsubscribe?id=${p.id}&key=${p.key}`;
  return page(
    "Stop reminder emails?",
    `<p>We will not send you more reminders about this free preview.</p>
<form method="post" action="${action}"><button style="font-size:18px;font-weight:bold;padding:12px 22px;border-radius:10px;border:2px solid #000;background:#fde047;cursor:pointer">Stop reminder emails</button></form>`,
  );
}

export async function onRequestPost(ctx: Ctx): Promise<Response> {
  const p = ids(ctx.request);
  if (!p) return page("Link not complete", "<p>This link is missing a part. Reply to any KidVerse email with “stop” and we will stop.</p>", 400);
  const bucket = ctx.env.PHOTOS;
  if (bucket) {
    try {
      const obj = await bucket.get(`orders/${p.id}/order.json`);
      if (obj) {
        const order = JSON.parse(await obj.text()) as { viewKey?: string };
        if (order.viewKey === p.key) {
          await bucket.put(`orders/${p.id}/no_reminders.json`, JSON.stringify({ at: new Date().toISOString() }), {
            httpMetadata: { contentType: "application/json" },
          });
        }
      }
      // No order.json: it is older than 3 days, and reminders stop by then anyway.
    } catch (e) {
      console.log("unsubscribe error", String(e).slice(0, 200));
    }
  }
  return page("Done", "<p>You will not get more reminder emails about this preview. Your order page and any comic you paid for are not affected.</p>");
}

export async function onRequest(): Promise<Response> {
  return new Response("use GET or POST", { status: 405 });
}
