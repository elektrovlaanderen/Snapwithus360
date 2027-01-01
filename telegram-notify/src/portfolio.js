// Portfoliopagina's per klant (bv. snapwithus360.com/for/?c=dephy).
// Opslag in R2 (dezelfde bucket als de boekingen):
//   portfolio/pages/<slug>.json          de pagina (titel, intro, beelden)
//   portfolio/media/<slug>/<id>.<ext>    geüploade beelden
// Beheer gebeurt in het admin-dashboard; deze worker (notify.snap360us.com) serveert enkel
// de openbare JSON en de beelden.

export const NOTIFY_ORIGIN = "https://notify.snap360us.com";
export const PUBLIC_PAGE = "https://snapwithus360.com/for/?c=";
const PAGE_PREFIX = "portfolio/pages/";
const MEDIA_PREFIX = "portfolio/media/";
const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/;
const MEDIA_RE = /^[a-z0-9-]+\/[a-z0-9-]+\.(jpg|jpeg|png|webp|mp4|mov|webm|pdf)$/;
const TYPES = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", mp4: "video/mp4", mov: "video/quicktime", webm: "video/webm", pdf: "application/pdf" };

export function mediaUrl(src, origin = NOTIFY_ORIGIN) {
  return String(src || "").startsWith("r2:") ? `${origin}/portfolio/m/${src.slice(3)}` : src;
}

function publicView(p, origin) {
  return {
    slug: p.slug,
    client: p.client,
    title: p.title,
    intro: p.intro,
    email: p.email,
    whatsapp: p.whatsapp,
    items: (p.items || []).map((it) => ({
      kind: it.kind,
      src: mediaUrl(it.src, origin),
      thumb: mediaUrl(it.thumb || it.src, origin),
      caption: it.caption || "",
      w: it.w || 0,
      h: it.h || 0,
    })),
    pricing: p.pricing ? { ...p.pricing, pdf: p.pricing.pdf ? mediaUrl(p.pricing.pdf, origin) : "" } : null,
  };
}

// ---------- Openbaar (notify-worker) ----------

export async function handlePublicPortfolio(request, env, url, cors) {
  const m = url.pathname.match(/^\/portfolio\/([a-z0-9-]+)\.json$/);
  if (m && request.method === "GET") {
    const p = await getPage(env, m[1]);
    if (!p || p.hidden) return jsonRes({ error: "not_found" }, 404, { ...cors, "cache-control": "no-store" });
    if (url.searchParams.get("view") === "1") await countView(env, p, request).catch((e) => console.error("view", e));
    return jsonRes(publicView(p, url.origin), 200, { ...cors, "cache-control": "no-store" });
  }

  const f = url.pathname.match(/^\/portfolio\/m\/(.+)$/);
  if (f && (request.method === "GET" || request.method === "HEAD")) {
    const rel = decodeURIComponent(f[1]);
    if (!MEDIA_RE.test(rel)) return new Response("Not found", { status: 404 });
    if (VIDEO_RE.test(rel) && !playsInPage(request)) {
      return new Response("This video can only be watched on snapwithus360.com.", { status: 403, headers: { "cache-control": "no-store", vary: "Sec-Fetch-Dest, Referer" } });
    }
    return serveMedia(request, env, MEDIA_PREFIX + rel);
  }
  return null;
}

// Video's zijn om te bekijken, niet om te downloaden: enkel een <video> op een pagina krijgt het bestand.
// De link rechtstreeks openen of met een downloader ophalen wordt geweigerd. Waterdicht kan niet
// (wat afspeelt, kan iemand met kennis van zaken of een schermopname altijd bewaren).
const VIDEO_RE = /\.(mp4|mov|webm)$/;
function playsInPage(request) {
  const dest = request.headers.get("sec-fetch-dest");
  if (dest) return dest === "video";
  // oudere browsers (Safari voor 16.4) sturen geen Sec-Fetch-Dest, wel de site waar de video op staat
  try { return /^(www\.)?snapwithus360\.com$/.test(new URL(request.headers.get("referer") || "").hostname); } catch { return false; }
}

async function serveMedia(request, env, key) {
  const head = await env.BOOKINGS.head(key);
  if (!head) return new Response("Not found", { status: 404 });
  const size = head.size;
  const headers = {
    "content-type": head.httpMetadata?.contentType || TYPES[key.split(".").pop()] || "application/octet-stream",
    ...(VIDEO_RE.test(key) ? { "cache-control": "private, max-age=86400", vary: "Sec-Fetch-Dest, Referer" } : { "cache-control": "public, max-age=31536000, immutable" }),
    "accept-ranges": "bytes",
    "access-control-allow-origin": "*",
    etag: head.httpEtag,
  };
  // Range-verzoeken (Safari speelt video's enkel zo af)
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") || "");
  if (range && (range[1] || range[2])) {
    let start, end;
    if (range[1] === "") { start = Math.max(0, size - parseInt(range[2], 10)); end = size - 1; }
    else { start = parseInt(range[1], 10); end = range[2] ? Math.min(parseInt(range[2], 10), size - 1) : size - 1; }
    if (start >= size || start > end) return new Response(null, { status: 416, headers: { "content-range": `bytes */${size}` } });
    const obj = await env.BOOKINGS.get(key, { range: { offset: start, length: end - start + 1 } });
    return new Response(request.method === "HEAD" ? null : obj.body, {
      status: 206,
      headers: { ...headers, "content-range": `bytes ${start}-${end}/${size}`, "content-length": String(end - start + 1) },
    });
  }
  if (request.method === "HEAD") return new Response(null, { headers: { ...headers, "content-length": String(size) } });
  const obj = await env.BOOKINGS.get(key);
  return new Response(obj.body, { headers: { ...headers, "content-length": String(size) } });
}

// Bezoek bijhouden + Telegram-melding (hoogstens één per 6 uur per pagina)
async function countView(env, p, request) {
  const now = new Date();
  p.views = (p.views || 0) + 1;
  p.lastViewAt = now.toISOString();
  const quiet = p.lastNotifiedAt && now - new Date(p.lastNotifiedAt) < 6 * 3600_000;
  if (!quiet && env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
    p.lastNotifiedAt = now.toISOString();
    const cf = request.cf || {};
    const where = [cf.city, cf.region, cf.country].filter(Boolean).join(", ");
    await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        chat_id: env.TELEGRAM_CHAT_ID,
        text: `👀 ${p.client || p.slug} bekijkt nu je portfoliopagina` + (where ? ` (${where})` : "") + `\n${PUBLIC_PAGE}${p.slug}\nKeer bekeken: ${p.views}`,
        disable_web_page_preview: true,
      }),
    }).catch(() => {});
  }
  await putPage(env, p);
}

// ---------- Beheer (admin-worker) ----------

export async function listPages(env) {
  const out = [];
  let cursor;
  do {
    const res = await env.BOOKINGS.list({ prefix: PAGE_PREFIX, cursor });
    for (const o of res.objects) {
      const r = await env.BOOKINGS.get(o.key);
      if (!r) continue;
      try {
        const p = await r.json();
        out.push({ ...p, url: PUBLIC_PAGE + p.slug, items: (p.items || []).map((it) => ({ ...it, preview: mediaUrl(it.thumb || it.src) })) });
      } catch {}
    }
    cursor = res.truncated ? res.cursor : undefined;
  } while (cursor);
  return out.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
}

export async function savePage(env, body) {
  const slug = String(body.slug || "").toLowerCase().trim();
  if (!SLUG_RE.test(slug)) return { error: "slug" };
  const old = await getPage(env, slug);
  if (body.isNew && old) return { error: "slug_taken" };
  const items = (Array.isArray(body.items) ? body.items : []).slice(0, 60).map(cleanItem).filter(Boolean);
  const now = new Date().toISOString();
  const p = {
    ...(old || {}),
    slug,
    client: str(body.client, 80),
    title: str(body.title, 120),
    intro: str(body.intro, 900),
    email: str(body.email, 120),
    whatsapp: str(body.whatsapp, 40),
    hidden: !!body.hidden,
    items,
    pricing: cleanPricing(body.pricing),
    createdAt: (old && old.createdAt) || now,
    updatedAt: now,
  };
  await putPage(env, p);
  return { ok: true, page: { ...p, url: PUBLIC_PAGE + slug } };
}

export async function deletePage(env, slug) {
  if (!SLUG_RE.test(String(slug))) return { error: "invalid" };
  const p = await getPage(env, slug);
  if (!p) return { error: "not_found" };
  p.deletedAt = new Date().toISOString();
  // naar deleted/ (terug te halen in R2); de beelden blijven staan
  await env.BOOKINGS.put(`deleted/${PAGE_PREFIX}${slug}.json`, JSON.stringify(p, null, 2), { httpMetadata: { contentType: "application/json" } });
  await env.BOOKINGS.delete(`${PAGE_PREFIX}${slug}.json`);
  return { ok: true };
}

export async function uploadMedia(env, request, url) {
  const slug = String(url.searchParams.get("slug") || "").toLowerCase();
  if (!SLUG_RE.test(slug)) return { error: "slug" };
  const ext = String(url.searchParams.get("ext") || "").toLowerCase();
  if (!TYPES[ext]) return { error: "type" };
  const len = parseInt(request.headers.get("content-length") || "0", 10);
  if (len > 95 * 1024 * 1024) return { error: "too_big" };
  const id = String(url.searchParams.get("id") || crypto.randomUUID().slice(0, 13)).toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 40) || crypto.randomUUID().slice(0, 13);
  const rel = `${slug}/${id}.${ext}`;
  await env.BOOKINGS.put(MEDIA_PREFIX + rel, request.body, { httpMetadata: { contentType: TYPES[ext] } });
  return { ok: true, src: "r2:" + rel, url: mediaUrl("r2:" + rel) };
}

// Grote bestanden (video's) in stukken van 10 MB rechtstreeks in R2 (multipart).
// Elk stuk is een apart verzoek, dus ruim onder de limiet van ~100 MB per verzoek, ook op het gratis plan.
export async function multipartUpload(env, request, url, step) {
  const q = url.searchParams;
  const slug = String(q.get("slug") || "").toLowerCase();
  const ext = String(q.get("ext") || "").toLowerCase();
  const id = String(q.get("id") || "").toLowerCase();
  if (!SLUG_RE.test(slug) || !TYPES[ext] || !/^[a-z0-9-]{4,40}$/.test(id)) return { error: "invalid" };
  const rel = `${slug}/${id}.${ext}`;
  const key = MEDIA_PREFIX + rel;
  if (step === "start") {
    const mp = await env.BOOKINGS.createMultipartUpload(key, { httpMetadata: { contentType: TYPES[ext] } });
    return { ok: true, uploadId: mp.uploadId };
  }
  const uploadId = String(q.get("uploadId") || "");
  if (!uploadId) return { error: "invalid" };
  const mp = env.BOOKINGS.resumeMultipartUpload(key, uploadId);
  if (step === "part") {
    const n = parseInt(q.get("n") || "0", 10);
    if (!(n >= 1 && n <= 10000)) return { error: "invalid" };
    const part = await mp.uploadPart(n, await request.arrayBuffer());
    return { ok: true, part: { partNumber: part.partNumber, etag: part.etag } };
  }
  if (step === "complete") {
    const body = await request.json().catch(() => ({}));
    const parts = (Array.isArray(body.parts) ? body.parts : []).map((p) => ({ partNumber: +p.partNumber, etag: String(p.etag) }));
    if (!parts.length) return { error: "invalid" };
    await mp.complete(parts);
    return { ok: true, src: "r2:" + rel, url: mediaUrl("r2:" + rel) };
  }
  if (step === "abort") { await mp.abort().catch(() => {}); return { ok: true }; }
  return { error: "invalid" };
}

// Hoeveel R2-opslag is er in gebruik (gratis plan: 10 GB)?
export async function storageUsage(env) {
  let total = 0, portfolio = 0, videos = 0, count = 0, cursor;
  do {
    const res = await env.BOOKINGS.list({ cursor, limit: 1000 });
    for (const o of res.objects) {
      total += o.size || 0; count++;
      if (o.key.startsWith(MEDIA_PREFIX)) { portfolio += o.size || 0; if (/\.(mp4|mov|webm)$/.test(o.key)) videos += o.size || 0; }
    }
    cursor = res.truncated ? res.cursor : undefined;
  } while (cursor);
  const out = { total, portfolio, videos, count, limit: 10 * 1024 ** 3, account: null };
  // Hele Cloudflare-account (alle R2-opslag samen telt voor de gratis 10 GB).
  // Nodig: secret CF_ANALYTICS_TOKEN (alleen "Account Analytics: Read") + CF_ACCOUNT_ID.
  if (env.CF_ANALYTICS_TOKEN && env.CF_ACCOUNT_ID) {
    try { out.account = await accountStorage(env); } catch (e) { out.accountError = String(e && e.message || e).slice(0, 200); }
  } else out.accountError = "no_token";
  return out;
}

let accountCache = { at: 0, data: null };
async function accountStorage(env) {
  if (accountCache.data && Date.now() - accountCache.at < 10 * 60_000) return accountCache.data;
  const end = new Date(), start = new Date(end - 3 * 86400_000);
  const query = `query($a: string!, $s: Time!, $e: Time!) { viewer { accounts(filter: { accountTag: $a }) {
    r2StorageAdaptiveGroups(limit: 10000, filter: { datetime_geq: $s, datetime_leq: $e }, orderBy: [datetime_DESC]) {
      max { payloadSize metadataSize objectCount }
      dimensions { bucketName datetime }
    } } } }`;
  const r = await fetch("https://api.cloudflare.com/client/v4/graphql", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${env.CF_ANALYTICS_TOKEN}` },
    body: JSON.stringify({ query, variables: { a: env.CF_ACCOUNT_ID, s: start.toISOString(), e: end.toISOString() } }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || (j.errors && j.errors.length)) throw new Error((j.errors && j.errors[0] && j.errors[0].message) || `HTTP ${r.status}`);
  const rows = j.data?.viewer?.accounts?.[0]?.r2StorageAdaptiveGroups || [];
  // nieuwste meting per bucket
  const byBucket = {};
  for (const g of rows) {
    const b = g.dimensions.bucketName;
    if (!byBucket[b] || g.dimensions.datetime > byBucket[b].at) {
      byBucket[b] = { name: b, size: (g.max.payloadSize || 0) + (g.max.metadataSize || 0), objects: g.max.objectCount || 0, at: g.dimensions.datetime };
    }
  }
  const buckets = Object.values(byBucket).sort((a, b) => b.size - a.size);
  const data = { total: buckets.reduce((t, b) => t + b.size, 0), buckets, asOf: buckets.reduce((m, b) => (b.at > m ? b.at : m), "") };
  accountCache = { at: Date.now(), data };
  return data;
}

// Eerder geüploade beelden/video's (van alle klantpagina's), nieuwste eerst.
// Klein voorbeeld van een foto = zelfde naam met "-t". PDF's horen niet in de keuzelijst.
async function uploadedMedia(env) {
  const objs = [];
  let cursor;
  do {
    const res = await env.BOOKINGS.list({ prefix: MEDIA_PREFIX, cursor, limit: 1000 });
    objs.push(...res.objects);
    cursor = res.truncated ? res.cursor : undefined;
  } while (cursor);
  const keys = new Set(objs.map((o) => o.key));
  return objs
    .filter((o) => !/-t\.jpg$/.test(o.key) && !/\.pdf$/.test(o.key))
    .sort((a, b) => String(b.uploaded || "").localeCompare(String(a.uploaded || "")))
    .map((o) => {
      const rel = o.key.slice(MEDIA_PREFIX.length);
      const isVideo = /\.(mp4|mov|webm)$/.test(rel);
      const t = rel.replace(/\.jpg$/, "-t.jpg");
      return {
        kind: isVideo ? "video" : "image",
        src: "r2:" + rel,
        thumb: !isVideo && keys.has(MEDIA_PREFIX + t) ? "r2:" + t : "r2:" + rel,
        name: rel.split("/").pop(),
        source: "upload",
        group: rel.split("/")[0],
        size: o.size || 0,
      };
    });
}

// Bestaand werk van de site (portfolio + sportpagina) als keuzelijst.
export async function libraryItems(env) {
  const uploads = env && env.BOOKINGS ? await uploadedMedia(env).catch(() => []) : [];
  const pages = [
    ["https://snapwithus360.com/portfolio/", "https://snapwithus360.com/portfolio/index.html"],
    ["https://snapwithus360.com/portfolio/sport/", "https://snapwithus360.com/portfolio/sport/index.html"],
  ];
  const seen = new Set(), out = [];
  for (const [base, src] of pages) {
    let html = "";
    try { const r = await fetch(src, { cf: { cacheTtl: 300 } }); if (r.ok) html = await r.text(); } catch {}
    for (const m of html.matchAll(/src:\s*"([^"]+)"/gi)) {
      let u;
      try { u = new URL(m[1].trim(), base); } catch { continue; }
      const yt = youtubeId(u.href);
      if (yt) {
        const y = youtubeItem(yt);
        if (!seen.has(y.src)) { seen.add(y.src); out.push({ ...y, name: "YouTube-video", source: "youtube" }); }
        continue;
      }
      const ext = (u.pathname.match(/\.(jpe?g|png|webp|mp4|mov)$/i) || [])[1];
      if (!ext) continue;
      const own = u.hostname === "snapwithus360.com";
      const dbx = isDropbox(u.hostname);
      if (!own && !dbx) continue;
      const abs = dbx ? dropboxRaw(u.href) : u.href;
      if (seen.has(abs)) continue;
      seen.add(abs);
      const isVideo = /^(mp4|mov)$/i.test(ext);
      const thumb = !isVideo && abs.includes("/portfolio/fotos/") ? abs.replace("/portfolio/fotos/", "/portfolio/fotos/thumbs/") : abs;
      out.push({ kind: isVideo ? "video" : "image", src: abs, thumb, name: decodeURIComponent(u.pathname.split("/").pop()), source: dbx ? "dropbox" : "site" });
    }
  }
  return [...uploads, ...out];
}

// ---------- hulpjes ----------

// Dropbox-deellink → link die rechtstreeks afspeelt (raw=1), zoals op /portfolio/
function isDropbox(host) { return /(^|\.)dropbox\.com$/.test(host) || host === "dl.dropboxusercontent.com"; }
function dropboxRaw(link) {
  try { const u = new URL(link); if (isDropbox(u.hostname)) { u.searchParams.delete("dl"); u.searchParams.set("raw", "1"); } return u.href; } catch { return link; }
}
// YouTube-link → video-id ("" als het geen YouTube is)
function youtubeId(link) {
  return (/^https:\/\/(?:youtu\.be\/|(?:www\.)?youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})(?![\w-])/.exec(link) || [])[1] || "";
}
function youtubeItem(id) {
  return { kind: "youtube", src: `https://www.youtube.com/watch?v=${id}`, thumb: `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`, w: 1280, h: 720 };
}
function okUrl(s) {
  if (s.startsWith("r2:")) return MEDIA_RE.test(s.slice(3));
  if (s.length > 600) return false;
  try {
    const u = new URL(s);
    return u.protocol === "https:" && (u.hostname === "snapwithus360.com" || isDropbox(u.hostname));
  } catch { return false; }
}

function cleanItem(it) {
  if (!it || typeof it !== "object") return null;
  let src = String(it.src || "");
  const yt = youtubeId(src);
  if (yt) return { ...youtubeItem(yt), caption: str(it.caption, 140) };
  if (!okUrl(src)) return null;
  if (!src.startsWith("r2:")) src = dropboxRaw(src);
  const thumb = it.thumb && okUrl(String(it.thumb)) ? String(it.thumb) : "";
  return {
    kind: it.kind === "video" ? "video" : "image",
    src,
    ...(thumb ? { thumb } : {}),
    caption: str(it.caption, 140),
    w: Math.max(0, Math.min(20000, parseInt(it.w, 10) || 0)),
    h: Math.max(0, Math.min(20000, parseInt(it.h, 10) || 0)),
  };
}

// Prijslijst: pakketten (kaarten), extra's, voorwaarden en optioneel een PDF
function cleanPricing(pr) {
  if (!pr || typeof pr !== "object") return null;
  const lines = (v, n, max) => (Array.isArray(v) ? v : String(v || "").split("\n")).map((x) => str(x, max)).filter(Boolean).slice(0, n);
  const packages = (Array.isArray(pr.packages) ? pr.packages : []).slice(0, 6).map((k) => ({
    name: str(k && k.name, 60),
    price: str(k && k.price, 40),
    note: str(k && k.note, 80),
    featured: !!(k && k.featured),
    lines: lines(k && k.lines, 14, 120),
  })).filter((k) => k.name || k.price);
  const addons = (Array.isArray(pr.addons) ? pr.addons : []).slice(0, 12).map((a) => ({ name: str(a && a.name, 100), price: str(a && a.price, 40) })).filter((a) => a.name);
  const pdf = typeof pr.pdf === "string" && pr.pdf.startsWith("r2:") && MEDIA_RE.test(pr.pdf.slice(3)) && pr.pdf.endsWith(".pdf") ? pr.pdf : "";
  const out = { heading: str(pr.heading, 80), intro: str(pr.intro, 400), packages, addons, terms: lines(pr.terms, 10, 200), currencyNote: str(pr.currencyNote, 120), pdf };
  return packages.length || addons.length || out.terms.length || pdf ? out : null;
}

function str(v, max) { return String(v == null ? "" : v).trim().slice(0, max); }

async function getPage(env, slug) {
  if (!SLUG_RE.test(String(slug))) return null;
  const o = await env.BOOKINGS.get(`${PAGE_PREFIX}${slug}.json`);
  if (!o) return null;
  try { return await o.json(); } catch { return null; }
}

function putPage(env, p) {
  return env.BOOKINGS.put(`${PAGE_PREFIX}${p.slug}.json`, JSON.stringify(p, null, 2), { httpMetadata: { contentType: "application/json" } });
}

function jsonRes(obj, status, headers) {
  return new Response(JSON.stringify(obj), { status, headers: { ...headers, "content-type": "application/json" } });
}
