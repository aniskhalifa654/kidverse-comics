/**
 * GET /api/reviews -> { reviews: [...] }  The reviews Anis chose to show (newest first), for the homepage.
 * Only the shown fields go out (first name, town, child age, stars, words, date). Never an email.
 *
 * The R2 bucket deletes files after 3 days (the photo-privacy rule). So each time this runs it saves again any
 * shown review older than 20 hours, which starts its 3 days over, and shown reviews stay while the site gets visits.
 * Anis also has every review in his email, so one can always be shown again from there.
 */
import { HIDDEN_REVIEW_IDS, asReview, shownPrefix } from "../../lib/reviews";
import type { Review } from "../../lib/reviews";

interface R2Object {
  key: string;
  uploaded: Date;
}

interface R2Like {
  list(o: { prefix: string; limit?: number }): Promise<{ objects: R2Object[] }>;
  get(key: string): Promise<{ text(): Promise<string> } | null>;
  put(key: string, value: string, options?: { httpMetadata?: { contentType?: string } }): Promise<unknown>;
}

interface Env {
  PHOTOS?: R2Like;
}

type Ctx = { request: Request; env: Env; waitUntil?: (p: Promise<unknown>) => void };

const json = (body: unknown, cache: string) =>
  new Response(JSON.stringify(body), { headers: { "content-type": "application/json", "cache-control": cache } });

export async function onRequestGet(ctx: Ctx): Promise<Response> {
  const { request, env } = ctx;
  if (!env.PHOTOS) return json({ reviews: [] }, "no-store");
  const prefix = shownPrefix(request.url);
  const reviews: Review[] = [];
  const refresh: Promise<unknown>[] = [];
  try {
    const { objects } = await env.PHOTOS.list({ prefix, limit: 60 });
    const old = Date.now() - 20 * 3600 * 1000;
    for (const obj of objects) {
      const file = await env.PHOTOS.get(obj.key);
      if (!file) continue;
      const raw = await file.text();
      const r = asReview(JSON.parse(raw));
      if (!r || HIDDEN_REVIEW_IDS.includes(r.id)) continue;
      reviews.push(r);
      if (new Date(obj.uploaded).getTime() < old) {
        refresh.push(env.PHOTOS.put(obj.key, raw, { httpMetadata: { contentType: "application/json" } }));
      }
    }
  } catch (e) {
    console.log("reviews read failed", String(e).slice(0, 200));
    return json({ reviews: [] }, "no-store");
  }
  if (refresh.length) {
    const all = Promise.all(refresh).catch((e) => console.log("review refresh failed", String(e).slice(0, 200)));
    if (typeof ctx.waitUntil === "function") ctx.waitUntil(all);
    else await all;
  }
  reviews.sort((a, b) => b.at.localeCompare(a.at));
  return json({ reviews }, "public, max-age=60");
}
