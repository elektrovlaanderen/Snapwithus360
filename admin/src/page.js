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
/* ---- Portfoliopagina's ---- */
.pf-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:16px}
.pf-head p{color:var(--muted);font-size:13px;max-width:60ch}
.pf-store{border:1px solid var(--border);background:var(--dark);border-radius:var(--r);padding:14px 18px;margin-bottom:16px}
.pf-store .t{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:13px;color:rgba(255,255,255,.8)}
.pf-store .t b{font-family:'Bebas Neue',sans-serif;font-size:22px;letter-spacing:.03em;font-weight:400;color:#fff}
.pf-store .m{height:8px;border-radius:4px;background:rgba(255,255,255,.06);margin:8px 0 6px;overflow:hidden;display:flex}
.pf-store .m span{display:block;height:100%}
.pf-store .k{font-size:12px;color:var(--muted);display:flex;gap:14px;flex-wrap:wrap}
.pf-store .k i{display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:5px;vertical-align:middle}
.pf-store.warn{border-color:rgba(224,108,90,.5)}
.pf-tip{font-size:12px;color:var(--muted);margin-top:8px;line-height:1.6}
.pf-tip b{color:rgba(255,255,255,.8);font-weight:600}
.pf-thumbs{display:flex;gap:4px;margin-top:10px;flex-wrap:wrap}
.pf-thumbs img,.pf-thumbs video{width:54px;height:54px;object-fit:cover;border-radius:2px;border:1px solid var(--border);background:#111}
.pf-link{color:var(--gold);font-size:13px;word-break:break-all}
.sheet.wide{max-width:980px}
.fld{display:grid;gap:5px;margin-bottom:12px}
.fld label{font-size:10px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--muted)}
.fld input,.fld textarea{width:100%;background:rgba(255,255,255,.04);border:1px solid var(--border);border-radius:var(--r);padding:10px 12px;color:#fff;font-family:'Outfit',sans-serif;font-size:15px;outline:none}
.fld textarea{min-height:84px;resize:vertical}
.fld input:focus,.fld textarea:focus{border-color:rgba(221,154,62,.55)}
.fld .hint{font-size:12px;color:var(--muted)}
.row2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
@media(max-width:640px){.row2{grid-template-columns:1fr}}
.pf-items{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin:10px 0 16px}
.pf-it{border:1px solid var(--border);background:var(--dark2);border-radius:var(--r);overflow:hidden;display:flex;flex-direction:column}
.pf-it .ph{position:relative;aspect-ratio:1;background:#111}
.pf-it .ph img,.pf-it .ph video{width:100%;height:100%;object-fit:cover;display:block}
.pf-it .nr{position:absolute;top:6px;left:6px;background:rgba(0,0,0,.75);color:var(--gold);font-size:11px;font-weight:700;padding:2px 7px;border-radius:2px}
.pf-it .src{position:absolute;top:6px;right:6px;background:rgba(0,0,0,.75);color:#fff;font-size:10px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;padding:2px 6px;border-radius:2px}
.pf-it input{border:0;border-top:1px solid var(--border);background:none;color:#fff;font-family:'Outfit',sans-serif;font-size:13px;padding:8px 10px;outline:none;width:100%}
.pf-it .ctl{display:flex;border-top:1px solid var(--border)}
.pf-it .ctl button{flex:1;background:none;border:0;border-right:1px solid var(--border);color:var(--muted);padding:7px 0;font-size:13px}
.pf-it .ctl button:last-child{border-right:0}
.pf-it .ctl button:hover{color:var(--gold)}
.pf-it .ctl button.x:hover{color:var(--red)}
.pf-add{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.pf-lib{display:none;margin-top:14px;border-top:1px solid var(--border);padding-top:14px}
.pf-lib.on{display:block}
.pf-libh{grid-column:1/-1;font-size:10px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--gold);margin:8px 0 2px}
.pf-libh:first-child{margin-top:0}
.pf-lib .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:6px;max-height:340px;overflow:auto}
.pf-lib button{position:relative;padding:0;border:2px solid transparent;border-radius:var(--r);background:#111;aspect-ratio:1;overflow:hidden}
.pf-lib button img,.pf-lib button video{width:100%;height:100%;object-fit:cover;display:block}
.pf-lib button.on{border-color:var(--gold)}
.pf-lib button.on::after{content:"✓";position:absolute;top:4px;right:4px;width:20px;height:20px;border-radius:50%;background:var(--gold);color:#000;font-weight:700;font-size:12px;line-height:20px}
.pf-prog{font-size:13px;color:var(--gold);margin-left:4px}
.pf-pr{border-top:1px solid var(--border);margin-top:8px;padding-top:16px}
.pf-pr h3{font-family:'Bebas Neue',sans-serif;font-size:24px;letter-spacing:.03em;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
.pf-pks{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;margin-bottom:10px}
.pf-pk{border:1px solid var(--border);background:var(--dark2);border-radius:var(--r);padding:12px;display:grid;gap:8px}
.pf-pk.feat{border-color:rgba(221,154,62,.6)}
.pf-pk input,.pf-pk textarea{width:100%;background:rgba(255,255,255,.04);border:1px solid var(--border);border-radius:var(--r);padding:8px 10px;color:#fff;font-family:'Outfit',sans-serif;font-size:14px;outline:none}
.pf-pk textarea{min-height:120px;resize:vertical}
.pf-pk .r{display:flex;justify-content:space-between;align-items:center;gap:8px}
.pf-pdf{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:13px}
.pf-pdf a{color:var(--gold)}
.chk{display:flex;align-items:center;gap:8px;font-size:13px;color:rgba(255,255,255,.8)}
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
    <button class="tab" data-tab="portfolio">Portfolio's</button>
  </div>

  <div class="bar" id="bar">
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
<div class="modal" id="pfm"><div class="sheet wide">
  <h2 id="pf-title">Nieuwe portfoliopagina</h2>
  <p class="sub" style="margin-bottom:18px">Een pagina in SNAP360-huisstijl voor één klant. Upload eigen beelden en/of kies werk uit je portfolio.</p>
  <div class="row2">
    <div class="fld"><label for="pf-client">Klant</label><input id="pf-client" placeholder="bv. Dephy"></div>
    <div class="fld"><label for="pf-slug">Adres</label><input id="pf-slug" placeholder="dephy"><span class="hint" id="pf-url"></span></div>
  </div>
  <div class="fld"><label for="pf-t">Titel op de pagina</label><input id="pf-t" placeholder="Selected work for Dephy"></div>
  <div class="fld"><label for="pf-intro">Intro</label><textarea id="pf-intro"></textarea></div>
  <div class="row2">
    <div class="fld"><label for="pf-mail">E-mail (knop)</label><input id="pf-mail"></div>
    <div class="fld"><label for="pf-wa">WhatsApp (knop)</label><input id="pf-wa"></div>
  </div>
  <div class="fld"><label>Beelden <span id="pf-count"></span></label>
    <div class="pf-items" id="pf-items"></div>
    <div class="pf-add">
      <label class="btn gold" for="pf-file" style="cursor:pointer">⬆ Beelden uploaden</label>
      <input type="file" id="pf-file" accept="image/*,video/mp4,video/quicktime,.mp4,.mov" multiple hidden>
      <button class="btn" id="pf-libbtn">＋ Kies bestaand werk</button>
      <span class="pf-prog" id="pf-prog"></span>
    </div>
    <p class="pf-tip">📸 Foto's worden automatisch verkleind (max 2560 px). 🎬 Video: exporteer als <b>H.264 MP4, 1080p, ±10–15 Mbps</b>: klein en speelt overal af, ook op iPhone. Tot 5 GB per bestand; grote video's gaan in stukken. <span id="pf-free"></span></p>
    <div class="pf-lib" id="pf-lib"><div class="g" id="pf-libg"></div></div>
  </div>
  <div class="pf-pr">
    <h3>Prijslijst <span style="display:flex;gap:6px"><button class="btn" id="pf-ces" type="button">CES-voorstel Dephy invullen</button><button class="btn" id="pf-addpk" type="button">+ Pakket</button></span></h3>
    <p class="sub" style="margin-bottom:12px">Komt onder de beelden op de klantpagina. Laat leeg als je geen prijzen wilt tonen. Eén regel per punt.</p>
    <div class="row2">
      <div class="fld"><label for="pf-prh">Kop</label><input id="pf-prh" placeholder="Pricing"></div>
      <div class="fld"><label for="pf-prcur">Kleine noot onder de prijzen</label><input id="pf-prcur" placeholder="Prices in USD, excl. sales tax"></div>
    </div>
    <div class="fld"><label for="pf-pri">Intro bij de prijzen</label><input id="pf-pri"></div>
    <div class="pf-pks" id="pf-pks"></div>
    <div class="row2">
      <div class="fld"><label for="pf-add">Extra's (naam | prijs)</label><textarea id="pf-add" placeholder="Extra filming day | $1,200"></textarea></div>
      <div class="fld"><label for="pf-terms">Voorwaarden</label><textarea id="pf-terms" placeholder="50% deposit to book the dates"></textarea></div>
    </div>
    <div class="fld"><label>Prijslijst als PDF (optioneel, downloadknop)</label>
      <div class="pf-pdf"><label class="btn" for="pf-pdffile" style="cursor:pointer">⬆ PDF uploaden</label><input type="file" id="pf-pdffile" accept="application/pdf" hidden><span id="pf-pdfname"></span></div>
    </div>
  </div>
  <label class="chk" style="margin:6px 0 18px"><input type="checkbox" id="pf-hidden"> Verbergen (link werkt tijdelijk niet)</label>
  <div class="foot"><button class="btn" id="pf-cancel">Sluiten</button><button class="btn gold" id="pf-save">Opslaan</button></div>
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
        '<div class="acts"><a class="btn gold" target="_blank" rel="noopener" href="' + u + '">PDF openen</a><a class="btn" href="' + u + '&dl=1">Download</a><button class="btn" data-relmail="' + esc(r.key) + '">✉️ E-mail wijzigen &amp; opnieuw sturen</button></div></div>';
    }).join("");
  }

  function render() {
    if (!S.data) return;
    stats(); renderNext(); renderFilters();
    $("bar").style.display = S.tab === "portfolio" ? "none" : "";
    if (S.tab === "portfolio") { renderPortfolios(); return; }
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
    var rm = e.target.closest("[data-relmail]");
    if (rm) {
      var rk = rm.getAttribute("data-relmail");
      var rel = (S.data.releases || []).filter(function (x) { return x.key === rk; })[0] || {};
      var addr = prompt("E-mailadres voor " + (rel.name || "deze release") + ":\nDe kopie van de pdf wordt opnieuw naar dit adres gestuurd.", rel.email || "");
      if (addr === null) return;
      addr = addr.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(addr)) { toast("Dat is geen geldig e-mailadres."); return; }
      rm.disabled = true;
      fetch("/api/release/email", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key: rk, email: addr }) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          rm.disabled = false;
          if (j.error) { toast(j.error === "bad_email" ? "Dat is geen geldig e-mailadres." : "Mislukt (" + j.error + ")."); return; }
          rel.email = addr; render();
          toast(j.mailed ? "Adres aangepast en pdf opnieuw gestuurd naar " + addr + "." : "Adres aangepast, maar de mail is niet verstuurd.");
        })
        .catch(function () { rm.disabled = false; toast("Geen verbinding."); });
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

  // ---- Portfoliopagina's per klant ----
  var PF = { pages: null, lib: null, E: null, slugTouched: false, busy: 0 };
  var PF_INTRO = "A short selection of our recent work, put together for you. Tap any image to see it full screen.";
  function slugify(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40); }
  function pubUrl(slug) { return "https://snapwithus360.com/for/?c=" + slug; }
  function mUrl(src) { return String(src || "").indexOf("r2:") === 0 ? (PF.base || "https://notify.snap360us.com") + "/portfolio/m/" + src.slice(3) : src; }
  function thumbHtml(it) {
    var u = mUrl(it.thumb || it.src);
    return it.kind === "video" && !it.thumb ? '<video src="' + esc(u) + '#t=0.5" muted playsinline preload="metadata"></video>' : '<img src="' + esc(u) + '" alt="" loading="lazy">';
  }
  function loadPortfolios() {
    return fetch("/api/portfolios", { cache: "no-store" }).then(function (r) { return r.json(); })
      .then(function (d) { PF.pages = d.pages || []; PF.base = d.mediaBase; loadStorage(); if (S.tab === "portfolio") renderPortfolios(); })
      .catch(function () { $("list").innerHTML = '<div class="empty">Kon de portfoliopagina\'s niet laden.</div>'; });
  }
  function renderPortfolios() {
    var head = storeHtml() + '<div class="pf-head"><p>Een eigen pagina per klant in SNAP360-huisstijl, op snapwithus360.com/for/. Je krijgt een Telegram-melding zodra de klant de pagina opent.</p><button class="btn gold" id="pf-new">+ Nieuwe portfoliopagina</button></div>';
    if (!PF.pages) { $("list").innerHTML = head + '<div class="empty">Laden…</div>'; loadPortfolios(); return; }
    if (!PF.pages.length) { $("list").innerHTML = head + '<div class="empty">Nog geen portfoliopagina\'s.</div>'; return; }
    $("list").innerHTML = head + PF.pages.map(function (p) {
      var seen = p.views ? "Bekeken: " + p.views + "× · laatst " + fmt(p.lastViewAt, meTz(), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "Nog niet bekeken";
      return '<div class="item"><div class="when"><div class="d">' + esc(fmt(p.updatedAt, meTz(), { day: "numeric", month: "short" })) + '</div><div class="x">' + (p.items || []).length + " beelden</div></div>" +
        '<div class="who"><div>' + (p.hidden ? '<span class="badge b-declined">Verborgen</span>' : '<span class="badge b-accepted">Online</span>') + '</div><div class="n" style="margin-top:6px">' + esc(p.client || p.slug) + "</div>" +
        '<div class="meta"><a class="pf-link" target="_blank" rel="noopener" href="' + esc(p.url) + '&preview=1">' + esc(p.url) + "</a></div>" +
        '<div class="extra">' + esc(seen) + "</div>" +
        '<div class="pf-thumbs">' + (p.items || []).slice(0, 10).map(thumbHtml).join("") + "</div></div>" +
        '<div class="acts"><button class="btn gold" data-copy="' + esc(p.url) + '">Kopieer link</button><button class="btn" data-pfedit="' + esc(p.slug) + '">Bewerken</button><button class="btn no" data-pfdel="' + esc(p.slug) + '">Verwijderen</button></div></div>';
    }).join("");
  }
  // ---- Opslag (R2, gratis plan 10 GB) ----
  function gb(b) { return (b / 1073741824).toFixed(b < 1073741824 ? 2 : 1).replace(".", ",") + " GB"; }
  function loadStorage() {
    return fetch("/api/storage", { cache: "no-store" }).then(function (r) { return r.json(); })
      .then(function (d) { PF.store = d; if (S.tab === "portfolio") renderPortfolios(); drawFree(); }).catch(function () {});
  }
  // Totaal: live telling van snap360-bookings + laatste meting van de andere buckets in het account
  function used(d) {
    if (!d.account) return d.total;
    return d.total + d.account.buckets.filter(function (b) { return b.name !== "snap360-bookings"; }).reduce(function (t, b) { return t + b.size; }, 0);
  }
  function storeHtml() {
    var d = PF.store;
    if (!d) return '<div class="pf-store"><div class="t">Opslag laden…</div></div>';
    var tot = used(d), pct = function (x) { return Math.min(100, Math.max(0, x) / d.limit * 100).toFixed(2) + "%"; };
    var full = tot / d.limit, rest = d.total - d.portfolio, others = d.account ? d.account.buckets.filter(function (b) { return b.name !== "snap360-bookings"; }) : [];
    var otherSize = tot - d.total;
    var col = full > 0.9 ? "var(--red)" : "var(--gold)";
    var key = '<span><i style="background:' + col + '"></i>Video\'s ' + gb(d.videos) + '</span><span><i style="background:rgba(221,154,62,.5)"></i>Foto\'s &amp; PDF\'s ' + gb(d.portfolio - d.videos) + '</span><span><i style="background:rgba(111,168,220,.6)"></i>Boekingen, releases, … ' + gb(rest) + "</span>";
    if (d.account) key += '<span><i style="background:rgba(255,255,255,.35)"></i>Andere opslag' + (others.length ? " (" + others.map(function (b) { return esc(b.name) + " " + gb(b.size); }).join(", ") + ")" : "") + " " + gb(otherSize) + "</span>";
    var note;
    if (d.account) note = "Hele Cloudflare-account · andere opslag gemeten " + (d.account.asOf ? fmt(d.account.asOf, meTz(), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "–") + ". Afspelen door klanten is altijd gratis.";
    else if (d.accountError === "no_token") note = "Telt alleen snap360-bookings. Voeg de GitHub-secret CF_ANALYTICS_TOKEN toe om je hele Cloudflare-account te zien.";
    else note = '<span style="color:var(--red)">Account-opslag niet opgehaald (' + esc(d.accountError || "?") + '). Toont alleen snap360-bookings.</span>';
    return '<div class="pf-store' + (full > 0.9 ? " warn" : "") + '"><div class="t"><span><b>' + gb(tot) + "</b> van " + gb(d.limit) + " gratis Cloudflare-opslag gebruikt" + (d.account ? " (hele account)" : "") + "</span><span>" +
      (full >= 1 ? '<span style="color:var(--red)">Boven de gratis 10 GB: ± $0,015 per GB per maand extra</span>' : "nog " + gb(d.limit - tot) + " vrij") + "</span></div>" +
      '<div class="m"><span style="width:' + pct(d.videos) + ";background:" + col + '"></span><span style="width:' + pct(d.portfolio - d.videos) + ';background:rgba(221,154,62,.5)"></span><span style="width:' + pct(rest) + ';background:rgba(111,168,220,.6)"></span><span style="width:' + pct(otherSize) + ';background:rgba(255,255,255,.35)"></span></div>' +
      '<div class="k">' + key + '</div><div class="k" style="margin-top:4px">' + note + "</div></div>";
  }
  function drawFree() { var d = PF.store; if (d && $("pf-free")) $("pf-free").textContent = "Nog " + gb(Math.max(0, d.limit - used(d))) + " gratis opslag vrij."; }

  function openEditor(p) {
    PF.E = p ? JSON.parse(JSON.stringify(p)) : { isNew: true, slug: "", client: "", title: "", intro: PF_INTRO, email: "tom@snapwithus360.com", whatsapp: "+1 (702) 881-0971", hidden: false, items: [] };
    PF.slugTouched = !!p;
    var E = PF.E;
    $("pf-title").textContent = p ? "Portfolio voor " + (p.client || p.slug) : "Nieuwe portfoliopagina";
    $("pf-client").value = E.client || ""; $("pf-slug").value = E.slug || ""; $("pf-slug").disabled = !E.isNew;
    $("pf-t").value = E.title || ""; $("pf-intro").value = E.intro || ""; $("pf-mail").value = E.email || ""; $("pf-wa").value = E.whatsapp || "";
    $("pf-hidden").checked = !!E.hidden; $("pf-prog").textContent = ""; $("pf-lib").classList.remove("on");
    var pr = E.pricing || {};
    E.pricing = { packages: (pr.packages || []).slice(), pdf: pr.pdf || "" };
    $("pf-prh").value = pr.heading || ""; $("pf-prcur").value = pr.currencyNote || ""; $("pf-pri").value = pr.intro || "";
    $("pf-add").value = (pr.addons || []).map(function (a) { return a.name + (a.price ? " | " + a.price : ""); }).join("\n");
    $("pf-terms").value = (pr.terms || []).join("\n");
    drawUrl(); drawItems(); drawPk(); drawPdf();
    $("pfm").classList.add("on");
  }
  function drawUrl() { var s = $("pf-slug").value; $("pf-url").textContent = s ? pubUrl(s) : "Wordt het adres van de pagina"; }
  function drawItems() {
    var E = PF.E;
    $("pf-count").textContent = E.items.length ? "(" + E.items.length + ")" : "";
    $("pf-items").innerHTML = E.items.length ? E.items.map(function (it, i) {
      return '<div class="pf-it"><div class="ph">' + thumbHtml(it) + '<span class="nr">' + (i + 1) + '</span><span class="src">' + (String(it.src).indexOf("r2:") === 0 ? "upload" : /dropbox/.test(it.src) ? "dropbox" : it.kind === "youtube" ? "youtube" : "portfolio") + (it.kind === "video" ? " · video" : "") + "</span></div>" +
        '<input data-cap="' + i + '" placeholder="Onderschrift (optioneel)" value="' + esc(it.caption || "") + '">' +
        '<div class="ctl"><button data-mv="' + i + ':-1" title="Naar voren">←</button><button data-mv="' + i + ':1" title="Naar achter">→</button><button class="x" data-rm="' + i + '" title="Weghalen">✕</button></div></div>';
    }).join("") : '<div class="sub" style="grid-column:1/-1;margin:0">Nog geen beelden. Upload eigen beelden of kies uit je portfolio.</div>';
    if ($("pf-lib").classList.contains("on")) drawLib();
  }
  function drawLib() {
    var have = {}; PF.E.items.forEach(function (it) { have[it.src] = 1; });
    if (!PF.lib) { $("pf-libg").innerHTML = '<span class="sub">Portfolio laden…</span>'; return; }
    var last = null, html = "";
    PF.lib.forEach(function (it, i) {
      var grp = it.source === "upload" ? "Eerder geüpload · " + it.group : it.source === "dropbox" ? "Dropbox (uit /portfolio/)" : it.source === "youtube" ? "YouTube (uit /portfolio/)" : "Website-portfolio";
      if (grp !== last) { html += '<p class="pf-libh">' + esc(grp) + "</p>"; last = grp; }
      var src = mUrl(it.src), th = mUrl(it.thumb || it.src);
      html += '<button data-lib="' + i + '" class="' + (have[it.src] ? "on" : "") + '" title="' + esc(it.name) + '">' + (it.kind === "video" ? '<video src="' + esc(src) + '#t=0.5" muted playsinline preload="metadata"></video>' : '<img src="' + esc(th) + '" alt="" loading="lazy" onerror="this.onerror=null;this.src=\'' + esc(src) + '\'">') + "</button>";
    });
    $("pf-libg").innerHTML = html;
  }
  // ---- Prijslijst ----
  function readPk() {
    var pk = [];
    document.querySelectorAll("#pf-pks .pf-pk").forEach(function (c) {
      var g = function (f) { return c.querySelector("[data-f=" + f + "]"); };
      pk.push({ name: g("name").value, price: g("price").value, note: g("note").value, featured: g("featured").checked, lines: g("lines").value.split("\n") });
    });
    PF.E.pricing.packages = pk;
  }
  function drawPk() {
    $("pf-pks").innerHTML = PF.E.pricing.packages.map(function (k, i) {
      return '<div class="pf-pk' + (k.featured ? " feat" : "") + '"><div class="r"><label class="chk"><input type="checkbox" data-f="featured"' + (k.featured ? " checked" : "") + "> Aanbevolen</label>" +
        '<button class="btn no" type="button" data-pkrm="' + i + '" style="padding:4px 10px">✕</button></div>' +
        '<input data-f="name" placeholder="Naam pakket" value="' + esc(k.name) + '">' +
        '<input data-f="price" placeholder="Prijs, bv. $3,900" value="' + esc(k.price) + '">' +
        '<input data-f="note" placeholder="Korte regel, bv. 2 show days" value="' + esc(k.note) + '">' +
        '<textarea data-f="lines" placeholder="Wat zit erin, één per regel">' + esc((k.lines || []).join("\n")) + "</textarea></div>";
    }).join("");
  }
  function drawPdf() {
    var p = PF.E.pricing.pdf;
    $("pf-pdfname").innerHTML = p ? '<a target="_blank" rel="noopener" href="' + esc(mUrl(p)) + '">PDF bekijken</a> <button class="btn no" type="button" id="pf-pdfrm" style="padding:4px 10px">Weghalen</button>' : '<span class="sub" style="margin:0">Geen PDF</span>';
  }
  function collectPricing() {
    readPk();
    var pr = PF.E.pricing;
    return {
      heading: $("pf-prh").value, intro: $("pf-pri").value, currencyNote: $("pf-prcur").value,
      packages: pr.packages, pdf: pr.pdf,
      addons: $("pf-add").value.split("\n").map(function (l) { var p = l.split("|"); return { name: (p[0] || "").trim(), price: (p.slice(1).join("|") || "").trim() }; }).filter(function (a) { return a.name; }),
      terms: $("pf-terms").value.split("\n"),
    };
  }
  $("pf-addpk").onclick = function () { readPk(); PF.E.pricing.packages.push({ name: "", price: "", note: "", featured: false, lines: [] }); drawPk(); };
  $("pf-pks").addEventListener("click", function (e) {
    var rm = e.target.closest("[data-pkrm]"); if (!rm) return;
    readPk(); PF.E.pricing.packages.splice(+rm.getAttribute("data-pkrm"), 1); drawPk();
  });
  $("pf-pks").addEventListener("change", function (e) { if (e.target.getAttribute("data-f") === "featured") e.target.closest(".pf-pk").classList.toggle("feat", e.target.checked); });
  $("pf-ces").onclick = function () {
    readPk();
    if (PF.E.pricing.packages.length && !confirm("Huidige pakketten vervangen door het CES-voorstel?")) return;
    PF.E.pricing.packages = [
      { name: "Essential", price: "$1,800", note: "Booth coverage", featured: false, lines: ["3 social reels (vertical, 15–45 s)", "1 round of revisions"] },
      { name: "Show Package", price: "$3,900", note: "2 show days", featured: true, lines: ["6 social reels (vertical, 15–45 s)", "Highlight film (60–90 s, 16:9 + 9:16)", "2 product demo / interview clips", "1 round of revisions"] },
      { name: "Full Coverage", price: "$7,500", note: "All 4 show days", featured: false, lines: ["10 social reels (vertical, 15–45 s)", "Highlight film (60–90 s, 16:9 + 9:16)", "5 product demo / interview clips", "Raw footage delivery", "2 rounds of revisions"] },
    ];
    $("pf-prh").value = "CES 2027 coverage";
    $("pf-pri").value = "Three ways to cover CES 2027 (January 6–9, Las Vegas). Happy to tailor any of them.";
    $("pf-prcur").value = "Prices in USD, excluding sales tax.";
    $("pf-add").value = ["Extra filming day | $1,200", "Extra social reel | $250", "Photography during the show (50+ edited photos per day) | $600 per day", "Booth walkthrough / FPV fly-through | $450"].join("\n");
    $("pf-terms").value = ["50% deposit to book the dates, remaining 50% on final delivery", "Social reels and highlight film delivered within 5 business days after the show", "CES badge / exhibitor access provided by Dephy", "Full commercial usage rights for Dephy's own channels"].join("\n");
    drawPk();
    toast("CES-voorstel ingevuld. Controleer de prijzen.");
  };
  $("pf-pdffile").onchange = function () {
    var f = (this.files || [])[0]; this.value = "";
    var slug = ensureSlug(); if (!slug || !f) return;
    if (f.size > 20 * 1024 * 1024) { toast("PDF is te groot (max 20 MB)."); return; }
    PF.busy++; $("pf-save").disabled = true; $("pf-pdfname").textContent = "Uploaden…";
    putFile(slug, "prijslijst-" + Date.now().toString(36), "pdf", f)
      .then(function (j) { PF.E.pricing.pdf = j.src; }, function () { toast("PDF kon niet geüpload worden."); })
      .then(function () { PF.busy--; $("pf-save").disabled = false; drawPdf(); });
  };
  $("pf-pdfname").addEventListener("click", function (e) { if (e.target.id === "pf-pdfrm") { PF.E.pricing.pdf = ""; drawPdf(); } });

  function ensureSlug() {
    var s = $("pf-slug").value.trim();
    if (!/^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/.test(s)) { toast("Vul eerst de klant (en het adres) in."); $("pf-client").focus(); return null; }
    return s;
  }
  // Foto verkleinen in de browser (scherp genoeg, veel kleiner, zonder GPS/EXIF)
  function resize(file, max, q) {
    return createImageBitmap(file).then(function (bmp) {
      var r = Math.min(1, max / Math.max(bmp.width, bmp.height));
      var c = document.createElement("canvas"); c.width = Math.round(bmp.width * r); c.height = Math.round(bmp.height * r);
      c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
      return new Promise(function (res) { c.toBlob(function (b) { res({ blob: b, w: c.width, h: c.height }); }, "image/jpeg", q); });
    });
  }
  function putFile(slug, id, ext, blob) {
    return fetch("/api/portfolio/upload?slug=" + encodeURIComponent(slug) + "&id=" + encodeURIComponent(id) + "&ext=" + ext, { method: "POST", body: blob })
      .then(function (r) { return r.json(); }).then(function (j) { if (!j.ok) throw j.error || "upload"; return j; });
  }
  // Video in stukken van 10 MB (multipart), met voortgang en 3 pogingen per stuk
  var CHUNK = 10 * 1024 * 1024;
  function mpCall(step, qs, body) {
    return fetch("/api/portfolio/mp/" + step + "?" + qs, { method: "POST", body: body })
      .then(function (r) { return r.json(); }).then(function (j) { if (!j.ok) throw j.error || step; return j; });
  }
  function putBig(slug, id, ext, file, onProg) {
    var qs = "slug=" + encodeURIComponent(slug) + "&id=" + encodeURIComponent(id) + "&ext=" + ext, total = Math.ceil(file.size / CHUNK), parts = [];
    return mpCall("start", qs).then(function (s) {
      var q2 = qs + "&uploadId=" + encodeURIComponent(s.uploadId), n = 0;
      function next() {
        if (n >= total) return mpCall("complete", q2, JSON.stringify({ parts: parts }));
        n++;
        var blob = file.slice((n - 1) * CHUNK, Math.min(file.size, n * CHUNK)), tries = 0;
        function send() {
          return mpCall("part", q2 + "&n=" + n, blob).catch(function (e) { if (++tries < 3) return new Promise(function (r) { setTimeout(r, 1500 * tries); }).then(send); throw e; });
        }
        return send().then(function (j) { parts.push(j.part); onProg(n / total); return next(); });
      }
      return next().catch(function (e) { mpCall("abort", q2); throw e; });
    });
  }
  function uploadOne(slug, file, onProg) {
    var id = Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
    if (/^video\//.test(file.type) || /\.(mp4|mov)$/i.test(file.name)) {
      if (file.size > 5 * 1024 * 1024 * 1024) return Promise.reject("too_big");
      var ext = /quicktime/.test(file.type) || /\.mov$/i.test(file.name) ? "mov" : "mp4";
      var up = file.size > 20 * 1024 * 1024 ? putBig(slug, id, ext, file, onProg) : putFile(slug, id, ext, file);
      return up.then(function (j) { return { kind: "video", src: j.src, caption: "" }; });
    }
    var big, small;
    return resize(file, 2560, 0.9).then(function (b) { big = b; return resize(file, 900, 0.82); })
      .then(function (s) { small = s; return putFile(slug, id, "jpg", big.blob); })
      .then(function (j1) { return putFile(slug, id + "-t", "jpg", small.blob).then(function (j2) { return { kind: "image", src: j1.src, thumb: j2.src, w: big.w, h: big.h, caption: "" }; }); });
  }
  $("pf-file").onchange = function () {
    var files = Array.prototype.slice.call(this.files || []); this.value = "";
    var slug = ensureSlug(); if (!slug || !files.length) return;
    var add = files.reduce(function (a, f) { return a + (/^image\//.test(f.type) ? f.size / 4 : f.size); }, 0);
    if (PF.store && used(PF.store) + add > PF.store.limit && !confirm("Hiermee ga je boven de gratis 10 GB opslag (nu " + gb(used(PF.store)) + " in gebruik, deze upload ± " + gb(add) + "). Daarboven kost het ± $0,015 per GB per maand. Toch uploaden?")) return;
    var done = 0; PF.busy++; $("pf-save").disabled = true;
    $("pf-prog").textContent = "Uploaden 0/" + files.length + "…";
    var chain = Promise.resolve();
    files.forEach(function (f) {
      chain = chain.then(function () {
        return uploadOne(slug, f, function (p) { $("pf-prog").textContent = "Uploaden " + (done + 1) + "/" + files.length + " · " + f.name + " " + Math.round(p * 100) + "%"; }).then(function (it) { PF.E.items.push(it); drawItems(); }, function (e) {
          toast(e === "too_big" ? f.name + " is te groot (max 5 GB)." : f.name + ": kon niet geüpload worden" + (/heic/i.test(f.name + f.type) ? " (HEIC: exporteer als JPG)." : "."));
        }).then(function () { done++; $("pf-prog").textContent = "Uploaden " + done + "/" + files.length + "…"; });
      });
    });
    chain.then(function () { loadStorage(); PF.lib = null; if ($("pf-lib").classList.contains("on")) refreshLib(); PF.busy--; $("pf-save").disabled = false; $("pf-prog").textContent = done + " geüpload, vergeet niet op te slaan."; });
  };
  $("pf-libbtn").onclick = function () {
    var box = $("pf-lib"); box.classList.toggle("on");
    if (!box.classList.contains("on")) return;
    drawLib();
    if (!PF.lib) refreshLib();
  };
  function refreshLib() {
    fetch("/api/library", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (d) { PF.lib = d.items || []; drawLib(); }).catch(function () { $("pf-libg").innerHTML = '<span class="sub">Kon je portfolio niet laden.</span>'; });
  }
  $("pf-items").addEventListener("input", function (e) { var i = e.target.getAttribute("data-cap"); if (i != null) PF.E.items[+i].caption = e.target.value; });
  $("pfm").addEventListener("click", function (e) {
    var t = e.target.closest("[data-mv],[data-rm],[data-lib]"); if (!t) return;
    var items = PF.E.items;
    if (t.hasAttribute("data-mv")) {
      var p = t.getAttribute("data-mv").split(":"), i = +p[0], j = i + (+p[1]);
      if (j < 0 || j >= items.length) return;
      var x = items[i]; items[i] = items[j]; items[j] = x;
    } else if (t.hasAttribute("data-rm")) {
      items.splice(+t.getAttribute("data-rm"), 1);
    } else {
      var li = PF.lib[+t.getAttribute("data-lib")], at = -1;
      items.forEach(function (it, k) { if (it.src === li.src) at = k; });
      if (at >= 0) items.splice(at, 1); else items.push({ kind: li.kind, src: li.src, thumb: li.kind === "video" ? "" : li.thumb, caption: "" });
    }
    drawItems();
  });
  $("pf-client").oninput = function () {
    var E = PF.E, oldTitle = "Selected work for " + (E.client || "");
    if (!$("pf-t").value || $("pf-t").value === oldTitle) $("pf-t").value = "Selected work for " + this.value.trim();
    E.client = this.value.trim();
    if (E.isNew && !PF.slugTouched) { $("pf-slug").value = slugify(this.value); drawUrl(); }
  };
  $("pf-slug").oninput = function () { PF.slugTouched = true; this.value = slugify(this.value); drawUrl(); };
  function closeEditor() {
    if (PF.busy) { toast("Even wachten, er wordt nog geüpload."); return; }
    $("pfm").classList.remove("on");
  }
  $("pf-cancel").onclick = closeEditor;
  $("pfm").onclick = function (e) { if (e.target === $("pfm")) closeEditor(); };
  $("pf-save").onclick = function () {
    var slug = ensureSlug(); if (!slug) return;
    var E = PF.E, b = this;
    var body = { isNew: !!E.isNew, slug: slug, client: $("pf-client").value, title: $("pf-t").value, intro: $("pf-intro").value, email: $("pf-mail").value, whatsapp: $("pf-wa").value, hidden: $("pf-hidden").checked, items: E.items, pricing: collectPricing() };
    b.disabled = true;
    fetch("/api/portfolio/save", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        b.disabled = false;
        if (!j.ok) { toast({ slug: "Adres mag enkel kleine letters, cijfers en streepjes bevatten.", slug_taken: "Dat adres bestaat al, kies een ander." }[j.error] || "Opslaan mislukt (" + j.error + ")."); return; }
        E.isNew = false; $("pf-slug").disabled = true;
        $("pfm").classList.remove("on");
        toast("Opgeslagen: " + j.page.url);
        loadPortfolios();
      })
      .catch(function () { b.disabled = false; toast("Geen verbinding."); });
  };
  document.addEventListener("click", function (e) {
    if (e.target.closest("#pf-new")) { openEditor(null); return; }
    var ed = e.target.closest("[data-pfedit]");
    if (ed) { openEditor(PF.pages.filter(function (p) { return p.slug === ed.getAttribute("data-pfedit"); })[0]); return; }
    var del = e.target.closest("[data-pfdel]");
    if (del) {
      var slug = del.getAttribute("data-pfdel");
      if (!confirm("Portfoliopagina " + slug + " verwijderen? De link werkt daarna niet meer.")) return;
      fetch("/api/portfolio/delete", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug: slug }) })
        .then(function (r) { return r.json(); })
        .then(function (j) { if (j.ok) { toast("Verwijderd."); loadPortfolios(); } else toast("Verwijderen mislukt (" + j.error + ")."); });
    }
  });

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
