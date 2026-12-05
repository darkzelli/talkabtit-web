"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Qr from "./Qr";
import {
  episodeCode,
  fmtClock,
  loginFromQuery,
  partyDuration,
  partyPosition,
  useStreamerParty,
  type StreamerParty,
} from "@/lib/streamer-party";
import type { Widget } from "@/lib/overlay-widgets";

// One OBS browser source. Each shows the streamer's running Twitch watch
// party (or their next one) and fades out when they aren't hosting.

const JOIN_HOST = "talkabtit.app";

const TwitchGlyph = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#A970FF"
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

function HostLockup({ p }: { p: StreamerParty }) {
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

function PartyCount({ p }: { p: StreamerParty }) {
  return (
    <div className="ov-pill">
      <PeopleIcon />
      <span className="ov-num">{p.watching.toLocaleString()} in the party</span>
    </div>
  );
}

function HostStatus({ p }: { p: StreamerParty }) {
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

function NowWatching({ p, live }: { p: StreamerParty; live: boolean }) {
  const pos = partyPosition(p);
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
          <span className="ov-chip ov-chip-gold ov-num">Starts in {fmtClock((p.startsAt - Date.now()) / 1000)}</span>
        </div>
      )}
    </div>
  );
}

function UpNext({ p }: { p: StreamerParty }) {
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

function WatchAlong({ login }: { login: string }) {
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

function JoinBanner({ login }: { login: string }) {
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

/// Which parties a widget shows for: some only while the episode is on,
/// the join ones from the moment a party is scheduled.
function shows(widget: Widget, status: string, p: StreamerParty | null): boolean {
  if (!p || (status !== "live" && status !== "upcoming")) return false;
  const live = status === "live";
  switch (widget) {
    case "party-count":
    case "host-status":
      return live;
    case "up-next":
      return live && !!p.next;
    default:
      return true;
  }
}

export default function Overlay({ widget }: { widget: Widget }) {
  const [login, setLogin] = useState<string | null | undefined>(undefined);
  const [style, setStyle] = useState<CSSProperties>({});
  useEffect(() => {
    setLogin(loginFromQuery());
    const q = new URLSearchParams(window.location.search);
    const s: Record<string, string> = {};
    const accent = (q.get("accent") || "").replace(/^#/, "");
    if (/^[0-9a-fA-F]{6}$/.test(accent)) s["--ov-accent"] = `#${accent}`;
    const scale = Number(q.get("scale"));
    if (Number.isFinite(scale) && scale >= 0.25 && scale <= 4 && scale !== 1) s.transform = `scale(${scale})`;
    setStyle(s as CSSProperties);
  }, []);
  // Realtime only where the pause shows the moment it happens.
  const live = widget === "host-status" || widget === "now-watching";
  const state = useStreamerParty(login ?? null, { live });

  if (login === undefined) return null;
  if (login === null) {
    return (
      <div className="ov-setup">
        Add <b>?u=</b>your Twitch login to this link — copy it from the TalkAbtIt pop-up&rsquo;s OBS overlays card.
      </div>
    );
  }
  const p = state.party;
  const visible = shows(widget, state.status, p);
  const isLive = state.status === "live";
  return (
    <div className={`ov-stage${visible ? "" : " ov-hidden"}`} style={style} data-widget={widget} data-status={state.status}>
      {visible && p && (
        <>
          {widget === "host" && <HostLockup p={p} />}
          {widget === "party-count" && <PartyCount p={p} />}
          {widget === "host-status" && <HostStatus p={p} />}
          {widget === "now-watching" && <NowWatching p={p} live={isLive} />}
          {widget === "up-next" && <UpNext p={p} />}
          {widget === "watch-along" && <WatchAlong login={login} />}
          {widget === "join-banner" && <JoinBanner login={login} />}
        </>
      )}
    </div>
  );
}
