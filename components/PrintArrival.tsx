"use client";

import { useEffect, useState } from "react";
import { PRICES, PROMISES, money, printArrival } from "@/lib/config";

type Arrival = ReturnType<typeof printArrival>;

/**
 * "Arrives about Dec 29 to Jan 12" for a printed comic paid for today, with free standard post and with express.
 * The page is built once, so the exact dates are worked out in the parent's browser after it loads
 * (until then it shows the plain "about 2 to 3 weeks" wording).
 */
export function usePrintArrival(): { standard: Arrival; express: Arrival } | null {
  const [a, setA] = useState<{ standard: Arrival; express: Arrival } | null>(null);
  useEffect(() => {
    const now = new Date();
    setA({ standard: printArrival(now, "standard"), express: printArrival(now, "express") });
  }, []);
  return a;
}

function christmasNote(a: Arrival): string {
  return a.afterChristmas ? " (after Christmas)" : a.mayMissChristmas ? " (may miss Christmas)" : "";
}

/** One short line for both speeds, e.g. "Free shipping: about Dec 29 to Jan 11. Express ($16.99): about Dec 24 to Jan 5." */
export function arrivalLine(a: { standard: Arrival; express: Arrival }): string {
  return `Free shipping: about ${a.standard.text}${christmasNote(a.standard)}. Express (${money(PRICES.expressShipping)}): about ${a.express.text}${christmasNote(a.express)}.`;
}

export default function PrintArrival({ className }: { className?: string }) {
  const a = usePrintArrival();
  if (!a) return <span className={className}>Arrives {PROMISES.printedArrives}.</span>;
  return (
    <span className={className}>
      Order today and it should arrive: {arrivalLine(a)} You pick the speed on the payment page.
    </span>
  );
}
