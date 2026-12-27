"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { CHROME_STORE_URL, SITE_URL } from "@/lib/seo";
import { callRpc, formsubmitPing, isEmail } from "@/lib/forms";
import { attributionParams } from "@/lib/attribution";
import "./claim-handle.css";

// The hero's claim bar: type a handle, see live whether it's free, hold it for
// 7 days with an email. Backed by migration 0063 (talkabtit-supabase):
// check_handle answers as you type, reserve_handle holds it, and when an
// account with that email signs up it gets the handle automatically.

// Same shape the server enforces (profiles_handle_check, 0038).
const HANDLE_RE = /^[A-Za-z0-9_]{3,16}$/;
const CHECK_DELAY_MS = 400;
const STORE_KEY = "tai-claim";

type Check = "idle" | "short" | "checking" | "available" | "taken" | "held" | "reserved" | "error";
type Held = { handle: string; email: string; expires: string };

function track(action: string, extra: Record<string, string> = {}) {
  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  w.gtag?.("event", action, { cta_location: "claim-handle", ...extra });
}

const cleanHandle = (v: string) => v.replace(/^@/, "").replace(/[^A-Za-z0-9_]/g, "").slice(0, 16);

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

function loadHeld(): Held | null {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    const h = JSON.parse(raw) as Held;
    return h && new Date(h.expires).getTime() > Date.now() ? h : null;
  } catch {
    return null;
  }
}

function saveHeld(h: Held | null) {
  try {
    if (h) localStorage.setItem(STORE_KEY, JSON.stringify(h));
    else localStorage.removeItem(STORE_KEY);
  } catch {
    /* private mode: the hold still exists server-side */
  }
}

// The held-handle email: inbox copy + the visitor's install link, best effort
// (see lib/forms.ts). Phones can't install a Chrome extension, so this is how
// a phone visitor gets back to it.
function notifyInbox(h: Held) {
  formsubmitPing({
    handle: `@${h.handle}`,
    email: h.email,
    held_until: fmtDate(h.expires),
    _subject: `Handle held: @${h.handle}`,
    _template: "table",
    _autoresponse:
      `@${h.handle} is held for you on TalkAbtIT until ${fmtDate(h.expires)}.\n\n` +
      `To lock it in, install TalkAbtIT in Chrome on your computer (it's free) and sign in with ${h.email}:\n${CHROME_STORE_URL}\n\n` +
      "If you don't sign up within 7 days, the handle goes back up for grabs.\n\n" +
      "—\n" +
      "You're getting this because you claimed a username at talkabtit.app. " +
      `Don't want emails from us? ${SITE_URL}/unsubscribe/?email=${encodeURIComponent(h.email)}`,
  });
}

export default function ClaimHandle() {
  const [handle, setHandle] = useState("");
  const [check, setCheck] = useState<Check>("idle");
  const [step, setStep] = useState<"handle" | "email">("handle");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [sending, setSending] = useState(false);
  const [held, setHeld] = useState<Held | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const seq = useRef(0);
  const started = useRef(false);
  const emailInput = useRef<HTMLInputElement>(null);

  // A visitor who already holds one sees it again on their next visit.
  useEffect(() => setHeld(loadHeld()), []);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  useEffect(() => {
    if (step === "email") emailInput.current?.focus();
  }, [step]);

  function onHandle(e: ChangeEvent<HTMLInputElement>) {
    const v = cleanHandle(e.target.value);
    setHandle(v);
    if (!started.current && v) {
      started.current = true;
      track("claim_start");
    }
    if (timer.current) clearTimeout(timer.current);
    const mine = ++seq.current;
    if (!v) return setCheck("idle");
    if (!HANDLE_RE.test(v)) return setCheck("short");
    setCheck("checking");
    timer.current = setTimeout(async () => {
      try {
        const r = String(await callRpc("check_handle", { p_handle: v }, 8000));
        if (mine !== seq.current) return;
        const next: Check = r === "available" || r === "taken" || r === "held" || r === "reserved" ? r : "error";
        setCheck(next);
        track("claim_check", { result: next });
      } catch {
        if (mine === seq.current) setCheck("error");
      }
    }, CHECK_DELAY_MS);
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (step === "handle") {
      if (check === "available") setStep("email");
      return;
    }
    if (sending) return;
    const m = email.trim();
    if (!isEmail(m)) {
      setEmailError("That email doesn’t look right.");
      return;
    }
    // A bot filled the hidden field: look done, save nothing.
    if (String(new FormData(e.currentTarget).get("_honey") ?? "")) return;
    setSending(true);
    setEmailError("");
    track("claim_submit");
    try {
      const expires = String(await callRpc("reserve_handle", { p_handle: handle, p_email: m, ...attributionParams() }));
      const h: Held = { handle, email: m, expires };
      saveHeld(h);
      setHeld(h);
      track("claim_sent");
      notifyInbox(h);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      track("claim_error", { reason: msg.slice(0, 40) });
      if (msg.includes("HANDLE_TAKEN") || msg.includes("HANDLE_HELD")) {
        setStep("handle");
        setCheck(msg.includes("HANDLE_HELD") ? "held" : "taken");
      } else if (msg.includes("EMAIL_INVALID")) {
        setEmailError("That email doesn’t look right.");
      } else if (msg.includes("RATE_LIMIT")) {
        setEmailError("Too many tries. Give it a minute.");
      } else {
        setEmailError("Couldn’t hold it right now. Try again.");
      }
    } finally {
      setSending(false);
    }
  }

  function reset() {
    saveHeld(null);
    setHeld(null);
    setHandle("");
    setCheck("idle");
    setStep("handle");
    setEmail("");
    setEmailError("");
  }

  if (held) {
    return (
      <div className="claim claim-done" aria-live="polite">
        <div className="claim-done-row">
          <div className="claim-done-title">
            <span className="claim-check" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            </span>
            <p>
              <span className="claim-handle-gold">@{held.handle}</span> is held for you.
            </p>
          </div>
          <a className="btn-appstore claim-store" href={CHROME_STORE_URL} data-cta="claim-handle" target="_blank" rel="noopener">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">
              <path d="M20.5 11H19V7c0-1.1-.9-2-2-2h-4V3.5C13 2.12 11.88 1 10.5 1S8 2.12 8 3.5V5H4c-1.1 0-1.99.9-1.99 2v3.8H3.5c1.49 0 2.7 1.21 2.7 2.7s-1.21 2.7-2.7 2.7H2V22c0 1.1.9 2 2 2h3.8v-1.5c0-1.49 1.21-2.7 2.7-2.7s2.7 1.21 2.7 2.7V24H17c1.1 0 2-.9 2-2v-4h1.5c1.38 0 2.5-1.12 2.5-2.5S21.88 11 20.5 11z" />
            </svg>
            <span className="btn-appstore-text">
              Get TalkAbtIT
              <small>Free · Chrome Web Store</small>
            </span>
          </a>
        </div>
        <div className="claim-steps">
          <span className="claim-steps-list">
            <span><strong>1</strong> Install<span className="claim-touch-only"> on your computer</span></span>
            <span className="claim-sep" aria-hidden="true">›</span>
            <span><strong>2</strong> Sign in with <span className="claim-email">{held.email}</span></span>
            <span className="claim-sep" aria-hidden="true">›</span>
            <span><strong>3</strong> It’s yours</span>
          </span>
          <span className="claim-until">Held until {fmtDate(held.expires)}</span>
        </div>
        <p className="claim-existing">
          Already have an account? Open TalkAbtIT and change your username to{" "}
          <span className="claim-handle-gold">@{held.handle}</span>.
        </p>
        <button type="button" className="claim-reset" onClick={reset}>
          Pick a different one
        </button>
      </div>
    );
  }

  const onEmailStep = step === "email";
  const hint = onEmailStep
    ? emailError || "We’ll hold it 7 days. Sign in with this email to keep it."
    : {
        idle: "Usernames are first-come, first-served.",
        short: "3–16 letters, numbers or underscores.",
        checking: `Checking @${handle}…`,
        available: `@${handle} is free right now. Grab it.`,
        taken: `@${handle} is taken. Try @${handle.slice(0, 13)}_tv?`,
        held: `Someone just grabbed @${handle}. Try another.`,
        reserved: `@${handle} can’t be used. Try another.`,
        error: "Couldn’t check right now. Try again in a moment.",
      }[check];
  const tone = onEmailStep
    ? emailError ? "bad" : "dim"
    : check === "available" ? "good"
    : check === "taken" || check === "held" || check === "reserved" ? "bad"
    : check === "idle" ? "gold" : "dim";
  const chip = onEmailStep
    ? null
    : check === "checking" ? "Checking…"
    : check === "available" ? "✓ Available"
    : check === "taken" ? "Taken"
    : check === "held" ? "Being held"
    : check === "reserved" ? "Off-limits"
    : null;
  const ready = onEmailStep || check === "available";

  return (
    <div className="claim">
      {/* phone-only card heading (claim-handle.css shows it at 560px and below) */}
      <div className="claim-intro">
        <p className="claim-intro-title">Claim your @ before someone else does</p>
        <p className="claim-intro-sub">Usernames are first-come. Hold yours for 7 days and install on your computer later.</p>
      </div>
      <form className={`claim-bar tone-${onEmailStep && !emailError ? "email" : tone}`} onSubmit={submit} noValidate>
        <div className="claim-field">
          {onEmailStep ? (
            <>
              <button
                type="button"
                className="claim-chip-handle"
                onClick={() => {
                  setStep("handle");
                  setEmailError("");
                }}
                aria-label={`Change username @${handle}`}
              >
                @{handle}
              </button>
              <input
                ref={emailInput}
                type="email"
                name="email"
                aria-label="Your email"
                placeholder="your email, to hold it 7 days"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setEmailError("");
                }}
              />
            </>
          ) : (
            <>
              <label htmlFor="claim-handle" className="claim-at">
                @
              </label>
              <input
                id="claim-handle"
                name="handle"
                aria-label="Pick your username"
                placeholder="claim your username"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                maxLength={17}
                value={handle}
                onChange={onHandle}
              />
              {chip && <span className={`claim-chip tone-${tone}`}>{chip}</span>}
            </>
          )}
        </div>
        <input type="text" name="_honey" tabIndex={-1} autoComplete="off" className="claim-honey" aria-hidden="true" />
        <button type="submit" className="claim-go" disabled={sending} aria-disabled={!ready}>
          {sending ? "Holding…" : onEmailStep ? "Hold it" : check === "available" ? "Claim" : "Claim it"}
        </button>
      </form>
      <div className="claim-foot">
        <p className={`claim-hint tone-${tone}${!onEmailStep && check === "idle" ? " is-idle" : ""}`} aria-live="polite">
          {!onEmailStep && check === "idle" && <span className="claim-dot" aria-hidden="true" />}
          <span>{hint}</span>
        </p>
        <a className="claim-skip" href={CHROME_STORE_URL} data-cta="hero" target="_blank" rel="noopener">
          or just get TalkAbtIT →
        </a>
      </div>
    </div>
  );
}
