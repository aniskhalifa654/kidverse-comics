"use client";

import { useCallback, useEffect, useState } from "react";
import { SAMPLE_KIDS } from "@/data/sampleKids";
import { PRICES, money } from "@/lib/config";

type Shot = { src: string; alt: string; caption: string };

/**
 * "Sample comics": AI-made sample kids, each shown as
 * photo -> hero -> real book pages (or just the Hero Card). Tap any picture to enlarge it.
 */
export default function SampleKids({ onMakeOne }: { onMakeOne: () => void }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const kid = SAMPLE_KIDS[active];

  const shots: Shot[] = [
    {
      src: kid.photo,
      alt: `AI-made sample photo of ${kid.name}, age ${kid.age} (not a real child)`,
      caption: `1. The photo: ${kid.name}, age ${kid.age} (made with AI, not a real child)`,
    },
    {
      src: kid.hero,
      alt: `${kid.name} as a comic superhero`,
      caption: `2. ${kid.name} as a superhero, drawn from that one photo`,
    },
    ...kid.pages.map((p) => ({
      src: p.src,
      alt: `${kid.title ?? kid.name}, ${p.label}: ${p.caption}`,
      caption: p.caption,
    })),
  ];
  const hasBook = kid.pages.length > 0;

  const close = useCallback(() => setOpen(null), []);
  const step = useCallback(
    (d: number) => setOpen((o) => (o === null ? o : (o + d + shots.length) % shots.length)),
    [shots.length],
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, close, step]);

  const thumb =
    "group relative block w-full overflow-hidden rounded-xl border-2 border-black bg-slate-800 shadow-[4px_4px_0_#000] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#000]";
  const stepLabel =
    "comic-font mb-3 inline-block -rotate-1 rounded-md border-2 border-black bg-yellow-300 px-3 py-0.5 text-xl tracking-wide text-black shadow-[3px_3px_0_#000]";

  return (
    <section id="samples" className="relative border-y-2 border-black bg-slate-900 py-20">
      <div aria-hidden className="halftone-light pointer-events-none absolute inset-0 opacity-20" />
      <div className="relative mx-auto max-w-7xl px-5">
        <div className="text-center">
          <p className="inline-block -rotate-1 rounded-md border-2 border-black bg-pink-500 px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-white shadow-[3px_3px_0_#000]">
            Sample comics
          </p>
          <h2 className="comic-font mt-4 text-4xl text-white sm:text-6xl">See what your child actually gets</h2>
          <p className="mx-auto mt-4 max-w-2xl rounded-lg border-2 border-dashed border-slate-600 px-4 py-2 text-sm text-slate-300">
            The photos of these kids were made with AI, so they are not real children or customers. Everything after the
            photo was made by the same system that makes your child&apos;s comic.
          </p>
        </div>

        <div role="tablist" aria-label="Sample kids" className="mt-8 flex flex-wrap justify-center gap-3">
          {SAMPLE_KIDS.map((k, i) => (
            <button
              key={k.id}
              role="tab"
              type="button"
              aria-selected={i === active}
              onClick={() => setActive(i)}
              className={`comic-font rounded-xl border-2 border-black px-5 py-2 text-2xl tracking-wide shadow-[3px_3px_0_#000] transition ${
                i === active ? "bg-yellow-300 text-black" : "bg-slate-800 text-white hover:bg-slate-700"
              }`}
            >
              {k.name}, age {k.age}
            </button>
          ))}
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-8 lg:grid-cols-[1fr_1fr_2fr]">
          <div>
            <span className={stepLabel}>1. The photo</span>
            <button type="button" className={thumb} onClick={() => setOpen(0)} aria-label={`Enlarge: ${shots[0].alt}`}>
              <img src={shots[0].src} alt={shots[0].alt} loading="lazy" className="aspect-[4/5] w-full object-cover" />
            </button>
            <p className="mt-3 text-sm text-slate-400">One photo from the parent. That is all we need.</p>
          </div>

          <div>
            <span className={stepLabel}>2. Hero profile</span>
            <button type="button" className={thumb} onClick={() => setOpen(1)} aria-label={`Enlarge: ${shots[1].alt}`}>
              <img src={shots[1].src} alt={shots[1].alt} loading="lazy" className="aspect-[4/5] w-full object-cover object-top" />
            </button>
            {hasBook ? (
              <ul className="mt-3 space-y-1 text-sm text-slate-300">
                <li>
                  <strong className="text-white">{kid.heroName}</strong>
                </li>
                {kid.facts.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-slate-400">Same face, same hair, same smile.</p>
            )}
          </div>

          {hasBook ? (
            <div className="col-span-2 lg:col-span-1">
              <span className={stepLabel}>3. Their comic book</span>
              <h3 className="comic-font text-3xl text-white">{kid.title}</h3>
              <p className="text-xs font-bold uppercase tracking-widest text-yellow-300">{kid.tone}</p>
              <p className="mt-2 text-slate-300">{kid.blurb}</p>
              <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {kid.pages.map((p, i) => (
                  <button
                    key={p.src}
                    type="button"
                    className={thumb}
                    onClick={() => setOpen(i + 2)}
                    aria-label={`Enlarge: ${p.label}`}
                  >
                    <img src={p.src} alt={shots[i + 2].alt} loading="lazy" className="aspect-[17/22] w-full bg-white object-cover" />
                    <span className="absolute bottom-2 left-2 rounded border-2 border-black bg-white px-2 text-xs font-extrabold text-black">
                      {p.label}
                    </span>
                  </button>
                ))}
              </div>
              <p className="mt-3 text-sm text-slate-400">Real pages from the book our system made. Tap any page to see it full size.</p>
            </div>
          ) : (
            <div className="col-span-2 lg:col-span-1">
              <span className={stepLabel}>3. Their Hero Card</span>
              <h3 className="comic-font text-3xl text-white">{kid.heroName}</h3>
              <p className="text-xs font-bold uppercase tracking-widest text-yellow-300">{kid.tone}</p>
              <p className="mt-2 text-slate-300">{kid.blurb}</p>
              <ul className="mt-4 space-y-2 text-slate-200">
                {kid.facts.map((f) => (
                  <li key={f} className="flex gap-2">
                    <span aria-hidden className="text-yellow-300">★</span>
                    {f}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-slate-400">
                Hero Card on its own: <strong className="text-white">{money(PRICES.heroCard)}</strong>. Tap the pictures to see them full size.
              </p>
            </div>
          )}
        </div>

        <div className="mt-12 text-center">
          <button
            type="button"
            onClick={onMakeOne}
            data-main-cta
            className="comic-font rounded-xl border-2 border-black bg-yellow-300 px-6 py-3.5 text-2xl tracking-wide text-black shadow-[5px_5px_0_#000] transition hover:-translate-y-0.5 hover:shadow-[7px_7px_0_#000] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
          >
            Make one starring your child →
          </button>
        </div>
      </div>

      {open !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={shots[open].caption}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/90 p-4"
          onClick={close}
        >
          <div className="relative flex max-h-full w-full max-w-3xl flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <img
              src={shots[open].src}
              alt={shots[open].alt}
              className="max-h-[80vh] w-auto rounded-lg border-2 border-black object-contain shadow-[6px_6px_0_#000]"
            />
            <p className="mt-3 text-center text-sm text-slate-200">{shots[open].caption}</p>
            <div className="mt-3 flex gap-3">
              <button type="button" onClick={() => step(-1)} className="rounded-lg border-2 border-black bg-white px-4 py-2 font-extrabold text-black shadow-[3px_3px_0_#000]">
                ← Prev
              </button>
              <button type="button" onClick={close} className="rounded-lg border-2 border-black bg-yellow-300 px-4 py-2 font-extrabold text-black shadow-[3px_3px_0_#000]">
                Close
              </button>
              <button type="button" onClick={() => step(1)} className="rounded-lg border-2 border-black bg-white px-4 py-2 font-extrabold text-black shadow-[3px_3px_0_#000]">
                Next →
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
