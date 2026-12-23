// One link per service landing page, rendered as a chip strip at the top of
// the footer. These are the crawlable, keyword-anchored internal links the
// ghosted hero wordmarks (aria-hidden, empty alt) can't provide — and since
// the footer is on every page, the service pages also cross-link each other.
const SERVICE_LINKS = [
  { href: "/netflix/", label: "Netflix comments" },
  { href: "/hulu/", label: "Hulu comments (soon)" },
  { href: "/disney-plus/", label: "Disney+ comments (soon)" },
  { href: "/hbo-max/", label: "HBO Max comments (soon)" },
  { href: "/paramount-plus/", label: "Paramount+ comments (soon)" },
  { href: "/crunchyroll/", label: "Crunchyroll comments" },
];

export default function Footer({ sub = false }: { sub?: boolean }) {
  // on sub-pages the section anchors have to jump back to the homepage first
  const base = sub ? "/" : "";
  return (
    // on the homepage the closing band above is the same flat black, so the
    // divider line is dropped there; sub-pages keep it
    <footer className={sub ? undefined : "footer-flush"}>
      {/* role="navigation" on a div, not <nav> — the bare `nav` element
          selector styles the sticky top bar and would leak onto this */}
      <div
        className="footer-svcs"
        role="navigation"
        aria-label="Comment sections by streaming service"
      >
        <h4>Comment sections</h4>
        <ul>
          {SERVICE_LINKS.map((s) => (
            <li key={s.href}>
              <a href={s.href}>{s.label}</a>
            </li>
          ))}
        </ul>
      </div>
      <div className="footer-grid">
        <div className="footer-brand">
          <img src="/logo.svg" alt="TalkAbtIT" loading="lazy" decoding="async" />
          <p>A comment section for streaming services.</p>
          <p className="footer-contact">
            <a href="mailto:support@talkabtit.app">support@talkabtit.app</a>
          </p>
          <p className="footer-copy">© 2026 TalkAbtIT</p>
        </div>
        <div className="footer-col">
          <h4>Explore</h4>
          <ul>
            <li>
              <a href="/demo/">Demo</a>
            </li>
            <li>
              <a href="/premium/">Premium</a>
            </li>
            <li>
              <a href={`${base}#how`}>How it works</a>
            </li>
            <li>
              <a href="/watch-party/">Watch parties</a>
            </li>
            <li>
              <a href="/how-to-install/">How to install</a>
            </li>
            <li>
              <a href="/support/">FAQ</a>
            </li>
            <li>
              <a href="/teleparty-alternative/">Teleparty alternative</a>
            </li>
            <li>
              <a href="/blog/">Blog</a>
            </li>
          </ul>
        </div>
        <div className="footer-col">
          <h4>Tools</h4>
          <ul>
            <li>
              <a href="/tools/binge-calculator/">Binge time calculator</a>
            </li>
            <li>
              <a href="/tools/countdown/">Release countdowns</a>
            </li>
            <li>
              <a href="/tools/">All tools</a>
            </li>
          </ul>
        </div>
        <div className="footer-col">
          <h4>Legal</h4>
          <ul>
            <li>
              <a href="/privacy/">Privacy Policy</a>
            </li>
            <li>
              <a href="/terms/">Terms of Service</a>
            </li>
            <li>
              {/* reopens the cookie banner (components/CookieBanner.tsx) */}
              <button type="button" className="footer-linkbtn" data-cookie-settings>
                Cookie settings
              </button>
            </li>
          </ul>
        </div>
        <div className="footer-col">
          <h4>Follow</h4>
          <ul>
            <li>
              <a href="https://x.com/TalkAbtItapp" target="_blank" rel="noopener noreferrer">
                X
              </a>
            </li>
            <li>
              <a href="https://www.tiktok.com/@TalkAbtItapp" target="_blank" rel="noopener noreferrer">
                TikTok
              </a>
            </li>
            <li>
              <a href="https://www.instagram.com/TalkAbtItapp" target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
            </li>
          </ul>
        </div>
      </div>
      {/* same wording as the Terms' independence clause, plus Twitch */}
      <p className="footer-legal">
        TalkAbtIT is an independent product and is not affiliated with,
        endorsed by, or sponsored by Netflix, Hulu, Disney+, HBO Max,
        Paramount+, Crunchyroll, or Twitch. All names, trademarks, and logos
        are the property of their respective owners.
      </p>
    </footer>
  );
}
