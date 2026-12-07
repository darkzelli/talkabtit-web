"use client";

import { useEffect, useState } from "react";
import { LOGIN_RE, SUPABASE_ANON_KEY, SUPABASE_URL, serviceName } from "./streamer-party";
import { episodeCode, showKey, type Lookup } from "./live-party-format";

export { showKey, type Lookup };

// Every watch party on right now (and soon), for the homepage "Live now"
// lists and /parties/. Read in the browser from get_live_parties (granted to
// anon), which returns both kinds: Twitch streamer parties (host_platform
// 'twitch') and TalkAbtIT's own public parties. Posters and the schedule
// anchors come from /data/live-lookup.json, written at build time.

export type PartyKind = "twitch" | "public";

export type LiveParty = {
  key: string;
  kind: PartyKind;
  login: string | null; // streamer parties: the Twitch login, for /p/<login>/
  host: string | null;
  show: string;
  code: string; // "S2 · E5"
  service: string;
  watching: number;
  startsAt: number;
  endsAt: number;
};

export function posterFor(lookup: Lookup | null, p: LiveParty): string | null {
  return lookup?.posters[showKey(p.show)] ?? null;
}

/// Streamer parties open their join page; TalkAbtIT parties open the schedule,
/// at the party's own card when it has one.
export function partyHref(lookup: Lookup | null, p: LiveParty): string {
  if (p.kind === "twitch" && p.login) return `/p/${p.login}/`;
  const slug = lookup?.parties[`${showKey(p.show)}|${p.code}`];
  return slug ? `/watch-party/schedule/#${slug}` : "/watch-party/schedule/";
}

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
const str = (v: unknown, max = 200): string | null =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;

function mapRow(r: Record<string, unknown>): LiveParty | null {
  const episodeId = str(r.episode_id);
  const startsAt = Date.parse(String(r.starts_at));
  const endsAt = Date.parse(String(r.ends_at));
  if (!episodeId || !Number.isFinite(startsAt) || !Number.isFinite(endsAt)) return null;
  const twitch = r.host_platform === "twitch";
  const m = twitch ? /^https:\/\/(?:www\.)?twitch\.tv\/([a-z0-9_]{1,25})\/?$/i.exec(String(r.host_url ?? "")) : null;
  const login = m ? m[1].toLowerCase() : null;
  if (twitch && !(login && LOGIN_RE.test(login))) return null; // a streamer party we can't link
  return {
    key: episodeId,
    kind: twitch ? "twitch" : "public",
    login,
    host: twitch ? str(r.host_name, 40) || login : null,
    show: str(r.show) || "Watch party",
    code: episodeCode({ season: num(r.season), episode: num(r.episode) }),
    service: serviceName(str(r.service, 32) || episodeId.split(":")[0]),
    watching: Math.max(0, Math.floor(Number(r.watching) || 0)),
    startsAt,
    endsAt,
  };
}

async function fetchRows(): Promise<LiveParty[]> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_live_parties`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ p_limit: 20 }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`get_live_parties ${res.status}`);
  const rows = await res.json();
  return Array.isArray(rows) ? rows.map(mapRow).filter((p): p is LiveParty => p !== null) : [];
}

// One request per poll for the whole page: the homepage's two lists share it.
let shared: { at: number; p: Promise<LiveParty[]> } | null = null;
function fetchShared(maxAge: number): Promise<LiveParty[]> {
  if (!shared || Date.now() - shared.at > maxAge) {
    const p = fetchRows();
    shared = { at: Date.now(), p };
    p.catch(() => {
      if (shared?.p === p) shared = null;
    });
  }
  return shared.p;
}

let lookupP: Promise<Lookup | null> | null = null;
function fetchLookup(): Promise<Lookup | null> {
  lookupP ??= fetch("/data/live-lookup.json")
    .then((r) => (r.ok ? (r.json() as Promise<Lookup>) : null))
    .catch(() => null);
  return lookupP;
}

export type LiveState = {
  status: "loading" | "ready" | "error";
  live: LiveParty[]; // on now, most watched first
  soon: LiveParty[]; // starting within the next week, soonest first
  lookup: Lookup | null;
};

/// Poll the parties (30s) and re-sort them each minute, so a party moves from
/// Starting soon to Live now (and drops off when it ends) between polls.
export function useLiveParties(pollMs = 30_000): LiveState {
  const [rows, setRows] = useState<LiveParty[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [lookup, setLookup] = useState<Lookup | null>(null);
  const [now, setNow] = useState(0);

  useEffect(() => {
    let stop = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    fetchLookup().then((l) => !stop && setLookup(l));
    const load = async () => {
      try {
        const r = await fetchShared(pollMs - 1000);
        if (!stop) {
          setRows(r);
          setFailed(false);
        }
      } catch {
        if (!stop) setFailed(true);
      }
      if (!stop) {
        setNow(Date.now());
        timer = setTimeout(load, pollMs);
      }
    };
    load();
    const clock = setInterval(() => setNow(Date.now()), 60_000);
    return () => {
      stop = true;
      if (timer) clearTimeout(timer);
      clearInterval(clock);
    };
  }, [pollMs]);

  if (!rows) return { status: failed ? "error" : "loading", live: [], soon: [], lookup };
  const live = rows.filter((p) => p.startsAt <= now && p.endsAt > now).sort((a, b) => b.watching - a.watching);
  const soon = rows.filter((p) => p.startsAt > now).sort((a, b) => a.startsAt - b.startsAt);
  return { status: "ready", live, soon, lookup };
}

/// "Today 10:05 PM", "Tomorrow 7:30 PM", "Sat 9:00 PM" (in the viewer's time zone).
export function startLabel(at: number, now = Date.now()): string {
  const d = new Date(at);
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(d) - day(new Date(now))) / 86_400_000);
  if (diff <= 0) return `Today ${time}`;
  if (diff === 1) return `Tomorrow ${time}`;
  return `${d.toLocaleDateString("en-US", { weekday: "short" })} ${time}`;
}
