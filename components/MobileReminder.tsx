"use client";

import { useState, type FormEvent } from "react";
import { CHROME_STORE_URL, SITE_URL } from "@/lib/seo";
import { callRpc, formsubmitPing, isEmail } from "@/lib/forms";

// Signups are saved in Supabase (reminder_signups, migration 0060) through
// the submit_reminder_signup RPC; see lib/forms.ts for how input is kept out
// of SQL. formsubmit.co used to be the whole thing (inbox copy + the install
// link autoresponse) but stopped answering in Dec 2026, so it's now only a
// best-effort extra after the row is saved. The install-link emails are sent
// by hand from the table, so the sent state also lets the visitor send the
// link to themselves right away.

// Fires a GA event when gtag has loaded; the form works fine without it.
function track(action: string) {
  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  w.gtag?.("event", action, { cta_location: "mobile-reminder" });
}

type Status = "idle" | "sending" | "sent" | "error";

// Shown only on touch devices, where the store CTAs hide (globals.css): a
// phone can't install a Chrome extension, so instead of a dead-end store
// button the visitor leaves an email and gets the install link to open later
// on their computer.
export default function MobileReminder() {
  const [status, setStatus] = useState<Status>("idle");
  const [badEmail, setBadEmail] = useState(false);
  const [shareNote, setShareNote] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    if (!isEmail(email)) {
      setBadEmail(true);
      return;
    }
    setBadEmail(false);
    // A bot filled the hidden field: look sent, save nothing.
    if (String(data.get("_honey") ?? "")) {
      setStatus("sent");
      return;
    }
    setStatus("sending");
    track("remind_me_submit");
    try {
      await callRpc("submit_reminder_signup", { p_email: email });
      setStatus("sent");
      track("remind_me_sent");
      formsubmitPing({
        email,
        _subject: "TalkAbtIT reminder signup (mobile site)",
        _template: "table",
        _autoresponse:
          "Here's TalkAbtIT, ready for when you're at your computer.\n\n" +
          `It's a Chrome extension, so open this link in Chrome on your computer to install — it's free:\n${CHROME_STORE_URL}\n\n` +
          "Stop watching alone. Watch with everyone.\n\n" +
          "—\n" +
          "You're getting this because you asked for a reminder at talkabtit.app. " +
          `Don't want emails from us? ${SITE_URL}/unsubscribe/?email=${encodeURIComponent(email)}`,
      });
    } catch (err) {
      console.warn("[mobile-reminder] save failed:", err);
      setStatus("error");
    }
  }

  // Phone share sheet (Mail, Messages, Notes…) or, failing that, copy.
  async function sendToSelf() {
    const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
    try {
      if (nav.share) {
        await nav.share({ title: "TalkAbtIT for Chrome", text: "Install TalkAbtIT on my computer:", url: CHROME_STORE_URL });
        track("remind_me_share");
        return;
      }
      await navigator.clipboard.writeText(CHROME_STORE_URL);
      setShareNote("Link copied. Paste it somewhere you'll see on your computer.");
      track("remind_me_copy");
    } catch (err) {
      // Closing the share sheet rejects with AbortError: nothing to report.
      if ((err as Error)?.name !== "AbortError") setShareNote(CHROME_STORE_URL);
    }
  }

  return (
    <div className="mobile-reminder">
      <p className="mr-label">Remind me later</p>
      <p className="mr-sub">
        TalkAbtIT is a Chrome extension, so it runs in the Chrome browser on
        your computer. Drop your email and we&apos;ll send you the link for
        when you&apos;re on your computer.
      </p>
      {status === "sent" ? (
        <>
          <p className="mr-done" role="status">Got it. We&apos;ll email you the install link.</p>
          <div className="mr-form">
            <button type="button" onClick={sendToSelf}>
              Or send it to yourself now
            </button>
          </div>
          {shareNote && <p className="mr-sub">{shareNote}</p>}
        </>
      ) : (
        <>
          <form className="mr-form" onSubmit={submit} noValidate>
            <input
              type="email"
              name="email"
              required
              maxLength={254}
              placeholder="you@email.com"
              autoComplete="email"
              inputMode="email"
              aria-label="Email address"
              aria-invalid={badEmail}
              onChange={() => badEmail && setBadEmail(false)}
            />
            {/* honeypot: hidden from people, filled in by bots */}
            <input
              type="text"
              name="_honey"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
            />
            <button type="submit" disabled={status === "sending"}>
              {status === "sending" ? "Sending…" : "Remind me"}
            </button>
          </form>
          {badEmail && <p className="mr-error">Enter an email like you@email.com.</p>}
          {status === "error" && (
            <p className="mr-error">Couldn&apos;t send — try again in a minute.</p>
          )}
        </>
      )}
    </div>
  );
}
