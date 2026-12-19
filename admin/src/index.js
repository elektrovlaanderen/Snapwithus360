// SNAP360 admin-dashboard (aparte worker).
// Het adres en de Access-instellingen staan NIET in de repo: die komen uit GitHub-secrets
// (ADMIN_HOST, ADMIN_ACCESS = "<team>:<aud>") en worden bij de deploy in de config gezet.
//
// Beveiliging: Cloudflare Access staat voor dit adres. De worker controleert daarbovenop
// zelf de Access-token (handtekening, team, aud en e-mailadres). Zonder geldige token: 403.

import { decideBooking, rescheduleBooking, cancelBooking, handleSlots, whatsappLink, SLOT_PREFIX } from "../../telegram-notify/src/call.js";
import { renderEvent, tg } from "../../telegram-notify/src/index.js";
import { listPages, savePage, deletePage, uploadMedia, multipartUpload, storageUsage, libraryItems } from "../../telegram-notify/src/portfolio.js";
import { PAGE } from "./page.js";
import { fileName, resendRelease } from "../../telegram-notify/src/release.js";

const FORM_PREFIXES = ["booking/", "appointment/", "call/", "contact/", "cancel/", "reschedule/"];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const user = await verifyAccess(request, env);
    if (!user) return new Response("Geen toegang", { status: 403, headers: { "content-type": "text/plain; charset=utf-8" } });

    const sec = {
      "x-frame-options": "DENY",
      "x-content-type-options": "nosniff",
      "referrer-policy": "no-referrer",
      "x-robots-tag": "noindex, nofollow",
      "cache-control": "no-store",
    };

    if (url.pathname === "/" && request.method === "GET") {
      return new Response(PAGE, { headers: { ...sec, "content-type": "text/html; charset=utf-8" } });
    }
    if (url.pathname === "/robots.txt") return new Response("User-agent: *\nDisallow: /\n", { headers: sec });

    if (url.pathname === "/api/data" && request.method === "GET") {
      const [calls, forms, releases] = await Promise.all([loadCalls(env), loadForms(env), loadReleases(env)]);
      return json({ user, calls, forms, releases, ownerTz: env.OWNER_TZ || "America/Los_Angeles" }, 200, sec);
    }

    // Ondertekende release (pdf) bekijken of downloaden
    if (url.pathname === "/api/release" && request.method === "GET") {
      const key = url.searchParams.get("key") || "";
      if (!/^releases\/[a-z0-9-]+\/\d{4}-\d{2}-\d{2}\/[A-Za-z0-9-]+\.pdf$/.test(key)) return json({ error: "invalid" }, 400, sec);
      const obj = await env.BOOKINGS.get(key);
      if (!obj) return new Response("Niet gevonden", { status: 404, headers: sec });
      const m = obj.customMetadata || {};
      const file = fileName(m.type, m.name || "release", m.signedAt || key.split("/")[2]);
      const disp = url.searchParams.get("dl") ? "attachment" : "inline";
      return new Response(obj.body, { headers: { ...sec, "content-type": "application/pdf", "content-disposition": `${disp}; filename="${file}"` } });
    }

    if (url.pathname === "/api/slots" && request.method === "GET") {
      const q = url.searchParams;
      return json(await handleSlots(env, q.get("region"), {
        kind: q.get("kind") === "shoot" ? "shoot" : "call",
        minutes: parseInt(q.get("minutes") || "0", 10) || undefined,
        excludeKey: q.get("exclude") ? `${SLOT_PREFIX}${q.get("exclude")}.json` : undefined,
      }), 200, sec);
    }

    if (url.pathname === "/api/portfolios" && request.method === "GET") {
      return json({ pages: await listPages(env), mediaBase: env.NOTIFY_ORIGIN || "https://notify.snap360us.com" }, 200, sec);
    }
    if (url.pathname === "/api/storage" && request.method === "GET") {
      return json(await storageUsage(env), 200, sec);
    }
    if (url.pathname === "/api/library" && request.method === "GET") {
      return json({ items: await libraryItems(env) }, 200, sec);
    }

    if (url.pathname.startsWith("/api/") && request.method === "POST") {
      // Alleen vanaf het dashboard zelf (geen cross-site verzoeken)
      if (request.headers.get("origin") !== url.origin) return json({ error: "origin" }, 403, sec);
      const mpStep = url.pathname.match(/^\/api\/portfolio\/mp\/(start|part|complete|abort)$/);
      if (mpStep) {
        const r = await multipartUpload(env, request, url, mpStep[1]).catch((e) => ({ error: String(e && e.message || e) }));
        return json(r, r.error ? 400 : 200, sec);
      }
      if (url.pathname === "/api/portfolio/upload") {
        const r = await uploadMedia(env, request, url);
        return json(r, r.error ? 400 : 200, sec);
      }
      const body = await request.json().catch(() => ({}));
      const helpers = { renderEvent, tg };
      let res;
      if (url.pathname === "/api/decide" && ["accept", "decline"].includes(body.action) && body.start) {
        res = await decideBooking(env, body.start, body.action === "accept", helpers);
      } else if (url.pathname === "/api/reschedule" && body.start && body.newStart) {
        res = await rescheduleBooking(env, body.start, body.newStart, helpers);
      } else if (url.pathname === "/api/cancel" && body.start) {
        res = await cancelBooking(env, body.start, helpers);
      } else if (url.pathname === "/api/call/delete" && body.key) {
        return json(await trashCall(env, String(body.key)), 200, sec);
      } else if (url.pathname === "/api/portfolio/save") {
        const r = await savePage(env, body);
        return json(r, r.error ? 400 : 200, sec);
      } else if (url.pathname === "/api/portfolio/delete" && body.slug) {
        return json(await deletePage(env, String(body.slug)), 200, sec);
      } else if (url.pathname === "/api/release/email" && body.key) {
        const r = await resendRelease(env, String(body.key), body.email, body.send !== false);
        return json(r, r.error ? 400 : 200, sec);
      } else if (url.pathname === "/api/form/delete" && body.key) {
        return json(await trashForm(env, String(body.key)), 200, sec);
      } else {
        return json({ error: "invalid" }, 400, sec);
      }
      if (res.error) return json({ error: res.error }, res.error === "not_found" ? 404 : 409, sec);
      const b = res.booking;
      return json({ ok: true, booking: b, mailLine: res.mailLine || "", whatsapp: whatsappLink(b, b.status !== "declined" && b.status !== "cancelled") }, 200, sec);
    }

    return new Response("Niet gevonden", { status: 404, headers: sec });
  },
};

// ---------- Data ----------

async function listAll(env, prefix, limit = 2000) {
  const keys = [];
  let cursor;
  do {
    const res = await env.BOOKINGS.list({ prefix, cursor });
    for (const o of res.objects) keys.push(o.key);
    cursor = res.truncated && keys.length < limit ? res.cursor : undefined;
  } while (cursor);
  return keys;
}

async function loadReleases(env) {
  const out = [];
  let cursor;
  do {
    const res = await env.BOOKINGS.list({ prefix: "releases/", cursor, include: ["customMetadata"] });
    for (const o of res.objects) {
      const m = o.customMetadata || {};
      out.push({ key: o.key, project: m.project || o.key.split("/")[1], projectTitle: m.projectTitle || "", type: m.type || "talent", name: m.name || "", email: m.email || "", role: m.role || "", signedAt: m.signedAt || o.uploaded, size: o.size });
    }
    cursor = res.truncated && out.length < 2000 ? res.cursor : undefined;
  } while (cursor);
  return out.sort((a, b) => String(b.signedAt).localeCompare(String(a.signedAt)));
}

async function getMany(env, keys) {
  const out = [];
  for (let i = 0; i < keys.length; i += 25) {
    const chunk = await Promise.all(keys.slice(i, i + 25).map(async (k) => {
      const o = await env.BOOKINGS.get(k);
      if (!o) return null;
      try { return { key: k, ...(await o.json()) }; } catch { return null; }
    }));
    out.push(...chunk.filter(Boolean));
  }
  return out;
}

async function loadCalls(env) {
  const keys = [...(await listAll(env, SLOT_PREFIX)), ...(await listAll(env, "calls/declined/"))];
  const calls = await getMany(env, keys);
  return calls.map((b) => ({ ...b, status: b.status || "pending", whatsappAccept: whatsappLink(b, true) }))
    .sort((a, b) => a.start.localeCompare(b.start));
}

async function loadForms(env) {
  let keys = [];
  for (const p of FORM_PREFIXES) keys.push(...(await listAll(env, p, 1000)));
  // nieuwste eerst (datum zit in de sleutel: type/JJJJ-MM-DD/id.json)
  keys.sort((a, b) => b.split("/")[1].localeCompare(a.split("/")[1]));
  const items = await getMany(env, keys.slice(0, 300));
  return items.sort((a, b) => String(b.receivedAt).localeCompare(String(a.receivedAt)));
}

// Aanvraag "verwijderen": verplaatsen naar deleted/ (terug te halen in R2), niet definitief wissen.
async function trashForm(env, key) {
  const ok = FORM_PREFIXES.some((p) => key.startsWith(p)) && /^[a-z]+\/\d{4}-\d{2}-\d{2}\/[0-9a-f-]{36}\.json$/.test(key);
  if (!ok) return { error: "invalid" };
  const obj = await env.BOOKINGS.get(key);
  if (!obj) return { error: "not_found" };
  const data = await obj.json();
  data.deletedAt = new Date().toISOString();
  await env.BOOKINGS.put(`deleted/${key}`, JSON.stringify(data, null, 2), { httpMetadata: { contentType: "application/json" } });
  await env.BOOKINGS.delete(key);
  return { ok: true };
}

// Call uit de lijst halen (naar deleted/). Enkel voorbije, geweigerde of geannuleerde calls;
// komende calls moeten eerst geannuleerd worden (dan krijgt de klant een mail).
async function trashCall(env, key) {
  const okKey = /^calls\/(slot|declined)\/[A-Za-z0-9:.\-]+\.json$/.test(key) && !key.includes("..");
  if (!okKey) return { error: "invalid" };
  const obj = await env.BOOKINGS.get(key);
  if (!obj) return { error: "not_found" };
  const b = await obj.json();
  const ended = new Date(b.start).getTime() + (b.minutes || 30) * 60000 < Date.now();
  if (key.startsWith(SLOT_PREFIX) && !ended) return { error: "upcoming" };
  b.deletedAt = new Date().toISOString();
  await env.BOOKINGS.put(`deleted/${key}`, JSON.stringify(b, null, 2), { httpMetadata: { contentType: "application/json" } });
  await env.BOOKINGS.delete(key);
  return { ok: true };
}

// ---------- Cloudflare Access ----------

let certCache = { at: 0, keys: [] };

async function verifyAccess(request, env) {
  if (env.DEV_BYPASS_AUTH === "yes-local-only") return env.ADMIN_EMAIL || "dev@local";
  const [team, aud] = String(env.ADMIN_ACCESS || "").split(":");
  const token = request.headers.get("cf-access-jwt-assertion");
  if (!team || !aud || !token) return null;
  try {
    const [h, p, s] = token.split(".");
    const header = JSON.parse(b64dec(h));
    const payload = JSON.parse(b64dec(p));
    const now = Math.floor(Date.now() / 1000);
    const issuer = `https://${team}.cloudflareaccess.com`;
    const auds = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
    if (payload.iss !== issuer || !auds.includes(aud) || !(payload.exp > now)) return null;
    if (env.ADMIN_EMAIL && String(payload.email || "").toLowerCase() !== env.ADMIN_EMAIL.toLowerCase()) return null;

    if (Date.now() - certCache.at > 3600_000) {
      const r = await fetch(`${issuer}/cdn-cgi/access/certs`);
      certCache = { at: Date.now(), keys: (await r.json()).keys || [] };
    }
    const jwk = certCache.keys.find((k) => k.kid === header.kid);
    if (!jwk) return null;
    const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64bytes(s), new TextEncoder().encode(`${h}.${p}`));
    return ok ? payload.email : null;
  } catch {
    return null;
  }
}

function b64dec(s) { return new TextDecoder().decode(b64bytes(s)); }
function b64bytes(s) {
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
}

function json(obj, status, headers) {
  return new Response(JSON.stringify(obj), { status, headers: { ...headers, "content-type": "application/json" } });
}
