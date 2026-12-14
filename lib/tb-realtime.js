// Copied from talkabtit-extension/shared/realtime.js (keep the two in step).
// The OBS overlays use it for the Twitch host's pause/resume broadcasts on
// party:<episode_id>. Browser only: import it from an effect, never at module
// scope (it attaches TBRealtime to `self`).
// Minimal, dependency-free Supabase Realtime client: the Phoenix channel
// protocol over the platform WebSocket, Broadcast only (no presence, no
// postgres_changes). Used by the background service worker to hold one
// socket per browser for the live watch party feed (0042); content scripts
// get the events over runtime messages.
//
// Wire format (vsn 1.0.0): JSON objects {topic, event, payload, ref}. A
// channel is joined with phx_join on "realtime:<topic>" and answers with
// phx_reply {status: 'ok'}; the server pushes {event: 'broadcast', payload:
// {event, payload}} for each realtime.send() on that topic; a heartbeat on
// topic "phoenix" keeps the socket (and, in an MV3 worker, the worker)
// alive. Dropped sockets reconnect with backoff and re-join every topic.
//
// Every wait is randomised (half to one and a half times the step), so a
// whole party dropped at once (Supabase cuts every socket when the project
// sends too many messages a second) doesn't come back in the same second
// and trip the joins-per-second limit too. A join the server refuses is
// tried again later on the same socket; one refused for a project limit
// (too many connections or joins) waits at least LIMIT_WAIT_MS.
(function (root) {
  'use strict';

  const DEFAULT_BACKOFF_MS = [1000, 2000, 5000, 10000, 30000];
  const DEFAULT_REJOIN_MS = 5000;
  const DEFAULT_LIMIT_WAIT_MS = 30_000;
  const LIMIT_RE = /too[_ ]?many|limit|rate/i;
  const jitter = (ms) => Math.round(ms * (0.5 + Math.random()));

  class TBRealtime {
    /// opts: { WebSocket, heartbeatMs, backoffMs, rejoinMs, limitWaitMs,
    /// onStatus }. onStatus(topic,
    /// state) fires with 'joined' | 'dropped' per topic as the socket comes
    /// and goes — the worker turns it into the tabs' "feed is live" flag.
    constructor(baseUrl, anonKey, opts = {}) {
      const base = baseUrl.replace(/\/+$/, '').replace(/^http/, 'ws');
      this.url = `${base}/realtime/v1/websocket?apikey=${encodeURIComponent(anonKey)}&vsn=1.0.0`;
      this.anonKey = anonKey;
      this.WS = opts.WebSocket || root.WebSocket;
      this.heartbeatMs = opts.heartbeatMs || 25_000;
      this.backoffMs = opts.backoffMs || DEFAULT_BACKOFF_MS;
      this.rejoinMs = opts.rejoinMs || DEFAULT_REJOIN_MS;
      this.limitWaitMs = opts.limitWaitMs || DEFAULT_LIMIT_WAIT_MS;
      this.limitedUntil = 0;     // a project limit refused us: nothing before this
      this.onStatus = typeof opts.onStatus === 'function' ? opts.onStatus : () => {};
      this.topics = new Map();   // topic -> { onEvent, joined, waiters: [resolve] }
      this.replies = new Map();  // ref -> (ok) => void
      this.sock = null;
      this.closed = true;        // true until the first join, and after close()
      this.ref = 0;
      this.attempt = 0;
      this.hbTimer = null;
      this.hbRef = null;
      this.reconnectTimer = null;
    }

    get connected() {
      return !!this.sock && this.sock.readyState === 1; // OPEN
    }

    /// Subscribe to a topic. Resolves true once the server has acknowledged
    /// the join, false when the socket couldn't be opened in time; later
    /// drops and re-joins are reported through onStatus. Joining a topic
    /// twice shares the subscription (one onEvent, the latest wins).
    join(topic, onEvent) {
      let t = this.topics.get(topic);
      if (t) {
        t.onEvent = onEvent;
        if (t.joined) return Promise.resolve(true);
        return new Promise((resolve) => t.waiters.push(resolve));
      }
      t = { onEvent, joined: false, waiters: [], rejoinTimer: null };
      this.topics.set(topic, t);
      this.closed = false;
      const p = new Promise((resolve) => t.waiters.push(resolve));
      if (this.connected) this._sendJoin(topic);
      else this._connect();
      return p;
    }

    /// Drop a topic; the socket closes once none remain.
    leave(topic) {
      const t = this.topics.get(topic);
      if (!t) return;
      this.topics.delete(topic);
      if (t.rejoinTimer) clearTimeout(t.rejoinTimer);
      this._settle(t, false);
      if (this.connected && t.joined) this._send(`realtime:${topic}`, 'phx_leave', {});
      if (this.topics.size === 0) this.close();
    }

    /// Tear the socket down and forget every topic.
    close() {
      this.closed = true;
      for (const t of this.topics.values()) {
        if (t.rejoinTimer) clearTimeout(t.rejoinTimer);
        this._settle(t, false);
      }
      this.topics.clear();
      this._clearTimers();
      const s = this.sock;
      this.sock = null;
      if (s) {
        s.onopen = s.onmessage = s.onclose = s.onerror = null;
        try { s.close(); } catch { /* already gone */ }
      }
    }

    // ---------------------------------------------------------------- internals

    _connect() {
      if (this.closed || this.sock) return;
      let s;
      try { s = new this.WS(this.url); } catch { this._scheduleReconnect(); return; }
      this.sock = s;
      s.onopen = () => {
        if (this.sock !== s) return;
        this.attempt = 0;
        this._startHeartbeat();
        for (const topic of this.topics.keys()) this._sendJoin(topic);
      };
      s.onmessage = (e) => { if (this.sock === s) this._onMessage(e.data); };
      s.onerror = () => { /* onclose follows */ };
      s.onclose = () => { if (this.sock === s) this._onClose(); };
    }

    _onClose() {
      this.sock = null;
      this._clearTimers();
      for (const [topic, t] of this.topics) {
        if (t.joined) {
          t.joined = false;
          this.onStatus(topic, 'dropped');
        }
      }
      this.replies.clear();
      this._scheduleReconnect();
    }

    _scheduleReconnect() {
      if (this.closed || this.reconnectTimer || this.topics.size === 0) return;
      let wait = jitter(this.backoffMs[Math.min(this.attempt, this.backoffMs.length - 1)]);
      const limited = this.limitedUntil - Date.now();
      if (limited > wait) wait = limited;
      this._lastWait = wait;
      this.attempt += 1;
      this.reconnectTimer = setTimeout(() => {
        this.reconnectTimer = null;
        this._connect();
      }, wait);
    }

    _nextRef() {
      this.ref = (this.ref + 1) % 1e9;
      return String(this.ref);
    }

    _send(topic, event, payload, onReply) {
      if (!this.connected) return null;
      const ref = this._nextRef();
      if (onReply) this.replies.set(ref, onReply);
      try {
        this.sock.send(JSON.stringify({ topic, event, payload, ref }));
      } catch {
        this.replies.delete(ref);
        return null;
      }
      return ref;
    }

    _sendJoin(topic) {
      const t = this.topics.get(topic);
      if (!t) return;
      const payload = {
        config: { broadcast: { self: false, ack: false }, presence: { key: '' }, postgres_changes: [], private: false },
        access_token: this.anonKey,
      };
      this._send(`realtime:${topic}`, 'phx_join', payload, (ok, reply) => {
        const cur = this.topics.get(topic);
        if (cur !== t) return;
        t.joined = ok;
        this._settle(t, ok);
        this.onStatus(topic, ok ? 'joined' : 'dropped');
        if (!ok) this._rejoinLater(topic, t, reply);
      });
    }

    /// A refused join: ask again on this socket, later. A project limit
    /// (too many connections or joins) waits LIMIT_WAIT_MS or more, and so
    /// does any reconnect meanwhile.
    _rejoinLater(topic, t, reply) {
      if (t.rejoinTimer) return;
      let why = '';
      try { why = JSON.stringify((reply && reply.response) || ''); } catch { /* ignore */ }
      let wait = jitter(this.rejoinMs);
      if (LIMIT_RE.test(why)) {
        wait = this.limitWaitMs + Math.round(Math.random() * this.limitWaitMs);
        this.limitedUntil = Date.now() + wait;
      }
      t.rejoinTimer = setTimeout(() => {
        t.rejoinTimer = null;
        if (this.topics.get(topic) === t && !t.joined && this.connected) this._sendJoin(topic);
      }, wait);
    }

    _settle(t, ok) {
      const ws = t.waiters;
      t.waiters = [];
      for (const resolve of ws) resolve(ok);
    }

    _startHeartbeat() {
      this._stopHeartbeat();
      this.hbTimer = setInterval(() => {
        if (!this.connected) return;
        // The previous beat never came back: the socket is dead even if it
        // looks open — drop it so the reconnect path takes over.
        if (this.hbRef) {
          this.replies.delete(this.hbRef);
          this.hbRef = null;
          const s = this.sock;
          this.sock = null;
          try { s.close(); } catch { /* ignore */ }
          this._onClose();
          return;
        }
        this.hbRef = this._send('phoenix', 'heartbeat', {}, () => { this.hbRef = null; });
      }, this.heartbeatMs);
    }

    _stopHeartbeat() {
      if (this.hbTimer) clearInterval(this.hbTimer);
      this.hbTimer = null;
      this.hbRef = null;
    }

    _clearTimers() {
      this._stopHeartbeat();
      if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    _onMessage(raw) {
      let msg;
      try { msg = JSON.parse(raw); } catch { return; }
      if (!msg || typeof msg !== 'object') return;
      const { topic, event, payload, ref } = msg;
      if (event === 'phx_reply') {
        const cb = ref != null ? this.replies.get(String(ref)) : null;
        if (cb) {
          this.replies.delete(String(ref));
          cb(!!payload && payload.status === 'ok', payload);
        }
        return;
      }
      const name = typeof topic === 'string' && topic.startsWith('realtime:') ? topic.slice(9) : null;
      if (!name) return;
      const t = this.topics.get(name);
      if (!t) return;
      if (event === 'broadcast') {
        if (payload && typeof payload.event === 'string') {
          try { t.onEvent(payload.event, payload.payload); } catch { /* a bad handler must not kill the socket */ }
        }
      } else if (event === 'phx_error' || event === 'phx_close') {
        // The channel went away server-side: say so and re-join, after a
        // random wait (every viewer of the party gets this at once).
        if (t.joined) {
          t.joined = false;
          this.onStatus(name, 'dropped');
        }
        if (event === 'phx_error') this._rejoinLater(name, t, payload);
      }
    }
  }

  root.TBRealtime = TBRealtime;
})(typeof self !== 'undefined' ? self : this);

// A module for the bundler (dynamic import); the class still lands on `self`.
export {};
