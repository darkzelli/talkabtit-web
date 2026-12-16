"use client";

import { useEffect, useState } from "react";
import { CONSENT_KEY } from "@/lib/consent";

// Cookie consent banner. Google Analytics runs in consent mode (no cookies)
// and the Reddit pixel doesn't load at all until the visitor accepts; the
// consent script in the root layout's <head> does the actual switching via
// window.taiSetConsent. Shown until a choice is made, and again from any
// [data-cookie-settings] button (the footer's "Cookie settings").
type ConsentWindow = Window & { taiSetConsent?: (v: "granted" | "denied") => void };

export default function CookieBanner() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // OBS stream overlays are never a visit and must stay bare.
    if (location.pathname.indexOf("/overlay/") === 0) return;
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(CONSENT_KEY);
    } catch {}
    if (stored !== "granted" && stored !== "denied") setOpen(true);

    const onClick = (e: MouseEvent) => {
      const el = e.target instanceof Element ? e.target : null;
      if (el?.closest("[data-cookie-settings]")) setOpen(true);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  if (!open) return null;

  const choose = (v: "granted" | "denied") => {
    (window as ConsentWindow).taiSetConsent?.(v);
    setOpen(false);
  };

  return (
    <div className="cookie-banner" role="dialog" aria-live="polite" aria-label="Cookie choices">
      <p>
        We use cookies for analytics (Google Analytics) and to measure our ads
        on Reddit. They stay off unless you accept.{" "}
        <a href="/privacy/#cookies">Privacy Policy</a>
      </p>
      <div className="cookie-actions">
        <button type="button" className="cookie-btn" onClick={() => choose("denied")}>
          Reject
        </button>
        <button type="button" className="cookie-btn" onClick={() => choose("granted")}>
          Accept
        </button>
      </div>
    </div>
  );
}
