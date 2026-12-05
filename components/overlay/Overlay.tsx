"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { loginFromQuery, useStreamerParty, type StreamerParty } from "@/lib/streamer-party";
import { WIDGET_INFO, type Widget } from "@/lib/overlay-widgets";
import { HostLockup, HostStatus, JoinBanner, NowWatching, PartyCount, UpNext, WatchAlong } from "./Widgets";

// One OBS browser source. Each shows the streamer's running Twitch watch
// party (or their next one) and fades out when they aren't hosting.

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
  // OBS's browser source exposes window.obsstudio. Outside OBS (someone
  // opening the link in a tab to check it) an empty overlay explains itself
  // instead of showing a blank page; inside OBS it stays invisible.
  const [inObs, setInObs] = useState(true);
  useEffect(() => {
    setInObs("obsstudio" in window);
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
  if (!visible && !inObs && state.status !== "loading") {
    const name = WIDGET_INFO[widget].name;
    const why =
      state.status === "offline"
        ? `${login} isn\u2019t hosting a Twitch watch party right now.`
        : widget === "up-next"
          ? "There\u2019s no next episode lined up."
          : `${login}\u2019s party hasn\u2019t started yet.`;
    return (
      <div className="ov-setup ov-tab-note">
        <b>{name}</b> overlay for <b>{login}</b>
        <br />
        Nothing to show: {why} It appears here, and in OBS, once the party is live. In OBS it stays invisible
        until then, so you can leave it in your scene.
      </div>
    );
  }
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
