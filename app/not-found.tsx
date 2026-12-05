import type { Metadata } from "next";
import JoinParty from "@/components/JoinParty";
import "./join.css";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

// 404 wears the splash's outfit (dark base, ambient glow, display face).
// The popcorn-bucket mark stands in for about's "o" — the same trick as the
// wordmark, where the bucket spells "Abt".
//
// It is also a Twitch streamer's join link, /p/<login> (GitHub Pages serves
// this page for every path it doesn't have): the inline script marks those
// paths before anything paints, the 404 copy steps aside, and JoinParty
// takes the page.
export default function NotFound() {
  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `if(/^\\/p\\/[A-Za-z0-9_]{1,25}\\/?$/.test(location.pathname))document.documentElement.setAttribute('data-join','');`,
        }}
      />
      <div className="glow" />
      <main className="coming">
        <div className="coming-inner">
          <span className="kicker">Error 404</span>
          <h1
            className="display nf-title"
            aria-label="No one’s talking about that."
          >
            <span aria-hidden="true">
              No one&rsquo;s talking
              <br />
              ab
              <img className="nf-mark" src="/mark.svg" alt="" />
              ut <span className="accent">that.</span>
            </span>
          </h1>
          <p className="coming-sub">
            Whatever page you were looking for isn&rsquo;t part of the
            conversation.
          </p>
          <a className="btn btn-brand nf-home" href="/">
            Back to the homepage
          </a>
        </div>
      </main>
      <JoinParty />
    </>
  );
}
