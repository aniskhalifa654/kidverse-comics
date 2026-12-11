"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent, ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import ComicPageView, { pageLabel } from "@/components/ComicPageView";
import type { SampleComic } from "@/data/sampleComics";

/**
 * A hand-made 3D page-flip reader (no extra library).
 * - Wide screens: a real book spread. The cover opens, pages turn around the spine.
 * - Phones (under 640px): one page at a time, turning like a page in a pad.
 * Tap the right side to go forward, the left side to go back, or swipe, or use the buttons / arrow keys.
 */

const PAGE_RATIO = 8.5 / 11; // US Letter

function Face({ back, children }: { back?: boolean; children: ReactNode }) {
  return (
    <div
      className="absolute inset-0 overflow-hidden bg-white"
      style={{
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
        transform: back ? "rotateY(180deg)" : undefined,
        borderRadius: back ? "10px 0 0 10px" : "0 10px 10px 0",
        boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.25)",
      }}
    >
      {children}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background: back
            ? "linear-gradient(to left, rgba(0,0,0,0.38), rgba(0,0,0,0) 11%)"
            : "linear-gradient(to right, rgba(0,0,0,0.38), rgba(0,0,0,0) 11%)",
        }}
      />
    </div>
  );
}

function NavButtons({
  onPrev,
  onNext,
  canPrev,
  canNext,
  label,
}: {
  onPrev: () => void;
  onNext: () => void;
  canPrev: boolean;
  canNext: boolean;
  label: string;
}) {
  const btn =
    "grid h-11 w-11 place-items-center rounded-full border-2 border-black bg-yellow-300 text-xl font-black text-black shadow-[3px_3px_0_#000] transition active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:cursor-not-allowed disabled:opacity-40";
  return (
    <div className="mt-5 flex items-center justify-center gap-4">
      <button type="button" className={btn} onClick={onPrev} disabled={!canPrev} aria-label="Previous page">
        <span aria-hidden>‹</span>
      </button>
      <p className="min-w-[10.5rem] text-center text-sm font-bold text-slate-200" aria-live="polite">
        {label}
      </p>
      <button type="button" className={btn} onClick={onNext} disabled={!canNext} aria-label="Next page">
        <span aria-hidden>›</span>
      </button>
    </div>
  );
}

export default function Flipbook3D({ comic }: { comic: SampleComic }) {
  const reduce = useReducedMotion();
  const n = comic.pages.length;
  const sheets = Math.ceil(n / 2);

  const [spread, setSpread] = useState(0); // 0 = closed (cover). sheets = back cover.
  const [single, setSingle] = useState(0); // phone: current page index
  const [moving, setMoving] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const down = useRef<{ x: number; y: number } | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 62, damping: 15, mass: 0.9 };

  function markMoving(i: number) {
    setMoving(i);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMoving(null), 950);
  }

  function stepSpread(dir: 1 | -1) {
    const next = Math.min(sheets, Math.max(0, spread + dir));
    if (next === spread) return;
    markMoving(dir === 1 ? spread : spread - 1);
    setSpread(next);
  }

  function stepSingle(dir: 1 | -1) {
    const next = Math.min(n - 1, Math.max(0, single + dir));
    if (next === single) return;
    markMoving(dir === 1 ? single : single - 1);
    setSingle(next);
  }

  function pointerUp(e: PointerEvent<HTMLDivElement>, mode: "spread" | "single") {
    const d = down.current;
    down.current = null;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    const step = mode === "spread" ? stepSpread : stepSingle;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      step(dx < 0 ? 1 : -1);
      return;
    }
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
      const rect = e.currentTarget.getBoundingClientRect();
      const rel = (e.clientX - rect.left) / rect.width;
      if (mode === "spread") {
        if (spread === 0) step(1);
        else if (spread === sheets) step(-1);
        else step(rel > 0.5 ? 1 : -1);
      } else {
        step(rel > 0.5 ? 1 : -1);
      }
    }
  }

  function keyDown(e: KeyboardEvent<HTMLDivElement>, mode: "spread" | "single") {
    const step = mode === "spread" ? stepSpread : stepSingle;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    }
  }

  const leftIdx = spread > 0 ? 2 * spread - 1 : null;
  const rightIdx = spread < sheets ? 2 * spread : null;
  const spreadLabel = [leftIdx, rightIdx]
    .filter((v): v is number => v !== null && v < n)
    .map((i) => pageLabel(comic, i))
    .join("  +  ");

  const bookX = spread === 0 ? "-25%" : spread === sheets ? "25%" : "0%";

  return (
    <div>
      {/* ---------- wide screens: open book ---------- */}
      <div className="hidden sm:block">
        <div
          role="group"
          aria-roledescription="book"
          aria-label={`${comic.title}. Use the arrow keys, swipe, or the buttons to turn pages.`}
          tabIndex={0}
          className="relative mx-auto w-full cursor-pointer select-none rounded-xl"
          style={{ aspectRatio: `${PAGE_RATIO * 2} / 1`, perspective: 2600, touchAction: "pan-y" }}
          onPointerDown={(e) => {
            down.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerUp={(e) => pointerUp(e, "spread")}
          onKeyDown={(e) => keyDown(e, "spread")}
        >
          <motion.div
            className="absolute inset-0"
            style={{ transformStyle: "preserve-3d" }}
            initial={false}
            animate={{ x: bookX }}
            transition={spring}
          >
            <div
              aria-hidden
              className="absolute -bottom-4 left-[3%] right-[3%] h-8 rounded-[50%] bg-black/60 blur-xl"
            />
            {Array.from({ length: sheets }).map((_, i) => {
              const flipped = i < spread;
              const z = moving === i ? 60 : flipped ? i + 1 : sheets - i;
              const front = comic.pages[2 * i];
              const backPage = comic.pages[2 * i + 1];
              return (
                <motion.div
                  key={i}
                  className="absolute left-1/2 top-0 h-full w-1/2"
                  style={{ transformOrigin: "left center", transformStyle: "preserve-3d", zIndex: z }}
                  initial={false}
                  animate={{ rotateY: flipped ? -180 : 0, z: flipped ? i * 0.4 : (sheets - i) * 0.4 }}
                  transition={spring}
                >
                  <Face>
                    <ComicPageView comic={comic} page={front} index={2 * i} />
                  </Face>
                  <Face back>
                    {backPage ? (
                      <ComicPageView comic={comic} page={backPage} index={2 * i + 1} />
                    ) : (
                      <div className="h-full w-full bg-amber-100" />
                    )}
                  </Face>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
        <NavButtons
          onPrev={() => stepSpread(-1)}
          onNext={() => stepSpread(1)}
          canPrev={spread > 0}
          canNext={spread < sheets}
          label={spread === 0 ? "Cover" : spreadLabel}
        />
      </div>

      {/* ---------- phones: one page at a time ---------- */}
      <div className="sm:hidden">
        <div
          role="group"
          aria-roledescription="book"
          aria-label={`${comic.title}. Swipe or use the buttons to turn pages.`}
          tabIndex={0}
          className="relative mx-auto w-full max-w-[330px] cursor-pointer select-none"
          style={{ aspectRatio: `${PAGE_RATIO} / 1`, perspective: 1500, touchAction: "pan-y" }}
          onPointerDown={(e) => {
            down.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerUp={(e) => pointerUp(e, "single")}
          onKeyDown={(e) => keyDown(e, "single")}
        >
          <div aria-hidden className="absolute -bottom-3 left-[6%] right-[6%] h-6 rounded-[50%] bg-black/60 blur-lg" />
          {comic.pages.map((p, i) => {
            const gone = i < single;
            const z = moving === i ? 100 : gone ? 0 : n - i;
            return (
              <motion.div
                key={i}
                aria-hidden={i !== single}
                className="absolute inset-0"
                style={{ transformOrigin: "left center", zIndex: z, pointerEvents: "none" }}
                initial={false}
                animate={gone ? { rotateY: -112, opacity: 0 } : { rotateY: 0, opacity: 1 }}
                transition={spring}
              >
                <div className="h-full w-full overflow-hidden rounded-lg border border-black/40 shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
                  <ComicPageView comic={comic} page={p} index={i} />
                </div>
              </motion.div>
            );
          })}
        </div>
        <NavButtons
          onPrev={() => stepSingle(-1)}
          onNext={() => stepSingle(1)}
          canPrev={single > 0}
          canNext={single < n - 1}
          label={`${pageLabel(comic, single)}  ·  ${single + 1} of ${n}`}
        />
      </div>
    </div>
  );
}
