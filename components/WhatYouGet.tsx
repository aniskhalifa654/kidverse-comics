"use client";

import { motion, useReducedMotion } from "motion/react";
import { FLAGS, PRICES, PROMISES, money } from "@/lib/config";

/**
 * "What's inside" + "What it costs" in one place, so a parent never has to hunt for the price.
 * The page pictures are Ethan's real book (an AI-made sample child). The message page is drawn here
 * as an example, because a real one holds a parent's private note.
 */

const E = "/samples/ethan";

type Inside = { src?: string; label: string; text: string };

const INSIDE: Inside[] = [
  { src: `${E}/cover.webp`, label: "The cover", text: "Your child's name and their hero on the front." },
  { label: "Your message", text: "A page with your own note to them, or a short \"You are our hero\" note." },
  { src: `${E}/page-1.webp`, label: "3 story pages", text: "Full comic pages, with a story written for their age." },
  { src: `${E}/the-end.webp`, label: "The End", text: "A big finish starring your child." },
  { src: `${E}/hero-zone.webp`, label: "Hero Zone", text: "A puzzle and activity page made for their age." },
];

function MessagePage() {
  return (
    <div className="flex aspect-[17/22] w-full flex-col items-center justify-center gap-2 bg-amber-50 p-3 text-center text-black">
      <span className="comic-font text-lg leading-none text-pink-600 sm:text-xl">A note for you</span>
      <span className="text-[0.62rem] font-bold leading-snug sm:text-xs">
        &ldquo;You are our hero, Leo. Keep being brave!&rdquo;
      </span>
      <span className="text-[0.55rem] font-semibold text-slate-500 sm:text-[0.65rem]">Love, Mom and Dad</span>
      <span className="mt-1 rounded bg-black px-1.5 py-0.5 text-[0.5rem] font-extrabold uppercase tracking-wider text-white">Example</span>
    </div>
  );
}

export default function WhatYouGet({ onStart }: { onStart: () => void }) {
  const reduce = useReducedMotion();

  const plans = [
    {
      id: "digital",
      name: "Full Digital Comic",
      price: PRICES.digital,
      tag: "The full story",
      points: [
        "Every page above, as a PDF",
        `In your email within ${PROMISES.comicHours} hours of paying`,
        "Read it on a tablet or print it at home",
      ],
      main: true,
    },
    {
      id: "heroCard",
      name: "Hero Card only",
      price: PRICES.heroCard,
      tag: "Just the picture",
      points: ["Your child as a superhero, as a picture file (PNG)", "Great as a phone wallpaper or a print", "No story pages"],
      main: false,
    },
  ];

  return (
    <section id="inside" className="relative scroll-mt-16 border-y-2 border-black bg-slate-900 py-20">
      <div aria-hidden className="halftone-light pointer-events-none absolute inset-0 opacity-20" />
      <div className="relative mx-auto max-w-6xl px-5">
        <div className="text-center">
          <p className="inline-block rotate-1 rounded-md border-2 border-black bg-sky-300 px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-black shadow-[3px_3px_0_#000]">
            What&apos;s inside
          </p>
          <h2 className="comic-font mt-4 text-5xl text-white sm:text-6xl">Every comic comes with</h2>
        </div>

        <ol className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {INSIDE.map((p, i) => (
            <motion.li
              key={p.label}
              initial={reduce ? false : { opacity: 0, y: 24, rotate: i % 2 ? 2 : -2 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ type: "spring", stiffness: 160, damping: 18, delay: reduce ? 0 : i * 0.08 }}
              className="flex flex-col"
            >
              <div className="overflow-hidden rounded-lg border-2 border-black bg-white shadow-[4px_4px_0_#000]">
                {p.src ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.src} alt={`${p.label}, from Ethan's sample book`} loading="lazy" className="aspect-[17/22] w-full object-cover" />
                ) : (
                  <MessagePage />
                )}
              </div>
              <p className="comic-font mt-3 text-2xl tracking-wide text-yellow-300">{p.label}</p>
              <p className="text-sm leading-snug text-slate-300">{p.text}</p>
            </motion.li>
          ))}
        </ol>
        <p className="mt-6 text-center text-xs text-slate-500">
          Pages from Ethan&apos;s sample book. Ethan is an AI-made sample child, not a real customer.
        </p>

        {/* ---------------- price ---------------- */}
        <div id="pricing" className="mt-16 scroll-mt-20 text-center">
          <h3 className="comic-font text-5xl text-white sm:text-6xl">Simple price. Free preview first.</h3>
          <p className="mx-auto mt-3 max-w-xl text-slate-300">
            Every order starts with a free cover preview. You see your child as the hero, then decide. No card until then.
          </p>
        </div>

        <div className="mx-auto mt-8 grid max-w-3xl gap-5 md:grid-cols-2">
          {plans.map((p) => (
            <div
              key={p.id}
              className={`relative flex flex-col rounded-2xl border-[3px] border-black p-6 shadow-[6px_6px_0_#000] ${
                p.main ? "bg-yellow-300 text-black" : "bg-slate-800 text-white"
              }`}
            >
              <p className={`text-xs font-extrabold uppercase tracking-widest ${p.main ? "text-black/70" : "text-slate-400"}`}>{p.tag}</p>
              <p className="comic-font mt-1 text-3xl tracking-wide">{p.name}</p>
              <p className="comic-font mt-2 text-6xl leading-none">{money(p.price)}</p>
              <p className={`mt-1 text-xs font-semibold ${p.main ? "text-black/70" : "text-slate-400"}`}>One payment. No subscription.</p>
              <ul className="mt-4 flex-1 space-y-2 text-sm font-semibold">
                {p.points.map((pt) => (
                  <li key={pt} className="flex gap-2">
                    <span aria-hidden className={p.main ? "text-black" : "text-yellow-300"}>
                      ★
                    </span>
                    {pt}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={onStart}
            className="comic-font rounded-xl border-2 border-black bg-pink-500 px-7 py-3.5 text-2xl tracking-wide text-white shadow-[5px_5px_0_#000] transition hover:-translate-y-0.5 hover:shadow-[7px_7px_0_#000] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
          >
            Start with the free preview
          </button>
          <p className="mt-3 text-sm text-slate-400">
            Secure payment on Stripe. We never see your card.
            {!FLAGS.printedOnSale && ` Printed booklets open in ${PROMISES.printedShipsFrom}.`}
          </p>
        </div>
      </div>
    </section>
  );
}
