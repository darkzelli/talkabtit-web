// Copied from talkabtit-extension/shared/party-socket.js (keep the two in step).
// The OBS overlays use it for the host's playback reports from the Cloudflare
// party feed (party:<episode_id>). Browser only: import it from an effect,
// never at module scope (it attaches TBPartySocket to `self`).

// The Cloudflare party feed (Stage B): one WebSocket per party room to
// talkabtit-realtime (wss://rt.talkabtit.app/party/<key>), where one Durable
// Object per party fans each event out to every viewer.
//
// Same surface as TBRealtime (join / leave / close / onStatus), so the
// worker can use either. Differences from the Supabase client:
//   - One socket per topic (the room is the URL); there is no join message.
//     A topic counts as joined as soon as its socket is open.
//   - Frames are {"events":[{"event","payload"}, ...]}: events that landed
//     within 100 ms of each other arrive together, in order.
//   - The keep-alive is a bare "ping" (Cloudflare answers "pong" without
//     waking the room), sent only after quietMs with nothing received. Any
//     frame proves the socket is alive, so in a Twitch party (a host report
//     every 10s) viewers almost never ping. quietMs stays under Chrome's 30s
//     idle limit for an extension's background worker.
//   - No reply within pongMs: the socket is dead even if it looks open;
//     drop it and reconnect.
//
// Reconnect waits are randomised (half to one and a half times the step),
// so a whole party dropped at once doesn't come back in the same second.
(function (root) {
  'use strict';

  const DEFAULT_BACKOFF_MS = [1000, 2000, 5000, 10000, 30000];
  const DEFAULT_QUIET_MS = 20_000;
  const DEFAULT_PONG_MS = 10_000;
  const DEFAULT_TICK_MS = 5_000;
  const jitter = (ms) => Math.round(ms * (0.5 + Math.random()));

  class TBPartySocket {
    /// base: "wss://rt.talkabtit.app". opts: { WebSocket, backoffMs,
    /// quietMs, pongMs, tickMs, onStatus(topic, 'joined' | 'dropped') }.
    constructor(base, opts = {}) {
      this.base = base.replace(/\/+$/, '').replace(/^http/, 'ws');
      this.WS = opts.WebSocket || root.WebSocket;
      this.backoffMs = opts.backoffMs || DEFAULT_BACKOFF_MS;
      this.quietMs = opts.quietMs || DEFAULT_QUIET_MS;
      this.pongMs = opts.pongMs || DEFAULT_PONG_MS;
      this.tickMs = opts.tickMs || DEFAULT_TICK_MS;
      this.onStatus = typeof opts.onStatus === 'function' ? opts.onStatus : () => {};
      // topic -> { onEvent, sock, joined, waiters, attempt, reconnectTimer, lastRx, pingAt }
      this.topics = new Map();
      this.tickTimer = null;
    }

    /// Is this topic's socket open right now?
    isJoined(topic) {
      const t = this.topics.get(topic);
      return !!(t && t.joined);
    }

    /// Open (or share) the topic's socket. Resolves true once it's open,
    /// false if it isn't within timeoutMs (it keeps trying; onStatus says
    /// when it comes up).
    join(topic, onEvent, timeoutMs = 6000) {
      let t = this.topics.get(topic);
      if (t) {
        t.onEvent = onEvent;
        if (t.joined) return Promise.resolve(true);
      } else {
        t = { onEvent, sock: null, joined: false, waiters: [], attempt: 0, reconnectTimer: null, lastRx: 0, pingAt: 0 };
        this.topics.set(topic, t);
        this._connect(topic, t);
        this._startTick();
      }
      return new Promise((resolve) => {
        let done = false;
        const finish = (ok) => { if (!done) { done = true; clearTimeout(timer); resolve(ok); } };
        const timer = setTimeout(() => {
          t.waiters = t.waiters.filter((w) => w !== finish);
          finish(false);
        }, timeoutMs);
        t.waiters.push(finish);
      });
    }

    leave(topic) {
      const t = this.topics.get(topic);
      if (!t) return;
      this.topics.delete(topic);
      this._drop(t);
      this._settle(t, false);
      if (this.topics.size === 0) this._stopTick();
    }

    close() {
      for (const topic of [...this.topics.keys()]) this.leave(topic);
      this._stopTick();
    }

    // ---------------------------------------------------------------- internals

    _url(topic) {
      const key = topic.startsWith('party:') ? topic.slice(6) : topic;
      return `${this.base}/party/${encodeURIComponent(key)}`;
    }

    _connect(topic, t) {
      if (this.topics.get(topic) !== t || t.sock) return;
      let s;
      try { s = new this.WS(this._url(topic)); } catch { this._settle(t, false); this._scheduleReconnect(topic, t); return; }
      t.sock = s;
      s.onopen = () => {
        if (t.sock !== s) return;
        t.attempt = 0;
        t.joined = true;
        t.lastRx = Date.now();
        t.pingAt = 0;
        this._settle(t, true);
        this.onStatus(topic, 'joined');
      };
      s.onmessage = (e) => { if (t.sock === s) this._onMessage(t, e.data); };
      s.onerror = () => { /* onclose follows */ };
      s.onclose = () => { if (t.sock === s) this._onClose(topic, t); };
    }

    _onClose(topic, t) {
      t.sock = null;
      const was = t.joined;
      t.joined = false;
      t.pingAt = 0;
      if (was) this.onStatus(topic, 'dropped');
      // Closed before it ever opened: whoever waits on join() hears now
      // (so the worker can fall back at once), and retries carry on.
      else this._settle(t, false);
      this._scheduleReconnect(topic, t);
    }

    _scheduleReconnect(topic, t) {
      if (this.topics.get(topic) !== t || t.reconnectTimer) return;
      const wait = jitter(this.backoffMs[Math.min(t.attempt, this.backoffMs.length - 1)]);
      t.attempt += 1;
      t.reconnectTimer = setTimeout(() => {
        t.reconnectTimer = null;
        this._connect(topic, t);
      }, wait);
    }

    /// Close a topic's socket without reconnecting (leave / close).
    _drop(t) {
      if (t.reconnectTimer) clearTimeout(t.reconnectTimer);
      t.reconnectTimer = null;
      const s = t.sock;
      t.sock = null;
      t.joined = false;
      if (s) {
        s.onopen = s.onmessage = s.onclose = s.onerror = null;
        try { s.close(); } catch { /* already gone */ }
      }
    }

    _settle(t, ok) {
      const ws = t.waiters;
      t.waiters = [];
      for (const w of ws) w(ok);
    }

    _onMessage(t, raw) {
      t.lastRx = Date.now();
      t.pingAt = 0;
      if (raw === 'pong') return;
      let msg;
      try { msg = JSON.parse(raw); } catch { return; }
      if (!msg || !Array.isArray(msg.events)) return;
      for (const e of msg.events) {
        if (!e || typeof e.event !== 'string') continue;
        try { t.onEvent(e.event, e.payload); } catch { /* a bad handler must not kill the socket */ }
      }
    }

    /// Every tickMs: ping a socket that's been quiet for quietMs; drop one
    /// whose ping went unanswered for pongMs.
    _tick() {
      const now = Date.now();
      for (const [topic, t] of this.topics) {
        const s = t.sock;
        if (!s || !t.joined || s.readyState !== 1) continue;
        if (t.pingAt) {
          if (now - t.pingAt >= this.pongMs) {
            t.sock = null;
            s.onopen = s.onmessage = s.onclose = s.onerror = null;
            try { s.close(); } catch { /* ignore */ }
            this._onClose(topic, t);
          }
        } else if (now - t.lastRx >= this.quietMs) {
          try { s.send('ping'); t.pingAt = now; } catch { /* onclose follows */ }
        }
      }
    }

    _startTick() {
      if (!this.tickTimer) this.tickTimer = setInterval(() => this._tick(), this.tickMs);
    }

    _stopTick() {
      if (this.tickTimer) clearInterval(this.tickTimer);
      this.tickTimer = null;
    }
  }

  root.TBPartySocket = TBPartySocket;
})(typeof self !== 'undefined' ? self : this);

// A module for the bundler (dynamic import); the class still lands on `self`.
export {};
