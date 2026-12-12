"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useReducedMotion } from "motion/react";
import ComicArt from "@/components/ComicArt";
import { SAMPLE_COMICS } from "@/data/sampleComics";
import { LIKENESS } from "@/lib/config";

/**
 * "Photo to hero" slider. Left side = the photo, right side = the comic hero.
 * Drag, tap or use the arrow keys. It also plays once by itself when scrolled into view.
 * Until you add real photos (lib/config.ts, LIKENESS) it shows a drawn example.
 */

function PortraitExample() {
  return (
    <svg viewBox="0 0 400 520" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" role="img" aria-label="Example of a child's photo">
      <defs>
        <radialGradient id="pm-bg" cx="50%" cy="38%" r="75%">
          <stop offset="0" stopColor="#e2e8f0" />
          <stop offset="1" stopColor="#64748b" />
        </radialGradient>
        <radialGradient id="pm-skin" cx="42%" cy="35%" r="70%">
          <stop offset="0" stopColor="#f0c08e" />
          <stop offset="1" stopColor="#c98f5c" />
        </radialGradient>
      </defs>
      <rect width="400" height="520" fill="url(#pm-bg)" />
      <ellipse cx="200" cy="520" rx="170" ry="120" fill="#475569" />
      <path d="M70,520 Q80,400 200,390 Q320,400 330,520 Z" fill="#3b82f6" />
      <rect x="176" y="350" width="48" height="50" rx="14" fill="#c98f5c" />
      <ellipse cx="200" cy="268" rx="86" ry="100" fill="url(#pm-skin)" />
      <path d="M112,262 Q104,150 200,146 Q298,150 288,262 Q272,196 200,196 Q128,196 112,262 Z" fill="#3b2417" />
      <ellipse cx="164" cy="272" rx="9" ry="11" fill="#2b1a10" />
      <ellipse cx="236" cy="272" rx="9" ry="11" fill="#2b1a10" />
      <circle cx="167" cy="268" r="3" fill="#fff" />
      <circle cx="239" cy="268" r="3" fill="#fff" />
      <path d="M168,322 Q200,348 232,322" fill="none" stroke="#7c3f1d" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="146" cy="306" rx="14" ry="9" fill="#ef8a7a" opacity="0.4" />
      <ellipse cx="254" cy="306" rx="14" ry="9" fill="#ef8a7a" opacity="0.4" />
      <rect width="400" height="520" fill="#000" opacity="0.08" />
    </svg>
  );
}

export default function LikenessMorph() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.55 });
  const [pos, setPos] = useState(50); // how much of the PHOTO is visible, in percent from the left
  const touched = useRef(false);
  const comic = SAMPLE_COMICS.kids;
  const hasReal = Boolean(LIKENESS.before && LIKENESS.after);

  useEffect(() => {
    if (!inView || reduce) return;
    // photo -> comic -> back to the middle, once.
    setPos(96);
    const ctl = animate(96, [96, 6, 52], {
      duration: 3.4,
      ease: "easeInOut",
      delay: 0.5,
      onUpdate: (v) => {
        if (!touched.current) setPos(v);
      },
    });
    return () => ctl.stop();
  }, [inView, reduce]);

  return (
    <section id="likeness" className="relative border-y-2 border-black bg-gradient-to-b from-slate-950 via-indigo-950 to-slate-950 py-20">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 md:grid-cols-[1fr_1.05fr]">
        <div>
          <p className="inline-block rotate-1 rounded-md border-2 border-black bg-cyan-300 px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-black shadow-[3px_3px_0_#000]">
            Photo to hero
          </p>
          <h2 className="comic-font mt-4 text-5xl leading-none text-white sm:text-6xl">
            One photo.
            <br />
            The same face on <span className="text-yellow-300">every page</span>.
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-slate-300">
            Slide to see a photo turn into a comic hero. We build the hero from your photo, then use that same look from the
            cover to the last page.
          </p>
          <ul className="mt-6 space-y-3 text-slate-200">
            {[
              "You see the cover first, for free.",
              "If the face does not look right, you pay nothing.",
              "Good photo = good hero: one child, face visible, good light.",
            ].map((t) => (
              <li key={t} className="flex gap-3">
                <span aria-hidden className="mt-1 grid h-5 w-5 flex-none place-items-center rounded-full border-2 border-black bg-yellow-300 text-xs font-black text-black">
                  ✓
                </span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mx-auto w-full max-w-md">
          <div
            ref={ref}
            className="relative aspect-[4/5] w-full select-none overflow-hidden rounded-2xl border-[3px] border-black bg-slate-800 shadow-[8px_8px_0_#000]"
          >
            {/* comic (always full, underneath) */}
            {hasReal ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={LIKENESS.after} alt="The comic hero made from the photo (AI-made sample, not a real child)" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
            ) : (
              <ComicArt
                scene="kid-cover"
                palette={comic.palette}
                skin={comic.skin}
                variant={comic.variant}
                style={comic.artStyle}
                alt="Example of the comic hero"
                className="absolute inset-0 h-full w-full"
              />
            )}

            {/* photo (cut by the slider) */}
            <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
              {hasReal ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={LIKENESS.before} alt="The original photo (AI-made sample, not a real child)" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
              ) : (
                <PortraitExample />
              )}
            </div>

            <span className="absolute left-3 top-3 rounded-md border-2 border-black bg-white px-2 py-0.5 text-xs font-extrabold uppercase text-black">
              Photo
            </span>
            <span className="absolute right-3 top-3 rounded-md border-2 border-black bg-yellow-300 px-2 py-0.5 text-xs font-extrabold uppercase text-black">
              Comic hero
            </span>

            {/* handle */}
            <div aria-hidden className="pointer-events-none absolute inset-y-0 w-1 -translate-x-1/2 bg-white shadow-[0_0_0_2px_#000]" style={{ left: `${pos}%` }}>
              <motion.div
                className="absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[3px] border-black bg-yellow-300 text-lg font-black text-black"
                animate={reduce ? undefined : { scale: [1, 1.1, 1] }}
                transition={{ duration: 1.8, repeat: Infinity }}
              >
                ↔
              </motion.div>
            </div>

            {/* the real, accessible control: a range input that covers the picture */}
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={Math.round(pos)}
              aria-label="Slide between the photo and the comic hero"
              onChange={(e) => {
                touched.current = true;
                setPos(Number(e.target.value));
              }}
              onPointerDown={() => {
                touched.current = true;
              }}
              className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
              style={{ touchAction: "pan-y" }}
            />
          </div>
          <p className="mt-4 text-center text-xs text-slate-400">
            {hasReal
              ? LIKENESS.note || "Used with the parent's permission."
              : "Drawn example. Real photos of children are only shown with a parent's written permission."}
          </p>
        </div>
      </div>
    </section>
  );
}
