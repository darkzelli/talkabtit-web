import type { Metadata } from "next";
import { overlayFontVars } from "@/lib/overlay-fonts";
import "./overlay.css";

// OBS browser sources for Twitch streamer watch parties. Each page is a bare,
// transparent widget sized to its OBS source; the site's chrome, background
// and analytics stay out (see the /overlay/ guard in the root layout).
export const metadata: Metadata = {
  title: "Stream overlay",
  robots: { index: false, follow: false },
};

export default function OverlayLayout({ children }: { children: React.ReactNode }) {
  return <div className={`ov-root ov-page ${overlayFontVars}`}>{children}</div>;
}
