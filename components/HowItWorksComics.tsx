"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { FLAGS, PROMISES } from "@/lib/config";

/**
 * "How it works" told as a 3-panel comic strip.
 * Panels snap in as you scroll. Each has a halftone border, an action badge and speech bubbles
 * that pop in one after the other.
 */

type Step = {
  badge: string;
  badgeColor: string;
  title: string;
  bubbles: string[];
  bg: string;
  art: ReactNode;
};

function Burst({ text, color }: { text: string; color: string }) {
  return (
    <svg viewBox="0 0 120 100" className="h-20 w-24" aria-hidden>
      <polygon
        points="60,2 72,26 98,12 92,40 118,46 94,62 108,88 78,80 66,98 54,78 28,96 30,68 4,60 28,46 12,20 42,28"
        fill={color}
        stroke="#000"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <text x="60" y="58" textAnchor="middle" fontFamily="Bangers, Impact, sans-serif" fontSize="25" fill="#000" transform="rotate(-8 60 52)">
        {text}
      </text>
    </svg>
  );
}

const PhotoArt = (
  <svg viewBox="0 0 240 190" className="h-full w-full" role="img" aria-label="A parent taking a photo of a child with a phone">
    <rect width="240" height="190" fill="#bae6fd" />
    <circle cx="36" cy="34" r="20" fill="#fde047" stroke="#000" strokeWidth="3" />
    <rect x="0" y="150" width="240" height="40" fill="#4ade80" stroke="#000" strokeWidth="3" />
    <g stroke="#000" strokeWidth="3" strokeLinejoin="round">
      <rect x="150" y="94" width="26" height="58" rx="8" fill="#3b82f6" />
      <circle cx="163" cy="78" r="18" fill="#f1c9a5" />
      <path d="M145,74 Q146,56 163,56 Q181,56 181,74 Q172,66 163,67 Q154,66 145,74 Z" fill="#3b2417" />
      <rect x="40" y="52" width="62" height="98" rx="10" fill="#1e293b" />
      <rect x="47" y="62" width="48" height="74" rx="4" fill="#e0f2fe" />
      <circle cx="71" cy="90" r="11" fill="#f1c9a5" />
      <path d="M58,118 Q71,100 84,118 L84,136 L58,136 Z" fill="#3b82f6" />
    </g>
    <circle cx="71" cy="145" r="3.5" fill="#fff" />
    <g stroke="#fde047" strokeWidth="4" strokeLinecap="round">
      <line x1="112" y1="62" x2="124" y2="54" />
      <line x1="116" y1="86" x2="130" y2="86" />
      <line x1="112" y1="108" x2="124" y2="116" />
    </g>
  </svg>
);

const PreviewArt = (
  <svg viewBox="0 0 240 190" className="h-full w-full" role="img" aria-label="A comic cover appearing on a screen with a clock">
    <rect width="240" height="190" fill="#fbcfe8" />
    <g stroke="#000" strokeWidth="3" strokeLinejoin="round">
      <rect x="62" y="20" width="116" height="150" rx="8" fill="#312e81" />
      <rect x="70" y="28" width="100" height="134" rx="4" fill="#7c3aed" />
      <polygon points="120,48 126,64 143,64 129,74 135,90 120,80 105,90 111,74 97,64 114,64" fill="#fde047" />
      <rect x="78" y="106" width="84" height="22" rx="3" fill="#fde047" />
      <rect x="78" y="134" width="84" height="12" rx="3" fill="#fff" />
      <circle cx="34" cy="54" r="24" fill="#fff" />
    </g>
    <g stroke="#000" strokeWidth="3" strokeLinecap="round">
      <line x1="34" y1="54" x2="34" y2="40" />
      <line x1="34" y1="54" x2="45" y2="60" />
    </g>
    <text x="120" y="122" textAnchor="middle" fontFamily="Bangers, Impact, sans-serif" fontSize="15" fill="#000">
      YOUR HERO
    </text>
  </svg>
);

const ComicArtStep = (
  <svg viewBox="0 0 240 190" className="h-full w-full" role="img" aria-label="A finished comic book and a PDF file arriving by email">
    <rect width="240" height="190" fill="#fde68a" />
    <g stroke="#000" strokeWidth="3" strokeLinejoin="round">
      <path d="M38,40 L120,52 L120,160 L38,148 Z" fill="#ef4444" />
      <path d="M202,40 L120,52 L120,160 L202,148 Z" fill="#f97316" />
      <polygon points="82,80 87,92 100,92 90,100 94,112 82,105 70,112 74,100 64,92 77,92" fill="#fde047" />
      <polygon points="160,80 165,92 178,92 168,100 172,112 160,105 148,112 152,100 142,92 155,92" fill="#fff" />
      <rect x="14" y="14" width="64" height="40" rx="6" fill="#fff" />
      <path d="M14,20 L46,40 L78,20" fill="none" />
    </g>
    <text x="46" y="46" textAnchor="middle" fontFamily="Bangers, Impact, sans-serif" fontSize="20" fill="#dc2626">
      PDF
    </text>
  </svg>
);

const STEPS: Step[] = [
  {
    badge: "SNAP!",
    badgeColor: "#fde047",
    title: "1. Send one photo",
    bubbles: ["Pick girl or boy, the age and a story.", "One clear photo is all we need."],
    bg: "#bae6fd",
    art: PhotoArt,
  },
  {
    badge: "POW!",
    badgeColor: "#f9a8d4",
    title: "2. See the cover for free",
    bubbles: [`Your free cover preview arrives in ${PROMISES.previewHours} hours.`, "Not happy? You pay nothing."],
    bg: "#fbcfe8",
    art: PreviewArt,
  },
  {
    badge: "BOOM!",
    badgeColor: "#fb923c",
    title: "3. Get the full comic",
    bubbles: [`The PDF comic lands in your email within ${PROMISES.comicHours} hours of paying.`, FLAGS.printedOnSale ? "Or get it printed: the booklet is posted to your door." : `A printed booklet is coming ${PROMISES.printedShipsFrom}.`],
    bg: "#fde68a",
    art: ComicArtStep,
  },
];

export default function HowItWorksComics() {
  const reduce = useReducedMotion();
  return (
    <section id="how" className="relative bg-slate-950 py-20">
      <div className="mx-auto max-w-6xl px-5">
        <div className="text-center">
          <p className="inline-block -rotate-1 rounded-md border-2 border-black bg-orange-400 px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-black shadow-[3px_3px_0_#000]">
            How it works
          </p>
          <h2 className="comic-font mt-4 text-5xl text-white sm:text-6xl">Three panels. That&apos;s it.</h2>
        </div>

        <ol className="mt-12 grid gap-4 rounded-2xl border-[3px] border-black bg-white p-4 shadow-[8px_8px_0_#000] md:grid-cols-3">
          {STEPS.map((s, i) => (
            <motion.li
              key={s.title}
              className="relative flex flex-col overflow-hidden border-[3px] border-black"
              style={{ background: s.bg }}
              initial={reduce ? false : { opacity: 0, scale: 0.78, rotate: i === 1 ? 2.5 : -2.5, y: 30 }}
              whileInView={{ opacity: 1, scale: 1, rotate: 0, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ type: "spring", stiffness: 190, damping: 15, delay: reduce ? 0 : i * 0.18 }}
            >
              <div aria-hidden className="halftone pointer-events-none absolute inset-0 opacity-25" />
              <div className="relative aspect-[240/190] w-full border-b-[3px] border-black">{s.art}</div>

              <motion.div
                className="absolute right-1 top-1"
                initial={reduce ? false : { scale: 0, rotate: -40 }}
                whileInView={{ scale: 1, rotate: -8 }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{ type: "spring", stiffness: 300, damping: 12, delay: reduce ? 0 : 0.35 + i * 0.18 }}
              >
                <Burst text={s.badge} color={s.badgeColor} />
              </motion.div>

              <div className="relative flex flex-1 flex-col gap-3 p-4">
                <h3 className="comic-font text-3xl tracking-wide text-black">{s.title}</h3>
                {s.bubbles.map((b, j) => (
                  <motion.p
                    key={b}
                    className="relative rounded-2xl border-[2.5px] border-black bg-white px-3.5 py-2.5 text-[0.95rem] font-bold leading-snug text-black shadow-[3px_3px_0_#000]"
                    initial={reduce ? false : { opacity: 0, x: j % 2 ? 24 : -24, scale: 0.9 }}
                    whileInView={{ opacity: 1, x: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.35 }}
                    transition={{ type: "spring", stiffness: 220, damping: 18, delay: reduce ? 0 : 0.5 + i * 0.18 + j * 0.28 }}
                  >
                    {b}
                  </motion.p>
                ))}
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
