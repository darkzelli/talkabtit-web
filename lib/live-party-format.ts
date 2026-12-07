// Plain helpers shared by the build-time lookup (/data/live-lookup.json) and
// the browser-side live party lists (lib/live-parties.ts). No "use client":
// the route handler that writes the lookup runs on the server at build.

export type Lookup = {
  posters: Record<string, string>; // showKey → /posters/<slug>.jpg
  parties: Record<string, string>; // "<showKey>|S2 · E5" → schedule anchor (party slug)
};

/// "The Last of Us" → "the last of us": the key posters and parties are filed under.
export function showKey(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/// "S2 · E5" (or "" when there are no numbers).
export function episodeCode(p: { season: number | null; episode: number | null }): string {
  const bits = [p.season != null ? `S${p.season}` : null, p.episode != null ? `E${p.episode}` : null].filter(Boolean);
  return bits.join(" · ");
}
