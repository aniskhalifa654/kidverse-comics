/**
 * Meta Pixel in the browser. Loaded by components/MetaPixel.tsx only when META.pixelId is set,
 * never on the private order page (its address holds the order's secret key),
 * and never when the browser sends a Global Privacy Control signal.
 */

type Fbq = ((...args: unknown[]) => void) & { callMethod?: (...a: unknown[]) => void; queue?: unknown[]; loaded?: boolean; version?: string; push?: unknown };

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
  interface Navigator {
    globalPrivacyControl?: boolean;
  }
}

export function pixelAllowed(pathname: string): boolean {
  if (typeof window === "undefined") return false;
  if (pathname.startsWith("/order")) return false;
  if (navigator.globalPrivacyControl === true) return false;
  return true;
}

/** Meta's standard loader, written out so no third-party snippet is pasted into the page. */
export function loadPixel(pixelId: string): void {
  if (window.fbq) return;
  const f = function (...args: unknown[]) {
    if (f.callMethod) f.callMethod(...args);
    else f.queue!.push(args);
  } as Fbq;
  f.push = f;
  f.loaded = true;
  f.version = "2.0";
  f.queue = [];
  window.fbq = f;
  window._fbq = f;
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(s);
  f("init", pixelId);
  f("track", "PageView");
}

/** Sends a browser event. eventId must match the server's event_id, so Meta counts it once. */
export function track(name: "Lead" | "InitiateCheckout" | "ViewContent", params: Record<string, unknown> = {}, eventId?: string): void {
  try {
    if (!window.fbq) return;
    if (eventId) window.fbq("track", name, params, { eventID: eventId });
    else window.fbq("track", name, params);
  } catch {
    /* tracking must never break the page */
  }
}
