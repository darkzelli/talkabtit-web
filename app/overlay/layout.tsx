import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./overlay.css";

// OBS browser sources for Twitch streamer watch parties. Each page is a bare,
// transparent widget sized to its OBS source; the site's chrome, background
// and analytics stay out (see the /overlay/ guard in the root layout).
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--ov-body", display: "swap" });
const grotesk = Space_Grotesk({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--ov-display", display: "swap" });

export const metadata: Metadata = {
  title: "Stream overlay",
  robots: { index: false, follow: false },
};

export default function OverlayLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`ov-root ${inter.variable} ${grotesk.variable}`}>
      {children}
    </div>
  );
}
