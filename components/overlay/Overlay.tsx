"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { loginFromQuery, useStreamerParty, type StreamerParty } from "@/lib/streamer-party";
import { WIDGET_INFO, type Widget } from "@/lib/overlay-widgets";
import { HostLockup, HostStatus, JoinBanner, NowWatching, PartyCount, UpNext, WatchAlong } from "./Widgets";
import { SAMPLE } from "./sample";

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

function WidgetBody({ widget, p, live, login, now }: { widget: Widget; p: StreamerParty; live: boolean; login: string; now?: number }) {
  return (
    <>
      {widget === "host" && <HostLockup p={p} />}
      {widget === "party-count" && <PartyCount p={p} />}
      {widget === "host-status" && <HostStatus p={p} />}
      {widget === "now-watching" && <NowWatching p={p} live={live} now={now} />}
      {widget === "up-next" && <UpNext p={p} />}
      {widget === "watch-along" && <WatchAlong login={login} />}
      {widget === "join-banner" && <JoinBanner login={login} />}
    </>
  );
}

/// In OBS: true while streaming or recording, false when neither, null when
/// OBS won't say (the source's page permissions are off) — then no preview.
function useObsOnAir(): boolean | null {
  const [onAir, setOnAir] = useState<boolean | null>(null);
  useEffect(() => {
    const obs = (window as unknown as { obsstudio?: { getStatus?: (cb: (s: { streaming?: boolean; recording?: boolean } | null) => void) => void } }).obsstudio;
    if (!obs || typeof obs.getStatus !== "function") return;
    const check = () => {
      try {
        obs.getStatus!((s) => setOnAir(!!(s && (s.streaming || s.recording))));
      } catch {
        setOnAir(null);
      }
    };
    check();
    const evs = ["obsStreamingStarted", "obsStreamingStopped", "obsRecordingStarted", "obsRecordingStopped"];
    evs.forEach((e) => window.addEventListener(e, check));
    return () => evs.forEach((e) => window.removeEventListener(e, check));
  }, []);
  return onAir;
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
    if (Number.isFinite(scale) && scale >= 0.25 && scale <= 4 && scale !== 1) {
      s.transform = `scale(${scale})`;
      s["--ov-s"] = String(scale);
    }
    setStyle(s as CSSProperties);
  }, []);
  // Realtime only where the pause shows the moment it happens.
  const live = widget === "host-status" || widget === "now-watching";
  const state = useStreamerParty(login ?? null, { live });
  const obsOnAir = useObsOnAir();
  // The preview's rendered size, for the tab note (some widgets grow with the name).
  const stageRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<string | null>(null);
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      let w = 0, h = 0;
      const top = el.getBoundingClientRect();
      for (const k of Array.from(el.children)) {
        if (k.classList.contains("ov-preview-tag")) continue;
        const b = k.getBoundingClientRect();
        w = Math.max(w, b.right - top.left);
        h = Math.max(h, b.bottom - top.top);
      }
      setSize(`${Math.ceil(w)} \u00d7 ${Math.ceil(h)}`);
    };
    measure();
    document.fonts?.ready.then(measure);
  });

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
  // Nothing real to show: preview the widget with sample data at its real
  // size, so it can be placed in the scene. In OBS only while neither
  // streaming nor recording; on air it stays invisible until the party.
  if (!visible && state.status !== "loading" && (!inObs || obsOnAir === false)) {
    const info = WIDGET_INFO[widget];
    const sample: StreamerParty = { ...SAMPLE, hostLogin: login, hostName: login, hostUrl: `https://twitch.tv/${login}` };
    const why =
      state.status === "offline"
        ? `${login} isn\u2019t hosting a Twitch watch party right now.`
        : widget === "up-next"
          ? "There\u2019s no next episode lined up."
          : `${login}\u2019s party hasn\u2019t started yet.`;
    return (
      <div className="ov-preview-wrap">
        <div ref={stageRef} className={`ov-stage ov-preview${inObs ? " ov-fit" : ""}`} style={style} data-widget={widget} data-status="preview">
          <WidgetBody widget={widget} p={sample} live login={login} now={0} />
          <div className="ov-preview-tag">Preview</div>
        </div>
        {!inObs && (
          <div className="ov-setup ov-tab-note">
            <b>{info.name}</b> overlay for <b>{login}</b>{size && <> &middot; {size}</>}
            <br />
            Above is sample data. {why} The real overlay replaces it once the party is live. In OBS the preview
            shows while you aren&rsquo;t streaming or recording, so you can place it; on air it stays invisible
            until your party starts.
          </div>
        )}
      </div>
    );
  }
  return (
    <div className={`ov-stage${inObs ? " ov-fit" : ""}${visible ? "" : " ov-hidden"}`} style={style} data-widget={widget} data-status={state.status}>
      {visible && p && <WidgetBody widget={widget} p={p} live={isLive} login={login} />}
    </div>
  );
}
