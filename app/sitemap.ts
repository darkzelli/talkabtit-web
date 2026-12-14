import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { hasAired, loadIndex } from "@/lib/tv";
import { loadPosts } from "@/lib/blog";
import { AUTHORS } from "@/lib/authors";
import { featuredParty, loadWatchParties } from "@/lib/watch-parties";

// Required to emit a static file under output: "export".
export const dynamic = "force-static";

// Emitted as a static /sitemap.xml at build time (works with output: "export").
// Trailing slashes match next.config's `trailingSlash: true` so the sitemap
// URLs are the canonical ones search engines will crawl.
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = "2026-09-23"; // homepage: tools section added
  // Tool pages (/tools/, /tools/binge-calculator/, /tools/countdown/ and the
  // per-show pages under each) are generated from data/tv/, refreshed daily
  // by the refresh-shows workflow, so their lastModified is the data date.
  const tv = loadIndex();
  const toolIndexes: MetadataRoute.Sitemap = [
    "/tools/",
    "/tools/binge-calculator/",
    "/tools/how-long-to-watch/",
    "/tools/countdown/",
  ].map((url) => ({
    url: `${SITE_URL}${url}`,
    lastModified: tv.fetchedAt,
    changeFrequency: "weekly",
    priority: 0.7,
  }));
  // Shows that haven't premiered have a countdown page but no how-long-to-watch page yet.
  const toolPages: MetadataRoute.Sitemap = tv.shows.flatMap((s) => [
    ...(hasAired(s)
      ? [{ url: `${SITE_URL}/tools/how-long-to-watch/${s.slug}/`, lastModified: tv.fetchedAt, changeFrequency: "weekly" as const, priority: 0.6 }]
      : []),
    { url: `${SITE_URL}/tools/countdown/${s.slug}/`, lastModified: tv.fetchedAt, changeFrequency: "daily" as const, priority: 0.5 },
  ]);
  // Blog: the index moves whenever a post lands, so it takes the newest
  // post's date; each post takes its own.
  const posts = loadPosts();
  const blog: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/blog/`,
      lastModified: posts[0]?.date ?? lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...posts.map((p) => ({
      url: `${SITE_URL}/blog/${p.slug}/`,
      lastModified: p.date,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...Object.values(AUTHORS).map((a) => ({
      url: `${SITE_URL}/blog/author/${a.slug}/`,
      lastModified: posts.find((p) => p.author.slug === a.slug)?.date ?? lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })),
  ];
  // /watch-party/ is the evergreen explainer; /watch-party/schedule/ moves
  // whenever a party is scheduled or ends, so it takes the featured party's
  // start date (and the fixed date when nothing is on).
  const party = featuredParty(loadWatchParties());
  return [
    {
      url: `${SITE_URL}/watch-party/`,
      lastModified: "2026-10-05",
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/watch-party/schedule/`,
      lastModified: party ? party.start.slice(0, 10) : "2026-10-05",
      changeFrequency: "daily",
      priority: party ? 0.9 : 0.5,
    },
    // Streamer watch parties: the explainer + OBS overlay setup.
    {
      url: `${SITE_URL}/streamer-party/`,
      lastModified: "2026-12-08",
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/parties/`,
      lastModified: "2026-12-07",
      changeFrequency: "daily",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/demo/`,
      lastModified: "2026-09-11",
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/premium/`,
      lastModified: "2026-09-02",
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/netflix/`,
      lastModified: "2026-09-03",
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/hulu/`,
      lastModified: "2026-09-03",
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/disney-plus/`,
      lastModified: "2026-09-03",
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/hbo-max/`,
      lastModified: "2026-09-03",
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/crunchyroll/`,
      lastModified: "2026-09-03",
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/paramount-plus/`,
      lastModified: "2026-09-09",
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/teleparty-alternative/`,
      lastModified: "2026-09-03",
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/how-to-install/`,
      lastModified: "2026-09-13",
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/support/`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/privacy/`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/terms/`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    ...blog,
    ...toolIndexes,
    ...toolPages,
  ];
}
