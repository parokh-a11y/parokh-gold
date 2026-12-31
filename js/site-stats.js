/**
 * PAROKH site stats — anonymous pageviews + session duration
 * Posts beacons to /api/stats/beacon (no cookies of third parties)
 */
(function () {
  "use strict";
  try {
    if (window.__parokhStatsBoot) return;
    window.__parokhStatsBoot = true;

    var ENDPOINT = "/api/stats/beacon";
    var HEARTBEAT_MS = 180000;
    var MIN_SEND_MS = 5000;

    function rid(n) {
      var s = "";
      var c = "abcdefghijklmnopqrstuvwxyz0123456789";
      for (var i = 0; i < (n || 12); i++) s += c.charAt(Math.floor(Math.random() * c.length));
      return s;
    }

    function getVisitorId() {
      var k = "parokh_vid";
      var v = localStorage.getItem(k);
      if (!v || v.length < 8) {
        v = "v_" + rid(16);
        localStorage.setItem(k, v);
      }
      return v;
    }

    function getSessionId() {
      var k = "parokh_sid";
      var v = sessionStorage.getItem(k);
      if (!v || v.length < 8) {
        v = "s_" + rid(16);
        sessionStorage.setItem(k, v);
      }
      return v;
    }

    var visitorId = getVisitorId();
    var sessionId = getSessionId();
    var path = (location.pathname || "/").replace(/\/+$/, "") || "/";
    var started = Date.now();
    var lastSentMs = 0;
    var visible = !document.hidden;

    function payload(type, ms) {
      return JSON.stringify({
        t: type,
        p: path.slice(0, 120),
        v: String(visitorId).slice(0, 40),
        s: String(sessionId).slice(0, 40),
        ms: Math.max(0, Math.min(Math.floor(ms || 0), 86400000)),
        lang: (document.documentElement.lang || "").slice(0, 8)
      });
    }

    function send(type, ms, useBeacon) {
      var body = payload(type, ms);
      try {
        if (useBeacon && navigator.sendBeacon) {
          var blob = new Blob([body], { type: "application/json" });
          navigator.sendBeacon(ENDPOINT, blob);
          return;
        }
      } catch (e) {}
      try {
        fetch(ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: body,
          keepalive: true,
          credentials: "same-origin"
        }).catch(function () {});
      } catch (e2) {}
    }

    // pageview once per page load
    send("pv", 0, false);

    function flush(forceBeacon) {
      if (!visible && !forceBeacon) return;
      var ms = Date.now() - started;
      if (ms - lastSentMs < MIN_SEND_MS && !forceBeacon) return;
      lastSentMs = ms;
      send("dur", ms, !!forceBeacon);
    }

    setInterval(function () {
      if (document.hidden) return;
      flush(false);
    }, HEARTBEAT_MS);

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        visible = false;
        flush(true);
      } else {
        visible = true;
        started = Date.now() - lastSentMs; // continue roughly
      }
    });

    window.addEventListener("pagehide", function () { flush(true); });
    window.addEventListener("beforeunload", function () { flush(true); });
  } catch (err) {}
})();
