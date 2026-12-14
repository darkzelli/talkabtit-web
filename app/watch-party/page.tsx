import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import ToolCta from "@/components/ToolCta";
import FaqList, { faqPageJsonLd, type Faq } from "@/components/FaqList";
import PartySidebar from "@/components/PartySidebar";
import { CHROME_STORE_URL, SITE_NAME, SITE_URL, pageMeta } from "@/lib/seo";
import { featuredParty, formatPartyStart, loadWatchParties, partyStatus } from "@/lib/watch-parties";
import "@/components/tools.css";
import "@/components/watch-party.css";
import "@/components/party-sidebar.css";

// The evergreen explainer: what a TalkAbtIT watch party is, how one runs,
// and the questions people ask. Links through to /watch-party/schedule/ for
// whatever is live or on the calendar right now.
export const metadata: Metadata = pageMeta({
  title: "TalkAbtIT Watch Parties: Watch an Episode Live Together",
  description:
    "A TalkAbtIT watch party is one episode the whole crowd watches at once: everyone presses play together and the comments roll in live. See what's on next.",
  path: "/watch-party/",
  absoluteTitle: true,
  social: { description: "One episode, one start time, everyone's comments live beside the player. Free in Chrome." },
});

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

// "How it works": the /streamer-party/ step layout, one glyph per step.
const HOW: { title: string; body: React.ReactNode; icon: React.ReactNode }[] = [
  {
    title: "Pick a party",
    body: (
      <>
        Find it on the <a href="/watch-party/schedule/">schedule</a> and add it to your calendar.
      </>
    ),
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path fillRule="evenodd" d="M7 1.5a1 1 0 0 1 1 1V4h8V2.5a1 1 0 1 1 2 0V4h1.5A2.5 2.5 0 0 1 22 6.5v13a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 19.5v-13A2.5 2.5 0 0 1 4.5 4H6V2.5a1 1 0 0 1 1-1ZM4 9.5v10a.5.5 0 0 0 .5.5h15a.5.5 0 0 0 .5-.5v-10H4Zm3 2.5h3v3H7v-3Z" />
      </svg>
    ),
  },
  {
    title: "Open the episode",
    body: <>With TalkAbtIT installed, the comment panel is already beside the player.</>,
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path fillRule="evenodd" d="M4 3.5h16A2.5 2.5 0 0 1 22.5 6v12a2.5 2.5 0 0 1-2.5 2.5H4A2.5 2.5 0 0 1 1.5 18V6A2.5 2.5 0 0 1 4 3.5Zm5.8 5v7l6.2-3.5-6.2-3.5Z" />
      </svg>
    ),
  },
  {
    title: "Press play on time",
    body: <>Everyone starts together and the comments roll in live. Late? The chat syncs to your spot.</>,
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path fillRule="evenodd" d="M4 2.5h16A2.5 2.5 0 0 1 22.5 5v10a2.5 2.5 0 0 1-2.5 2.5H9.6L5 21.4v-3.9H4A2.5 2.5 0 0 1 1.5 15V5A2.5 2.5 0 0 1 4 2.5ZM7 8.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm5 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm5 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z" />
      </svg>
    ),
  },
];

export default function WatchPartyExplainer() {
  const party = featuredParty(loadWatchParties());
  const live = party ? partyStatus(party) === "live" : false;
  const season = party?.season == null ? null : party.season >= 1900 ? `${party.season}` : `S${party.season}`;

  const FAQS: Faq[] = [
    {
      q: "What is a TalkAbtIT watch party?",
      a: <>A scheduled episode that everyone watches at the same time, each on their own account, with the TalkAbtIT comment section running live beside the player. Nobody shares a screen or a login — you open the episode on Netflix, Hulu, Disney+, HBO Max, Paramount+ or Crunchyroll and press play when the party starts.</>,
      text: "A scheduled episode that everyone watches at the same time, each on their own account, with the TalkAbtIT comment section running live beside the player. Nobody shares a screen or a login — you open the episode on Netflix, Hulu, Disney+, HBO Max, Paramount+ or Crunchyroll and press play when the party starts.",
    },
    {
      q: "Do I need a subscription to the streaming service?",
      a: <>Yes. TalkAbtIT adds the comment section; it doesn&apos;t stream the show. You watch on your own account, and the party is free on top of that.</>,
      text: "Yes. TalkAbtIT adds the comment section; it doesn't stream the show. You watch on your own account, and the party is free on top of that.",
    },
    {
      q: "What if I join late?",
      a: <>Press play whenever you get there. Comments are time-stamped to the episode, so the chat replays in sync with your spot — you see the room&apos;s reaction to each scene as you reach it, not a wall of spoilers.</>,
      text: "Press play whenever you get there. Comments are time-stamped to the episode, so the chat replays in sync with your spot — you see the room's reaction to each scene as you reach it, not a wall of spoilers.",
    },
    {
      q: "Is there a watch party on right now?",
      a: <>The <a href="/watch-party/schedule/">schedule page</a> shows whatever is live or coming up, with a countdown and the episode link. {party ? <>Right now that&apos;s {party.showName || party.title}{season ? ` ${season}${party.episode != null ? ` E${party.episode}` : ""}` : ""}, {live ? "live at the moment" : formatPartyStart(party.start)}.</> : "Nothing is scheduled at the moment."}</>,
      text: `The schedule page at ${SITE_URL}/watch-party/schedule/ shows whatever is live or coming up, with a countdown and the episode link.`,
    },
    {
      q: "Can I host my own watch party?",
      a: <>If you stream on Twitch, yes: <a href="/streamer-party/">streamer watch parties</a> let you host for your chat, with free OBS overlays. Public parties are still picked and scheduled by TalkAbtIT — if there&apos;s an episode you want the whole room for, tell us at <a href="mailto:support@talkabtit.app">support@talkabtit.app</a>.</>,
      text: "If you stream on Twitch, yes: streamer watch parties let you host for your chat, with free OBS overlays. Public parties are still picked and scheduled by TalkAbtIT — if there's an episode you want the whole room for, tell us at support@talkabtit.app.",
    },
  ];

  const jsonLd = faqPageJsonLd(FAQS, `${SITE_URL}/watch-party/#faq`);
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Watch parties", item: `${SITE_URL}/watch-party/` },
    ],
  };

  return (
    <>
      <div className="glow" />
      <Nav sub />
      <main>
        <header className="page-hero wp-page-hero">
          <div className="wrap">
            <div className="wp-explain-hero">
              <div className="wp-hero-copy">
                <img className="wp-logo" src="/watch-party-logo.svg" alt="TalkAbtIT Watch Party" width={1230} height={317} />
                <h1 className="display">
                  Same show, same moment, <span className="wp-ep">everyone&apos;s comments live.</span>
                </h1>
                <p className="lede">
                  One episode or a whole run.
                </p>
                <div className="wp-ctas">
                  <a className="wp-join" href="/watch-party/schedule/" data-cta="watch-party-explainer-schedule">
                    {live ? "A party is live now" : party ? "See what's scheduled" : "See the schedule"} <Arrow />
                  </a>
                  <a className="wp-cal" href={CHROME_STORE_URL} target="_blank" rel="noopener" data-cta="watch-party-explainer">
                    Get TalkAbtIT — free
                  </a>
                </div>
              </div>

              {/* what's on: the live/next party, or an empty card */}
              <a className={`wp-now${live ? " wp-now-live" : ""}`} href="/watch-party/schedule/">
                <span className="wp-now-label">{live ? <span className="wp-live-tag"><span className="wp-dot" aria-hidden="true" />Live now</span> : party ? "Next up" : "On the schedule"}</span>
                {party ? (
                  <>
                    <span className="wp-now-poster">
                      {party.poster ? <img src={party.poster} alt="" width={210} height={295} /> : null}
                    </span>
                    <strong className="wp-now-show">
                      {party.showName || party.title}
                      {season && <> <span className="wp-now-ep">{season}{party.episode != null && <> · E{party.episode}</>}</span></>}
                    </strong>
                    <span className="wp-now-when">{live ? "Started " : ""}{formatPartyStart(party.start)}</span>
                  </>
                ) : (
                  <>
                    <strong className="wp-now-show">Nothing scheduled yet</strong>
                    <span className="wp-now-when">The next party lands here the moment it&apos;s on the calendar.</span>
                  </>
                )}
                <span className="wp-now-go">{live ? "Join now" : "Open the schedule"} <Arrow /></span>
              </a>
            </div>
          </div>
        </header>

        <section className="content">
          <div className="wrap">
            <div className="wp-how-head">
              <span className="kicker">How it works</span>
              <h2 className="display">Join in three steps.</h2>
            </div>
            {/* the streamer page's step columns: glyph on top, then the STEP
                kicker, title and body */}
            <div className="svc-steps wp-svc-steps">
              {HOW.map((s, i) => (
                <div className="svc-step" key={s.title}>
                  <div className="svc-step-icon wp-step-icon" aria-hidden="true">
                    {s.icon}
                  </div>
                  <span className="svc-step-kicker wp-step-kicker">Step {i + 1}</span>
                  <h3 className="display">{s.title}</h3>
                  <p>{s.body}</p>
                </div>
              ))}
            </div>

            <div className="ps-sec ps-sec-red">
              <div>
                <span className="kicker">In the sidebar</span>
                <h2 className="display">What a party looks like beside the player.</h2>
                <ul className="ps-notes">
                  <li>
                    <b>Live at</b> shows where the party is in the episode. Behind? <b>Catch up</b> jumps your player
                    there.
                  </li>
                  <li>Comments come in live, each with its spot in the episode and the time it was sent.</li>
                  <li>The header shows how many people are watching with you.</li>
                </ul>
              </div>
              <PartySidebar kind="watch-party" />
            </div>

            <div className="tool-sec" id="faq">
              <div>
                <h2>Questions</h2>
              </div>
            </div>
            <FaqList faqs={FAQS} />

            <ToolCta cta="watch-party-explainer-pitch" />
          </div>
        </section>
      </main>
      <Footer sub />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
    </>
  );
}
