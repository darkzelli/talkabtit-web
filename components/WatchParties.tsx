import { featuredParty, formatPartyStart, loadWatchParties, partyStatus } from "@/lib/watch-parties";
import LiveNow from "./LiveNow";
import "./watch-party.css";
import "./live-parties.css";

// Homepage watch-party section, two halves. Left: streamer watch parties
// (the purple Twitch lockup), the whole card linking to /streamer-party/. Right:
// the public parties — the lockup, one line on what a party is, the link to
// the explainer at /watch-party/, and the live/next party as a card (or an
// empty card when nothing is on the calendar), linking to /watch-party/schedule/.
// Under each half, "Live now" (components/LiveNow.tsx): the parties of that
// kind playing right now, read in the browser, with View all → /parties/.
function Arrow() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export default function WatchParties() {
  const party = featuredParty(loadWatchParties());
  const live = party ? partyStatus(party) === "live" : false;
  const season = party?.season == null ? null : party.season >= 1900 ? `${party.season}` : `S${party.season}`;
  return (
    <section id="watch-party" className="wp-band band">
      <div className="wrap wp-duo">
        <a className="wp-streamer" href="/streamer-party/" data-cta="home-streamers">
          <img className="wp-streamer-logo" src="/overlay/logo-full-watchparty-twitch.svg" alt="TalkAbtIT Watch Party for Twitch streamers" width={1230} height={317} />
          <span className="wp-streamer-kicker">
            <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="currentColor" d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z" />
            </svg>
            For Twitch streamers
          </span>
          <strong className="wp-streamer-title">Watch live with your chat.</strong>
          <span className="wp-streamer-sub">
            Your viewers watch on their own accounts, synced to your player — pauses included. Free OBS overlays put the party on stream.
          </span>
          <span className="wp-streamer-go">How streamer parties work <Arrow /></span>
        </a>

        <div className="wp-public">
          <div className="wp-band-copy">
            <img className="wp-logo" src="/watch-party-logo.svg" alt="TalkAbtIT Watch Party" width={1230} height={317} />
            <h2 className="wp-band-sub">
              Live public watch parties for the most anticipated episodes. Up to 200 users.
            </h2>
            <a className="btn btn-white btn-icon" href="/watch-party/">
              How watch parties work <Arrow />
            </a>
          </div>

          <a className={`wp-up${live ? " wp-up-live" : ""}`} href="/watch-party/schedule/" data-cta="watch-party-next">
            <span className="wp-up-poster" aria-hidden="true">
              {party?.poster ? (
                <img src={party.poster} alt="" width={210} height={295} decoding="async" />
              ) : (
                <img className="wp-up-poster-mark" src="/mark.svg" alt="" width={64} height={64} />
              )}
            </span>
            <span className="wp-up-body">
              <span className="wp-up-label">
                {live ? <span className="wp-live-tag"><span className="wp-dot" aria-hidden="true" />Live now</span> : party ? "Up next" : "On the schedule"}
              </span>
              {party ? (
                <>
                  <strong className="wp-up-show">
                    {party.showName || party.title}
                    {season && <> <span className="wp-up-ep">{season}{party.episode != null && <> · E{party.episode}</>}</span></>}
                  </strong>
                  <span className="wp-up-when">
                    {live ? "Started " : ""}{formatPartyStart(party.start)}
                    {party.service && <> · on {party.service.label}</>}
                  </span>
                </>
              ) : (
                <>
                  <strong className="wp-up-show">Nothing scheduled yet</strong>
                  <span className="wp-up-when">The next party lands here the moment it&apos;s on the calendar.</span>
                </>
              )}
              <span className="wp-up-go">{live ? "Join now" : "See the schedule"} <Arrow /></span>
            </span>
          </a>
        </div>

        <LiveNow kind="twitch" />
        <LiveNow kind="public" />
      </div>
    </section>
  );
}
