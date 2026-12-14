import { partyHref, posterFor, startLabel, type LiveParty, type Lookup } from "@/lib/live-parties";

// The cards for the live party lists: the homepage's "Live now" (compact),
// /parties/ (bigger, with the host/TalkAbtIT badge and Join) and its
// "Starting soon" row. Streamer parties are purple and open /p/<login>/;
// TalkAbtIT's public parties are red and open the schedule.

const TWITCH_PATH =
  "M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z";

export function TwitchMark({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="lp-glyph">
      <path fill="currentColor" d={TWITCH_PATH} />
    </svg>
  );
}

function Poster({ src, w, h }: { src: string | null; w: number; h: number }) {
  return (
    <span className="lp-poster" aria-hidden="true">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" width={w} height={h} loading="lazy" decoding="async" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="lp-poster-mark" src="/mark.svg" alt="" width={32} height={32} />
      )}
    </span>
  );
}

function Watching({ n }: { n: number }) {
  return (
    <span className="lp-watching">
      <span className="lp-dot" aria-hidden="true" />
      {n.toLocaleString("en-US")} watching
    </span>
  );
}

const meta = (p: LiveParty) => [p.code, p.service].filter(Boolean).join(" · ");

export function LivePartyCard({ p, lookup, size = "home" }: { p: LiveParty; lookup: Lookup | null; size?: "home" | "browse" }) {
  const twitch = p.kind === "twitch";
  const label = twitch ? `${p.show}, hosted by ${p.host} on Twitch` : `${p.show}, a TalkAbtIT watch party`;
  return (
    <a className={`lp-card lp-${p.kind} lp-${size}`} href={partyHref(lookup, p)} aria-label={`Join ${label}`}>
      <Poster src={posterFor(lookup, p)} w={size === "browse" ? 96 : 64} h={size === "browse" ? 138 : 92} />
      <span className="lp-body">
        {size === "browse" ? (
          twitch ? (
            <span className="lp-badge">
              <TwitchMark />
              <span className="lp-1">{p.host}</span>
            </span>
          ) : (
            <span className="lp-badge">TalkAbtIT</span>
          )
        ) : twitch ? (
          <span className="lp-top lp-1">
            <TwitchMark />
            <span className="lp-1">{p.host}</span>
          </span>
        ) : (
          <span className="lp-top lp-top-svc lp-1">{p.service}</span>
        )}
        <strong className="lp-show lp-1">{p.show}</strong>
        <span className="lp-meta lp-1">{size === "home" && !twitch ? p.code : meta(p)}</span>
        <Watching n={p.watching} />
        {size === "browse" && <span className="lp-join">Join &rarr;</span>}
      </span>
    </a>
  );
}

export function SoonCard({ p, lookup }: { p: LiveParty; lookup: Lookup | null }) {
  const twitch = p.kind === "twitch";
  return (
    <a className={`lp-soon lp-soon-${p.kind}`} href={partyHref(lookup, p)}>
      <Poster src={posterFor(lookup, p)} w={52} h={74} />
      <span className="lp-body">
        <span className="lp-soon-tag lp-1">{twitch ? `${p.host} · Twitch` : "TalkAbtIT"}</span>
        <strong className="lp-soon-show lp-1">
          {p.show} {p.code && <span className="lp-soon-code">{p.code}</span>}
        </strong>
        <span className="lp-meta lp-1">
          {startLabel(p.startsAt)} · {p.service}
        </span>
      </span>
    </a>
  );
}
