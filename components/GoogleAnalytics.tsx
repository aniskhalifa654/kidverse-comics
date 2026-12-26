"use client";

import { useEffect } from "react";
import { gaAllowed, loadGa } from "@/lib/ga";

/** Loads Google Analytics once per visit (see lib/ga.ts for when it stays off and what it never sends). */
export default function GoogleAnalytics() {
  useEffect(() => {
    if (!gaAllowed(window.location.pathname)) return;
    loadGa();
  }, []);
  return null;
}
