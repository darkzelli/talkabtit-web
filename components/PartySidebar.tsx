"use client";

import { useState } from "react";
import { AvatarGlyph } from "./Customize";
import { TwitchGlyph } from "./overlay/Widgets";

// CSS remake of the extension's sidebar during a live party (content.js /
// content.css: the .tbx-live header, live bar and Live chat feed), for
// /watch-party/ (red, a TalkAbtIT party) and /streamer-party/ (purple, a
// Twitch party: "× host" under the lockup, Follow host + Auto catch-up, and
// the host's Twitch chat mirrored into the feed). The Twitch one opens on the
// header's stream page (the host's live stream in the sidebar); its screen
// button flips back to the episode, as in the extension. Styles: party-sidebar.css.

type Row =
  | { kind: "tbx"; name: string; color: string; av: "still" | "gif" | { glyph: "flag" | "crown" | "popcorn"; bg: string }; ts: string; clock: string; body: string; host?: boolean }
  | { kind: "twitch"; name: string; color: string; ts: string; clock: string; body: string; mod?: boolean; host?: boolean };

const RED_ROWS: Row[] = [
  { kind: "tbx", name: "renn", color: "#6EE7A0", av: { glyph: "flag", bg: "#1E3A2F" }, ts: "13:02", clock: "9:13 PM", body: "the music cutting out right there 😭" },
  { kind: "tbx", name: "ozani", color: "#FFB91F", av: "gif", ts: "13:09", clock: "9:13 PM", body: "everyone hold your breath for this hallway" },
  { kind: "tbx", name: "mika_j", color: "#C084FC", av: "still", ts: "13:14", clock: "9:14 PM", body: "WHO turned the lights off" },
  { kind: "tbx", name: "tobi", color: "#22D3EE", av: { glyph: "crown", bg: "#12303A" }, ts: "13:14", clock: "9:14 PM", body: "nope. nope nope nope" },
];

const TWITCH_ROWS: Row[] = [
  { kind: "twitch", name: "lunaticfringe", color: "#FF7AB6", ts: "13:02", clock: "9:13 PM", body: "the music cutting out right there", mod: true },
  { kind: "tbx", name: "renn", color: "#6EE7A0", av: { glyph: "flag", bg: "#1E3A2F" }, ts: "13:09", clock: "9:13 PM", body: "everyone hold your breath for this hallway" },
  { kind: "twitch", name: "YourName", color: "#A970FF", ts: "13:11", clock: "9:13 PM", body: "pausing so chat can catch up, 10 sec", host: true },
  { kind: "twitch", name: "pixelbea", color: "#4FC3F7", ts: "13:14", clock: "9:14 PM", body: "WHO turned the lights off" },
  { kind: "tbx", name: "mika_j", color: "#C084FC", av: "still", ts: "13:14", clock: "9:14 PM", body: "nope. nope nope nope" },
];

function HostChip() {
  return (
    <span className="ps-host-chip" title="Streamer">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/overlay/streamer-cam.svg" alt="" width={13} height={13} />
    </span>
  );
}

function FeedRow({ r }: { r: Row }) {
  const twitch = r.kind === "twitch";
  return (
    <div className={`ps-row${twitch ? " ps-row-twitch" : ""}`}>
      {twitch ? (
        <span className="ps-av ps-av-twitch">
          <TwitchGlyph size={14} />
        </span>
      ) : r.av === "still" ? (
        <span className="ps-av pk-av-still" />
      ) : r.av === "gif" ? (
        <span className="ps-av pk-av-gif" />
      ) : (
        <span className="ps-av" style={{ background: r.av.bg }}>
          <AvatarGlyph name={r.av.glyph} size={13} color={r.color} />
        </span>
      )}
      <div className="ps-main">
        <div className="ps-head">
          <span className="ps-name" style={{ color: r.color }}>
            {r.name}
          </span>
          {r.host && <HostChip />}
          {twitch && r.mod && <span className="ps-mod">MOD</span>}
          <span className="ps-chip">{r.ts}</span>
          <span className="ps-chip ps-clock">{r.clock}</span>
        </div>
        <div className="ps-body">{r.body}</div>
      </div>
    </div>
  );
}

// The host's stream as the sidebar shows it: a made-up webcam scene (a
// silhouette at a desk, lit by the TV) in the 16:9 box.
function StreamScene() {
  return (
    <div className="ps-stream-box">
      <svg className="ps-stream-scene" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="ps-tv" cx="0.82" cy="0.3" r="0.9">
            <stop offset="0" stopColor="#6B3FD1" />
            <stop offset="0.45" stopColor="#2A1650" />
            <stop offset="1" stopColor="#0B0716" />
          </radialGradient>
          <linearGradient id="ps-rim" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0" stopColor="#C9A8FF" stopOpacity="0.85" />
            <stop offset="0.5" stopColor="#3A2470" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        <rect width="320" height="180" fill="url(#ps-tv)" />
        <rect x="18" y="26" width="64" height="40" rx="4" fill="#ffffff" opacity="0.05" />
        <circle cx="270" cy="46" r="3" fill="#FF6AD5" opacity="0.8" />
        <circle cx="290" cy="58" r="2" fill="#7FD3FF" opacity="0.7" />
        <path d="M86 180c4-38 30-60 74-60s70 22 74 60Z" fill="#120B22" />
        <path d="M86 180c4-38 30-60 74-60s70 22 74 60Z" fill="url(#ps-rim)" opacity="0.35" />
        <circle cx="160" cy="86" r="30" fill="#120B22" />
        <circle cx="160" cy="86" r="30" fill="url(#ps-rim)" opacity="0.35" />
        <path d="M128 82a32 32 0 0 1 64 0" fill="none" stroke="#1C1236" strokeWidth="9" strokeLinecap="round" />
        <rect x="122" y="78" width="10" height="18" rx="5" fill="#9146FF" />
        <rect x="188" y="78" width="10" height="18" rx="5" fill="#9146FF" />
      </svg>
      <span className="ps-stream-live">LIVE</span>
      <span className="ps-stream-viewers">
        <svg viewBox="0 0 16 16" width="10" height="10" fill="currentColor" aria-hidden="true">
          <circle cx="8" cy="5" r="3" />
          <path d="M2 15c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5Z" />
        </svg>
        412
      </span>
    </div>
  );
}

export default function PartySidebar({ kind }: { kind: "watch-party" | "twitch" }) {
  const twitch = kind === "twitch";
  const [onStream, setOnStream] = useState(twitch);
  const rows = twitch ? TWITCH_ROWS : RED_ROWS;
  const showStream = twitch && onStream;
  return (
    <div className={`ps ${twitch ? "ps-twitch" : "ps-red"}`}>
      <div className="ps-top">
        <div className="ps-lockup-row">
          {twitch && (
            <button
              type="button"
              className={`ps-flip${onStream ? " on" : ""}`}
              onClick={() => setOnStream((v) => !v)}
              aria-pressed={onStream}
              aria-label={onStream ? "Back to the episode" : "Watch YourName live"}
              title={onStream ? "Back to the episode" : "Watch YourName live"}
            >
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M2.5 4h11a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 1 11.5v-6A1.5 1.5 0 0 1 2.5 4z M5.5 15h5" />
                <path d="M6.8 6.6v3.8L10 8.5z" fill="currentColor" />
              </svg>
              {!onStream && <span className="ps-flip-dot" />}
            </button>
          )}
          <div className="ps-lockup" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={twitch ? "/overlay/logo-full-watchparty-twitch.svg" : "/watch-party-logo.svg"}
              alt=""
              width={1230}
              height={317}
            />
            {twitch && (
              <span className="ps-host-x">
                <span className="ps-times">×</span> YourName
              </span>
            )}
          </div>
          <span className="ps-x" aria-hidden="true">✕</span>
        </div>
        {showStream ? (
          <div aria-hidden="true">
            <StreamScene />
            <div className="ps-stream-tools">
              <span className="ps-at">
                <span className="ps-dot" />
                <b>13:14</b>
                <span className="ps-sync">· Following ✓</span>
              </span>
              <span className="ps-pop">
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2.5 3h11a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" />
                  <path d="M8.5 7.5h4.5v4h-4.5z" />
                </svg>
                Pop out
              </span>
            </div>
          </div>
        ) : (
          <div aria-hidden="true">
            <div className="ps-site">Netflix</div>
            <div className="ps-show">Night Shift</div>
            <div className="ps-ep">S2 E5 · The Long Hallway</div>
            <div className="ps-bar">
              <span className="ps-at">
                <span className="ps-dot" />
                Live at <b>13:14</b>
                <span className="ps-watching">{twitch ? "128 watching" : "214 watching"}</span>
              </span>
              <span className="ps-catch">Catch up ▶</span>
              {twitch && (
                <span className="ps-switches">
                  <span className="ps-switch ps-switch-on">
                    Follow host <span className="ps-mini" />
                  </span>
                  <span className="ps-switch">
                    Auto catch-up <span className="ps-mini" />
                  </span>
                </span>
              )}
            </div>
          </div>
        )}
      </div>
      <div className="ps-feed" aria-hidden="true">
        {twitch && (
          <div className="ps-feed-tools">
            <span className="ps-tw-toggle">
              <TwitchGlyph size={13} /> Twitch chat <span className="ps-mini" />
            </span>
          </div>
        )}
        {rows.map((r, i) => (
          <FeedRow r={r} key={i} />
        ))}
      </div>
    </div>
  );
}
