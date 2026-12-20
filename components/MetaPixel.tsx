"use client";

import { useEffect } from "react";
import { META } from "@/lib/config";
import { loadPixel, pixelAllowed } from "@/lib/metaPixel";

/** Loads the Meta Pixel once per visit (see lib/metaPixel.ts for when it stays off). */
export default function MetaPixel() {
  useEffect(() => {
    if (!/^\d{5,20}$/.test(META.pixelId)) return;
    if (!pixelAllowed(window.location.pathname)) return;
    loadPixel(META.pixelId);
  }, []);
  return null;
}
