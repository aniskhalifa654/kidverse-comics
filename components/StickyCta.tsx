"use client";

import { useEffect, useState } from "react";

/**
 * Phones only: a slim bar at the bottom with the one action that matters.
 * Hidden at the top of the page (the hero has its own button) and while the order form is on screen.
 */
export default function StickyCta({ onStart }: { onStart: () => void }) {
  const [pastHero, setPastHero] = useState(false);
  const [formOnScreen, setFormOnScreen] = useState(false);

  useEffect(() => {
    const top = document.getElementById("top");
    const builder = document.getElementById("builder");
    const faq = document.getElementById("faq");
    const obs: IntersectionObserver[] = [];
    if (top) {
      const o = new IntersectionObserver(([e]) => setPastHero(!e.isIntersecting), { threshold: 0 });
      o.observe(top);
      obs.push(o);
    }
    const seen = new Map<Element, boolean>();
    const o2 = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => seen.set(e.target, e.isIntersecting));
        setFormOnScreen([...seen.values()].some(Boolean));
      },
      { threshold: 0 },
    );
    [builder, faq, ...Array.from(document.querySelectorAll("[data-main-cta]"))].forEach((el) => el && o2.observe(el));
    obs.push(o2);
    return () => obs.forEach((o) => o.disconnect());
  }, []);

  const show = pastHero && !formOnScreen;

  return (
    <div
      aria-hidden={!show}
      className={`fixed inset-x-0 bottom-0 z-40 border-t-2 border-black bg-slate-950/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur transition-transform duration-300 md:hidden ${
        show ? "translate-y-0" : "pointer-events-none translate-y-full"
      }`}
    >
      <button
        type="button"
        tabIndex={show ? 0 : -1}
        onClick={onStart}
        className="comic-font w-full rounded-xl border-2 border-black bg-yellow-300 py-3 text-2xl tracking-wide text-black shadow-[3px_3px_0_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
      >
        Get my free cover preview
      </button>
      <p className="mt-1 text-center text-[0.7rem] font-semibold text-slate-400">No card needed. Pay only if you love it.</p>
    </div>
  );
}
