"use client";

import { useEffect, useState } from "react";
import type { Review } from "@/lib/reviews";

/**
 * Reviews from real families. Reads /api/reviews (only reviews a real parent sent AND Anis chose to show).
 * With none yet, it says so plainly and invites the first families. Nothing here is ever made up.
 */

function Stars({ n }: { n: number }) {
  return (
    <p className="text-xl leading-none tracking-wider text-amber-500" role="img" aria-label={`${n} out of 5 stars`}>
      {"★".repeat(n)}
      <span className="text-black/20">{"★".repeat(5 - n)}</span>
    </p>
  );
}

function monthYear(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

export default function Reviews({ onStart }: { onStart: () => void }) {
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [all, setAll] = useState(false);

  useEffect(() => {
    let live = true;
    fetch("/api/reviews")
      .then((r) => (r.ok ? r.json() : { reviews: [] }))
      .then((d: { reviews?: Review[] }) => live && setReviews(Array.isArray(d.reviews) ? d.reviews : []))
      .catch(() => live && setReviews([]));
    return () => {
      live = false;
    };
  }, []);

  const list = reviews ?? [];
  const shown = all ? list : list.slice(0, 6);

  return (
    <section id="reviews" className="relative scroll-mt-16 bg-slate-950 py-16 sm:py-20">
      <div className="relative mx-auto max-w-5xl px-5">
        <div className="text-center">
          <p className="inline-block -rotate-1 rounded-md border-2 border-black bg-emerald-300 px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-black shadow-[3px_3px_0_#000]">
            Reviews
          </p>
          <h2 className="comic-font mt-4 text-4xl text-white sm:text-6xl">From real families</h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-300">
            Every review here was sent by a parent who ordered. We never write them ourselves.
          </p>
        </div>

        {reviews !== null && list.length === 0 && (
          <div className="mx-auto mt-10 max-w-2xl rounded-2xl border-[3px] border-black bg-yellow-300 p-6 text-center text-black shadow-[7px_7px_0_#000] sm:p-8">
            <p className="comic-font text-3xl tracking-wide sm:text-4xl">Be one of our first families</p>
            <p className="mx-auto mt-3 max-w-lg font-semibold text-black/80">
              KidVerse Comics opened in December 2026, so there are no reviews to show yet. You can still see exactly what you
              get before paying: your child&apos;s cover preview is free, and you only pay if you love it.
            </p>
            <button
              type="button"
              onClick={onStart}
              className="comic-font mt-5 rounded-xl border-2 border-black bg-pink-500 px-6 py-3 text-xl tracking-wide text-white shadow-[4px_4px_0_#000] transition hover:-translate-y-0.5 active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
            >
              Get my free preview
            </button>
          </div>
        )}

        {list.length > 0 && (
          <>
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((r) => (
                <li key={r.id} className="flex flex-col rounded-2xl border-[3px] border-black bg-yellow-50 p-5 text-black shadow-[5px_5px_0_#000]">
                  <Stars n={r.stars} />
                  <p className="mt-3 flex-1 whitespace-pre-line text-[0.97rem] leading-relaxed">{r.text}</p>
                  <p className="mt-4 text-sm font-extrabold">
                    {r.name}
                    {r.place ? <span className="font-semibold text-black/60">, {r.place}</span> : null}
                  </p>
                  <p className="text-xs font-semibold text-black/50">
                    {[r.age ? `Comic for a ${r.age}-year-old` : "", monthYear(r.at)].filter(Boolean).join(" · ")}
                  </p>
                </li>
              ))}
            </ul>
            {list.length > 6 && !all && (
              <div className="mt-6 text-center">
                <button type="button" onClick={() => setAll(true)} className="font-bold text-white underline">
                  Show all {list.length} reviews
                </button>
              </div>
            )}
          </>
        )}

        {reviews !== null && (
          <p className="mt-8 text-center text-sm text-slate-400">
            Already got your comic?{" "}
            <a href="/review/" className="font-bold text-white underline">
              Leave a review
            </a>
          </p>
        )}
      </div>
    </section>
  );
}
