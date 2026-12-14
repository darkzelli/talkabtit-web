"use client";

import { useEffect, useState } from "react";
import { useLiveParties, type LiveParty, type PartyKind } from "@/lib/live-parties";
import { LivePartyCard, SoonCard } from "./LivePartyCard";

// /parties/: every watch party on now, both kinds. The two Watch Party logos
// are the filter (click one for only that kind, again for both), then a
// search box, Starting soon (only when something is scheduled) and Live now,
// both rows scrolling sideways. ?type=twitch|public and ?q= are read on load
// and kept in the address bar, so the homepage's View all lands pre-filtered.
type Filter = "all" | PartyKind;

const KINDS: { id: PartyKind; logo: string; alt: string }[] = [
  { id: "twitch", logo: "/overlay/logo-full-watchparty-twitch.svg", alt: "Streamer watch parties" },
  { id: "public", logo: "/watch-party-logo.svg", alt: "TalkAbtIT watch parties" },
];

function matches(p: LiveParty, type: Filter, needle: string): boolean {
  if (type !== "all" && p.kind !== type) return false;
  if (!needle) return true;
  return [p.show, p.host ?? "", p.service, p.code, p.kind === "public" ? "talkabtit" : "twitch"]
    .join(" ")
    .toLowerCase()
    .includes(needle);
}

export default function PartiesBrowser() {
  const { status, live, soon, lookup } = useLiveParties();
  const [type, setType] = useState<Filter>("all");
  const [q, setQ] = useState("");

  // Read the filter from the address once (static page: no server to do it).
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const t = sp.get("type");
    if (t === "twitch" || t === "public") setType(t);
    const query = sp.get("q");
    if (query) setQ(query.slice(0, 80));
  }, []);

  // …and keep it there, so the view can be shared or reloaded.
  useEffect(() => {
    const sp = new URLSearchParams();
    if (type !== "all") sp.set("type", type);
    if (q.trim()) sp.set("q", q.trim());
    const qs = sp.toString();
    const next = `${window.location.pathname}${qs ? `?${qs}` : ""}`;
    if (next !== `${window.location.pathname}${window.location.search}`) window.history.replaceState(null, "", next);
  }, [type, q]);

  const needle = q.trim().toLowerCase();
  const liveShown = live.filter((p) => matches(p, type, needle));
  const soonShown = soon.filter((p) => matches(p, type, needle));
  const liveTitle = type === "twitch" ? "Streamer parties live now" : type === "public" ? "TalkAbtIT parties live now" : "Live now";

  return (
    <div className="wrap">
      <h1 className="pt-sr">Live watch parties</h1>

      <div className="pt-controls">
        <div className="pt-kinds" role="group" aria-label="Party type">
          {KINDS.map((k) => {
            const on = type === k.id;
            return (
              <button
                key={k.id}
                type="button"
                className={`pt-kind pt-kind-${k.id}${type !== "all" && !on ? " pt-kind-dim" : ""}`}
                aria-pressed={on}
                onClick={() => setType(on ? "all" : k.id)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={k.logo} alt={k.alt} width={1230} height={317} />
              </button>
            );
          })}
        </div>
        <div className="pt-search">
          <label htmlFor="pt-q" className="pt-sr">Search parties</label>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9198A6" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <input
            id="pt-q"
            type="search"
            placeholder="Search shows, streamers or services"
            value={q}
            maxLength={80}
            autoComplete="off"
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      {soonShown.length > 0 && (
        <section className="pt-section" aria-label="Starting soon">
          <h2>
            Starting soon <span>· {soonShown.length}</span>
          </h2>
          <div className="pt-scroll pt-soon">
            {soonShown.map((p) => (
              <SoonCard key={p.key} p={p} lookup={lookup} />
            ))}
          </div>
        </section>
      )}

      <section className="pt-section" aria-label={liveTitle} aria-busy={status === "loading"}>
        <h2>
          {liveTitle} {status === "ready" && <span>· {liveShown.length}</span>}
        </h2>
        {status === "loading" ? (
          <div className="pt-note">
            <span>Finding live parties…</span>
          </div>
        ) : status === "error" ? (
          <div className="pt-note">
            <strong>Couldn&rsquo;t load the parties</strong>
            <span>Check your connection. This page tries again every 30 seconds.</span>
          </div>
        ) : liveShown.length === 0 ? (
          needle ? (
            <div className="pt-note">
              <strong>No live parties match &ldquo;{q.trim()}&rdquo;</strong>
              <span>Try a show name, a streamer, or a service like Netflix.</span>
              <button type="button" onClick={() => setQ("")}>Clear search</button>
            </div>
          ) : (
            <div className="pt-note">
              <strong>Nothing live right now</strong>
              <span>
                {type === "twitch" ? (
                  <>Streamer parties show up here the moment a streamer goes live. <a href="/streamer-party/">Host your own</a></>
                ) : (
                  <>See what&rsquo;s coming on the <a href="/watch-party/schedule/">watch party schedule</a>.</>
                )}
              </span>
            </div>
          )
        ) : (
          <div className={`pt-scroll pt-live${liveShown.length === 1 ? " pt-live-one" : ""}`}>
            {liveShown.map((p) => (
              <LivePartyCard key={p.key} p={p} lookup={lookup} size="browse" />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
