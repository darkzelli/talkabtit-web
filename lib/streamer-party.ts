"use client";

import { useEffect, useRef, useState } from "react";

// Live data for a Twitch streamer's watch party, read straight from Supabase
// in the browser (this site is a static export with no server). Used by the
// OBS overlays (/overlay/<widget>/?u=<login>) and the join page (/p/<login>).
// The URL and key are the public ones the extension already ships; the RPC
// (get_streamer_party, migration 0047) only returns what's safe for anyone.

export const SUPABASE_URL = "https://wgymjljqpclqfkioeajn.supabase.co";
export const SUPABASE_ANON_KEY = "sb_publishable_AicrgG9jrQmNinvI8w4xFQ_PqIF7tqy";
/** The Cloudflare party feed (talkabtit-realtime). */
export const CF_FEED_URL = "wss://rt.talkabtit.app";

/** Which feeds carry party events (0055). Before 0055: Supabase only. */
async function partyFeed(): Promise<{ cloudflare: boolean; supabase: boolean }> {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_party_feed`, {
      method: "POST",
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}`, "Content-Type": "application/json" },
      body: "{}",
    });
    if (!res.ok) return { cloudflare: false, supabase: true };
    const rows = await res.json();
    const r = Array.isArray(rows) ? rows[0] : rows;
    return { cloudflare: r?.cloudflare === true, supabase: r?.supabase !== false };
  } catch {
    return { cloudflare: false, supabase: true };
  }
}

export const LOGIN_RE = /^[a-z0-9_]{1,25}$/;

export type HostPlayback = { paused: boolean; pos: number; at: number };

export type StreamerParty = {
  hostLogin: string;
  hostName: string;
  hostUrl: string | null;
  episodeId: string;
  service: string;
  show: string;
  title: string | null;
  season: number | null;
  episode: number | null;
  watchUrl: string | null;
  startsAt: number; // on this machine's clock
  endsAt: number;
  watching: number;
  runPosition: number | null;
  runCount: number | null;
  next: { show: string | null; title: string | null; season: number | null; episode: number | null } | null;
  hostPb: HostPlayback | null;
  durationS: number | null; // the episode's length, from the host's player
};

export type PartyState =
  | { status: "loading"; party: null }
  | { status: "offline"; party: null }
  | { status: "upcoming" | "live"; party: StreamerParty };

const SERVICE_NAMES: Record<string, string> = {
  netflix: "Netflix",
  hulu: "Hulu",
  disney: "Disney+",
  disneyplus: "Disney+",
  max: "HBO Max",
  hbomax: "HBO Max",
  paramount: "Paramount+",
  paramountplus: "Paramount+",
  crunchyroll: "Crunchyroll",
  appletv: "Apple TV+",
  prime: "Prime Video",
  peacock: "Peacock",
};

export function serviceName(id: string): string {
  return SERVICE_NAMES[id] || id.charAt(0).toUpperCase() + id.slice(1);
}

/// "S2 · E5" (or "" when the row has no numbers).
export function episodeCode(p: { season: number | null; episode: number | null }): string {
  const bits = [p.season != null ? `S${p.season}` : null, p.episode != null ? `E${p.episode}` : null].filter(Boolean);
  return bits.join(" · ");
}

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
const str = (v: unknown, max = 200): string | null =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;

/// One get_streamer_party row → a party on this machine's clock (the server
/// sends its own `now`, so a wrong local clock never shows a wrong countdown).
function mapRow(r: Record<string, unknown>): StreamerParty | null {
  const serverNow = Date.parse(String(r.server_now));
  const skew = Number.isFinite(serverNow) ? Date.now() - serverNow : 0;
  const startsAt = Date.parse(String(r.starts_at)) + skew;
  const endsAt = Date.parse(String(r.ends_at)) + skew;
  const login = str(r.host_login, 25);
  const episodeId = str(r.episode_id);
  if (!login || !episodeId || !Number.isFinite(startsAt) || !Number.isFinite(endsAt)) return null;
  const pos = num(r.host_pos);
  const age = num(r.host_pos_age);
  const nextId = str(r.next_episode_id);
  const watch = str(r.watch_url, 400);
  const host = str(r.host_url, 200);
  return {
    hostLogin: login,
    hostName: str(r.host_name, 40) || login,
    hostUrl: host && /^https:\/\/(www\.)?twitch\.tv\//.test(host) ? host : null,
    episodeId,
    service: serviceName(str(r.service, 32) || episodeId.split(":")[0]),
    show: str(r.show) || "Watch party",
    title: str(r.title),
    season: num(r.season),
    episode: num(r.episode),
    watchUrl: watch && /^https:\/\//.test(watch) ? watch : null,
    startsAt,
    endsAt,
    watching: Math.max(0, Math.floor(Number(r.watching) || 0)),
    runPosition: num(r.run_position),
    runCount: num(r.run_count),
    next: nextId
      ? { show: str(r.next_show), title: str(r.next_title), season: num(r.next_season), episode: num(r.next_episode) }
      : null,
    hostPb: pos != null && age != null && age >= 0
      ? { paused: r.host_paused === true, pos, at: Date.now() - age * 1000 }
      : null,
    durationS: num(r.host_duration),
  };
}

export async function fetchStreamerParty(login: string): Promise<StreamerParty | null> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_streamer_party`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ p_login: login }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`get_streamer_party ${res.status}`);
  const rows = await res.json();
  const row = Array.isArray(rows) ? rows[0] : null;
  return row ? mapRow(row) : null;
}

/// Where the party is on the episode right now, in seconds: the host's
/// player once it has reported, else the clock since the party started.
export function partyPosition(p: StreamerParty, now = Date.now()): number {
  const h = p.hostPb;
  const t = h ? (h.paused ? h.pos : h.pos + (now - h.at) / 1000) : (now - p.startsAt) / 1000;
  const cap = p.durationS ?? Infinity;
  return Math.max(0, Math.min(t, cap));
}

/// The episode's length: the host's player's, else the party's own window
/// less the 15 minutes hosting adds for slack.
export function partyDuration(p: StreamerParty): number {
  if (p.durationS) return p.durationS;
  return Math.max(60, (p.endsAt - p.startsAt) / 1000 - 15 * 60);
}

export function fmtClock(secs: number): string {
  const s = Math.max(0, Math.floor(secs));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

/// The login from ?u= (OBS) — lower-cased, or null when missing/malformed.
export function loginFromQuery(): string | null {
  if (typeof window === "undefined") return null;
  const u = new URLSearchParams(window.location.search).get("u");
  const login = u ? u.trim().toLowerCase() : "";
  return LOGIN_RE.test(login) ? login : null;
}

/// Poll a streamer's party (15s), tick a clock every second, and — when
/// `live` — follow the host's pause/resume over Realtime the moment it
/// happens (one socket; the other overlays just poll).
export function useStreamerParty(login: string | null, opts: { live?: boolean; pollMs?: number } = {}) {
  const [state, setState] = useState<PartyState>({ status: "loading", party: null });
  const [, setTick] = useState(0);
  const partyRef = useRef<StreamerParty | null>(null);
  const pollMs = opts.pollMs ?? 15_000;

  useEffect(() => {
    if (!login) {
      setState({ status: "offline", party: null });
      return;
    }
    let stop = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const load = async () => {
      try {
        const p = await fetchStreamerParty(login);
        if (stop) return;
        // Keep a fresher host report that arrived over Realtime.
        const prev = partyRef.current;
        if (p && prev && prev.episodeId === p.episodeId && prev.hostPb && p.hostPb && prev.hostPb.at > p.hostPb.at + 1000) {
          p.hostPb = prev.hostPb;
        }
        partyRef.current = p;
        setState(p ? { status: p.startsAt <= Date.now() ? "live" : "upcoming", party: p } : { status: "offline", party: null });
      } catch {
        // Network blip: keep what's on screen and try again next round.
      }
      if (!stop) timer = setTimeout(load, pollMs);
    };
    load();
    const clock = setInterval(() => {
      setTick((n) => n + 1);
      const p = partyRef.current;
      if (p) {
        const now = Date.now();
        if (now >= p.endsAt) setState({ status: "offline", party: null });
        else setState((s) => (s.status === "upcoming" && now >= p.startsAt ? { status: "live", party: p } : s));
      }
    }, 1000);
    return () => {
      stop = true;
      if (timer) clearTimeout(timer);
      clearInterval(clock);
    };
  }, [login, pollMs]);

  // Live feed: the host's pause/resume/jumps on party:<episode_id>. The
  // Cloudflare party feed when the server publishes there (get_party_feed,
  // 0055), Supabase Realtime while Cloudflare can't be reached or when it's
  // switched off; never both once Cloudflare is up.
  const episodeId = state.party?.episodeId ?? null;
  useEffect(() => {
    if (!opts.live || !episodeId) return;
    type Feed = {
      join: (t: string, cb: (e: string, p: Record<string, unknown>) => void) => Promise<boolean>;
      leave: (t: string) => void;
      close: () => void;
    };
    const topic = `party:${episodeId}`;
    let sb: Feed | null = null;
    let cf: Feed | null = null;
    let gone = false;

    const onEvent = (event: string, payload: Record<string, unknown>) => {
      if (event !== "host-playback" || !payload) return;
      const pos = Number(payload.pos);
      if (typeof payload.paused !== "boolean" || !Number.isFinite(pos)) return;
      const p = partyRef.current;
      if (!p || p.episodeId !== episodeId) return;
      const endsAt = Date.parse(String(payload.ends_at));
      const next: StreamerParty = {
        ...p,
        hostPb: { paused: payload.paused, pos, at: Date.now() },
        endsAt: Number.isFinite(endsAt) && endsAt > p.endsAt ? endsAt : p.endsAt,
      };
      partyRef.current = next;
      setState({ status: "live", party: next });
    };

    const joinSupabase = async () => {
      if (sb || gone) return;
      await import("./tb-realtime.js");
      if (gone || sb) return;
      const TBRealtime = (self as unknown as { TBRealtime: new (u: string, k: string) => Feed }).TBRealtime;
      sb = new TBRealtime(SUPABASE_URL, SUPABASE_ANON_KEY);
      sb.join(topic, onEvent);
    };
    const leaveSupabase = () => {
      sb?.close();
      sb = null;
    };

    (async () => {
      const feed = await partyFeed();
      if (gone) return;
      if (!feed.cloudflare) {
        if (feed.supabase) joinSupabase();
        return;
      }
      await import("./tb-party-socket.js");
      if (gone) return;
      const TBPartySocket = (self as unknown as {
        TBPartySocket: new (base: string, o: { onStatus: (t: string, s: string) => void }) => Feed;
      }).TBPartySocket;
      cf = new TBPartySocket(CF_FEED_URL, {
        onStatus: (_t, s) => {
          if (s === "joined") leaveSupabase();
          else if (feed.supabase) joinSupabase();
        },
      });
      const ok = await cf.join(topic, onEvent);
      if (!ok && feed.supabase) joinSupabase();
    })();

    return () => {
      gone = true;
      cf?.close();
      leaveSupabase();
    };
  }, [opts.live, episodeId]);

  return state;
}
