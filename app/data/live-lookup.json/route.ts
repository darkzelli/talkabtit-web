import { loadIndex } from "@/lib/tv";
import { loadWatchParties } from "@/lib/watch-parties";
import { episodeCode, showKey, type Lookup } from "@/lib/live-party-format";

// /data/live-lookup.json, written at build time for the live party lists:
// a poster per show name (the parties come from Supabase with a show name
// but no picture) and each scheduled TalkAbtIT party's anchor on
// /watch-party/schedule/. Fetched once, lazily, by lib/live-parties.ts.
export const dynamic = "force-static";

export function GET() {
  const posters: Record<string, string> = {};
  for (const s of loadIndex().shows) if (s.poster) posters[showKey(s.name)] = s.poster;
  const parties: Record<string, string> = {};
  for (const p of loadWatchParties()) {
    const key = showKey(p.showName || p.title);
    if (p.poster) posters[key] ??= p.poster;
    parties[`${key}|${episodeCode(p)}`] = p.slug;
  }
  const body: Lookup = { posters, parties };
  return Response.json(body);
}
