import type { Metadata } from "next";

// /streamers/ moved to /streamer-party/. The site is a static export (no
// server redirects), so this stub sends old links and bookmarks on.
export const metadata: Metadata = {
  title: "Streamer watch parties",
  robots: { index: false, follow: true },
  alternates: { canonical: "https://talkabtit.app/streamer-party/" },
};

export default function StreamersMoved() {
  return (
    <>
      <meta httpEquiv="refresh" content="0; url=/streamer-party/" />
      <script dangerouslySetInnerHTML={{ __html: `location.replace('/streamer-party/'+location.search+location.hash)` }} />
      <main className="wrap" style={{ padding: "80px 16px" }}>
        <p>
          This page moved to <a href="/streamer-party/">talkabtit.app/streamer-party/</a>.
        </p>
      </main>
    </>
  );
}
