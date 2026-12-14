"use client";

import Qr from "./Qr";
import { episodeCode, fmtClock, partyDuration, partyPosition, type StreamerParty } from "@/lib/streamer-party";

// The seven OBS browser-source widgets, shared by the live overlay pages
// (/overlay/<widget>/) and the previews on /streamer-party/. Styles: app/overlay/overlay.css.

export const JOIN_HOST = "talkabtit.app";

export const TwitchGlyph = ({ size = 22, color = "#A970FF" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill={color}
      d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z"
    />
  </svg>
);

const PeopleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#C9A8FF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
    <path d="M16 4.6a3.5 3.5 0 0 1 0 6.8" />
    <path d="M18.5 14.4c1.9.8 3 2.8 3 5.6" />
  </svg>
);

const Mark = ({ w = 22, h = 26 }: { w?: number; h?: number }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src="/overlay/mark-twitch.svg" alt="" width={w} height={h} style={{ display: "block" }} />
);

function episodeLine(p: { season: number | null; episode: number | null; title: string | null }, fallback: string) {
  const code = episodeCode(p);
  if (code && p.title) return `${code} — ${p.title}`;
  return code || p.title || fallback;
}

export function HostLockup({ p }: { p: StreamerParty }) {
  return (
    <div className="ov-panel ov-purple ov-lockup">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="ov-lockup-logo" src="/overlay/logo-full-watchparty-twitch.svg" alt="TalkAbtIt Watch Party" />
      <div className="ov-divider" />
      <div className="ov-hosted">
        <div className="ov-eyebrow">Hosted by</div>
        <div className="ov-hosted-name ov-display">
          <TwitchGlyph />
          <span>{p.hostName}</span>
        </div>
      </div>
    </div>
  );
}

export function PartyCount({ p }: { p: StreamerParty }) {
  return (
    <div className="ov-pill">
      <PeopleIcon />
      <span className="ov-num">{p.watching.toLocaleString("en-US")} in the party</span>
    </div>
  );
}

export function HostStatus({ p }: { p: StreamerParty }) {
  if (p.hostPb?.paused) {
    return (
      <div className="ov-pill ov-paused">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="#FFB91F" aria-hidden="true">
          <rect x="6" y="5" width="4" height="14" rx="1" />
          <rect x="14" y="5" width="4" height="14" rx="1" />
        </svg>
        Host paused
      </div>
    );
  }
  return (
    <div className="ov-pill ov-synced">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#C9A8FF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 6L9 17l-5-5" />
      </svg>
      Synced to host
    </div>
  );
}

/// `now` pins the clock (the /streamer-party/ preview renders the same on the
/// server and in the browser); the live overlay leaves it to the real clock.
export function NowWatching({ p, live, now }: { p: StreamerParty; live: boolean; now?: number }) {
  const t = now ?? Date.now();
  const pos = partyPosition(p, t);
  const dur = partyDuration(p);
  const pct = Math.max(0, Math.min(100, (pos / dur) * 100));
  const paused = !!p.hostPb?.paused;
  return (
    <div className="ov-panel ov-now">
      <div className="ov-now-head">
        <div className="ov-now-label">
          <Mark />
          <span className="ov-eyebrow">{live ? (paused ? "Paused" : "Now watching") : "Up first"}</span>
        </div>
        <div className="ov-chips">
          <span className="ov-chip">{p.service}</span>
          {p.runPosition != null && p.runCount != null && (
            <span className="ov-chip ov-chip-purple ov-num">
              Episode {p.runPosition} of {p.runCount}
            </span>
          )}
        </div>
      </div>
      <div>
        <div className="ov-show ov-display">{p.show}</div>
        <div className="ov-ep">{episodeLine(p, p.service)}</div>
      </div>
      {live ? (
        <div className="ov-progress">
          <span className="ov-num" style={{ fontWeight: 600 }}>{fmtClock(pos)}</span>
          <div className="ov-track">
            <div className={`ov-fill${paused ? " ov-paused-fill" : ""}`} style={{ width: `${pct}%` }} />
            <div className={`ov-knob${paused ? " ov-paused-knob" : ""}`} style={{ left: `${pct}%` }} />
          </div>
          <span className="ov-num" style={{ color: "var(--ov-dim)" }}>{fmtClock(dur)}</span>
        </div>
      ) : (
        <div className="ov-progress">
          <span className="ov-chip ov-chip-gold ov-num">Starts in {fmtClock((p.startsAt - t) / 1000)}</span>
        </div>
      )}
    </div>
  );
}

export function UpNext({ p }: { p: StreamerParty }) {
  const n = p.next!;
  const line = episodeLine(n, n.show || "Next episode");
  return (
    <div className="ov-panel ov-upnext">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFB91F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 4l14 8-14 8z" />
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
        <div className="ov-upnext-label">UP NEXT</div>
        <div className="ov-upnext-ep">{line}</div>
      </div>
    </div>
  );
}

export function WatchAlong({ login }: { login: string }) {
  return (
    <div className="ov-panel ov-along">
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <div className="ov-eyebrow">Watch along</div>
        <div className="ov-along-url ov-display">
          {JOIN_HOST}/p/<span>{login}</span>
        </div>
        <div className="ov-along-sub">Get the extension, hit play, you&rsquo;re synced.</div>
      </div>
      <div className="ov-qr">
        <Qr text={`https://${JOIN_HOST}/p/${login}`} size={112} />
      </div>
    </div>
  );
}

export function JoinBanner({ login }: { login: string }) {
  return (
    <div className="ov-panel ov-purple ov-banner">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="ov-banner-logo" src="/overlay/logo-full-watchparty-twitch.svg" alt="TalkAbtIt Watch Party" />
      <div className="ov-divider" style={{ height: 44 }} />
      <div className="ov-banner-text">
        <div className="ov-banner-title ov-display">Watch with us on your own account</div>
        <div className="ov-banner-sub">Add the extension, open the link, hit play — you&rsquo;ll be synced to the host.</div>
      </div>
      <div className="ov-banner-cta ov-display">
        {JOIN_HOST}/p/{login}
      </div>
    </div>
  );
}
