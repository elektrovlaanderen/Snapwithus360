// Dashboard-pagina (HTML). Geen backticks of ${ } in de client-code hieronder.
export const PAGE = String.raw`<!DOCTYPE html>
<html lang="nl-BE">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<meta name="robots" content="noindex, nofollow">
<title>SNAP360 · Dashboard</title>
<link rel="icon" href="https://snapwithus360.com/Assets/snap360-logo.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{--gold:#DD9A3E;--gold-l:#E8AA55;--dark:#0D0D0D;--dark2:#131313;--border:#1E1E1E;--muted:rgba(255,255,255,.45);--r:3px;--green:#4CAF7A;--red:#E06C5A;--blue:#6FA8DC}
html,body{background:#000;color:#fff;font-family:'Outfit',sans-serif;line-height:1.5;overflow-x:hidden;touch-action:pan-y}
a{color:inherit;text-decoration:none}
button{font-family:'Outfit',sans-serif;cursor:pointer}
nav{position:sticky;top:0;z-index:20;height:64px;padding:0 4%;display:flex;align-items:center;justify-content:space-between;background:rgba(0,0,0,.94);backdrop-filter:blur(16px);border-bottom:1px solid var(--border)}
nav img{height:28px;display:block}
.nav-r{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--muted)}
.nav-r .user{margin-left:6px}
@media(max-width:760px){.nav-r .user{display:none}}
.btn{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--border);background:rgba(255,255,255,.03);color:#fff;border-radius:var(--r);padding:8px 14px;font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;transition:all .2s}
.btn:hover{border-color:var(--gold);color:var(--gold)}
.btn.gold{background:var(--gold);border-color:var(--gold);color:#000}
.btn.gold:hover{background:var(--gold-l);color:#000}
.btn.ok{border-color:rgba(76,175,122,.5);color:var(--green)}
.btn.ok:hover{background:var(--green);color:#000}
.btn.no{border-color:rgba(224,108,90,.45);color:var(--red)}
.btn.no:hover{background:var(--red);color:#000}
.btn:disabled{opacity:.5;cursor:wait}
main{max-width:1200px;margin:0 auto;padding:36px 4% 80px}
h1{font-family:'Bebas Neue',sans-serif;font-size:clamp(42px,6vw,64px);letter-spacing:.02em;line-height:1;margin-bottom:6px}
h1 span{color:var(--gold)}
.sub{color:var(--muted);font-size:14px;margin-bottom:28px}
.stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:30px}
@media(max-width:760px){.stats{grid-template-columns:repeat(2,minmax(0,1fr))}}
.stat{border:1px solid var(--border);background:var(--dark);border-radius:var(--r);padding:18px 20px;cursor:pointer;transition:border-color .2s}
.stat:hover{border-color:rgba(221,154,62,.5)}
.stat .n{font-family:'Bebas Neue',sans-serif;font-size:44px;line-height:1;color:#fff}
.stat .n.gold{color:var(--gold)}
.stat .l{font-size:10px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--muted);margin-top:6px}
.tabs{display:flex;gap:4px;border-bottom:1px solid var(--border);margin-bottom:18px}
.tab{background:none;border:none;color:var(--muted);font-size:13px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;padding:12px 16px;border-bottom:2px solid transparent;margin-bottom:-1px}
.tab.on{color:#fff;border-bottom-color:var(--gold)}
.tab .c{display:inline-block;min-width:20px;padding:0 6px;margin-left:6px;border-radius:10px;background:var(--gold);color:#000;font-size:11px}
.bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:16px}
.chip{border:1px solid var(--border);background:none;color:var(--muted);border-radius:20px;padding:6px 13px;font-size:12px;font-weight:600}
.chip.on{border-color:var(--gold);color:var(--gold)}
.search{flex:1;min-width:200px;background:rgba(255,255,255,.04);border:1px solid var(--border);border-radius:var(--r);padding:10px 14px;color:#fff;font-family:'Outfit',sans-serif;font-size:16px;outline:none}
.search:focus{border-color:rgba(221,154,62,.55)}
.list{display:grid;gap:10px}
.item{border:1px solid var(--border);background:var(--dark2);border-radius:var(--r);padding:18px 20px;display:grid;grid-template-columns:150px minmax(0,1fr) auto;gap:20px;align-items:start}
@media(max-width:760px){.item{grid-template-columns:minmax(0,1fr)}}
.when .d{font-family:'Bebas Neue',sans-serif;font-size:24px;letter-spacing:.03em;line-height:1.05}
.when .t{color:var(--gold);font-weight:700;font-size:15px}
.when .x{color:var(--muted);font-size:12px}
.who .n{font-weight:700;font-size:16px}
.who .meta{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px;color:rgba(255,255,255,.7);margin-top:4px}
.who .meta a:hover{color:var(--gold)}
.who .note{margin-top:8px;font-size:13px;color:rgba(255,255,255,.6);white-space:pre-wrap;border-left:2px solid var(--border);padding-left:10px}
.who .extra{margin-top:6px;font-size:12px;color:var(--muted)}
.badge{display:inline-block;font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;padding:3px 8px;border-radius:2px;margin-right:6px;vertical-align:middle}
.b-pending{background:rgba(221,154,62,.15);color:var(--gold)}
.b-accepted{background:rgba(76,175,122,.15);color:var(--green)}
.b-declined,.b-cancelled{background:rgba(224,108,90,.12);color:var(--red)}
.b-past{background:rgba(255,255,255,.06);color:var(--muted)}
.b-region{background:rgba(111,168,220,.12);color:var(--blue)}
.b-type{background:rgba(255,255,255,.07);color:rgba(255,255,255,.8)}
.b-shoot{background:rgba(221,154,62,.9);color:#000}
.b-call{background:rgba(111,168,220,.12);color:var(--blue)}
.addr{margin-top:6px;font-size:13px}
.how{margin-top:8px;display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:13px;color:rgba(255,255,255,.8)}
.how .lnk{color:var(--gold);word-break:break-all}
.how .pw{color:var(--muted);font-size:12px}
.b-zoom{background:rgba(45,140,255,.15);color:#6FB1FF}
.b-phone{background:rgba(76,175,122,.15);color:var(--green)}
.next{display:none;border:1px solid rgba(221,154,62,.45);background:linear-gradient(90deg,rgba(221,154,62,.12),rgba(221,154,62,.03));border-radius:var(--r);padding:18px 20px;margin-bottom:26px;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}
.next.on{display:flex}
.next .k{font-size:10px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--gold)}
.next .w{font-family:'Bebas Neue',sans-serif;font-size:30px;letter-spacing:.02em;line-height:1.1}
.next .s{color:rgba(255,255,255,.7);font-size:14px}
.next .in{color:var(--gold);font-weight:700}
.addr a{color:var(--gold)}
.acts{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end}
@media(max-width:760px){.acts{justify-content:flex-start}}
.empty{color:var(--muted);padding:40px 0;text-align:center}
.warn{color:var(--red);font-size:12px;margin-top:6px}
.toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#111;border:1px solid var(--gold);color:#fff;padding:12px 18px;border-radius:var(--r);font-size:14px;z-index:60;display:none;max-width:92vw}
.modal{position:fixed;inset:0;background:rgba(0,0,0,.75);display:none;align-items:center;justify-content:center;z-index:50;padding:16px}
.modal.on{display:flex}
.sheet{background:var(--dark);border:1px solid var(--border);border-radius:var(--r);width:100%;max-width:640px;max-height:90vh;overflow:auto;padding:26px}
.sheet h2{font-family:'Bebas Neue',sans-serif;font-size:30px;letter-spacing:.03em;margin-bottom:4px}
.days{display:grid;grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:6px;margin:16px 0}
.day{border:1px solid var(--border);background:rgba(255,255,255,.03);color:#fff;border-radius:var(--r);padding:8px 0;text-align:center}
.day .wd{font-size:10px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
.day .dn{font-family:'Bebas Neue',sans-serif;font-size:24px;line-height:1.1}
.day.on{background:var(--gold);border-color:var(--gold);color:#000}
.day.on .wd{color:rgba(0,0,0,.6)}
.times{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:6px;margin-bottom:18px}
.time{border:1px solid var(--border);background:rgba(255,255,255,.03);color:#fff;border-radius:var(--r);padding:10px 0;font-weight:600}
.time.on{border-color:var(--gold);color:var(--gold)}
.sheet .foot{display:flex;justify-content:flex-end;gap:8px}
</style>
</head>
<body>
<nav>
  <a href="https://snapwithus360.com" target="_blank" rel="noopener"><img src="https://snapwithus360.com/Assets/snap360-logo.png" alt="SNAP360"></a>
  <div class="nav-r">
    <a class="btn gold" href="https://snapwithus360.com/boeken/" target="_blank" rel="noopener" title="Opent in een nieuw tabblad">+ Shoot</a>
    <a class="btn" href="https://snapwithus360.com/call/" target="_blank" rel="noopener" title="Opent in een nieuw tabblad">+ Call</a>
    <button class="btn" id="refresh">↻ Vernieuwen</button>
    <span id="user" class="user"></span>
  </div>
</nav>

<main>
  <h1>Dash<span>board</span></h1>
  <p class="sub" id="sub">Laden…</p>

  <div class="next" id="next">
    <div><div class="k" id="next-k">Eerstvolgende afspraak</div><div class="w" id="next-w"></div><div class="s" id="next-s"></div></div>
    <div class="acts" id="next-a"></div>
  </div>

  <div class="stats">
    <div class="stat" data-go="calls:action"><div class="n gold" id="s-pending">–</div><div class="l">Wachten op jou</div></div>
    <div class="stat" data-go="calls:upcoming"><div class="n" id="s-upcoming">–</div><div class="l">Komende afspraken</div></div>
    <div class="stat" data-go="forms"><div class="n" id="s-week">–</div><div class="l">Aanvragen, 7 dagen</div></div>
    <div class="stat" data-go="forms"><div class="n" id="s-total">–</div><div class="l">Aanvragen totaal</div></div>
  </div>

  <div class="tabs">
    <button class="tab on" data-tab="calls">Afspraken<span class="c" id="c-pending" style="display:none"></span></button>
    <button class="tab" data-tab="forms">Aanvragen</button>
    <button class="tab" data-tab="releases">Releases</button>
  </div>

  <div class="bar">
    <input class="search" id="q" placeholder="Zoek op naam, e-mail, telefoon, bericht…">
    <span id="filters"></span>
    <button class="chip on" data-region="all">Alle</button>
    <button class="chip" data-region="be">🇧🇪 BE</button>
    <button class="chip" data-region="us">🇺🇸 US</button>
  </div>

  <div class="list" id="list"></div>
</main>

<div class="modal" id="modal"><div class="sheet">
  <h2 id="m-title">Verplaatsen</h2>
  <p class="sub" id="m-sub" style="margin-bottom:0"></p>
  <div class="days" id="m-days"></div>
  <div class="times" id="m-times"></div>
  <div class="foot"><button class="btn" id="m-cancel">Annuleren</button><button class="btn gold" id="m-ok" disabled>Verplaats & mail klant</button></div>
</div></div>
<div class="toast" id="toast"></div>

<script>
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var S = { data: null, tab: "calls", filter: "upcoming", region: "all", q: "", move: null };
  var CALL_FILTERS = [["upcoming", "Komend"], ["shoots", "📸 Shoots"], ["action", "Actie nodig"], ["past", "Voorbij"], ["closed", "Geweigerd / geannuleerd"], ["all", "Alles"]];
  var TYPE = { booking: "Boeking", appointment: "Afspraak", call: "Call", contact: "Contact", cancel: "Annulering", reschedule: "Verzet" };

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function tzOf(b) { return b.region === "us" ? "America/Los_Angeles" : "Europe/Brussels"; }
  function meTz() { return (S.data && S.data.ownerTz) || "America/Los_Angeles"; }
  function tzName(tz) { return { "America/Los_Angeles": "Pacific", "Europe/Brussels": "België" }[tz] || tz.split("/").pop().replace(/_/g, " "); }
  function fmt(iso, tz, o) { return new Date(iso).toLocaleString("nl-BE", Object.assign({ timeZone: tz }, o)); }
  function toast(t) { var el = $("toast"); el.textContent = t; el.style.display = "block"; clearTimeout(el._t); el._t = setTimeout(function () { el.style.display = "none"; }, 4200); }
  function regionOfForm(f) { return /\/us\b|\(USA\)/i.test(f.source || "") ? "us" : "be"; }
  function tel(p) { return String(p || "").replace(/[^\d+]/g, ""); }
  function durTxt(m) { m = m || 30; if (m >= 480) return "hele dag"; if (m < 60) return m + " min"; return String(Math.round(m / 6) / 10).replace(".", ",") + " u"; }
  function pkgPrice(p) {
    if (p.priceText) return p.priceText;
    return (p.priceFrom ? "vanaf " : "") + (p.currency === "USD" ? "$" : "€") + p.price;
  }
  function sportLine(b) {
    var x = [];
    if (b.club) x.push("🏅 " + esc(b.club));
    if (b.sport) x.push(esc(b.sport));
    if (b.purpose) x.push(esc(b.purpose));
    if (b.participants) x.push(esc(b.participants) + " deelnemers");
    if (b.payer) x.push(b.payer === "parents" ? "ouders betalen" : "club betaalt");
    return x.length ? '<div class="addr">' + x.join(" · ") + "</div>" : "";
  }
  function viaBadge(b) {
    if (b.kind === "shoot") return "";
    return b.via === "zoom" ? '<span class="badge b-zoom">🎥 Zoom</span>' : '<span class="badge b-phone">📞 Telefoon</span>';
  }
  function howBlock(b, st) {
    if (b.kind === "shoot") return "";
    if (b.via === "zoom") {
      if (b.meetLink) {
        return '<div class="how">🎥 <a class="lnk" target="_blank" rel="noopener" href="' + esc(b.meetLink) + '">' + esc(b.meetLink) + "</a>" +
          (b.zoomPassword ? '<span class="pw">wachtwoord: ' + esc(b.zoomPassword) + "</span>" : "") + "</div>";
      }
      return '<div class="how pw">🎥 Zoom-link ' + (st === "pending" ? "wordt aangemaakt zodra je accepteert." : "nog niet beschikbaar.") + "</div>";
    }
    return b.phone ? '<div class="how">📞 Jij belt de klant op <a class="lnk" href="tel:' + esc(tel(b.phone)) + '">' + esc(b.phone) + "</a></div>" : "";
  }
  function joinActs(b) {
    var a = "";
    if (b.kind !== "shoot" && b.via === "zoom" && b.meetLink) {
      a += '<a class="btn gold" target="_blank" rel="noopener" href="' + esc(b.meetLink) + '">🎥 Zoom openen</a>';
      a += '<button class="btn" data-copy="' + esc(b.meetLink) + '">Kopieer link</button>';
    }
    if (b.kind !== "shoot" && b.via !== "zoom" && b.phone) a += '<a class="btn gold" href="tel:' + esc(tel(b.phone)) + '">📞 Bellen</a>';
    if (b.kind === "shoot" && b.address) a += '<a class="btn gold" target="_blank" rel="noopener" href="https://maps.google.com/?q=' + encodeURIComponent(b.address) + '">📍 Route</a>';
    return a;
  }
  function until(ms) {
    if (ms <= 0) return "nu bezig";
    var m = Math.round(ms / 60000), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60;
    return "over " + (d ? d + " d " : "") + (h ? h + " u " : "") + (d ? "" : mm + " min");
  }
  function renderNext() {
    var now = Date.now(), tz = meTz();
    var up = S.data.calls.filter(function (b) {
      return (b.status === "accepted" || b.status === "pending") && new Date(b.start).getTime() + (b.minutes || 30) * 60000 > now;
    }).sort(function (a, b) { return a.start.localeCompare(b.start); });
    var box = $("next");
    if (!up.length) { box.classList.remove("on"); return; }
    var b = up[0], start = new Date(b.start).getTime();
    var today = new Date().toLocaleDateString("en-CA", { timeZone: tz });
    var nToday = up.filter(function (x) { return new Date(x.start).toLocaleDateString("en-CA", { timeZone: tz }) === today; }).length;
    $("next-k").textContent = "Eerstvolgende afspraak" + (nToday ? " · vandaag nog " + nToday : "");
    $("next-w").textContent = fmt(b.start, tz, { weekday: "long", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
    $("next-s").innerHTML = '<span class="in">' + until(start - now) + "</span> · " + (b.kind === "shoot" ? "📸 Shoot" : b.via === "zoom" ? "🎥 Zoom" : "📞 Telefoon") +
      " · " + esc(b.name) + (b.topic ? " · " + esc(b.topic) : "") + (b.status === "pending" ? ' · <span style="color:var(--gold)">wacht op jou</span>' : "");
    $("next-a").innerHTML = joinActs(b);
    box.classList.add("on");
  }

  function load() {
    $("sub").textContent = "Laden…";
    fetch("/api/data", { cache: "no-store" }).then(function (r) { if (!r.ok) throw r.status; return r.json(); })
      .then(function (d) { S.data = d; $("user").textContent = d.user; render(); })
      .catch(function (e) { $("sub").textContent = "Kon de gegevens niet laden (" + e + ")."; });
  }

  function callState(b) {
    if (b.status === "declined" || b.status === "cancelled") return b.status;
    if (new Date(b.start).getTime() + (b.minutes || 30) * 60000 < Date.now()) return "past";
    return b.status;
  }

  function stats() {
    var now = Date.now(), week = now - 7 * 864e5, c = S.data.calls, f = S.data.forms;
    var pending = c.filter(function (b) { return callState(b) === "pending"; }).length;
    $("s-pending").textContent = pending;
    $("s-upcoming").textContent = c.filter(function (b) { return callState(b) === "accepted"; }).length;
    $("s-week").textContent = f.filter(function (x) { return new Date(x.receivedAt).getTime() > week; }).length;
    $("s-total").textContent = f.length;
    $("c-pending").textContent = pending; $("c-pending").style.display = pending ? "inline-block" : "none";
    $("sub").textContent = "Bijgewerkt om " + new Date().toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit" });
  }

  function matches(obj) {
    if (!S.q) return true;
    var hay = [obj.name, obj.email, obj.phone, obj.note, obj.message, obj.topic, obj.service, obj.source, obj.address, obj.club, obj.sport, JSON.stringify(obj.extra || {})].join(" ").toLowerCase();
    return hay.indexOf(S.q) !== -1;
  }

  function renderFilters() {
    var box = $("filters"); box.innerHTML = "";
    if (S.tab !== "calls") return;
    CALL_FILTERS.forEach(function (f) {
      var b = document.createElement("button");
      b.className = "chip" + (S.filter === f[0] ? " on" : ""); b.textContent = f[1];
      b.onclick = function () { S.filter = f[0]; render(); };
      box.appendChild(b);
    });
  }

  function contact(o) {
    var out = [];
    if (o.email) out.push('<a href="mailto:' + esc(o.email) + '">✉ ' + esc(o.email) + "</a>");
    if (o.phone) out.push('<a href="tel:' + esc(tel(o.phone)) + '">☎ ' + esc(o.phone) + "</a>");
    return out.join("");
  }

  function renderCalls() {
    var list = S.data.calls.filter(function (b) {
      var st = callState(b);
      if (S.region !== "all" && (b.region || "be") !== S.region) return false;
      if (!matches(b)) return false;
      if (S.filter === "action") return st === "pending";
      if (S.filter === "upcoming") return st === "accepted" || st === "pending";
      if (S.filter === "shoots") return b.kind === "shoot" && (st === "accepted" || st === "pending");
      if (S.filter === "past") return st === "past";
      if (S.filter === "closed") return st === "declined" || st === "cancelled";
      return true;
    });
    if (S.filter === "past" || S.filter === "closed" || S.filter === "all") list = list.slice().reverse();
    if (!list.length) return '<div class="empty">Niets te tonen' + (S.filter !== "all" ? ' in dit filter. <a href="#" data-filter="all" style="color:var(--gold)">Toon alles →</a>' : ".") + "</div>";
    return list.map(function (b) {
      var st = callState(b), tz = meTz(), agTz = tzOf(b);
      var labels = { pending: "Wacht op jou", accepted: "Geaccepteerd", declined: "Geweigerd", cancelled: "Geannuleerd", past: "Voorbij" };
      var acts = "";
      if (st === "pending") acts = '<button class="btn ok" data-act="accept" data-s="' + esc(b.start) + '">✓ Accepteren</button><button class="btn no" data-act="decline" data-s="' + esc(b.start) + '">✕ Weigeren</button>';
      if (st === "accepted") acts = joinActs(b) + '<button class="btn" data-act="move" data-s="' + esc(b.start) + '">↻ Verplaatsen</button><button class="btn no" data-act="cancel" data-s="' + esc(b.start) + '">Annuleren</button>';
      if (st === "past" || st === "declined" || st === "cancelled") acts += '<button class="btn no" data-delcall="' + esc(b.key) + '">Verwijderen</button>';
      if (b.whatsappAccept && (st === "accepted" || st === "pending")) acts += '<a class="btn" target="_blank" rel="noopener" href="' + esc(b.whatsappAccept) + '">WhatsApp</a>';
      var extra = [];
      if (agTz !== tz) extra.push((agTz === "Europe/Brussels" ? "In België: " : tzName(agTz) + ": ") + fmt(b.start, agTz, { weekday: "short", hour: "2-digit", minute: "2-digit" }));
      if (b.visitorTz && b.visitorTz !== tz && b.visitorTz !== agTz) extra.push("Bij klant: " + fmt(b.start, b.visitorTz, { hour: "2-digit", minute: "2-digit" }) + " (" + tzName(b.visitorTz) + ")");
      if (b.previousStart) extra.push("Verplaatst van " + fmt(b.previousStart, tz, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }));
      if (b.tgMsg == null && st === "pending") extra.push("Geboekt " + fmt(b.bookedAt, tz, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }));
      return '<div class="item"><div class="when"><div class="d">' + esc(fmt(b.start, tz, { weekday: "short", day: "numeric", month: "short" })) + '</div><div class="t">' + esc(fmt(b.start, tz, { hour: "2-digit", minute: "2-digit" })) + '</div><div class="x">' + durTxt(b.minutes) + " · " + esc(tzName(tz)) + "</div></div>" +
        '<div class="who"><div><span class="badge b-' + st + '">' + labels[st] + "</span>" + (b.kind === "shoot" ? '<span class="badge b-shoot">' + ({ sport: "🏅 Sport", personal: "👤 Persoonlijk" }[b.package && b.package.category] || "📸 Shoot") + "</span>" : '<span class="badge b-call">Call</span>' + viaBadge(b)) + (b.region === "us" ? '<span class="badge b-region">US</span>' : "") + (b.topic ? '<span class="badge b-type">' + esc(b.topic) + (b.package ? " · " + pkgPrice(b.package) : "") + "</span>" : "") + '</div><div class="n" style="margin-top:6px">' + esc(b.name) + '</div><div class="meta">' + contact(b) + "</div>" +
        howBlock(b, st) + sportLine(b) +
        (b.address ? '<div class="addr">📍 <a target="_blank" rel="noopener" href="https://maps.google.com/?q=' + encodeURIComponent(b.address) + '">' + esc(b.address) + "</a>" + (b.propertyType ? " · " + esc(b.propertyType) : "") + "</div>" : "") +
        (b.note ? '<div class="note">' + esc(b.note) + "</div>" : "") + (extra.length ? '<div class="extra">' + esc(extra.join(" · ")) + "</div>" : "") + (b.mailError ? '<div class="warn">⚠ Mail niet verstuurd: ' + esc(b.mailError) + "</div>" : "") + "</div>" +
        '<div class="acts">' + acts + "</div></div>";
    }).join("");
  }

  function renderForms() {
    var list = S.data.forms.filter(function (f) { return (S.region === "all" || regionOfForm(f) === S.region) && matches(f); });
    if (!list.length) return '<div class="empty">Nog geen aanvragen.</div>';
    return list.map(function (f) {
      var tz = regionOfForm(f) === "us" ? "America/Los_Angeles" : "Europe/Brussels";
      var extra = Object.keys(f.extra || {}).map(function (k) { return k + ": " + f.extra[k]; }).join(" · ");
      var wa = tel(f.phone);
      if (wa) { wa = wa.replace(/^\+/, "").replace(/^00/, ""); if (/^0/.test(wa)) wa = "32" + wa.slice(1); }
      return '<div class="item"><div class="when"><div class="d">' + esc(fmt(f.receivedAt, tz, { day: "numeric", month: "short" })) + '</div><div class="t">' + esc(fmt(f.receivedAt, tz, { hour: "2-digit", minute: "2-digit" })) + '</div><div class="x">' + esc(fmt(f.receivedAt, tz, { year: "numeric" })) + "</div></div>" +
        '<div class="who"><div><span class="badge b-type">' + esc(TYPE[f.type] || f.type) + "</span>" + (regionOfForm(f) === "us" ? '<span class="badge b-region">US</span>' : "") + (f.service ? '<span class="badge b-type">' + esc(f.service) + "</span>" : "") + '</div><div class="n" style="margin-top:6px">' + esc(f.name || "(geen naam)") + '</div><div class="meta">' + contact(f) + "</div>" +
        (f.message ? '<div class="note">' + esc(f.message) + "</div>" : "") + '<div class="extra">' + esc([f.date, f.time].filter(Boolean).join(" ")) + (extra ? " " + esc(extra) : "") + " · Bron: " + esc(f.source || "website") + "</div></div>" +
        '<div class="acts">' + (wa && wa.length >= 8 ? '<a class="btn" target="_blank" rel="noopener" href="https://wa.me/' + esc(wa) + '">WhatsApp</a>' : "") + (f.email ? '<a class="btn" href="mailto:' + esc(f.email) + '">Mail</a>' : "") +
        '<button class="btn no" data-del="' + esc(f.key) + '">Verwijderen</button></div></div>';
    }).join("");
  }

  function renderReleases() {
    var list = (S.data.releases || []).filter(function (r) {
      if (!S.q) return true;
      return [r.name, r.email, r.role, r.project, r.projectTitle, r.type].join(" ").toLowerCase().indexOf(S.q) !== -1;
    });
    if (!list.length) return '<div class="empty">Nog geen ondertekende releases. Ze komen hier binnen vanaf de iPad (snapwithus360.com/shotlist → Releases).</div>';
    return list.map(function (r) {
      var tz = "America/Los_Angeles", u = "/api/release?key=" + encodeURIComponent(r.key);
      return '<div class="item"><div class="when"><div class="d">' + esc(fmt(r.signedAt, tz, { day: "numeric", month: "short" })) + '</div><div class="t">' + esc(fmt(r.signedAt, tz, { hour: "2-digit", minute: "2-digit" })) + '</div><div class="x">' + esc(fmt(r.signedAt, tz, { year: "numeric" })) + "</div></div>" +
        '<div class="who"><div><span class="badge b-type">' + ({ location: "Location release", agreement: "Spec agreement" }[r.type] || "Talent release") + '</span><span class="badge b-region">' + esc(r.projectTitle || r.project) + '</span></div><div class="n" style="margin-top:6px">' + esc(r.name || "(geen naam)") + "</div>" +
        '<div class="meta">' + (r.role ? "<span>" + esc(r.role) + "</span>" : "") + contact(r) + "</div></div>" +
        '<div class="acts"><a class="btn gold" target="_blank" rel="noopener" href="' + u + '">PDF openen</a><a class="btn" href="' + u + '&dl=1">Download</a></div></div>';
    }).join("");
  }

  function render() {
    if (!S.data) return;
    stats(); renderNext(); renderFilters();
    $("list").innerHTML = S.tab === "calls" ? renderCalls() : S.tab === "forms" ? renderForms() : renderReleases();
  }

  function post(path, body, btn) {
    if (btn) btn.disabled = true;
    return fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (!res.ok) {
          var m = { already: "Was al verwerkt.", not_found: "Afspraak niet meer gevonden.", taken: "Dat moment is net geboekt.", unavailable: "Dat moment is niet meer beschikbaar.", not_accepted: "Alleen geaccepteerde calls kunnen verplaatst worden." };
          toast(m[res.j.error] || "Er ging iets mis (" + res.j.error + ")."); load(); return null;
        }
        toast((res.j.mailLine || "").replace(/^\s+/, "").replace(/📧 |⚠️ /g, "") || "Gelukt.");
        load(); return res.j;
      })
      .catch(function () { toast("Geen verbinding."); })
      .then(function (j) { if (btn) btn.disabled = false; return j; });
  }

  function goTab(tab, filter) {
    S.tab = tab; if (filter) S.filter = filter;
    document.querySelectorAll("[data-tab]").forEach(function (x) { x.classList.toggle("on", x.getAttribute("data-tab") === tab); });
    render();
  }
  document.addEventListener("click", function (e) {
    var cp = e.target.closest("[data-copy]");
    if (cp) {
      var v = cp.getAttribute("data-copy");
      (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function () { toast("Link gekopieerd."); }, function () { prompt("Kopieer de link:", v); });
      return;
    }
    var g = e.target.closest("[data-go]");
    if (g) { var p = g.getAttribute("data-go").split(":"); goTab(p[0], p[1]); return; }
    var fa = e.target.closest("[data-filter]");
    if (fa) { e.preventDefault(); S.filter = fa.getAttribute("data-filter"); render(); return; }
    var dc = e.target.closest("[data-delcall]");
    if (dc) {
      var ck = dc.getAttribute("data-delcall");
      var call = S.data.calls.filter(function (c) { return c.key === ck; })[0] || {};
      if (!confirm("Call van " + (call.name || "onbekend") + " uit de lijst verwijderen?")) return;
      dc.disabled = true;
      fetch("/api/call/delete", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key: ck }) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (j.ok) { S.data.calls = S.data.calls.filter(function (c) { return c.key !== ck; }); render(); toast("Call verwijderd."); }
          else { dc.disabled = false; toast(j.error === "upcoming" ? "Komende calls annuleer je eerst." : "Verwijderen mislukt (" + j.error + ")."); }
        })
        .catch(function () { dc.disabled = false; toast("Geen verbinding."); });
      return;
    }
    var d = e.target.closest("[data-del]");
    if (d) {
      var key = d.getAttribute("data-del");
      var form = S.data.forms.filter(function (f) { return f.key === key; })[0] || {};
      if (!confirm("Aanvraag van " + (form.name || "onbekend") + " verwijderen?")) return;
      d.disabled = true;
      fetch("/api/form/delete", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key: key }) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (j.ok) {
            S.data.forms = S.data.forms.filter(function (f) { return f.key !== key; });
            render(); toast("Aanvraag verwijderd.");
          } else { d.disabled = false; toast("Verwijderen mislukt (" + j.error + ")."); }
        })
        .catch(function () { d.disabled = false; toast("Geen verbinding."); });
      return;
    }
    var b = e.target.closest("[data-act]"); if (!b) return;
    var start = b.getAttribute("data-s"), act = b.getAttribute("data-act");
    var call = S.data.calls.filter(function (c) { return c.start === start; })[0] || {};
    if (act === "accept") post("/api/decide", { start: start, action: "accept" }, b);
    if (act === "decline" && confirm((call.kind === "shoot" ? "Shoot" : "Call") + " van " + call.name + " weigeren? De klant krijgt een mail en het moment komt vrij.")) post("/api/decide", { start: start, action: "decline" }, b);
    if (act === "cancel" && confirm((call.kind === "shoot" ? "Shoot" : "Call") + " van " + call.name + " annuleren? De klant krijgt een annuleringsmail en het moment komt vrij.")) post("/api/cancel", { start: start }, b);
    if (act === "move") openMove(call);
  });

  // ---- Verplaatsen ----
  function openMove(call) {
    S.move = { call: call, slots: [], byDay: {}, day: null, pick: null };
    var tz = meTz();
    $("m-sub").textContent = call.name + " · nu " + fmt(call.start, tz, { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) + " · tijden in jouw tijd (" + tzName(tz) + ")";
    $("m-days").innerHTML = '<span class="sub">Vrije momenten laden…</span>'; $("m-times").innerHTML = ""; $("m-ok").disabled = true;
    $("modal").classList.add("on");
    $("m-title").textContent = call.kind === "shoot" ? "Shoot verplaatsen" : "Call verplaatsen";
    fetch("/api/slots?region=" + (call.region || "be") + "&kind=" + (call.kind || "call") + "&minutes=" + (call.minutes || 30) + "&exclude=" + encodeURIComponent(call.start), { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (d) {
      S.move.slots = d.slots || [];
      S.move.slots.forEach(function (s) { var k = new Date(s).toLocaleDateString("en-CA", { timeZone: tz }); (S.move.byDay[k] = S.move.byDay[k] || []).push(s); });
      S.move.day = Object.keys(S.move.byDay)[0] || null;
      drawMove();
    });
  }
  function drawMove() {
    var m = S.move, tz = meTz();
    $("m-days").innerHTML = ""; $("m-times").innerHTML = "";
    if (!m.day) { $("m-days").innerHTML = '<span class="sub">Geen vrije momenten.</span>'; return; }
    Object.keys(m.byDay).forEach(function (k) {
      var d = new Date(m.byDay[k][0]), b = document.createElement("button");
      b.className = "day" + (k === m.day ? " on" : "");
      b.innerHTML = '<div class="wd">' + fmt(d, tz, { weekday: "short" }).replace(".", "") + '</div><div class="dn">' + fmt(d, tz, { day: "numeric" }) + "</div>";
      b.onclick = function () { m.day = k; m.pick = null; $("m-ok").disabled = true; drawMove(); };
      $("m-days").appendChild(b);
    });
    m.byDay[m.day].forEach(function (s) {
      var b = document.createElement("button");
      b.className = "time" + (s === m.pick ? " on" : ""); b.textContent = fmt(s, tz, { hour: "2-digit", minute: "2-digit" });
      b.onclick = function () { m.pick = s; $("m-ok").disabled = false; drawMove(); };
      $("m-times").appendChild(b);
    });
  }
  $("m-cancel").onclick = function () { $("modal").classList.remove("on"); };
  $("modal").onclick = function (e) { if (e.target === $("modal")) $("modal").classList.remove("on"); };
  $("m-ok").onclick = function () {
    var m = S.move; if (!m || !m.pick) return;
    post("/api/reschedule", { start: m.call.start, newStart: m.pick }, $("m-ok")).then(function (j) { if (j) $("modal").classList.remove("on"); });
  };

  // ---- Tabs, filters, zoeken ----
  document.querySelectorAll("[data-tab]").forEach(function (t) {
    t.onclick = function () {
      S.tab = t.getAttribute("data-tab");
      document.querySelectorAll("[data-tab]").forEach(function (x) { x.classList.toggle("on", x === t); });
      render();
    };
  });
  document.querySelectorAll("[data-region]").forEach(function (c) {
    c.onclick = function () {
      S.region = c.getAttribute("data-region");
      document.querySelectorAll("[data-region]").forEach(function (x) { x.classList.toggle("on", x === c); });
      render();
    };
  });
  $("q").oninput = function () { S.q = this.value.trim().toLowerCase(); render(); };
  $("refresh").onclick = load;
  document.addEventListener("visibilitychange", function () { if (!document.hidden) load(); });
  setInterval(load, 60000);
  setInterval(function () { if (S.data) renderNext(); }, 30000);
  load();
})();
</script>
</body>
</html>`;
