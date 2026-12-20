import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import ToolCta from "@/components/ToolCta";
import FaqList, { faqPageJsonLd, type Faq } from "@/components/FaqList";
import { HostLockup, HostStatus, JoinBanner, NowWatching, PartyCount, TwitchGlyph, UpNext, WatchAlong } from "@/components/overlay/Widgets";
import { WIDGETS, WIDGET_INFO, type Widget } from "@/lib/overlay-widgets";
import { overlayFontVars } from "@/lib/overlay-fonts";
import type { StreamerParty } from "@/lib/streamer-party";
import { SAMPLE } from "@/components/overlay/sample";
import ObsSetup from "@/components/ObsSetup";
import CopyUrl from "@/components/CopyUrl";
import PartySidebar from "@/components/PartySidebar";
import HostApplyForm from "@/components/HostApplyForm";
import { SITE_NAME, SITE_URL, pageMeta } from "@/lib/seo";
import "@/components/tools.css";
import "@/app/overlay/overlay.css";
import "@/components/streamers.css";
import "@/components/party-sidebar.css";
import "@/components/host-apply.css";

// Streamer watch parties: a Twitch streamer hosts, their chat watches along
// on their own accounts, synced to the host's player. This page explains it
// and documents the OBS browser sources (with the real widgets as previews).
export const metadata: Metadata = pageMeta({
  title: "Streamer Watch Parties on Twitch — OBS Overlays & Setup",
  description:
    "Host a TalkAbtIT watch party for your Twitch chat: everyone watches on their own account, synced to your player — pauses included. Free OBS browser sources and setup.",
  path: "/streamer-party/",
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

// "Go live in a minute": the service pages' step layout, one glyph per step.
const GO_LIVE: { title: string; body: React.ReactNode; icon: React.ReactNode }[] = [
  {
    title: "Link Twitch",
    body: (
      <>
        In the TalkAbtIT pop-up, link your Twitch account. Hosting is invite-only for now —{" "}
        <a href="#apply">apply to host</a>.
      </>
    ),
    icon: <TwitchGlyph size={38} color="currentColor" />,
  },
  {
    title: "Go live",
    body: <>Open an episode and hit Go live in the pop-up. Turn on &ldquo;Keep the party going&rdquo; to binge.</>,
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path fillRule="evenodd" d="M4 3.5h16A2.5 2.5 0 0 1 22.5 6v12a2.5 2.5 0 0 1-2.5 2.5H4A2.5 2.5 0 0 1 1.5 18V6A2.5 2.5 0 0 1 4 3.5Zm5.8 5v7l6.2-3.5-6.2-3.5Z" />
      </svg>
    ),
  },
  {
    title: "Share your link",
    body: (
      <>
        Viewers join at <b>talkabtit.app/p/yourname</b>, or scan the QR code on your stream.
      </>
    ),
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M3 3h8v8H3V3Zm2 2v4h4V5H5Zm8-2h8v8h-8V3Zm2 2v4h4V5h-4ZM3 13h8v8H3v-8Zm2 2v4h4v-4H5Zm8-2h3v3h-3v-3Zm5 0h3v3h-3v-3Zm-5 5h3v3h-3v-3Zm5 0h3v3h-3v-3ZM6 6h2v2H6V6Zm10 0h2v2h-2V6ZM6 16h2v2H6v-2Zm10-1h2v2h-2v-2Z" />
      </svg>
    ),
  },
  {
    title: "Watch together",
    body: <>Everyone stays at your spot. Your pause is their pause, and your Twitch chat shows up in the party.</>,
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path fillRule="evenodd" d="M4 2.5h16A2.5 2.5 0 0 1 22.5 5v10a2.5 2.5 0 0 1-2.5 2.5H9.6L5 21.4v-3.9H4A2.5 2.5 0 0 1 1.5 15V5A2.5 2.5 0 0 1 4 2.5ZM7 8.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm5 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Zm5 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z" />
      </svg>
    ),
  },
];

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
      a: <>Hosting is invite-only while we test it. <a href="#apply">Apply to host</a> at the top of this page and link your Twitch account in the TalkAbtIT pop-up; once you&apos;re invited, the pop-up shows Go live and your OBS overlays.</>,
      text: "Hosting is invite-only while we test it. Apply to host at the top of this page and link your Twitch account in the TalkAbtIT pop-up; once you're invited, the pop-up shows Go live and your OBS overlays.",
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
  const jsonLd = faqPageJsonLd(FAQS, `${SITE_URL}/streamer-party/#faq`);
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Streamer watch parties", item: `${SITE_URL}/streamer-party/` },
    ],
  };

  return (
    <>
      <div className="glow" />
      <Nav sub />
      <main className="st">
        {/* hero + supported platforms fill the first screen; the application starts below the fold */}
        <div className="st-fold">
        <header className="page-hero st-hero">
          <div className="wrap st-hero-grid">
            <div className="st-hero-copy">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="st-logo" src="/overlay/logo-full-watchparty-twitch.svg" alt="TalkAbtIT Watch Party for Twitch" width={1230} height={317} />
            <span className="st-kicker">
              Streamer watch parties
            </span>
            <h1 className="display">
              Your show, your chat, <span className="st-accent">one play button.</span>
            </h1>
            <p className="lede st-lede">
              Host a watch party for your Twitch community. Everyone plays the episode on their own account, synced to
              your player — when you pause, they pause. Free OBS overlays put the party on your stream.
            </p>
            <div className="st-ctas">
              <a className="st-btn" href="#apply" data-cta="streamers-hero-apply">
                Apply to host <Arrow />
              </a>
              <a className="st-btn-ghost" href="#obs">
                Set up your overlays
              </a>
            </div>
            <a className="st-live-link" href="/parties/?type=twitch" data-cta="streamers-live-list">
              <span className="st-live-dot" aria-hidden="true" />
              See who&rsquo;s streaming a party right now <Arrow />
            </a>
            </div>

            {/* the streamer-party promo, 720p30 encodes of tbt.mp4: AV1 first,
                VP9 then H.264 for browsers without it. Muted autoplay loop;
                controls let viewers unmute */}
            <div className="st-hero-media">
              <video
                className="st-hero-video"
                autoPlay
                muted
                loop
                playsInline
                controls
                preload="metadata"
                poster="/tbt-poster.jpg"
                width={1280}
                height={720}
                aria-label="TalkAbtIT streamer watch party demo"
              >
                <source src="/tbt-av1.webm" type='video/webm; codecs="av01.0.08M.08, opus"' />
                <source src="/tbt-vp9.webm" type='video/webm; codecs="vp9, opus"' />
                <source src="/tbt-h264.mp4" type="video/mp4" />
              </video>
            </div>
          </div>
        </header>

        <section className="st-platforms" aria-labelledby="st-plat-title">
          <div className="wrap">
            <span className="st-plat-kicker" id="st-plat-title">Supported platforms</span>
            <ul className="st-plat-row">
              <li className="st-plat st-plat-on">
                <span className="st-plat-logo"><TwitchGlyph size={26} color="#9146FF" /></span>
                <span className="st-plat-name">Twitch</span>
                <span className="st-plat-tag">Live now</span>
              </li>
              <li className="st-plat st-plat-soon">
                <svg className="st-plat-logo" viewBox="0 0 28 20" aria-hidden="true">
                  <rect y="0" width="28" height="20" rx="5.5" fill="#FF0033" />
                  <path fill="#fff" d="M11.2 5.6v8.8l7.6-4.4z" />
                </svg>
                <span className="st-plat-name">YouTube</span>
                <span className="st-plat-tag">Coming soon</span>
              </li>
              <li className="st-plat st-plat-soon">
                <svg className="st-plat-logo" viewBox="0 0 24 24" aria-hidden="true">
                  <rect width="24" height="24" rx="5" fill="#53FC18" />
                  <path fill="#0B0B0B" d="M6 5h4v4h2V7h2V5h4v6h-2v2h2v6h-4v-2h-2v-2h-2v4H6z" />
                </svg>
                <span className="st-plat-name">Kick</span>
                <span className="st-plat-tag">Coming soon</span>
              </li>
            </ul>
            <p className="st-plat-note">
              TalkAbtIT isn&rsquo;t affiliated with, endorsed by or sponsored by Twitch, YouTube or Kick. Their names and
              logos belong to their owners.
            </p>
          </div>
        </section>
        </div>

        <section className="st-apply" id="apply">
          <div className="wrap">
            <HostApplyForm />
          </div>
        </section>

        <section className="content">
          <div className="wrap">
            <h2 className="display st-how-title">Go live in a minute.</h2>
            {/* four columns across, like the service pages: glyph on top,
                then the STEP kicker, title and body */}
            <div className="svc-steps st-svc-steps">
              {GO_LIVE.map((s, i) => (
                <div className="svc-step" key={s.title}>
                  <div className="svc-step-icon st-step-icon" aria-hidden="true">
                    {s.icon}
                  </div>
                  <span className="svc-step-kicker st-step-kicker">Step {i + 1}</span>
                  <h3 className="display">{s.title}</h3>
                  <p>{s.body}</p>
                </div>
              ))}
            </div>

            <div className="ps-sec ps-sec-twitch">
              <div>
                <span className="kicker">In the sidebar</span>
                <h2 className="display">What your viewers see beside the player.</h2>
                <ul className="ps-notes">
                  <li>
                    Your party, with your name under the Watch Party logo. The{" "}
                    <span className="ps-inline-flip" aria-label="screen button">
                      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M2.5 4h11a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 1 11.5v-6A1.5 1.5 0 0 1 2.5 4z M5.5 15h5" />
                        <path d="M6.8 6.6v3.8L10 8.5z" fill="currentColor" />
                      </svg>
                    </span>{" "}
                    button switches between your live stream and the episode — try it on the example.
                  </li>
                  <li>
                    <b>Follow host</b> pauses and plays with you. <b>Auto catch-up</b> jumps when you jump.
                  </li>
                  <li>Your Twitch chat shows up in the feed next to TalkAbtIT comments, with your camera tag and mod badges.</li>
                </ul>
              </div>
              <PartySidebar kind="twitch" />
            </div>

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
                      <CopyUrl url={`https://talkabtit.app/overlay/${w}/?u=yourname`} />
                    </div>
                  </article>
                );
              })}
            </div>

            <ObsSetup fontClass={overlayFontVars} />
            <div className="st-tips">
              <h3>Good to know</h3>
              <ul>
                <li>
                  <b>Bigger:</b> add <code>&amp;scale=1.5</code> to the end of a link, then multiply the source&apos;s width
                  and height by the same amount (760 × 240 becomes 1140 × 360).
                  <code className="st-tip-url">talkabtit.app/overlay/now-watching/?u=yourname&amp;scale=1.5</code>
                </li>
                <li>
                  <b>Another colour:</b> add <code>&amp;accent=</code> and a hex colour without the #, to swap the purple
                  for your channel&apos;s colour.
                  <code className="st-tip-url">talkabtit.app/overlay/host/?u=yourname&amp;accent=ED3D23</code>
                </li>
                <li>
                  Something stuck? Right-click the source → <b>Refresh</b>, or tick &ldquo;Refresh browser when scene
                  becomes active&rdquo;.
                </li>
                <li>
                  Your join page lives at <b>talkabtit.app/p/yourname</b>: what you&apos;re watching, a button to open it on
                  the right service and how to get the extension.
                </li>
              </ul>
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
