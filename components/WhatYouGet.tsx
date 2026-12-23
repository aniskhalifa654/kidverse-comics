import { PRICES, PROMISES, money } from "@/lib/config";

/**
 * What the comic holds and what it costs, in one card, so a parent never hunts for the price.
 * Page list matches the PDF the PC makes (7 letter-size pages).
 */

const INSIDE = [
  "A cover with your child's name and their hero",
  "A page with your own message to them",
  "3 full comic pages (12 panels), with a story written for their age",
  "The End page, starring your child",
  "A Hero Zone puzzle page made for their age",
];

export default function WhatYouGet({ onStart }: { onStart: () => void }) {
  return (
    <section id="pricing" className="relative scroll-mt-16 border-y-2 border-black bg-slate-900 py-16 sm:py-20">
      <div aria-hidden className="halftone-light pointer-events-none absolute inset-0 opacity-20" />
      <div className="relative mx-auto max-w-5xl px-5">
        <div className="text-center">
          <p className="inline-block rotate-1 rounded-md border-2 border-black bg-sky-300 px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-black shadow-[3px_3px_0_#000]">
            What you get
          </p>
          <h2 className="comic-font mt-4 text-4xl text-white sm:text-6xl">One price. Free preview first.</h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-300">A gift they can read on a tablet or print at home, and keep.</p>
        </div>

        <div className="mt-10 grid items-stretch gap-6 md:grid-cols-[1.4fr_1fr]">
          <div className="relative flex flex-col rounded-2xl border-[3px] border-black bg-yellow-300 p-6 text-black shadow-[7px_7px_0_#000] sm:p-8">
            <p className="text-xs font-extrabold uppercase tracking-widest text-black/70">Their own comic book</p>
            <div className="mt-1 flex flex-wrap items-end gap-x-4 gap-y-1">
              <p className="comic-font text-4xl tracking-wide">7-page Digital Comic</p>
              <p className="comic-font text-6xl leading-none">{money(PRICES.digital)}</p>
            </div>
            <p className="mt-1 text-sm font-semibold text-black/75">One payment, no subscription. PDF by email within {PROMISES.comicHours} hours of paying.</p>
            <ul className="mt-5 grid gap-2 text-[0.95rem] font-semibold">
              {INSIDE.map((t) => (
                <li key={t} className="flex gap-2">
                  <span aria-hidden className="mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full bg-black text-[0.7rem] font-black text-yellow-300">
                    ✓
                  </span>
                  {t}
                </li>
              ))}
            </ul>
            <p className="mt-5 rounded-lg border-2 border-black bg-white/70 px-3 py-2 text-sm font-semibold">
              Letter size, so you can print it at home. If the finished comic is not what your preview showed, email us within 14 days
              and we fix it or refund you.
            </p>
          </div>

          <div className="flex flex-col rounded-2xl border-[3px] border-black bg-slate-800 p-6 text-white shadow-[7px_7px_0_#000]">
            <p className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Just the picture</p>
            <p className="comic-font mt-1 text-3xl tracking-wide">Hero Card</p>
            <p className="comic-font mt-1 text-5xl leading-none text-yellow-300">{money(PRICES.heroCard)}</p>
            <p className="mt-3 text-sm text-slate-300">
              Your child drawn as a superhero, as a picture file (PNG). Great as a phone wallpaper or a print. No story pages.
            </p>
            <p className="mt-3 text-sm text-slate-400">You can pick this instead when your free preview arrives.</p>
          </div>
        </div>

        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={onStart}
            data-main-cta
            className="comic-font rounded-xl border-2 border-black bg-pink-500 px-7 py-3.5 text-2xl tracking-wide text-white shadow-[5px_5px_0_#000] transition hover:-translate-y-0.5 hover:shadow-[7px_7px_0_#000] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
          >
            Start with the free preview
          </button>
          <p className="mt-3 text-sm text-slate-400">No card to start. When you pay, it is on Stripe&apos;s secure page, and we never see your card.</p>
        </div>
      </div>
    </section>
  );
}
