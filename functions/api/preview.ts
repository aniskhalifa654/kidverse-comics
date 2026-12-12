/**
 * GET /api/preview?id=<order id>&key=<view key>          -> {"ok":true,"status":"waiting|queued|drawing|ready|failed", ...}
 * GET /api/preview?id=<order id>&key=<view key>&img=1    -> the watermarked preview picture (JPEG)
 *
 * The order page calls this every few seconds after an order, so the parent sees the hero preview as soon as
 * the program on your PC has drawn and checked it. The PC uploads it to the same private R2 bucket:
 *   orders/<order-id>/preview.jpg           the WATERMARKED cartoon preview (never the child's photo)
 *   orders/<order-id>/preview_status.json   {"status":"queued"|"drawing"|"ready"|"failed", "try":1, "tries":3, "ahead":0}
 *
 * Only the browser that placed the order knows the view key (made by /api/order, saved in order.json), so
 * nobody can look at someone else's preview by guessing order numbers. This function can only ever read
 * preview.jpg and preview_status.json; it never touches photo.* or anything else in the bucket.
 * Uses the same R2 binding as the order form: PHOTOS -> kidverse-photos. Everything in the bucket is deleted
 * after 3 days by the bucket's lifecycle rule, the preview included.
 */

interface R2ObjectLike {
  body: ReadableStream;
  size: number;
  text(): Promise<string>;
}

interface R2BucketLike {
  get(key: string): Promise<R2ObjectLike | null>;
}

interface Env {
  PHOTOS?: R2BucketLike;
}

type Ctx = { request: Request; env: Env };

const ORDER_ID = /^\d{14}-[a-f0-9]{8}$/;
const VIEW_KEY = /^[a-f0-9]{32}$/;
const STATUSES = new Set(["queued", "drawing", "ready", "failed"]);

/** Small whole numbers only (try 2 of 3, 1 order ahead). Anything else is dropped. */
function small(v: unknown): number | undefined {
  return typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 50 ? v : undefined;
}

const PLANS = new Set(["heroCard", "digital", "printed"]);

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store", "x-content-type-options": "nosniff" },
  });

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function readJson(bucket: R2BucketLike, key: string): Promise<Record<string, unknown> | null> {
  const obj = await bucket.get(key);
  if (!obj) return null;
  try {
    const data = JSON.parse(await obj.text());
    return data && typeof data === "object" ? (data as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export async function onRequestGet(ctx: Ctx): Promise<Response> {
  const { request, env } = ctx;
  if (!env.PHOTOS) return json({ ok: false, error: "not_enabled" }, 503);

  const url = new URL(request.url);
  const id = url.searchParams.get("id") ?? "";
  const key = url.searchParams.get("key") ?? "";
  // Same answer for every kind of wrong link, so it tells nothing about which orders exist.
  if (!ORDER_ID.test(id) || !VIEW_KEY.test(key)) return json({ ok: false, error: "not_found" }, 404);

  const folder = `orders/${id}`;
  let order: Record<string, unknown> | null;
  try {
    order = await readJson(env.PHOTOS, `${folder}/order.json`);
  } catch {
    return json({ ok: false, error: "try_again" }, 503);
  }
  const saved = typeof order?.viewKey === "string" ? order.viewKey : "";
  if (!saved || !safeEqual(saved, key)) return json({ ok: false, error: "not_found" }, 404);

  try {
    if (url.searchParams.get("img") === "1") {
      const pic = await env.PHOTOS.get(`${folder}/preview.jpg`);
      if (!pic) return json({ ok: false, error: "not_ready" }, 404);
      return new Response(pic.body, {
        status: 200,
        headers: {
          "content-type": "image/jpeg",
          "content-length": String(pic.size),
          "cache-control": "private, no-store",
          "x-content-type-options": "nosniff",
          "content-disposition": "inline; filename=\"hero-preview.jpg\"",
        },
      });
    }

    const st = await readJson(env.PHOTOS, `${folder}/preview_status.json`);
    let status = typeof st?.status === "string" && STATUSES.has(st.status) ? st.status : "waiting";
    if (status !== "ready" && (await env.PHOTOS.get(`${folder}/preview.jpg`))) status = "ready";
    const out: Record<string, unknown> = { ok: true, status };
    // What the order page needs to show the hero's name and the right pay button. Never the email or the photo.
    const name = typeof order?.name === "string" ? order.name.slice(0, 30) : "";
    const plan = typeof order?.plan === "string" && PLANS.has(order.plan) ? order.plan : "";
    const promo = typeof order?.promo === "string" && /^[A-Z0-9]{0,20}$/.test(order.promo) ? order.promo : "";
    if (name) out.name = name;
    if (plan) out.plan = plan;
    if (promo) out.promo = promo;
    if (status === "drawing" || status === "queued") {
      for (const k of ["try", "tries", "ahead"]) {
        const n = small(st?.[k]);
        if (n !== undefined) out[k] = n;
      }
    }
    return json(out);
  } catch {
    return json({ ok: false, error: "try_again" }, 503);
  }
}

/** Anything other than GET gets a clear answer. */
export async function onRequest(): Promise<Response> {
  return json({ ok: false, error: "use_get" }, 405);
}
