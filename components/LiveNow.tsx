"use client";

import { useLiveParties, type PartyKind } from "@/lib/live-parties";
import { LivePartyCard, TwitchMark } from "./LivePartyCard";

// Homepage "Live now", under each half of the watch-party band: up to two
// rows of cards (four on desktop, two on a phone), then View all → /parties/
// already filtered to that kind. Nothing renders until the first answer
// comes back (or if it fails), so a static page never shows a stale list.
const MAX = 4;

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export default function LiveNow({ kind }: { kind: PartyKind }) {
  const { status, live, lookup } = useLiveParties();
  if (status !== "ready") return null;
  const mine = live.filter((p) => p.kind === kind);
  const twitch = kind === "twitch";
  const n = mine.length;
  const noun = twitch ? (n === 1 ? "streamer party" : "streamer parties") : n === 1 ? "TalkAbtIT party" : "TalkAbtIT parties";
  return (
    <section className={`lp-now lp-now-${kind}`} aria-label={twitch ? "Live streamer parties" : "Live TalkAbtIT parties"}>
      <div className="lp-now-head">
        <span className="lp-now-pill">
          <span className="lp-now-dot" aria-hidden="true" />
          Live now
        </span>
        <span className="lp-now-count">{n ? `${n} ${noun}` : "Nothing live yet"}</span>
      </div>
      {n === 0 ? (
        <div className="lp-empty">
          {twitch ? <TwitchMark size={28} /> : (
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="4" width="18" height="17" rx="2" />
              <path d="M3 9h18M8 2v4M16 2v4" />
            </svg>
          )}
          <span className="lp-empty-text">
            <strong>{twitch ? "No streamer parties live right now" : "No TalkAbtIT party live right now"}</strong>
            <span>
              {twitch ? (
                <>They show up here the moment a streamer goes live. <a href="/streamer-party/">Host your own</a></>
              ) : (
                <>The next one lands on the calendar first. <a href="/watch-party/schedule/">See the schedule</a></>
              )}
            </span>
          </span>
        </div>
      ) : (
        <>
          <div className="lp-now-grid">
            {mine.slice(0, MAX).map((p) => (
              <LivePartyCard key={p.key} p={p} lookup={lookup} />
            ))}
          </div>
          <a className="lp-viewall" href={`/parties/?type=${kind}`} data-cta={`home-live-${kind}`}>
            {n > MAX ? `View all ${n} ${noun}` : "View all live parties"} <Arrow />
          </a>
        </>
      )}
    </section>
  );
}
