// The seven OBS browser sources from the approved overlay design, one static
// page each at /overlay/<widget>/. Kept out of the client component so the
// page's generateStaticParams (server) can read the list.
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
