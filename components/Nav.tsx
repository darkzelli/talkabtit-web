import { CHROME_STORE_URL } from "@/lib/seo";

// Universal browser-extension (puzzle-piece) glyph, reused on every
// "Get TalkAbtIT" button in place of the old App Store mark.
function ExtensionIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.5 11H19V7c0-1.1-.9-2-2-2h-4V3.5C13 2.12 11.88 1 10.5 1S8 2.12 8 3.5V5H4c-1.1 0-1.99.9-1.99 2v3.8H3.5c1.49 0 2.7 1.21 2.7 2.7s-1.21 2.7-2.7 2.7H2V22c0 1.1.9 2 2 2h3.8v-1.5c0-1.49 1.21-2.7 2.7-2.7s2.7 1.21 2.7 2.7V24H17c1.1 0 2-.9 2-2v-4h1.5c1.38 0 2.5-1.12 2.5-2.5S21.88 11 20.5 11z" />
    </svg>
  );
}

// The Twitch wordmark's letters (2019 logo) in one colour, for the nav link
// to streamer watch parties (/streamer-party/). Glows Twitch purple (globals.css .nav-twitch).
function TwitchWordmark() {
  return (
    <svg className="nav-twitch-mark" viewBox="20 20 1100 250.01" fill="currentColor" role="img" aria-label="Twitch">
      <polygon points="170 170.01 100 170.01 100 190 170 190 170 270.01 60 270.01 20 230.01 20 20 100 20 100 90 170 90 170 170.01" />
      <polygon points="470 270.01 230 270.01 190 230.01 190 90 270 90 270 190 290 190 290 90 370 90 370 190 390 190 390 90 470 90 470 270.01" />
      <rect x="490" y="90" width="80" height="180" />
      <rect x="490" y="20" width="80" height="50" />
      <polygon points="740 170.01 670 170.01 670 190 740 190 740 270.01 630 270.01 590 230.01 590 20 670 20 670 90 740 90 740 170.01" />
      <polygon points="920 170.01 840 170.01 840 190 920 190 920 270.01 800 270.01 760 230.01 760 130.01 800 90 920 90 920 170.01" />
      <polygon points="1120 270.01 1040 270.01 1040 170.01 1020 170.01 1020 270.01 940 270.01 940 20 1020 20 1020 90 1080 90 1120 130.01 1120 270.01" />
    </svg>
  );
}

export default function Nav({ sub = false }: { sub?: boolean }) {
  // on sub-pages the section anchors have to jump back to the homepage first
  const base = sub ? "/" : "";
  return (
    <nav>
      <div className="nav-inner">
        <a className="nav-logo" href={sub ? "/" : "#"} aria-label="TalkAbtIT home">
          <img src="/logo.svg" alt="TalkAbtIT" />
        </a>
        <div className="nav-links">
          <a href="/premium/">Premium</a>
          {/* Dropdowns: native <details> so they open on click/keyboard
              with no JS; CSS also opens them on hover for mouse users. */}
          <details className="nav-dd" name="nav-dd">
            <summary>
              How it works
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </summary>
            <div className="nav-dd-menu">
              <a href={`${base}#how`}>Overview</a>
              <a href="/demo/">Demo</a>
              <a href="/watch-party/">Watch parties</a>
              <a href="/streamer-party/">Streamer parties</a>
              <a href="/support/">FAQ</a>
            </div>
          </details>
          <details className="nav-dd" name="nav-dd">
            <summary>
              Tools
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </summary>
            <div className="nav-dd-menu">
              <a href="/tools/binge-calculator/">Binge time calculator</a>
              <a href="/tools/countdown/">Release countdowns</a>
              <a href="/tools/">All tools</a>
            </div>
          </details>
          <a href="/blog/">Blog</a>
          <a className="nav-twitch" href="/streamer-party/" title="Streamer watch parties">
            <TwitchWordmark />
          </a>
        </div>
        <a className="btn btn-brand btn-sm btn-icon" href={CHROME_STORE_URL} data-cta="nav" target="_blank" rel="noopener">
          <ExtensionIcon size={15} />
          <span className="nav-cta-full">Get TalkAbtIT</span>
          <span className="nav-cta-short">Get now</span>
        </a>
        {/* Phone/tablet menu: the inline links are hidden under 860px, so a
            hamburger (again a native <details>, no JS) exposes the same set
            as a flat list beneath the bar. */}
        <details className="nav-menu">
          <summary aria-label="Open menu">
            <svg className="nav-menu-open" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
            <svg className="nav-menu-close" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </summary>
          <div className="nav-menu-panel">
            <a href="/premium/">Premium</a>
            <div className="nav-menu-group">
              <span className="nav-menu-label">How it works</span>
              <a href={`${base}#how`}>Overview</a>
              <a href="/demo/">Demo</a>
              <a href="/watch-party/">Watch parties</a>
              <a href="/streamer-party/">Streamer parties</a>
              <a href="/support/">FAQ</a>
            </div>
            <div className="nav-menu-group">
              <span className="nav-menu-label">Tools</span>
              <a href="/tools/binge-calculator/">Binge time calculator</a>
              <a href="/tools/countdown/">Release countdowns</a>
              <a href="/tools/">All tools</a>
            </div>
            <div className="nav-menu-group">
              <a href="/blog/">Blog</a>
              <a className="nav-twitch" href="/streamer-party/" title="Streamer watch parties">
                <TwitchWordmark />
              </a>
            </div>
          </div>
        </details>
      </div>
    </nav>
  );
}
