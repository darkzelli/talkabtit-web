import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import PartiesBrowser from "@/components/PartiesBrowser";
import { pageMeta } from "@/lib/seo";
import "@/components/live-parties.css";

// Every watch party on right now: Twitch streamer parties and TalkAbtIT's
// public parties, searchable and filterable. The list itself loads in the
// browser (components/PartiesBrowser.tsx); the homepage's View all links here.
export const metadata: Metadata = pageMeta({
  title: "Live Watch Parties",
  description:
    "Every TalkAbtIT watch party on right now: Twitch streamers watching with their chat, and public parties for the biggest episodes. Pick one and press play.",
  path: "/parties/",
});

export default function PartiesPage() {
  return (
    <>
      <Nav sub />
      <main className="pt">
        <PartiesBrowser />
      </main>
      <Footer sub />
    </>
  );
}
