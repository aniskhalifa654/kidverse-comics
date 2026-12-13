"use client";

import PrintArrival from "./PrintArrival";
import { useEffect, useMemo, useState } from "react";
import { FLAGS, PAYMENT_LINKS, PRICES, PROMISES, money, priceWithCode } from "@/lib/config";

/**
 * One order's live status: waiting in line, being drawn, the finished (watermarked) preview, or a clear note
 * when it will come by email instead. Used on the order form right after sending, and on /order/ (the page
 * parents can come back to from their email).
 */

type Plan = "heroCard" | "digital" | "printed";
type Status = "waiting" | "queued" | "drawing" | "ready" | "failed" | "slow" | "gone";
type Answer = {
  ok?: boolean;
  status?: string;
  try?: number;
  tries?: number;
  ahead?: number;
  name?: string;
  plan?: string;
  promo?: string;
};

export const ORDER_ID_RE = /^\d{14}-[a-f0-9]{8}$/;
export const VIEW_KEY_RE = /^[a-f0-9]{32}$/;

const FAST_POLL_MS = 6000;
const SLOW_POLL_MS = 30000;
/** No word from the PC at all by then (switched off, busy, game running): say it may take longer. */
const PICKUP_MS = 10 * 60 * 1000;
/** The PC said it is on it, but nothing has changed for this long. */
const STUCK_MS = 12 * 60 * 1000;
/** Stop asking after this (the page can simply be opened again). */
const GIVE_UP_MS = 6 * 60 * 60 * 1000;

export function orderPagePath(id: string, key: string): string {
  return `/order/?id=${encodeURIComponent(id)}&key=${encodeURIComponent(key)}`;
}

function isPlan(p: string | undefined): p is Plan {
  return p === "heroCard" || p === "digital" || p === "printed";
}

export default function OrderStatus({
  orderId,
  viewKey,
  name: nameProp,
  plan: planProp,
  promo: promoProp,
  email,
}: {
  orderId: string;
  viewKey: string;
  name?: string;
  plan?: string;
  promo?: string;
  email?: string;
}) {
  const [status, setStatus] = useState<Status>("waiting");
  const [progress, setProgress] = useState<{ try?: number; tries?: number; ahead?: number }>({});
  const [info, setInfo] = useState<{ name?: string; plan?: string; promo?: string }>({});
  const [waitedSec, setWaitedSec] = useState(0);
  const valid = ORDER_ID_RE.test(orderId) && VIEW_KEY_RE.test(viewKey);

  useEffect(() => {
    if (!valid) {
      setStatus("gone");
      return;
    }
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const started = Date.now();
    let lastChange = started;
    let lastSeen = "";
    let heardFromPc = false;
    const url = `/api/preview?id=${encodeURIComponent(orderId)}&key=${encodeURIComponent(viewKey)}`;
    const clock = setInterval(() => setWaitedSec(Math.floor((Date.now() - started) / 1000)), 1000);

    async function check() {
      if (stopped) return;
      let next: Status | null = null;
      try {
        const res = await fetch(`${url}&t=${Date.now()}`, { cache: "no-store" });
        if (res.ok) {
          const data = (await res.json()) as Answer;
          setInfo((old) => (old.name === data.name && old.plan === data.plan && old.promo === data.promo ? old : { name: data.name, plan: data.plan, promo: data.promo }));
          const st = data.status;
          if (st === "ready" || st === "failed" || st === "drawing" || st === "queued" || st === "waiting") {
            const seen = `${st}|${data.try ?? ""}|${data.ahead ?? ""}`;
            if (seen !== lastSeen) {
              lastSeen = seen;
              lastChange = Date.now();
              setProgress({ try: data.try, tries: data.tries, ahead: data.ahead });
            }
            if (st !== "waiting") heardFromPc = true;
            next = st;
          }
        } else if (res.status === 404) {
          next = "gone"; // wrong link, or the order was deleted after 3 days
        }
      } catch {
        /* network hiccup: just try again */
      }
      if (stopped) return;
      const now = Date.now();
      if (next === null || next === "waiting" || next === "queued" || next === "drawing") {
        const quiet = (!heardFromPc && now - started > PICKUP_MS) || (heardFromPc && now - lastChange > STUCK_MS);
        if (quiet) next = "slow";
      }
      if (next) setStatus(next);
      if (next === "ready" || next === "gone" || now - started > GIVE_UP_MS) {
        clearInterval(clock);
        return;
      }
      timer = setTimeout(check, next === "slow" || next === "failed" ? SLOW_POLL_MS : FAST_POLL_MS);
    }

    timer = setTimeout(check, 1500);
    return () => {
      stopped = true;
      clearInterval(clock);
      if (timer) clearTimeout(timer);
    };
  }, [orderId, viewKey, valid]);

  const heroName = (nameProp || info.name || "").trim() || "your hero";
  const plan = isPlan(planProp) ? planProp : isPlan(info.plan) ? info.plan : undefined;
  const promo = (promoProp ?? info.promo ?? "").toUpperCase();
  const previewSrc = `/api/preview?id=${encodeURIComponent(orderId)}&key=${encodeURIComponent(viewKey)}&img=1`;
  const toYou = email ? (
    <>
      to <span className="underline">{email}</span>
    </>
  ) : (
    "to you"
  );

  const payHref = useMemo(() => {
    if (!plan || (plan === "printed" && !FLAGS.printedOnSale)) return "";
    const link = PAYMENT_LINKS[plan];
    if (!link) return "";
    const q = new URLSearchParams();
    if (email?.trim()) q.set("prefilled_email", email.trim());
    if (promo && plan !== "heroCard") q.set("prefilled_promo_code", promo);
    if (ORDER_ID_RE.test(orderId)) q.set("client_reference_id", orderId);
    return `${link}?${q.toString()}`;
  }, [plan, email, promo, orderId]);

  const busy = status === "waiting" || status === "queued" || status === "drawing";

  if (status === "gone") {
    return (
      <p className="mt-2 font-semibold">
        We could not find this order. The link may be missing a part, or the order is more than {PROMISES.photoDeleteDays} days old. Your preview
        email has everything you need. Questions? Just reply to it.
      </p>
    );
  }

  return (
    <div>
      {busy && (
        <div className="mt-4 flex items-center gap-4 rounded-lg border-2 border-black bg-white p-4 text-black" aria-live="polite">
          <span aria-hidden="true" className="h-10 w-10 flex-none animate-spin rounded-full border-4 border-slate-300 border-t-violet-600" />
          <div>
            <p className="font-extrabold">
              {status === "drawing"
                ? `Drawing ${heroName} now…`
                : status === "queued"
                  ? progress.ahead
                    ? `${heroName} is in line. ${progress.ahead} ${progress.ahead === 1 ? "hero" : "heroes"} ahead.`
                    : `${heroName} is next in line…`
                  : "Getting your hero ready to draw…"}{" "}
              <span className="font-mono text-sm font-bold text-slate-500">
                {Math.floor(waitedSec / 60)}:{String(waitedSec % 60).padStart(2, "0")}
              </span>
            </p>
            {status === "drawing" && progress.try && progress.try > 1 && (
              <p className="mt-1 text-sm font-semibold text-violet-700">
                We drew it again to get the face just right{progress.tries ? ` (round ${progress.try} of ${progress.tries})` : ""}.
              </p>
            )}
            <p className="mt-1 text-sm">Your free preview shows up right here, usually in a few minutes. We also email it {toYou}.</p>
          </div>
        </div>
      )}

      {status === "ready" && (
        <figure className="mt-4">
          <a href={previewSrc} target="_blank" rel="noopener noreferrer" className="block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewSrc}
              alt={`Preview of ${heroName} as a superhero`}
              className="mx-auto max-h-[70vh] w-auto rounded-xl border-[3px] border-black bg-white shadow-[6px_6px_0_#000]"
            />
          </a>
          <figcaption className="mt-2 text-sm font-semibold">This is your free preview (with a watermark). We also sent it {toYou}.</figcaption>
        </figure>
      )}

      {status === "failed" && (
        <p className="mt-3 rounded-lg border-2 border-black bg-white p-4 font-semibold text-black" aria-live="polite">
          We&apos;re giving {heroName}&apos;s hero some extra care so the face is just right. We&apos;ll email the preview {toYou} soon, within{" "}
          {PROMISES.previewHours} hours at most. This page also shows it as soon as it&apos;s ready.
        </p>
      )}

      {status === "slow" && (
        <p className="mt-3 rounded-lg border-2 border-black bg-white p-4 font-semibold text-black" aria-live="polite">
          {heroName}&apos;s preview is taking longer than usual today. We&apos;ll email it {toYou} within {PROMISES.previewHours} hours (check your spam
          folder too). This page keeps checking and shows it as soon as it&apos;s ready.
        </p>
      )}

      {payHref && plan && (
        <div className="mt-5 rounded-lg border-2 border-black bg-white p-4 text-black">
          <p className="font-extrabold">
            {status === "ready" ? (plan === "heroCard" ? "Love it? Get the Hero Card." : "Love it? Get the full comic.") : "Want to pay now? You can, but you don’t have to."}
          </p>
          <p className="mt-1 text-sm">
            {plan === "heroCard" ? "Hero Card" : plan === "printed" ? "Printed Comic" : "Digital Comic"}: {money(plan === "heroCard" ? PRICES.heroCard : priceWithCode(PRICES[plan], promo || null))}. You pay on
            Stripe&apos;s secure page, and promo codes go there too.{" "}
            {status === "ready" ? `It arrives at your email within ${PROMISES.comicHours} hours of payment.` : "Or wait for your free preview and pay then."}
            {plan === "printed" && (
              <>
                {" "}The printed book is posted to the address you give on the payment page. <PrintArrival />
              </>
            )}
          </p>
          <a
            href={payHref}
            target="_blank"
            rel="noopener noreferrer"
            className="comic-font mt-3 inline-block rounded-xl border-2 border-black bg-yellow-300 px-5 py-2.5 text-2xl tracking-wide text-black shadow-[4px_4px_0_#000] transition hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
          >
            Pay for your comic →
          </a>
        </div>
      )}
    </div>
  );
}
