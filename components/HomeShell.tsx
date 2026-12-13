"use client";

import { useCallback, useState } from "react";
import BuilderPreview from "@/components/BuilderPreview";
import FaqFooter from "@/components/FaqFooter";
import HeroFlipbook from "@/components/HeroFlipbook";
import HowItWorksComics from "@/components/HowItWorksComics";
import LikenessMorph from "@/components/LikenessMorph";
import SampleKids from "@/components/SampleKids";
import { SAMPLE_COMICS } from "@/data/sampleComics";
import type { EditionId } from "@/data/sampleComics";

/**
 * Holds the one thing the sections share: which edition is selected.
 * "Make a Book Like This" sets it, then scrolls to the builder.
 */
export default function HomeShell() {
  const [edition, setEditionRaw] = useState<EditionId>("kids");
  // Only editions that are open can be picked; coming-soon ones stay on show but never get selected.
  const setEdition = useCallback((id: EditionId) => {
    if (SAMPLE_COMICS[id]?.available) setEditionRaw(id);
  }, []);

  const goBuilder = useCallback((id?: EditionId) => {
    if (id) setEdition(id);
    requestAnimationFrame(() => {
      document.getElementById("builder")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [setEdition]);

  return (
    <>
      <header className="sticky top-0 z-50 border-b-2 border-black bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3">
          <a href="#top" className="comic-font text-3xl tracking-wide text-yellow-300">
            KidVerse<span className="text-white"> Comics</span>
          </a>
          <nav aria-label="Main" className="hidden items-center gap-6 text-sm font-bold text-slate-300 md:flex">
            <a className="hover:text-white" href="#samples">
              Samples
            </a>
            <a className="hover:text-white" href="#how">
              How it works
            </a>
            <a className="hover:text-white" href="#faq">
              Questions
            </a>
          </nav>
          <button
            type="button"
            onClick={() => goBuilder("kids")}
            className="rounded-lg border-2 border-black bg-yellow-300 px-4 py-2 text-sm font-extrabold text-black shadow-[3px_3px_0_#000] transition active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
          >
            Free preview
          </button>
        </div>
      </header>

      <main>
        <HeroFlipbook edition={edition} onEdition={setEdition} onMakeLikeThis={goBuilder} onPreview={() => goBuilder("kids")} />
        <SampleKids onMakeOne={() => goBuilder("kids")} />
        <LikenessMorph />
        <HowItWorksComics />
        <BuilderPreview edition={edition} onEdition={setEdition} />
      </main>
      <FaqFooter />
    </>
  );
}
