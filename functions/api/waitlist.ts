/**
 * POST /api/waitlist  { email, edition, website }
 *
 * "Tell me when it's ready" for editions that are not open yet (Super Dad, Super Teacher, Super Grandparent).
 * Saves the email privately in the R2 bucket (waitlist/<edition>/<id>.json, never public) and emails YOU
 * (OWNER_EMAIL) one note per new sign-up, so the list also builds up in your inbox.
 * Nothing is sent to the parent now. Their email is used only to tell them when that edition launches.
 */
import { SITE } from "../../lib/config";

interface R2Like {
  put(key: string, value: string, options?: { httpMetadata?: { contentType?: string } }): Promise<unknown>;
  get?(key: string): Promise<unknown | null>;
}

interface Env {
  PHOTOS?: R2Like;
  RESEND_API_KEY?: string;
  OWNER_EMAIL?: string;
  EMAIL_FROM?: string;
}

type Ctx = { request: Request; env: Env; waitUntil?: (p: Promise<unknown>) => void };

/** Only editions that are still coming soon can get a waitlist. */
const WAITLIST: Record<string, string> = { dad: "Super Dad", teacher: "Super Teacher", grandparent: "Super Grandparent" };
const EMAIL_RE = /^[^\s@<>"']{1,64}@[^\s@<>"']{1,190}\.[a-z]{2,24}$/i;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

async function idFor(email: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(email));
  return [...new Uint8Array(d)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function tellOwner(env: Env, email: string, name: string): Promise<void> {
  if (!env.RESEND_API_KEY) return;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env.EMAIL_FROM || `${SITE.name} <${SITE.email}>`,
      to: [env.OWNER_EMAIL || SITE.email],
      subject: `KidVerse waitlist: ${name}`,
      text: `Someone wants ${name} when it's ready.\n\nEmail: ${email}\n\nThey asked only to hear when ${name} launches. Search your inbox for "KidVerse waitlist" to see the whole list.`,
    }),
  });
  if (!res.ok) console.log("waitlist email failed", res.status);
}

export async function onRequestPost(ctx: Ctx): Promise<Response> {
  const { request, env } = ctx;
  if (!env.PHOTOS) return json({ ok: false, error: "not_enabled" }, 503);
  if (Number(request.headers.get("content-length") ?? "0") > 2000) return json({ ok: false, error: "too_big" }, 413);
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ ok: false, error: "bad_request" }, 400);
  }
  if (typeof body.website === "string" && body.website.trim()) return json({ ok: true }); // spam trap: pretend it worked
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const edition = typeof body.edition === "string" ? body.edition : "";
  if (!EMAIL_RE.test(email)) return json({ ok: false, error: "bad_email" }, 400);
  const name = WAITLIST[edition];
  if (!name) return json({ ok: false, error: "bad_edition" }, 400);

  const key = `waitlist/${edition}/${await idFor(email)}.json`;
  let isNew = true;
  try {
    if (env.PHOTOS.get) isNew = !(await env.PHOTOS.get(key));
    await env.PHOTOS.put(key, JSON.stringify({ email, edition, at: new Date().toISOString() }), {
      httpMetadata: { contentType: "application/json" },
    });
  } catch {
    return json({ ok: false, error: "save_failed" }, 500);
  }
  if (isNew) {
    const mail = tellOwner(env, email, name).catch((e) => console.log("waitlist email error", String(e).slice(0, 200)));
    if (typeof ctx.waitUntil === "function") ctx.waitUntil(mail);
    else await mail;
  }
  return json({ ok: true });
}

export async function onRequest(): Promise<Response> {
  return json({ ok: false, error: "use_post" }, 405);
}
