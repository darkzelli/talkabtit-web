import { Inter, Space_Grotesk } from "next/font/google";

// The overlay widgets' type (the extension's look): Inter for text, Space
// Grotesk for display lines. Self-hosted by next/font at build time. Used by
// the /overlay/ pages and the widget previews on /streamer-party/.
export const overlayBody = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--ov-body", display: "swap" });
export const overlayDisplay = Space_Grotesk({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--ov-display", display: "swap" });
export const overlayFontVars = `${overlayBody.variable} ${overlayDisplay.variable}`;
