"use client";

import { useEffect } from "react";
import { captureAttribution, logStoreClick } from "@/lib/attribution";

// Records where this visit came from (lib/attribution.ts) and logs every
// click through to the Chrome Web Store to our own store_clicks table, with
// the button's data-cta. Runs alongside the GA store_click listener in the
// root layout; this one doesn't depend on cookie consent.
export default function AttributionTracker() {
  useEffect(() => {
    // OBS stream overlays (/overlay/) are never a visit.
    if (location.pathname.startsWith("/overlay/")) return;
    captureAttribution();
    const onClick = (e: MouseEvent) => {
      const el = e.target instanceof Element ? e.target : null;
      const link = el?.closest('a[href*="chromewebstore.google.com"]');
      if (link) logStoreClick(link.getAttribute("data-cta") || "untagged");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
