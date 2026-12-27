import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./streamer-party";

// Where a visitor came from, recorded by us (migration 0065,
// talkabtit-supabase) so it doesn't depend on Google Analytics cookie
// consent. Captured on the first page of a visit and kept in sessionStorage
// until the tab closes: no cookie, nothing sent anywhere until the visitor
// holds a handle or clicks through to the Chrome Web Store.

export type Attribution = {
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  referrer: string | null; // origin + path, no query string
  landing: string; // first path on talkabtit.app this visit
};

const KEY = "tai-attr";

const EMPTY: Attribution = { utm_source: null, utm_medium: null, utm_campaign: null, referrer: null, landing: "/" };

function readStored(): Attribution | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Attribution) : null;
  } catch {
    return null;
  }
}

function fromThisPage(): Attribution {
  const q = new URLSearchParams(location.search);
  let referrer: string | null = null;
  try {
    if (document.referrer) {
      const r = new URL(document.referrer);
      // Our own pages aren't a source.
      if (r.host !== location.host) referrer = r.origin + r.pathname;
    }
  } catch {
    /* unparseable referrer: leave it out */
  }
  return {
    utm_source: q.get("utm_source") || q.get("ref"),
    utm_medium: q.get("utm_medium"),
    utm_campaign: q.get("utm_campaign"),
    referrer,
    landing: location.pathname,
  };
}

/**
 * Call once per page load. The first page of a visit sets it; later pages
 * keep it, unless they arrive with fresh campaign tags or an outside referrer
 * (a new click from somewhere), which replaces it.
 */
export function captureAttribution() {
  try {
    const now = fromThisPage();
    const fresh = now.utm_source || now.utm_campaign || now.referrer;
    if (!readStored() || fresh) sessionStorage.setItem(KEY, JSON.stringify(now));
  } catch {
    /* storage blocked: getAttribution falls back to this page */
  }
}

export function getAttribution(): Attribution {
  if (typeof window === "undefined") return EMPTY;
  return readStored() ?? fromThisPage();
}

/** The RPC parameters reserve_handle and log_store_click take. */
export function attributionParams(): Record<string, string | null> {
  const a = getAttribution();
  return {
    p_utm_source: a.utm_source,
    p_utm_medium: a.utm_medium,
    p_utm_campaign: a.utm_campaign,
    p_referrer: a.referrer,
    p_landing: a.landing,
  };
}

/**
 * Log a click through to the Chrome Web Store. Fire-and-forget with
 * keepalive, so it still lands when the click navigates the page away.
 */
export function logStoreClick(cta: string) {
  try {
    void fetch(`${SUPABASE_URL}/rest/v1/rpc/log_store_click`, {
      method: "POST",
      keepalive: true,
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ p_cta: cta, p_page: location.pathname, ...attributionParams() }),
    }).catch(() => {});
  } catch {
    /* never block the click */
  }
}
