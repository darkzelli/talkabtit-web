// Which streaming services TalkAbtIT is live on right now. The rest keep their
// pages but show "coming soon". To bring one back, flip its `live` to true:
// the homepage timeline, its service page and the footer all read from here.
export const SERVICES = [
  { slug: "netflix", name: "Netflix", logo: "/logos/netflix.svg", logoH: 22, live: true },
  { slug: "crunchyroll", name: "Crunchyroll", logo: "/logos/crunchyroll.svg", logoH: 19, live: true },
  { slug: "hulu", name: "Hulu", logo: "/logos/hulu.svg", logoH: 22, live: false },
  { slug: "disney-plus", name: "Disney+", logo: "/logos/disneyplus.svg", logoH: 34, live: false },
  { slug: "hbo-max", name: "HBO Max", logo: "/logos/max.svg", logoH: 30, live: false },
  { slug: "paramount-plus", name: "Paramount+", logo: "/logos/paramountplus.svg", logoH: 26, live: false },
] as const;

export const isLive = (slug: string) => SERVICES.some((s) => s.slug === slug && s.live);
