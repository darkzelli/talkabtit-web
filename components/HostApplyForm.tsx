"use client";

import { useState, type CSSProperties, type FormEvent } from "react";
import { CHROME_STORE_URL, SITE_URL } from "@/lib/seo";
import { callRpc, formsubmitPing, isEmail } from "@/lib/forms";

// Applications are saved in Supabase (host_applications, migration 0059)
// through the submit_host_application RPC; see lib/forms.ts for why it isn't
// formsubmit.co any more and how input is kept out of SQL.

// Same rules as Twitch logins and TalkAbtIT handles (profiles_handle_check, 0038).
const TWITCH_RE = /^[A-Za-z0-9_]{4,25}$/;
const HANDLE_RE = /^[A-Za-z0-9_]{3,16}$/;

// Average viewers: uneven stops so small channels can pick an exact size.
const VIEWER_STOPS = [0, 5, 10, 15, 25, 50, 75, 100, 150, 250, 500, 750, 1000, 1500, 2500, 5000, 7500, 10000];
const VIEWER_TICKS = [0, 50, 250, 1000, 5000, 10000];
const PARTY_TICKS = [1, 5, 10, 15, 20];
const PARTY_MIN = 1;
const PARTY_MAX = 20;

const fmtViewers = (n: number) =>
  n >= 10000 ? "10k+" : n >= 1000 ? `${(n / 1000).toString().replace(/\.0$/, "")}k` : String(n);
const viewerTier = (n: number) =>
  n < 25 ? "Starting out" : n < 100 ? "Smaller" : n < 1000 ? "Mid-size" : n < 5000 ? "Large" : "Massive";
const fmtParties = (n: number) => (n >= PARTY_MAX ? `${PARTY_MAX}+` : String(n));
const partyTier = (n: number) =>
  n <= 1 ? "Monthly" : n <= 3 ? "A few" : n <= 5 ? "Weekly" : n <= 12 ? "Most weeks" : "Every night";

// Pasting a whole channel link or "@name" leaves just the name.
const cleanName = (v: string) => v.replace(/^.*twitch\.tv\//i, "").replace(/^@/, "").replace(/[/?#].*$/, "").trim();

function track(action: string) {
  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  w.gtag?.("event", action, { cta_location: "streamer-party-apply" });
}

// Inbox ping + the applicant's thank-you, best effort (see lib/forms.ts).
function notifyInbox({ t, m, h, v, n }: { t: string; m: string; h: string | null; v: string; n: string }) {
  formsubmitPing({
    twitch: `https://twitch.tv/${t}`,
    email: m,
    talkabtit_handle: h ? `@${h}` : "None yet (sent the get-started steps)",
    avg_viewers: v,
    parties_a_month: n,
    _subject: `Host application: ${t}`,
    _template: "table",
    _autoresponse:
      `Thanks for applying to host TalkAbtIT watch parties as ${t}.\n\n` +
      "We review new hosts every week and will reply to this address. Once you're in, Go live shows up in your TalkAbtIT pop-up.\n\n" +
      (h
        ? ""
        : `While you wait: install TalkAbtIT (free) from ${CHROME_STORE_URL}, sign up in the pop-up, and link your Twitch account there so we can match you to this application.\n\n`) +
      "—\n" +
      "You're getting this because you applied to host at talkabtit.app. " +
      `Don't want emails from us? ${SITE_URL}/unsubscribe/?email=${encodeURIComponent(m)}`,
  });
}

type Status = "idle" | "sending" | "sent" | "error";
type Errors = Partial<Record<"twitch" | "email" | "handle", string>>;

function Ticks({ marks, min, max, label }: { marks: { at: number; text: string }[]; min: number; max: number; label: string }) {
  return (
    <div className="ha-ticks" aria-hidden="true" data-for={label}>
      {marks.map((m) => (
        <span key={m.text} style={{ "--t": (m.at - min) / (max - min) } as CSSProperties}>
          {m.text}
        </span>
      ))}
    </div>
  );
}

const fill = (v: number, min: number, max: number) => ({ "--p": `${((v - min) / (max - min)) * 100}%` }) as CSSProperties;

export default function HostApplyForm() {
  const [twitch, setTwitch] = useState("");
  const [email, setEmail] = useState("");
  const [handle, setHandle] = useState("");
  const [hasHandle, setHasHandle] = useState(true);
  const [viewerIdx, setViewerIdx] = useState(VIEWER_STOPS.indexOf(50));
  const [parties, setParties] = useState(4);
  const [honey, setHoney] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");

  const viewers = VIEWER_STOPS[viewerIdx];

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const t = cleanName(twitch);
    const m = email.trim();
    const h = handle.trim().replace(/^@/, "");
    const errs: Errors = {};
    if (!TWITCH_RE.test(t)) errs.twitch = "Twitch names are 4–25 letters, numbers or underscores.";
    if (!isEmail(m)) errs.email = "Enter the email we should reply to.";
    if (hasHandle && !HANDLE_RE.test(h)) errs.handle = "Handles are 3–16 letters, numbers or underscores. No handle yet? Tap “I don’t have one yet”.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    // A bot filled the hidden field: look sent, send nothing.
    if (honey) {
      setStatus("sent");
      return;
    }

    setStatus("sending");
    track("host_apply_submit");
    try {
      await callRpc("submit_host_application", {
        p_twitch_login: t,
        p_email: m,
        p_handle: hasHandle ? h : null,
        p_avg_viewers: viewers,
        p_parties_per_month: parties,
      });
      setStatus("sent");
      track("host_apply_sent");
      notifyInbox({ t, m, h: hasHandle ? h : null, v: fmtViewers(viewers), n: fmtParties(parties) });
    } catch (err) {
      console.warn("[host-apply] send failed:", err);
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="ha-done" role="status">
        <div className="ha-done-row">
          <span className="ha-done-badge" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 12.5 9.5 18 20 6.5" />
            </svg>
          </span>
          <h2 className="display">You&rsquo;re on the list</h2>
        </div>
        <p>
          {hasHandle
            ? "We’ll review your channel this week and reply by email. Once you’re in, Go live shows up in your TalkAbtIT pop-up."
            : "Next: install TalkAbtIT and link Twitch in the pop-up. We’ll match you up, review your channel this week and reply by email."}
        </p>
        <div className="ha-chips">
          <span className="ha-chip">twitch.tv/<b>{cleanName(twitch)}</b></span>
          <span className="ha-chip"><b>{fmtViewers(viewers)}</b> avg viewers</span>
          <span className="ha-chip"><b>{fmtParties(parties)}</b> parties a month</span>
          <span className="ha-chip">{hasHandle ? <>@<b>{handle.trim().replace(/^@/, "")}</b></> : <>Handle: <b>getting one</b></>}</span>
        </div>
        <div className="st-ctas ha-ctas">
          <a className="st-btn" href="#obs">Set up your overlays</a>
          <button type="button" className="ha-swap" onClick={() => setStatus("idle")}>
            Edit application
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className="ha-form" onSubmit={submit} noValidate>
      <div className="ha-head">
        <h2 className="display">Apply to host</h2>
        <p>Hosting is invite-only for now. We reply by email within a week.</p>
      </div>

      <div className="ha-grid">
        <div className="ha-field">
          <label htmlFor="ha-twitch">Twitch name</label>
          <div className={`ha-input${errors.twitch ? " ha-bad" : ""}`}>
            <span className="ha-pre">twitch.tv/</span>
            <input
              id="ha-twitch"
              name="twitch"
              value={twitch}
              onChange={(e) => {
                setTwitch(cleanName(e.target.value));
                setErrors((x) => ({ ...x, twitch: undefined }));
              }}
              placeholder="yourname"
              autoComplete="off"
              spellCheck={false}
              maxLength={25}
              required
              aria-invalid={!!errors.twitch}
              aria-describedby={errors.twitch ? "ha-twitch-err" : undefined}
            />
          </div>
          {errors.twitch && <span className="ha-err" id="ha-twitch-err">{errors.twitch}</span>}
        </div>

        <div className="ha-field">
          <label htmlFor="ha-handle">TalkAbtIT handle</label>
          {hasHandle ? (
            <>
              <div className={`ha-input${errors.handle ? " ha-bad" : ""}`}>
                <span className="ha-pre">@</span>
                <input
                  id="ha-handle"
                  name="handle"
                  value={handle}
                  onChange={(e) => {
                    setHandle(e.target.value.replace(/^@/, ""));
                    setErrors((x) => ({ ...x, handle: undefined }));
                  }}
                  placeholder="yourhandle"
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={16}
                  aria-invalid={!!errors.handle}
                  aria-describedby={errors.handle ? "ha-handle-err" : undefined}
                />
              </div>
              {errors.handle && <span className="ha-err" id="ha-handle-err">{errors.handle}</span>}
              <button
                type="button"
                className="ha-swap"
                onClick={() => {
                  setHasHandle(false);
                  setErrors((x) => ({ ...x, handle: undefined }));
                }}
              >
                I don&rsquo;t have one yet
              </button>
            </>
          ) : (
            <>
              <div className="ha-getstarted">
                <ol>
                  <li>Add <b>TalkAbtIT</b> to Chrome. It&rsquo;s free.</li>
                  <li>Open the pop-up, sign up and pick your <b>@handle</b>.</li>
                  <li>Link Twitch there. We&rsquo;ll match it to this application.</li>
                </ol>
                <div className="ha-gs-actions">
                  <a className="ha-mini ha-mini-white" href={CHROME_STORE_URL} target="_blank" rel="noopener" data-cta="streamers-apply-install">
                    Get TalkAbtIT &mdash; free &rarr;
                  </a>
                  <a className="ha-mini ha-mini-ghost" href="/how-to-install/">How to install</a>
                </div>
              </div>
              <button type="button" className="ha-swap" onClick={() => setHasHandle(true)}>
                I have a handle
              </button>
            </>
          )}
        </div>

        <div className="ha-field ha-span">
          <label htmlFor="ha-email">Email</label>
          <div className={`ha-input${errors.email ? " ha-bad" : ""}`}>
            <input
              id="ha-email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErrors((x) => ({ ...x, email: undefined }));
              }}
              placeholder="you@email.com"
              autoComplete="email"
              inputMode="email"
              maxLength={254}
              required
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? "ha-email-err" : undefined}
            />
          </div>
          {errors.email && <span className="ha-err" id="ha-email-err">{errors.email}</span>}
        </div>

        <div className="ha-field">
          <div className="ha-label-row">
            <label htmlFor="ha-viewers">Average viewers</label>
            <span className="ha-tier">{viewerTier(viewers)}</span>
          </div>
          <div className="ha-readout">
            <span className="ha-num">{fmtViewers(viewers)}</span>
            <span className="ha-unit">viewers</span>
          </div>
          <input
            id="ha-viewers"
            className="ha-range"
            type="range"
            min={0}
            max={VIEWER_STOPS.length - 1}
            step={1}
            value={viewerIdx}
            onChange={(e) => setViewerIdx(Math.min(VIEWER_STOPS.length - 1, Math.max(0, Number(e.target.value) | 0)))}
            aria-valuetext={`${fmtViewers(viewers)} viewers`}
            style={fill(viewerIdx, 0, VIEWER_STOPS.length - 1)}
          />
          <Ticks
            label="ha-viewers"
            min={0}
            max={VIEWER_STOPS.length - 1}
            marks={VIEWER_TICKS.map((v) => ({ at: VIEWER_STOPS.indexOf(v), text: fmtViewers(v) }))}
          />
        </div>

        <div className="ha-field">
          <div className="ha-label-row">
            <label htmlFor="ha-parties">Parties a month</label>
            <span className="ha-tier">{partyTier(parties)}</span>
          </div>
          <div className="ha-readout">
            <span className="ha-num">{fmtParties(parties)}</span>
            <span className="ha-unit">{parties === 1 ? "party" : "parties"}</span>
          </div>
          <input
            id="ha-parties"
            className="ha-range"
            type="range"
            min={PARTY_MIN}
            max={PARTY_MAX}
            step={1}
            value={parties}
            onChange={(e) => setParties(Math.min(PARTY_MAX, Math.max(PARTY_MIN, Number(e.target.value) | 0)))}
            aria-valuetext={`${fmtParties(parties)} parties a month`}
            style={fill(parties, PARTY_MIN, PARTY_MAX)}
          />
          <Ticks label="ha-parties" min={PARTY_MIN} max={PARTY_MAX} marks={PARTY_TICKS.map((v) => ({ at: v, text: fmtParties(v) }))} />
        </div>
      </div>

      {/* FormSubmit's honeypot: hidden from people, filled in by bots */}
      <input
        type="text"
        name="_honey"
        className="ha-honey"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={honey}
        onChange={(e) => setHoney(e.target.value)}
      />

      <div className="st-ctas ha-ctas">
        <button className="st-btn" type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Apply to host"}
          {status !== "sending" && (
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          )}
        </button>
      </div>
      {status === "error" && (
        <p className="ha-err ha-send-err" role="alert">
          Couldn&rsquo;t send. Try again in a minute, or email support@talkabtit.app.
        </p>
      )}
    </form>
  );
}
