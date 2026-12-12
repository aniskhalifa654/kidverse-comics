"use client";

import { useEffect, useState } from "react";
import OrderStatus, { ORDER_ID_RE, VIEW_KEY_RE } from "@/components/OrderStatus";
import { SITE } from "@/lib/config";

/** /order/?id=...&key=... : the page a parent can come back to (from the email, a bookmark or another device). */
export default function OrderPage() {
  const [ids, setIds] = useState<{ id: string; key: string } | null>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    setIds({ id: q.get("id") ?? "", key: q.get("key") ?? "" });
  }, []);

  const ok = ids && ORDER_ID_RE.test(ids.id) && VIEW_KEY_RE.test(ids.key);

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-10">
      <div className="mx-auto max-w-2xl">
        <a href="/" className="comic-font text-3xl tracking-wide text-yellow-300">
          KidVerse Comics
        </a>
        <div className="mt-6 rounded-xl border-[3px] border-black bg-emerald-300 p-5 text-black">
          <p className="comic-font text-3xl">Your hero</p>
          {ids === null ? (
            <p className="mt-2 font-semibold">Loading your order…</p>
          ) : ok ? (
            <>
              <OrderStatus orderId={ids.id} viewKey={ids.key} />
              <p className="mt-5 text-sm font-semibold">
                Tip: bookmark this page, or use the link in your email, to come back here any time in the next 3 days.
              </p>
            </>
          ) : (
            <p className="mt-2 font-semibold">
              This link is missing a part. Please open the link in your KidVerse email again. Questions? Email{" "}
              <a className="underline" href={`mailto:${SITE.email}`}>
                {SITE.email}
              </a>
              .
            </p>
          )}
        </div>
        <p className="mt-6 text-sm text-slate-400">
          Only the watermarked cartoon preview is shown here, never your photo.{" "}
          <a className="underline" href="/privacy/">
            Privacy
          </a>
        </p>
      </div>
    </main>
  );
}
