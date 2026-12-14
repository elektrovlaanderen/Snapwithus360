/*
 * SNAP360 → Telegram meldingen
 * Kijkt mee met bestaande formulieren (Formspree / Google Apps Script) en stuurt
 * bij elke verzending een kopie naar de Telegram-worker. De bestaande flow blijft
 * precies hetzelfde werken; faalt de melding, dan merkt de bezoeker niets.
 *
 * Gebruik:  <script src="/js/notify.js" data-type="booking"></script>
 *   data-type (optioneel): booking | appointment | call | contact
 */
(function () {
  var NOTIFY_URL = "https://notify.snap360us.com/notify";
  var WATCH = /formspree\.io|script\.google\.com\/macros/;

  var script = document.currentScript;
  var pageType = (script && script.getAttribute("data-type")) || guessType();

  function guessType() {
    var p = location.pathname.toLowerCase();
    if (/book|boek|inschrijv|demo|reserv/.test(p)) return "booking";
    if (/call|bel/.test(p)) return "call";
    if (/afspraak|appointment/.test(p)) return "appointment";
    return "booking";
  }

  function toFormData(body) {
    var fd = new FormData();
    try {
      if (body instanceof FormData) {
        body.forEach(function (v, k) { if (typeof v === "string") fd.append(k, v); });
      } else if (body instanceof URLSearchParams) {
        body.forEach(function (v, k) { fd.append(k, v); });
      } else if (typeof body === "string") {
        try {
          var obj = JSON.parse(body);
          Object.keys(obj).forEach(function (k) {
            var v = obj[k];
            fd.append(k, typeof v === "object" ? JSON.stringify(v) : String(v));
          });
        } catch (e) {
          new URLSearchParams(body).forEach(function (v, k) { fd.append(k, v); });
        }
      }
    } catch (e) {}
    if (!fd.has("type")) fd.append("type", pageType);
    fd.append("source", location.hostname + location.pathname);
    return fd;
  }

  function send(body) {
    try {
      var fd = toFormData(body);
      if (navigator.sendBeacon && navigator.sendBeacon(NOTIFY_URL, fd)) return;
      fetch(NOTIFY_URL, { method: "POST", body: fd, keepalive: true }).catch(function () {});
    } catch (e) {}
  }

  // fetch() onderscheppen
  if (window.fetch) {
    var origFetch = window.fetch;
    window.fetch = function (input, init) {
      try {
        var url = typeof input === "string" ? input : (input && input.url) || "";
        var method = ((init && init.method) || (input && input.method) || "GET").toUpperCase();
        if (method === "POST" && WATCH.test(url) && init && init.body) send(init.body);
      } catch (e) {}
      return origFetch.apply(this, arguments);
    };
  }

  // Klassieke <form action="..."> verzendingen
  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (f && f.action && WATCH.test(f.action) && (f.method || "").toLowerCase() === "post") {
      send(new FormData(f));
    }
  }, true);
})();
