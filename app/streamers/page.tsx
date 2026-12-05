import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import ToolCta from "@/components/ToolCta";
import FaqList, { faqPageJsonLd, type Faq } from "@/components/FaqList";
import { HostLockup, HostStatus, JoinBanner, NowWatching, PartyCount, TwitchGlyph, UpNext, WatchAlong } from "@/components/overlay/Widgets";
import { WIDGETS, WIDGET_INFO, type Widget } from "@/lib/overlay-widgets";
import { overlayFontVars } from "@/lib/overlay-fonts";
import type { StreamerParty } from "@/lib/streamer-party";
import { CHROME_STORE_URL, SITE_NAME, SITE_URL, pageMeta } from "@/lib/seo";
import "@/components/tools.css";
import "@/app/overlay/overlay.css";
import "@/components/streamers.css";

// Streamer watch parties: a Twitch streamer hosts, their chat watches along
// on their own accounts, synced to the host's player. This page explains it
// and documents the OBS browser sources (with the real widgets as previews).
export const metadata: Metadata = pageMeta({
  title: "Streamer Watch Parties on Twitch — OBS Overlays & Setup",
  description:
    "Host a TalkAbtIT watch party for your Twitch chat: everyone watches on their own account, synced to your player — pauses included. Free OBS browser sources and setup.",
  path: "/streamers/",
  absoluteTitle: true,
  social: { description: "Your chat watches with you on their own accounts, synced to your player. Free OBS overlays." },
});

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

// A made-up party for the previews (pinned clock: the same on the server and in the browser).
const SAMPLE: StreamerParty = {
  hostLogin: "yourname",
  hostName: "YourName",
  hostUrl: "https://twitch.tv/yourname",
  episodeId: "netflix:sample:sample",
  service: "Netflix",
  show: "Night Shift",
  title: "The Long Hallway",
  season: 2,
  episode: 5,
  watchUrl: null,
  startsAt: -800_000,
  endsAt: 3_000_000,
  watching: 128,
  runPosition: 2,
  runCount: 6,
  next: { show: "Night Shift", title: "Lights Out", season: 2, episode: 6 },
  hostPb: { paused: false, pos: 794, at: 0 },
  durationS: 2830,
};
const SAMPLE_PAUSED: StreamerParty = { ...SAMPLE, hostPb: { paused: true, pos: 794, at: 0 } };

function Preview({ widget }: { widget: Widget }) {
  switch (widget) {
    case "host":
      return <HostLockup p={SAMPLE} />;
    case "party-count":
      return <PartyCount p={SAMPLE} />;
    case "host-status":
      return (
        <div className="st-pair">
          <HostStatus p={SAMPLE} />
          <HostStatus p={SAMPLE_PAUSED} />
        </div>
      );
    case "now-watching":
      return <NowWatching p={SAMPLE} live now={0} />;
    case "up-next":
      return <UpNext p={SAMPLE} />;
    case "watch-along":
      return <WatchAlong login="yourname" />;
    case "join-banner":
      return <JoinBanner login="yourname" />;
  }
}

// How much each preview is shrunk to fit its card (desktop, phone).
const ZOOM: Record<Widget, [number, number]> = {
  host: [0.72, 0.5],
  "party-count": [1, 1],
  "host-status": [1, 0.9],
  "now-watching": [1, 0.43],
  "up-next": [1, 0.9],
  "watch-along": [0.76, 0.5],
  "join-banner": [0.78, 0.26],
};
const WIDE: Widget[] = ["host", "now-watching", "join-banner"];

export default function StreamersPage() {
  const FAQS: Faq[] = [
    {
      q: "Does this restream the show on my channel?",
      a: <>No. Nobody rebroadcasts anything. You and every viewer play the episode on your own Netflix, Hulu, Disney+, HBO Max, Paramount+ or Crunchyroll account; TalkAbtIT keeps everyone at the same moment and puts the party&apos;s chat beside the player. Your stream shows you, the overlays and your reactions — not the episode.</>,
      text: "No. Nobody rebroadcasts anything. You and every viewer play the episode on your own streaming account; TalkAbtIT keeps everyone at the same moment and puts the party's chat beside the player. Your stream shows you, the overlays and your reactions — not the episode.",
    },
    {
      q: "What happens when I pause?",
      a: <>Everyone&apos;s player pauses with you, and the Host status overlay turns gold. When you press play, viewers jump to your spot and play too. Viewers can switch &ldquo;Follow host&rdquo; off if they&apos;d rather pause on their own. Someone sitting in an ad on an ad-supported plan can&apos;t be paused automatically; they get a Catch up button instead.</>,
      text: "Everyone's player pauses with you, and the Host status overlay turns gold. When you press play, viewers jump to your spot and play too. Viewers can switch Follow host off. Someone in an ad gets a Catch up button instead.",
    },
    {
      q: "Who can host?",
      a: <>Hosting is invite-only while we test it. Link your Twitch account in the TalkAbtIT pop-up and email <a href="mailto:support@talkabtit.app">support@talkabtit.app</a> with your channel; once you&apos;re invited, the pop-up shows Go live and your OBS overlays.</>,
      text: "Hosting is invite-only while we test it. Link your Twitch account in the TalkAbtIT pop-up and email support@talkabtit.app with your channel; once you're invited, the pop-up shows Go live and your OBS overlays.",
    },
    {
      q: "Do I have to change my OBS links for every stream?",
      a: <>No. Every link is keyed to your Twitch login, so you add the browser sources once. They show whatever party you&apos;re hosting and hide themselves when you aren&apos;t.</>,
      text: "No. Every link is keyed to your Twitch login, so you add the browser sources once. They show whatever party you're hosting and hide themselves when you aren't.",
    },
    {
      q: "Can I binge a whole season?",
      a: <>Yes. Turn on &ldquo;Keep the party going&rdquo; when you go live and the party follows you to the next episode. The Now watching overlay shows which episode you&apos;re on.</>,
      text: "Yes. Turn on Keep the party going when you go live and the party follows you to the next episode.",
    },
    {
      q: "Is it free?",
      a: <>Yes, for you and for your viewers. Everyone needs their own subscription to the streaming service and the free TalkAbtIT extension for Chrome.</>,
      text: "Yes, for you and for your viewers. Everyone needs their own subscription to the streaming service and the free TalkAbtIT extension for Chrome.",
    },
  ];
  const jsonLd = faqPageJsonLd(FAQS, `${SITE_URL}/streamers/#faq`);
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Streamer watch parties", item: `${SITE_URL}/streamers/` },
    ],
  };

  return (
    <>
      <div className="glow" />
      <Nav sub />
      <main className="st">
        <header className="page-hero st-hero">
          <div className="wrap">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="st-logo" src="/overlay/logo-full-watchparty-twitch.svg" alt="TalkAbtIT Watch Party for Twitch" width={1230} height={317} />
            <span className="st-kicker">
              <TwitchGlyph size={16} /> Streamer watch parties
            </span>
            <h1 className="display">
              Watch with your chat. <span className="st-accent">Pause for everyone.</span>
            </h1>
            <p className="lede st-lede">
              Host a watch party for your Twitch community. Everyone plays the episode on their own account, synced to
              your player — when you pause, they pause. Free OBS overlays put the party on your stream.
            </p>
            <div className="st-ctas">
              <a className="st-btn" href="#obs">
                Set up your overlays <Arrow />
              </a>
              <a className="st-btn-ghost" href={CHROME_STORE_URL} target="_blank" rel="noopener" data-cta="streamers-hero">
                Get TalkAbtIT — free
              </a>
            </div>
          </div>
        </header>

        <section className="content">
          <div className="wrap">
            <div className="st-head">
              <span className="kicker">How it works</span>
              <h2 className="display">Go live in a minute.</h2>
            </div>
            <ol className="st-steps">
              <li>
                <span className="st-num" aria-hidden="true">1</span>
                <h3>Link Twitch</h3>
                <p>
                  In the TalkAbtIT pop-up, link your Twitch account. Hosting is invite-only for now —{" "}
                  <a href="mailto:support@talkabtit.app">ask for an invite</a>.
                </p>
              </li>
              <li>
                <span className="st-num" aria-hidden="true">2</span>
                <h3>Go live</h3>
                <p>Open an episode and hit Go live in the pop-up. Turn on &ldquo;Keep the party going&rdquo; to binge.</p>
              </li>
              <li>
                <span className="st-num" aria-hidden="true">3</span>
                <h3>Share your link</h3>
                <p>
                  Viewers join at <b>talkabtit.app/p/yourname</b> — or scan the QR code on your stream.
                </p>
              </li>
              <li>
                <span className="st-num" aria-hidden="true">4</span>
                <h3>Watch together</h3>
                <p>Everyone stays at your spot. Your pause is their pause, and your Twitch chat shows up in the party.</p>
              </li>
            </ol>

            <div className="st-head" id="obs">
              <span className="kicker">OBS overlays</span>
              <h2 className="display">Seven browser sources. Set them up once.</h2>
              <p className="lede">
                Each one is a transparent page that shows your live party and hides itself when you&apos;re not hosting.
                Add as many as you like.
              </p>
            </div>

            <div className={`st-sources ov-root ${overlayFontVars}`}>
              {WIDGETS.map((w) => {
                const info = WIDGET_INFO[w];
                const [zd, zm] = ZOOM[w];
                return (
                  <article key={w} className={`st-src${WIDE.includes(w) ? " st-src-wide" : ""}`}>
                    <div className="st-src-frame" style={{ ["--zd" as string]: zd, ["--zm" as string]: zm }}>
                      <div className="st-src-zoom">
                        <Preview widget={w} />
                      </div>
                    </div>
                    <div className="st-src-info">
                      <div className="st-src-title">
                        <h3>{info.name}</h3>
                        <span className="st-size">
                          {info.w} × {info.h}
                        </span>
                      </div>
                      <p>{info.about}</p>
                      <code className="st-url">talkabtit.app/overlay/{w}/?u=yourname</code>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="st-head">
              <span className="kicker">Adding them to OBS</span>
              <h2 className="display">Copy, paste, size.</h2>
            </div>
            <div className="st-setup">
              <ol className="st-setup-steps">
                <li>
                  <b>Copy a link.</b> Open the TalkAbtIT pop-up and expand <b>OBS overlays</b>. Each source has a Copy
                  button and its size — your Twitch login is already in the link.
                </li>
                <li>
                  <b>Add a Browser source.</b> In OBS, under <b>Sources</b> click <b>+</b> → <b>Browser</b>, name it
                  (&ldquo;TalkAbtIT Now watching&rdquo;) and click OK.
                </li>
                <li>
                  <b>Paste and size it.</b> Paste the link into <b>URL</b> and type the width and height shown. Leave the
                  custom CSS as it is — the background is already transparent.
                </li>
                <li>
                  <b>Place it.</b> Drag it where you want it in your scene. Repeat for each overlay you want.
                </li>
              </ol>
              <div className="st-tips">
                <h3>Good to know</h3>
                <ul>
                  <li>
                    Overlays stay invisible until you go live, so you can leave them in your scene.
                  </li>
                  <li>
                    Add <code>&amp;scale=1.5</code> to a link to make an overlay bigger (set the source size to match), or{" "}
                    <code>&amp;accent=ED3D23</code> to change the purple.
                  </li>
                  <li>
                    Something stuck? Right-click the source → <b>Refresh</b>, or tick &ldquo;Refresh browser when scene
                    becomes active&rdquo;.
                  </li>
                  <li>
                    Your join page lives at <b>talkabtit.app/p/yourname</b>: it shows what you&apos;re watching, a button
                    to open it on the right service and how to get the extension.
                  </li>
                </ul>
              </div>
            </div>

            <div className="tool-sec" id="faq">
              <div>
                <h2>Questions</h2>
              </div>
            </div>
            <FaqList faqs={FAQS} />

            <ToolCta cta="streamers-pitch" />
          </div>
        </section>
      </main>
      <Footer sub />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
    </>
  );
}
