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
 *   orders/<order-id>/order.json
 * Set an R2 lifecycle rule on the bucket to delete objects after 3 days (see the step-by-step plan).
 */

interface R2ObjectBody {
  key: string;
}

interface R2BucketLike {
  put(key: string, value: ArrayBuffer | string, options?: { httpMetadata?: { contentType?: string } }): Promise<R2ObjectBody>;
}

interface Env {
  PHOTOS?: R2BucketLike;
}

type Ctx = { request: Request; env: Env };

const MAX_PHOTO_BYTES = 10 * 1024 * 1024;
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const EDITIONS = new Set(["kids", "dad", "teacher", "grandparent"]);
const PLANS = new Set(["heroCard", "digital", "printed"]);
const PROMOS = new Set(["", "LAUNCH5", "HERO25"]);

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

function orderId(): string {
  const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14); // 20261210173000
  const rnd = crypto.randomUUID().replace(/-/g, "").slice(0, 8);
  return `${stamp}-${rnd}`;
}

export async function onRequestPost({ request, env }: Ctx): Promise<Response> {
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
  if (!PROMOS.has(promo)) return json({ ok: false, error: "bad_promo" }, 400);

  const photo = form.get("photo");
  if (!(photo instanceof File)) return json({ ok: false, error: "no_photo" }, 400);
  if (photo.size === 0 || photo.size > MAX_PHOTO_BYTES) return json({ ok: false, error: "bad_photo_size" }, 413);

  const bytes = new Uint8Array(await photo.arrayBuffer());
  const kind = sniff(bytes);
  if (!kind || !TYPES[kind]) return json({ ok: false, error: "bad_photo_type" }, 400);

  const id = orderId();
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
    photoFile: `photo.${TYPES[kind]}`,
    parentConfirmed: true,
  };

  try {
    await env.PHOTOS.put(`${folder}/photo.${TYPES[kind]}`, bytes.buffer as ArrayBuffer, { httpMetadata: { contentType: kind } });
    await env.PHOTOS.put(`${folder}/order.json`, JSON.stringify(details, null, 2), { httpMetadata: { contentType: "application/json" } });
  } catch {
    return json({ ok: false, error: "save_failed" }, 500);
  }

  return json({ ok: true, id });
}

/** Anything other than POST gets a clear answer instead of a confusing page. */
export async function onRequest(): Promise<Response> {
  return json({ ok: false, error: "use_post" }, 405);
}
