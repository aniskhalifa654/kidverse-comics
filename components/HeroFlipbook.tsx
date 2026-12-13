"use client";

import { AnimatePresence, motion } from "motion/react";
import EditionTabs from "@/components/EditionTabs";
import Flipbook3D from "@/components/Flipbook3D";
import { OLIVER_SAMPLE, SAMPLE_COMICS } from "@/data/sampleComics";
import type { EditionId } from "@/data/sampleComics";
import { FLAGS, PROMISES, SITE } from "@/lib/config";

/**
 * Hero: headline on the left, edition switcher + 3D flipbook on the right.
 * `onMakeLikeThis` scrolls to the builder with this edition already chosen.
 */
export default function HeroFlipbook({
  edition,
  onEdition,
  onMakeLikeThis,
  onPreview,
}: {
  edition: EditionId;
  onEdition: (id: EditionId) => void;
  onMakeLikeThis: (id: EditionId) => void;
  onPreview: () => void;
}) {
  // The Kids book shows Oliver's real comic (an AI-made sample child), made by the same machine that makes orders.
  const comic = edition === "kids" ? OLIVER_SAMPLE : SAMPLE_COMICS[edition];

  // Only real facts. No fake review counts or "sold" numbers.
  const badges = [
    "Free cover preview",
    `Photo deleted within ${PROMISES.photoDeleteDays} days`,
    `Comic by email within ${PROMISES.comicHours} hours`,
    FLAGS.printedOnSale ? "Printed booklet, free US shipping" : `Printed booklet from ${PROMISES.printedShipsFrom} (US only)`,
  ];

  return (
    <section id="top" className="relative overflow-hidden">
      <div aria-hidden className="halftone-light pointer-events-none absolute inset-0 opacity-40" />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-fuchsia-600/30 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 top-40 h-96 w-96 rounded-full bg-sky-500/25 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-16 pt-10 lg:grid-cols-[1fr_1.12fr] lg:pt-16">
        {/* ------------- left: words ------------- */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 80, damping: 16 }}
        >
          <p className="inline-block -rotate-1 rounded-md border-2 border-black bg-pink-500 px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-white shadow-[3px_3px_0_#000]">
            Real comic books, starring your child
          </p>
          <h1 className="comic-font mt-5 text-[2.9rem] leading-[0.98] text-white sm:text-6xl lg:text-7xl">
            Your child is the{" "}
            <span className="inline-block -rotate-2 bg-yellow-300 px-2 text-black shadow-[5px_5px_0_#000]">superhero</span>{" "}
            of their own comic.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-300">
            Send <strong className="text-white">one photo</strong>. We turn your child into the hero of a comic with their
            name, their face and their own adventure. See the cover for free before you decide anything.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onPreview}
              className="comic-font rounded-xl border-2 border-black bg-yellow-300 px-6 py-3.5 text-2xl tracking-wide text-black shadow-[5px_5px_0_#000] transition hover:-translate-y-0.5 hover:shadow-[7px_7px_0_#000] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
            >
              Create Free Cover Preview
            </button>
            <a
              href="#flipbook"
              className="comic-font rounded-xl border-2 border-black bg-white px-6 py-3.5 text-center text-2xl tracking-wide text-black shadow-[5px_5px_0_#000] transition hover:-translate-y-0.5 hover:shadow-[7px_7px_0_#000] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
            >
              Flip Sample Books
            </a>
          </div>

          <ul className="mt-8 flex flex-wrap gap-2" aria-label="What you get">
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

        {/* ------------- right: reader ------------- */}
        <motion.div
          id="flipbook"
          className="scroll-mt-24"
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 70, damping: 16, delay: 0.1 }}
        >
          <EditionTabs value={edition} onChange={onEdition} idPrefix="hero" />
          <p className="mt-3 text-center text-sm text-slate-400">{comic.forWho}</p>

          <div className="mt-6">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={comic.id}
                initial={{ opacity: 0, scale: 0.96, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: -6 }}
                transition={{ duration: 0.22 }}
              >
                <Flipbook3D comic={comic} />
              </motion.div>
            </AnimatePresence>
          </div>

          <p className="mx-auto mt-4 max-w-md text-center text-xs leading-relaxed text-slate-400">
            {edition === "kids"
              ? "Real pages made from one photo of Oliver, an AI-made sample child (not a real customer). In your real comic the hero has your child's face and name."
              : "Sample illustrations. In your real comic the hero has your child's face and name."}
          </p>

          <div className="mt-4 flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => onMakeLikeThis(edition)}
              className="comic-font rounded-xl border-2 border-black bg-pink-500 px-6 py-3 text-2xl tracking-wide text-white shadow-[5px_5px_0_#000] transition hover:-translate-y-0.5 hover:shadow-[7px_7px_0_#000] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
            >
              Make a Book Like This
            </button>
            {!comic.available && (
              <p className="text-center text-sm text-slate-300">
                The {comic.edition} edition is coming soon. Tap the button to join the waitlist at{" "}
                <a className="font-bold text-yellow-300 underline" href={`mailto:${SITE.email}`}>
                  {SITE.email}
                </a>
                .
              </p>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
