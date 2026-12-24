"use client";

import { useCallback } from "react";
import BuilderPreview from "@/components/BuilderPreview";
import FaqFooter from "@/components/FaqFooter";
import HeroFlipbook from "@/components/HeroFlipbook";
import HowItWorksComics from "@/components/HowItWorksComics";
import Reviews from "@/components/Reviews";
import SampleKids from "@/components/SampleKids";
import StickyCta from "@/components/StickyCta";
import WhatYouGet from "@/components/WhatYouGet";

/**
 * The homepage. One product (the Kids comic), one action (the free cover preview).
 * Every button scrolls to the order form.
 */
export default function HomeShell() {
  const goBuilder = useCallback(() => {
    requestAnimationFrame(() => {
      document.getElementById("builder")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, []);

  return (
    <>
      <header className="sticky top-0 z-50 border-b-2 border-black bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-3">
          <a href="#top" className="comic-font text-2xl tracking-wide text-yellow-300 sm:text-3xl">
            KidVerse<span className="text-white"> Comics</span>
          </a>
          <nav aria-label="Main" className="hidden items-center gap-6 text-sm font-bold text-slate-300 md:flex">
            <a className="hover:text-white" href="#samples">
              Samples
            </a>
            <a className="hover:text-white" href="#how">
              How it works
            </a>
            <a className="hover:text-white" href="#pricing">
              Price
            </a>
            <a className="hover:text-white" href="#faq">
              Questions
            </a>
          </nav>
          <button
            type="button"
            onClick={goBuilder}
            className="rounded-lg border-2 border-black bg-yellow-300 px-4 py-2 text-sm font-extrabold text-black shadow-[3px_3px_0_#000] transition active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
          >
            Free preview
          </button>
        </div>
      </header>

      <main>
        <HeroFlipbook onPreview={goBuilder} />
        <HowItWorksComics />
        <SampleKids onMakeOne={goBuilder} />
        <WhatYouGet onStart={goBuilder} />
        <Reviews onStart={goBuilder} />
        <BuilderPreview />
      </main>
      <FaqFooter />
      <StickyCta onStart={goBuilder} />
    </>
  );
}
