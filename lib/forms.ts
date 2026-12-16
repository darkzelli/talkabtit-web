import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./streamer-party";

// Shared by the site's forms (MobileReminder, HostApplyForm). Each form saves
// through one Supabase RPC that takes typed parameters (sent as JSON, never
// spliced into SQL) and re-checks every field server-side; the tables behind
// them are closed to the anon key (RLS on, no policies). The checks here are
// the same allow-lists, so bad input never leaves the page.

/** Conservative email shape: no spaces, quotes, brackets, commas or line breaks. */
export const EMAIL_RE = /^[^\s@<>"',;:()\\[\]]{1,64}@[A-Za-z0-9.-]{1,185}\.[A-Za-z]{2,}$/;
export const isEmail = (v: string) => v.length <= 254 && EMAIL_RE.test(v);

/**
 * POST a Supabase RPC with the public anon key. Throws on a non-2xx answer or
 * after `timeoutMs`, so a form can never sit on "Sending…" forever.
 */
export async function callRpc(name: string, args: Record<string, unknown>, timeoutMs = 15000): Promise<unknown> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
      signal: ctrl.signal,
      method: "POST",
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(args),
    });
    const body: unknown = await res.json().catch(() => null);
    if (!res.ok) {
      const msg = (body as { message?: string } | null)?.message;
      throw new Error(msg ?? String(res.status));
    }
    return body;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Best-effort email via formsubmit.co (the support inbox + an autoresponse to
 * the visitor). It stopped answering reliably in Dec 2026, so it's never the
 * record and never awaited: the Supabase row is what counts.
 */
export function formsubmitPing(payload: Record<string, string>) {
  fetch("https://formsubmit.co/ajax/support@talkabtit.app", {
    method: "POST",
    keepalive: true,
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  }).catch(() => {});
}
