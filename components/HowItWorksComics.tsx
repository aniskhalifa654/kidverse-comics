"use client";

import { motion, useReducedMotion } from "motion/react";
import { PROMISES } from "@/lib/config";

/**
 * "How it works" in 3 steps, shown with real pictures from Oliver's sample book
 * (an AI-made sample child). Content is visible from the start; the motion is only a small slide.
 */

const STEPS = [
  {
    n: "1",
    title: "Send one photo",
    text: "Pick girl or boy, the age and a story. Add one clear photo of your child.",
    img: "/samples/oliver/photo.webp",
    alt: "One photo of Oliver (AI-made sample child)",
    color: "bg-sky-300",
  },
  {
    n: "2",
    title: "See the cover free",
    text: `Within ${PROMISES.previewHours} hours we email you the cover with your child as the hero. Not happy? You pay nothing.`,
    img: "/samples/oliver/cover.webp",
    alt: "The cover made from that photo",
    color: "bg-pink-300",
  },
  {
    n: "3",
    title: "Get the full comic",
    text: `Love it? Pay in the email, and the full comic arrives as a PDF within ${PROMISES.comicHours} hours. Read it on a tablet or print it.`,
    img: "/samples/oliver/page-3.webp",
    alt: "A story page from the same comic",
    color: "bg-yellow-300",
  },
];

export default function HowItWorksComics() {
  const reduce = useReducedMotion();
  return (
    <section id="how" className="relative scroll-mt-16 bg-slate-950 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-5">
        <div className="text-center">
          <p className="inline-block -rotate-1 rounded-md border-2 border-black bg-orange-400 px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-black shadow-[3px_3px_0_#000]">
            How it works
          </p>
          <h2 className="comic-font mt-4 text-4xl text-white sm:text-6xl">3 steps. You only pay if you love it.</h2>
        </div>

        <ol className="mt-10 grid gap-4 md:grid-cols-3 md:gap-6">
          {STEPS.map((s, i) => (
            <motion.li
              key={s.n}
              initial={reduce ? false : { y: 16 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ type: "spring", stiffness: 180, damping: 18, delay: reduce ? 0 : i * 0.08 }}
              className="flex gap-4 rounded-2xl border-[3px] border-black bg-white p-3 text-black shadow-[5px_5px_0_#000] md:flex-col md:p-4"
            >
              <div className="relative w-28 flex-none sm:w-36 md:w-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.img} alt={s.alt} loading="lazy" className="aspect-[4/5] w-full rounded-lg border-2 border-black bg-slate-200 object-cover object-top" />
                <span className={`comic-font absolute -left-2 -top-2 grid h-10 w-10 place-items-center rounded-full border-2 border-black ${s.color} text-2xl shadow-[2px_2px_0_#000]`}>
                  {s.n}
                </span>
              </div>
              <div className="flex flex-col justify-center">
                <h3 className="comic-font text-2xl tracking-wide sm:text-3xl">{s.title}</h3>
                <p className="mt-1 text-sm font-semibold leading-snug text-slate-700 sm:text-base">{s.text}</p>
              </div>
            </motion.li>
          ))}
        </ol>
        <p className="mt-4 text-center text-xs text-slate-500">Pictures from Oliver&apos;s sample book. Oliver is an AI-made sample child, not a real customer.</p>

        <div className="mx-auto mt-12 grid max-w-4xl items-center gap-8 md:grid-cols-[minmax(0,300px)_1fr]">
          <div className="mx-auto w-full max-w-[300px] overflow-hidden rounded-2xl border-[3px] border-black bg-black shadow-[6px_6px_0_#000]">
            <video
              className="aspect-[9/16] w-full"
              controls
              playsInline
              preload="none"
              poster="/video/how-to-order-poster.jpg"
              aria-label="30-second video: how to order a KidVerse comic"
            >
              <source src="/video/how-to-order.mp4" type="video/mp4" />
              <track kind="captions" src="/video/how-to-order.vtt" srcLang="en" label="English" default />
            </video>
          </div>
          <div className="text-center md:text-left">
            <p className="inline-block -rotate-1 rounded-md border-2 border-black bg-yellow-300 px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-black shadow-[3px_3px_0_#000]">
              Watch: how to order
            </p>
            <h3 className="comic-font mt-3 text-3xl text-white sm:text-4xl">See the whole order in 30 seconds</h3>
            <p className="mt-2 text-slate-300">
              The real order form on this site, step by step: name, age and story, one photo, your free cover by email, then the
              full comic if you love it.
            </p>
            <p className="mt-2 text-xs text-slate-500">The kids in the video are AI-made samples, not real customers.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
