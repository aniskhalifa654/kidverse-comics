"use client";

import { motion } from "motion/react";
import { EDITION_ORDER, SAMPLE_COMICS } from "@/data/sampleComics";
import type { EditionId } from "@/data/sampleComics";

/**
 * The four edition buttons. The yellow highlight slides between them
 * (shared-element animation). Used in the hero and in the builder.
 */
export default function EditionTabs({
  value,
  onChange,
  idPrefix,
}: {
  value: EditionId;
  onChange: (id: EditionId) => void;
  idPrefix: string;
}) {
  return (
    <div role="group" aria-label="Choose an edition" className="grid grid-cols-2 gap-1.5 rounded-2xl border-2 border-black bg-slate-900 p-1.5 sm:grid-cols-4">
      {EDITION_ORDER.map((id) => {
        const c = SAMPLE_COMICS[id];
        const active = id === value;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(id)}
            className="relative isolate rounded-xl px-2 py-2.5 text-center text-sm font-extrabold leading-tight transition-colors sm:text-[0.95rem]"
          >
            {active && (
              <motion.span
                layoutId={`${idPrefix}-pill`}
                className="absolute inset-0 -z-10 rounded-xl border-2 border-black bg-yellow-300 shadow-[2px_2px_0_#000]"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
              />
            )}
            <span className={active ? "text-black" : "text-slate-200"}>{c.edition}</span>
            {!c.available && (
              <span className={`mt-0.5 block text-[0.62rem] font-bold uppercase tracking-wider ${active ? "text-black/70" : "text-slate-400"}`}>
                coming soon
              </span>
            )}
            {c.available && (
              <span className={`mt-0.5 block text-[0.62rem] font-bold uppercase tracking-wider ${active ? "text-black/70" : "text-emerald-300"}`}>
                available now
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
