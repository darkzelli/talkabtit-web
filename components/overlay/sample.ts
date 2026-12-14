import type { StreamerParty } from "@/lib/streamer-party";

// A made-up party for the previews (pinned clock: the same on the server and in the browser).
export const SAMPLE: StreamerParty = {
  hostLogin: "yourname",
  hostName: "YourName",
  hostUrl: "https://twitch.tv/yourname",
  episodeId: "netflix:sample:sample",
  service: "Netflix",
  show: "Night Shift",
  title: "The Long Hallway",
  season: 2,
  episode: 5,
  watchUrl: null,
  startsAt: -800_000,
  endsAt: 3_000_000,
  watching: 128,
  runPosition: 2,
  runCount: 6,
  next: { show: "Night Shift", title: "Lights Out", season: 2, episode: 6 },
  hostPb: { paused: false, pos: 794, at: 0 },
  durationS: 2830,
};
