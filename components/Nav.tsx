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

// The pixel "WATCH PARTY" lettering from the watch-party logos (stacked as
// in the logo), for the nav link to streamer watch parties
// (/streamer-party/). Fades between the Twitch logo's purple and the regular
// logo's orange (globals.css .nav-wp).
function WatchPartyWordmark() {
  return (
    <svg className="nav-wp-mark" viewBox="875 160 343 156" fill="currentColor" role="img" aria-label="Watch Party">
      <path d="M907.39 228.00L893.23 228.00L875.49 161.09L891.77 161.09L900.97 204.93L901.47 204.93L911.98 161.09L925.25 161.09L935.76 205.03L936.26 205.03L945.49 161.09L961.74 161.09L944.03 228.00L929.84 228.00L918.85 187.42L918.38 187.42L907.39 228.00ZM987.78 213.95L983.76 228.00L967.93 228.00L988.49 161.09L1008.11 161.09L1028.67 228.00L1012.84 228.00L1008.82 213.95L987.78 213.95ZM991.29 201.67L1005.31 201.67L998.52 177.95L998.05 177.95L991.29 201.67ZM1054.50 174.22L1035.99 174.22L1035.99 161.09L1087.51 161.09L1087.51 174.22L1069.03 174.22L1069.03 228.00L1054.50 228.00L1054.50 174.22ZM1152.81 185.33L1152.81 185.33L1137.92 185.33Q1137.63 182.82 1136.70 180.79Q1135.78 178.77 1134.26 177.33Q1132.75 175.89 1130.68 175.12Q1128.61 174.36 1126.11 174.36L1126.11 174.36Q1121.67 174.36 1118.47 176.74Q1115.27 179.13 1113.56 183.63Q1111.85 188.14 1111.85 194.55L1111.85 194.55Q1111.85 201.21 1113.59 205.70Q1115.33 210.19 1118.50 212.47Q1121.67 214.74 1126.02 214.74L1126.02 214.74Q1128.46 214.74 1130.47 214.05Q1132.48 213.36 1134.01 212.04Q1135.54 210.72 1136.54 208.81Q1137.54 206.89 1137.92 204.48L1137.92 204.48L1152.81 204.58Q1152.42 209.02 1150.47 213.33Q1148.52 217.64 1145.13 221.19Q1141.73 224.73 1136.87 226.82Q1132.00 228.91 1125.72 228.91L1125.72 228.91Q1117.45 228.91 1110.91 224.91Q1104.38 220.91 1100.60 213.23Q1096.82 205.56 1096.82 194.55L1096.82 194.55Q1096.82 183.50 1100.66 175.83Q1104.50 168.15 1111.05 164.16Q1117.60 160.18 1125.72 160.18L1125.72 160.18Q1131.26 160.18 1135.96 161.86Q1140.66 163.54 1144.23 166.76Q1147.81 169.98 1150.04 174.65Q1152.27 179.32 1152.81 185.33ZM1178.66 228.00L1163.93 228.00L1163.93 161.09L1178.66 161.09L1178.66 187.95L1202.68 187.95L1202.68 161.09L1217.39 161.09L1217.39 228.00L1202.68 228.00L1202.68 201.11L1178.66 201.11L1178.66 228.00Z" />
      <path d="M893.35 316.00L878.61 316.00L878.61 249.09L903.79 249.09Q910.64 249.09 915.62 252.01Q920.61 254.94 923.32 260.15Q926.03 265.36 926.03 272.25L926.03 272.25Q926.03 279.18 923.27 284.36Q920.52 289.54 915.43 292.38Q910.34 295.22 903.35 295.22L903.35 295.22L893.35 295.22L893.35 316.00ZM893.35 262.13L893.35 282.48L900.61 282.48Q903.94 282.48 906.19 281.21Q908.44 279.93 909.60 277.63Q910.76 275.33 910.76 272.25L910.76 272.25Q910.76 269.15 909.60 266.88Q908.44 264.61 906.17 263.37Q903.91 262.13 900.61 262.13L900.61 262.13L893.35 262.13ZM953.19 301.95L949.18 316.00L933.34 316.00L953.91 249.09L973.52 249.09L994.09 316.00L978.26 316.00L974.24 301.95L953.19 301.95ZM956.71 289.67L970.73 289.67L963.94 265.95L963.46 265.95L956.71 289.67ZM1018.13 316.00L1003.40 316.00L1003.40 249.09L1028.58 249.09Q1035.43 249.09 1040.41 251.79Q1045.40 254.48 1048.10 259.50Q1050.81 264.51 1050.81 271.37L1050.81 271.37Q1050.81 278.33 1048.04 283.17L1048.04 283.17Q1045.31 288.00 1040.25 290.52L1040.25 290.52L1052.90 316.00L1036.82 316.00L1025.69 293.10L1018.13 293.10L1018.13 316.00ZM1018.13 262.13L1018.13 280.36L1025.39 280.36Q1028.73 280.36 1030.98 279.39Q1033.22 278.43 1034.38 276.45Q1035.54 274.48 1035.54 271.37Q1035.54 268.27 1034.38 266.23Q1033.22 264.18 1030.96 263.16Q1028.70 262.13 1025.39 262.13L1025.39 262.13L1018.13 262.13ZM1078.13 262.22L1059.62 262.22L1059.62 249.09L1111.14 249.09L1111.14 262.22L1092.65 262.22L1092.65 316.00L1078.13 316.00L1078.13 262.22ZM1140.36 293.65L1118.07 249.09L1134.53 249.09L1147.41 277.09L1147.95 277.09L1160.84 249.09L1177.30 249.09L1155.00 293.65L1155.00 316.00L1140.36 316.00L1140.36 293.65Z" />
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
          <a className="nav-wp" href="/streamer-party/" title="Streamer watch parties">
            <WatchPartyWordmark />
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
              <a className="nav-wp" href="/streamer-party/" title="Streamer watch parties">
                <WatchPartyWordmark />
              </a>
            </div>
          </div>
        </details>
      </div>
    </nav>
  );
}
