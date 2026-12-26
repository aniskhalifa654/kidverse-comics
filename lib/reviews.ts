/**
 * Real customer reviews: shared pieces for the review form, the "show it on the site" link Anis gets by email,
 * and the list the homepage reads. Nothing here is ever made up: a review only shows after a real parent sends it
 * AND Anis taps "Show it on the site" in the email he gets.
 */

export type Review = {
  id: string;
  name: string; // first name the parent chose to show
  place: string; // optional town / state
  age: string; // optional child age, e.g. "6"
  stars: number; // 1 to 5
  text: string;
  at: string; // ISO date the parent sent it
};

export const REVIEW_LIMITS = { name: 30, place: 40, text: 600, minText: 15 } as const;

/** Plain one-line text: no tags, no control characters, trimmed to a length. */
export function cleanLine(v: unknown, max: number): string {
  return typeof v === "string"
    ? v.replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, max)
    : "";
}

/** Review text: keeps line breaks (max 2 in a row), no tags. */
export function cleanText(v: unknown, max: number): string {
  if (typeof v !== "string") return "";
  return v
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f<>]/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, max);
}

export function b64urlEncode(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function b64urlDecode(s: string): string {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const bin = atob(b64);
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

/**
 * The signing key for the approve / hide links. Uses REVIEW_SECRET if you ever add one in Cloudflare,
 * otherwise it is made from the Resend key the site already has, so no new setting is needed.
 */
export function reviewSecret(env: { REVIEW_SECRET?: string; RESEND_API_KEY?: string }): string {
  const s = env.REVIEW_SECRET || env.RESEND_API_KEY || "";
  return s ? `kidverse-review:${s}` : "";
}

export async function sign(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
  ]);
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function verify(secret: string, message: string, sig: string): Promise<boolean> {
  if (!secret || !/^[a-f0-9]{64}$/.test(sig)) return false;
  const want = await sign(secret, message);
  let diff = 0;
  for (let i = 0; i < want.length; i++) diff |= want.charCodeAt(i) ^ sig.charCodeAt(i);
  return diff === 0;
}

/** Checks a review object read back from a link or storage. */
export function asReview(v: unknown): Review | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  const id = typeof o.id === "string" && /^[a-z0-9]{8,40}$/.test(o.id) ? o.id : "";
  const stars = typeof o.stars === "number" && Number.isInteger(o.stars) && o.stars >= 1 && o.stars <= 5 ? o.stars : 0;
  const name = cleanLine(o.name, REVIEW_LIMITS.name);
  const text = cleanText(o.text, REVIEW_LIMITS.text);
  const at = typeof o.at === "string" && !Number.isNaN(Date.parse(o.at)) ? o.at : "";
  if (!id || !stars || !name || !text || !at) return null;
  return { id, name, stars, text, at, place: cleanLine(o.place, REVIEW_LIMITS.place), age: cleanLine(o.age, 2) };
}

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export function starLine(n: number): string {
  return "★".repeat(n) + "☆".repeat(5 - n);
}

/** Live site and test links keep separate lists, so a test review never shows on kidversecomics.com. */
export function shownPrefix(url: string): string {
  const host = new URL(url).hostname;
  return host === "kidversecomics.com" || host === "www.kidversecomics.com" ? "reviews/shown/" : "reviews/test-shown/";
}

/**
 * Reviews taken off the site by hand (by id). /api/reviews skips them and stops re-saving them,
 * so the storage's 3-day rule deletes them. To bring one back, remove its id here.
 */
export const HIDDEN_REVIEW_IDS: readonly string[] = [
  "my1xiyrueab2472f46", // Dec 24 2026 test review by Claude (name "Test"), shown by mistake
];
