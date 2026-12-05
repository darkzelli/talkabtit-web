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
  return (
    <>
      {/* Only overlay pages render this, so plain html/body selectors are
          safe here and work in any OBS browser version (no :has()). The clip
          is the whole source, not the widget's unscaled box (?scale=). */}
      <style>{`html,body{background:transparent!important;margin:0!important;padding:0!important;overflow:hidden!important;min-height:0!important;height:100%!important}`}</style>
      <div className={`ov-root ov-page ${overlayFontVars}`}>{children}</div>
    </>
  );
}
