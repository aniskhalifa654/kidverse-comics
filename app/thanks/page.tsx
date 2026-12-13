import type { Metadata } from "next";
import { PROMISES, SITE } from "@/lib/config";

export const metadata: Metadata = { title: "Thank you | KidVerse Comics", robots: { index: false } };

export default function Thanks() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-950 px-5 py-14">
      <div className="max-w-xl text-center">
        <p className="comic-font text-6xl text-yellow-300">Thank you!</p>
        <p className="mt-5 text-lg leading-relaxed text-slate-300">
          Your payment went through. Your comic is being finished now. It will arrive by email within{" "}
          {PROMISES.comicHours} hours. Check your spam folder if you do not see it.
        </p>
        <p className="mt-4 text-slate-300">
          Bought the printed book? It is printed and posted by our print partner after your comic is made. We email you
          the delivery estimate when it goes to print, and the tracking link when it ships.
        </p>
        <p className="mt-4 text-slate-400">
          Questions? Email <a className="font-bold text-white underline" href={`mailto:${SITE.email}`}>{SITE.email}</a>
        </p>
        <a href="/" className="mt-8 inline-block rounded-xl border-2 border-black bg-yellow-300 px-5 py-3 font-extrabold text-black shadow-[4px_4px_0_#000]">
          Back to home
        </a>
      </div>
    </main>
  );
}
