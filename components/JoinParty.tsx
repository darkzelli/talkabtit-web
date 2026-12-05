"use client";

import { useEffect, useState } from "react";
import { CHROME_STORE_URL } from "@/lib/seo";
import {
  LOGIN_RE,
  episodeCode,
  fmtClock,
  partyPosition,
  useStreamerParty,
  type StreamerParty,
} from "@/lib/streamer-party";

// /p/<twitch login>: a streamer's join link (shown on stream and in the QR
// code). GitHub Pages serves 404.html for any path it doesn't have, so the
// 404 page mounts this; it takes over only when the path is /p/<login>.
export const JOIN_PATH_RE = /^\/p\/([A-Za-z0-9_]{1,25})\/?$/;

function loginFromPath(): string | null {
  const m = JOIN_PATH_RE.exec(window.location.pathname);
  const login = m ? m[1].toLowerCase() : "";
  return LOGIN_RE.test(login) ? login : null;
}

function Steps({ p }: { p: StreamerParty | null }) {
  return (
    <ol className="join-steps">
      <li>
        <span className="join-step-n">1</span>
        <div>
          <b>Add TalkAbtIt to Chrome</b>
          <span>Free. It puts the party&rsquo;s chat next to your player.</span>
        </div>
      </li>
      <li>
        <span className="join-step-n">2</span>
        <div>
          <b>Open the episode{p ? ` on ${p.service}` : ""}</b>
          <span>You watch on your own account — nobody streams the show.</span>
        </div>
      </li>
      <li>
        <span className="join-step-n">3</span>
        <div>
          <b>Hit play</b>
          <span>TalkAbtIt keeps you synced with the host, pauses included.</span>
        </div>
      </li>
    </ol>
  );
}

function JoinCard({ login }: { login: string }) {
  const state = useStreamerParty(login);
  const p = state.party;
  useEffect(() => {
    document.title = p ? `Watch ${p.show} with ${p.hostName} — TalkAbtIT` : `Watch with ${login} — TalkAbtIT`;
  }, [p, login]);

  if (state.status === "loading") {
    return <p className="join-sub">Looking up {login}&rsquo;s watch party…</p>;
  }

  if (!p) {
    return (
      <>
        <span className="join-eyebrow">Watch party</span>
        <h1 className="display join-title">{login} isn&rsquo;t hosting right now</h1>
        <p className="join-sub">
          Get set up now and you&rsquo;ll be ready the next time they go live. Keep this link — it always points
          at their party.
        </p>
        <div className="join-actions">
          <a className="btn btn-brand join-cta" href={CHROME_STORE_URL} data-cta="join-offline">
            Add TalkAbtIt — it&rsquo;s free
          </a>
          <a className="btn join-ghost" href={`https://twitch.tv/${login}`} target="_blank" rel="noopener noreferrer">
            {login} on Twitch
          </a>
        </div>
        <Steps p={null} />
      </>
    );
  }

  const live = state.status === "live";
  const code = episodeCode(p);
  const paused = !!p.hostPb?.paused;
  return (
    <>
      <span className={`join-eyebrow${live ? " join-live" : ""}`}>
        {live ? (paused ? "Live · host paused" : "Live now") : `Starts in ${fmtClock((p.startsAt - Date.now()) / 1000)}`}
        {live && p.watching > 0 ? ` · ${p.watching.toLocaleString()} in the party` : ""}
      </span>
      <h1 className="display join-title">
        Watch {p.show} with {p.hostName}
      </h1>
      <p className="join-sub">
        {[code, p.title].filter(Boolean).join(" — ") || p.service}
        {live ? ` · the party is at ${fmtClock(partyPosition(p))}` : ""}
        {p.runPosition != null && p.runCount != null ? ` · episode ${p.runPosition} of ${p.runCount}` : ""}
      </p>
      <div className="join-actions">
        <a className="btn btn-brand join-cta" href={CHROME_STORE_URL} data-cta="join-party">
          Add TalkAbtIt — it&rsquo;s free
        </a>
        {p.watchUrl && (
          <a className="btn join-ghost" href={p.watchUrl} target="_blank" rel="noopener noreferrer">
            Open on {p.service}
          </a>
        )}
      </div>
      <Steps p={p} />
      {p.hostUrl && (
        <p className="join-foot">
          The stream:{" "}
          <a href={p.hostUrl} target="_blank" rel="noopener noreferrer">
            {p.hostUrl.replace(/^https:\/\/(www\.)?/, "")}
          </a>
        </p>
      )}
    </>
  );
}

export default function JoinParty() {
  const [login, setLogin] = useState<string | null>(null);
  useEffect(() => {
    setLogin(loginFromPath());
  }, []);
  if (!login) return null;
  return (
    <main className="join">
      <div className="join-inner">
        <a href="/" aria-label="TalkAbtIt home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="join-logo" src="/overlay/logo-full-watchparty-twitch.svg" alt="TalkAbtIt Watch Party" />
        </a>
        <JoinCard login={login} />
      </div>
    </main>
  );
}
