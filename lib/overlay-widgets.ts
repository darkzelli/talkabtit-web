// The seven OBS browser sources from the approved overlay design, one static
// page each at /overlay/<widget>/. Kept out of the client component so the
// page's generateStaticParams (server) can read the list. Sizes match the
// extension pop-up's OBS overlays card (popup.js OBS_SOURCES); host and
// watch-along are shown for a 9-letter name, and the pop-up fits them to the
// streamer's own (obsWidth).
export const WIDGETS = [
  "host",
  "party-count",
  "host-status",
  "now-watching",
  "up-next",
  "watch-along",
  "join-banner",
] as const;
export type Widget = (typeof WIDGETS)[number];

export const WIDGET_INFO: Record<Widget, { name: string; w: number; h: number; about: string }> = {
  host: { name: "Host lockup", w: 430, h: 106, about: "The Watch Party logo with your Twitch name, so viewers know whose party it is. Its width follows your name; the pop-up gives yours." },
  "party-count": { name: "Party count", w: 206, h: 42, about: "How many people are in the party right now." },
  "host-status": { name: "Host status", w: 172, h: 44, about: "“Synced to host” while you watch; turns gold with “Host paused” the moment you pause." },
  "now-watching": { name: "Now watching", w: 760, h: 240, about: "The show, the episode, the service and a live progress bar that follows your player." },
  "up-next": { name: "Up next", w: 344, h: 86, about: "The next episode in a scheduled marathon. Hidden when there isn’t one." },
  "watch-along": { name: "Watch along", w: 526, h: 168, about: "Your join link with a QR code viewers can scan straight off the stream. Its width follows your name; the pop-up gives yours." },
  "join-banner": { name: "Join banner", w: 1264, h: 108, about: "A full-width lower third that tells chat how to join, with your link." },
};
