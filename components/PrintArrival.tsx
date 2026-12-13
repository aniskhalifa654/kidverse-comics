"use client";

import { useEffect, useState } from "react";
import { PROMISES, printArrival } from "@/lib/config";

/**
 * "Arrives about Dec 29 to Jan 12" for a printed comic paid for today.
 * The page is built once, so the exact dates are worked out in the parent's browser after it loads
 * (until then it shows the plain "about 2 to 3 weeks" wording).
 */
export function usePrintArrival() {
  const [a, setA] = useState<ReturnType<typeof printArrival> | null>(null);
  useEffect(() => setA(printArrival(new Date())), []);
  return a;
}

export default function PrintArrival({ className }: { className?: string }) {
  const a = usePrintArrival();
  if (!a) return <span className={className}>Arrives {PROMISES.printedArrives}.</span>;
  return (
    <span className={className}>
      Order today and it should arrive about {a.text}.
      {a.afterChristmas ? " That is after Christmas." : a.mayMissChristmas ? " It may not arrive before Christmas." : ""}
    </span>
  );
}
