"use client";

import { motion } from "motion/react";
import Flipbook3D from "@/components/Flipbook3D";
import { ETHAN_SAMPLE } from "@/data/sampleComics";
import { PRICES, PROMISES, money } from "@/lib/config";

/**
 * Hero: one clear offer on the left, a real sample book you can flip on the right.
 * Only the Kids comic is sold, so nothing here talks about other editions.
 */
export default function HeroFlipbook({ onPreview }: { onPreview: () => void }) {
  // Only real facts. No fake review counts or "sold" numbers.
  const badges = [
    "No card needed to start",
    "Pay only if you love the cover",
    `Photo deleted within ${PROMISES.photoDeleteDays} days`,
  ];

  return (
    <section id="top" className="relative overflow-hidden">
      <div aria-hidden className="halftone-light pointer-events-none absolute inset-0 opacity-40" />
      <div aria-hidden className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-fuchsia-600/30 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -right-24 top-40 h-96 w-96 rounded-full bg-sky-500/25 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-8 lg:grid-cols-[1fr_1fr] lg:gap-12 lg:pt-14">
        {/* ------------- left: words ------------- */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 80, damping: 16 }}
        >
          <p className="inline-block -rotate-1 rounded-md border-2 border-black bg-pink-500 px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-white shadow-[3px_3px_0_#000]">
            Personalized superhero comic book for kids, ages 3 to 16
          </p>
          <h1 className="comic-font mt-5 text-[2.9rem] leading-[0.98] text-white sm:text-6xl lg:text-7xl">
            Your child is the{" "}
            <span className="inline-block -rotate-2 bg-yellow-300 px-2 text-black shadow-[5px_5px_0_#000]">superhero</span>{" "}
            of their own comic book.
          </h1>
          {/* the proof right away: one photo becomes the hero */}
          <div className="mt-6 flex items-center justify-center gap-3 lg:hidden" aria-label="One photo becomes a comic hero (AI-made sample child Oliver)">
            <figure className="w-[38%] max-w-[170px] -rotate-3 rounded-lg border-2 border-black bg-white p-1 shadow-[4px_4px_0_#000]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/samples/oliver/photo.webp" alt="Photo of Oliver, an AI-made sample child" className="aspect-[4/5] w-full rounded object-cover" />
              <figcaption className="mt-1 text-center text-[0.65rem] font-extrabold uppercase text-black">The photo</figcaption>
            </figure>
            <span aria-hidden className="comic-font text-4xl text-yellow-300">→</span>
            <figure className="w-[38%] max-w-[170px] rotate-3 rounded-lg border-2 border-black bg-white p-1 shadow-[4px_4px_0_#000]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/preview/oliver-hero.webp" alt="Oliver drawn as a comic superhero" className="aspect-[4/5] w-full rounded object-cover object-top" />
              <figcaption className="mt-1 text-center text-[0.65rem] font-extrabold uppercase text-black">The hero</figcaption>
            </figure>
          </div>
          <p className="mt-2 text-center text-[0.68rem] text-slate-500 lg:hidden">Oliver is an AI-made sample child, not a real customer.</p>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-300">
            Send <strong className="text-white">one photo</strong>. We draw your child as the superhero of a 7-page comic, with
            their own face and name. See the cover <strong className="text-white">free</strong>, and pay only if you love it.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={onPreview}
              data-main-cta
              className="comic-font rounded-xl border-2 border-black bg-yellow-300 px-7 py-4 text-2xl tracking-wide text-black shadow-[5px_5px_0_#000] transition hover:-translate-y-0.5 hover:shadow-[7px_7px_0_#000] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
            >
              Get my free cover preview
            </button>
            <a
              href="#samples"
              className="rounded-xl px-4 py-3 text-center text-base font-extrabold text-white underline decoration-yellow-300 decoration-2 underline-offset-4 hover:text-yellow-300"
            >
              See a real sample book ↓
            </a>
          </div>
          <p className="mt-3 text-sm text-slate-400">
            The full comic is {money(PRICES.digital)} as a PDF, and you only pay after you see your free preview.
          </p>

          <ul className="mt-7 flex flex-wrap gap-2" aria-label="Our promises">
            {badges.map((b) => (
              <li
                key={b}
                className="flex items-center gap-1.5 rounded-full border border-slate-600 bg-slate-900/80 px-3 py-1.5 text-[0.82rem] font-semibold text-slate-200"
              >
                <span aria-hidden className="grid h-4 w-4 place-items-center rounded-full bg-emerald-400 text-[0.65rem] font-black text-black">
                  ✓
                </span>
                {b}
              </li>
            ))}
          </ul>
        </motion.div>

        {/* ------------- right: a real sample book ------------- */}
        <motion.div
          id="flipbook"
          className="scroll-mt-24"
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 70, damping: 16, delay: 0.1 }}
        >
          <div className="mb-4 hidden items-center justify-center gap-3 lg:flex" aria-label="Ethan's photo became the hero of this comic">
            <figure className="w-24 -rotate-3 rounded-md border-2 border-black bg-white p-1 shadow-[3px_3px_0_#000]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/samples/ethan/photo.webp" alt="Photo of Ethan, an AI-made sample child" className="aspect-[4/5] w-full rounded-sm object-cover" />
              <figcaption className="mt-0.5 text-center text-[0.6rem] font-extrabold uppercase text-black">One photo</figcaption>
            </figure>
            <span aria-hidden className="comic-font text-3xl text-yellow-300">→</span>
            <figure className="w-24 rotate-3 rounded-md border-2 border-black bg-white p-1 shadow-[3px_3px_0_#000]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/samples/ethan/hero.webp" alt="Ethan drawn as a comic superhero" className="aspect-[4/5] w-full rounded-sm object-cover object-top" />
              <figcaption className="mt-0.5 text-center text-[0.6rem] font-extrabold uppercase text-black">The hero</figcaption>
            </figure>
            <span aria-hidden className="comic-font text-3xl text-yellow-300">→</span>
            <p className="comic-font w-28 text-xl leading-tight text-white">This whole comic ↓</p>
          </div>
          <p className="text-center text-xs font-extrabold uppercase tracking-widest text-yellow-300">Flip a real sample comic: every page</p>
          <div className="mt-4">
            <Flipbook3D comic={ETHAN_SAMPLE} />
          </div>
          <p className="mx-auto mt-4 max-w-md text-center text-xs leading-relaxed text-slate-400">
            The real pages of Ethan&apos;s comic, in order, made from one photo. Ethan is an AI-made sample child, not a real
            customer. The message page is left out because a real one holds a family&apos;s private note.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
