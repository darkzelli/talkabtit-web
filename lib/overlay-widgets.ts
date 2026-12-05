// The seven OBS browser sources from the approved overlay design, one static
// page each at /overlay/<widget>/. Kept out of the client component so the
// page's generateStaticParams (server) can read the list. Sizes match the
// extension pop-up's OBS overlays card (popup.js OBS_SOURCES).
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
  host: { name: "Host lockup", w: 640, h: 110, about: "The Watch Party logo with your Twitch name, so viewers know whose party it is." },
  "party-count": { name: "Party count", w: 220, h: 56, about: "How many people are in the party right now." },
  "host-status": { name: "Host status", w: 220, h: 56, about: "“Synced to host” while you watch; turns gold with “Host paused” the moment you pause." },
  "now-watching": { name: "Now watching", w: 760, h: 240, about: "The show, the episode, the service and a live progress bar that follows your player." },
  "up-next": { name: "Up next", w: 360, h: 96, about: "The next episode in a scheduled marathon. Hidden when there isn’t one." },
  "watch-along": { name: "Watch along", w: 620, h: 170, about: "Your join link with a QR code viewers can scan straight off the stream." },
  "join-banner": { name: "Join banner", w: 1280, h: 130, about: "A full-width lower third that tells chat how to join, with your link." },
};
