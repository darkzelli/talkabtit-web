"use client";

import { useState } from "react";
import { NowWatching, WatchAlong } from "./overlay/Widgets";
import { SAMPLE } from "./overlay/sample";

// /streamer-party/ "adding them to OBS" walkthrough, built like the homepage's How
// it works: the numbered step list on the left drives the stage on the right.
// The stages are CSS remakes (the pop-up's OBS card, OBS's Sources menu, the
// Browser source properties, a finished scene), not screenshots, so they
// never go stale. `fontClass` carries the overlay fonts for the scene preview.
const STEPS = [
  {
    title: "Copy a link",
    body: "Open the TalkAbtIT pop-up and expand OBS overlays. Every source has its own Copy button and size, with your Twitch login already in the link.",
  },
  {
    title: "Add a Browser source",
    body: "In OBS, under Sources click + and pick Browser. Name it — “TalkAbtIT Now watching” — and click OK.",
  },
  {
    title: "Paste it and set the size",
    body: "Paste the link into URL and type in the width and height from the pop-up. Leave the custom CSS alone; the background is already transparent.",
  },
  {
    title: "Place it in your scene",
    body: "Drag it where you want it. Overlays stay invisible until you go live, so you can leave them in your scene for good. Repeat for each one you want.",
  },
];

const ROWS: [string, string][] = [
  ["Now watching", "760 × 240"],
  ["Watch along", "620 × 170"],
  ["Host status", "220 × 56"],
  ["Join banner", "1280 × 130"],
];

function Stage({ step, fontClass }: { step: number; fontClass: string }) {
  if (step === 0)
    return (
      <div className="obs-mock obs-mock-center">
        <div className="obs-popup">
          <div className="obs-popup-head">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/mark.svg" alt="" width={18} height={18} />
            OBS overlays
          </div>
          {ROWS.map(([name, size], i) => (
            <div className="obs-popup-row" key={name}>
              <span className="obs-popup-name">{name}</span>
              <span className="obs-popup-size">{size}</span>
              <span className={`obs-popup-copy${i === 0 ? " obs-popup-copied" : ""}`}>{i === 0 ? "Copied" : "Copy"}</span>
            </div>
          ))}
        </div>
      </div>
    );
  if (step === 1)
    return (
      <div className="obs-mock obs-mock-obs">
        <div className="obs-dock">
          <div className="obs-dock-title">Sources</div>
          <div className="obs-dock-item">Webcam</div>
          <div className="obs-dock-item">Game Capture</div>
          <div className="obs-dock-bar">
            <span className="obs-plus">+</span>
            <span>−</span>
            <span>⚙</span>
          </div>
        </div>
        <div className="obs-menu">
          {["Audio Input Capture", "Browser", "Color Source", "Display Capture", "Image", "Text"].map((m) => (
            <div key={m} className={`obs-menu-item${m === "Browser" ? " obs-menu-on" : ""}`}>
              {m}
            </div>
          ))}
        </div>
      </div>
    );
  if (step === 2)
    return (
      <div className="obs-mock obs-mock-center">
        <div className="obs-props">
          <div className="obs-props-title">Properties for “TalkAbtIT Now watching”</div>
          <label className="obs-field">
            <span>URL</span>
            <span className="obs-input obs-input-on">talkabtit.app/overlay/now-watching/?u=yourname</span>
          </label>
          <label className="obs-field">
            <span>Width</span>
            <span className="obs-input obs-input-on obs-input-num">760</span>
          </label>
          <label className="obs-field">
            <span>Height</span>
            <span className="obs-input obs-input-on obs-input-num">240</span>
          </label>
          <label className="obs-field">
            <span>Custom CSS</span>
            <span className="obs-input obs-input-dim">body {"{"} background-color: rgba(0, 0, 0, 0); …</span>
          </label>
          <div className="obs-props-ok">OK</div>
        </div>
      </div>
    );
  return (
    <div className={`obs-mock obs-scene ov-root ${fontClass}`}>
      <div className="obs-scene-cam" aria-hidden="true" />
      {/* bottom-left stack: the QR card sitting right above Now watching */}
      <div className="obs-scene-stack">
        <div className="obs-scene-along">
          <WatchAlong login="yourname" />
        </div>
        <div className="obs-scene-now">
          <NowWatching p={SAMPLE} live now={0} />
        </div>
      </div>
    </div>
  );
}

export default function ObsSetup({ fontClass }: { fontClass: string }) {
  const [active, setActive] = useState(0);
  return (
    <div className="how-grid obs-how">
      <div className="how-side">
        <span className="kicker">Setup</span>
        <h2 className="display">Put the party on your stream.</h2>
        <ol className="how-steps">
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <button
                type="button"
                className={i === active ? "how-step how-step-on" : "how-step"}
                aria-current={i === active}
                onClick={() => setActive(i)}
              >
                <span className="how-step-num">{i + 1}</span>
                <span className="how-step-bar" aria-hidden="true" />
                {s.title}
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div className="how-stage">
        <div className="how-media obs-media">
          {STEPS.map((s, i) => (
            <div key={s.title} className="obs-stage-item" style={i === active ? undefined : { visibility: "hidden" }} aria-hidden={i !== active}>
              <Stage step={i} fontClass={fontClass} />
            </div>
          ))}
        </div>
        <div className="how-caption">
          {STEPS.map((s, i) => (
            <div key={s.title} className="how-caption-item" style={i === active ? undefined : { visibility: "hidden" }} aria-hidden={i !== active}>
              <h3 className="how-step-title">{s.title}</h3>
              <p className="how-step-body">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
