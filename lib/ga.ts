/**
 * Google Analytics 4 in the browser. Loaded by components/GoogleAnalytics.tsx only when GA4.measurementId is set.
 * Same rules as the Meta Pixel: never on the private order page (its address holds the order's secret key),
 * and never when the browser sends a Global Privacy Control signal.
 *
 * Privacy guards:
 * - Page addresses are sent WITHOUT their ?query part (only utm_*, gclid and fbclid are kept, so Google can see
 *   which ad or post a visitor came from). The same goes for the referrer.
 * - Google signals and ad personalisation are switched off.
 * - Events carry only which product was picked and the price. Never a name, age, email, photo or order key.
 */

import { GA4 } from "@/lib/config";
import { pixelAllowed } from "@/lib/metaPixel";

type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

const KEEP = /^(utm_[a-z]+|gclid|gbraid|wbraid|fbclid)$/i;

/** An address with every query value dropped except ad-source tags. Hash parts are dropped too. */
export function cleanUrl(href: string): string {
  try {
    const u = new URL(href);
    const q = new URLSearchParams();
    u.searchParams.forEach((v, k) => {
      if (KEEP.test(k)) q.set(k, v.slice(0, 100));
    });
    const qs = q.toString();
    return `${u.origin}${u.pathname}${qs ? `?${qs}` : ""}`;
  } catch {
    return "";
  }
}

export function gaOn(): boolean {
  return /^G-[A-Z0-9]{4,20}$/.test(GA4.measurementId);
}

export function gaAllowed(pathname: string): boolean {
  return gaOn() && pixelAllowed(pathname);
}

/** Google's standard loader (gtag.js), written out so no third-party snippet is pasted into the page. */
export function loadGa(): void {
  if (window.gtag) return;
  const id = GA4.measurementId;
  window.dataLayer = window.dataLayer || [];
  const gtag: Gtag = function () {
    // gtag.js reads the special "arguments" object, so it must be pushed as-is.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag = gtag;
  gtag("js", new Date());
  gtag("config", id, {
    page_location: cleanUrl(window.location.href),
    page_referrer: document.referrer ? cleanUrl(document.referrer) : "",
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
}

/** Sends one event. Tracking must never break the page. */
export function gaEvent(name: "generate_lead" | "begin_checkout", params: Record<string, string | number> = {}): void {
  try {
    if (window.gtag) window.gtag("event", name, params);
  } catch {
    /* ignore */
  }
}

/**
 * Google's own visitor ID and visit ID for this browser, so a payment made later (from the email) can be linked to
 * where the visitor came from. These are random numbers, not personal details. Empty when GA is off or blocked.
 */
export function gaIds(timeoutMs = 800): Promise<{ cid: string; sid: string }> {
  return new Promise((resolve) => {
    const out = { cid: "", sid: "" };
    if (typeof window === "undefined" || !window.gtag || !gaOn()) return resolve(out);
    let left = 2;
    const done = () => {
      left -= 1;
      if (left === 0) resolve(out);
    };
    const timer = setTimeout(() => resolve(out), timeoutMs);
    const finish = () => {
      if (left === 0) clearTimeout(timer);
    };
    try {
      window.gtag("get", GA4.measurementId, "client_id", (v: unknown) => {
        if (typeof v === "string" && /^[\d.]{3,40}$/.test(v)) out.cid = v;
        done();
        finish();
      });
      window.gtag("get", GA4.measurementId, "session_id", (v: unknown) => {
        if ((typeof v === "string" || typeof v === "number") && /^\d{1,20}$/.test(String(v))) out.sid = String(v);
        done();
        finish();
      });
    } catch {
      clearTimeout(timer);
      resolve(out);
    }
  });
}
