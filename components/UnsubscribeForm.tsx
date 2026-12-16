"use client";

import { useEffect, useState, type FormEvent } from "react";
import { callRpc, isEmail } from "@/lib/forms";

// Sets unsubscribed = true for this email in reminder_signups and
// host_applications (submit_unsubscribe, migration 0061). Those tables are
// who we email by hand, so skip any row where it's true. Used to be a
// formsubmit.co email to support, which stopped answering in Dec 2026.

type Status = "idle" | "sending" | "sent" | "error";

export default function UnsubscribeForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [email, setEmail] = useState("");

  // Links in our emails carry ?email=… so the field is prefilled and opting
  // out is one tap. Read on the client: the page is statically exported.
  useEffect(() => {
    const fromLink = new URLSearchParams(window.location.search).get("email");
    if (fromLink) setEmail(fromLink.trim());
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const address = email.trim();
    if (!isEmail(address)) {
      setStatus("error");
      return;
    }
    setStatus("sending");
    try {
      await callRpc("submit_unsubscribe", { p_email: address });
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <p className="unsub-done" role="status">
        Done — you won&apos;t hear from us by email again.
      </p>
    );
  }

  return (
    <form className="unsub-form" onSubmit={submit}>
      <label htmlFor="unsub-email">Email address</label>
      <div className="unsub-row">
        <input
          id="unsub-email"
          type="email"
          name="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@email.com"
          autoComplete="email"
          inputMode="email"
        />
        <button type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Unsubscribe"}
        </button>
      </div>
      {status === "error" && (
        <p className="unsub-error" role="alert">
          Couldn&apos;t send — try again in a minute, or email{" "}
          <a href="mailto:support@talkabtit.app?subject=Unsubscribe">
            support@talkabtit.app
          </a>
          .
        </p>
      )}
    </form>
  );
}
