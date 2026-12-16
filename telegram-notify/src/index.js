// Cloudflare Worker: stuurt boekingen, calls en afspraken van je website naar Telegram
// en bewaart elke melding als JSON in Cloudflare R2 (optioneel).
//
// Endpoints:
//   POST /notify            -> eigen formulieren op je website (JSON of form-data)
//   POST /webhook/calcom    -> Cal.com webhook
//   POST /webhook/calendly  -> Calendly webhook
//   GET  /health            -> check of de worker draait
//   GET  /call/slots        -> vrije tijdsloten voor de /call pagina
//   POST /call/book         -> een call boeken (JSON)
//   GET  /book/packages     -> vaste pakketten (prijzen per regio)
//   GET  /book/slots        -> vrije momenten voor een pakket (duur + reistijd)
//   POST /book              -> een shoot boeken (JSON)
//   POST /telegram/webhook  -> knoppen Accepteren / Weigeren in Telegram
//   GET/POST /shotlist/state -> aangevinkte shots per project (shotlist.js)
//   POST /release            -> ondertekende release (pdf) bewaren + mailen (release.js)
//   GET  /portfolio/<slug>.json, /portfolio/m/...  -> klant-portfoliopagina's (snapwithus360.com/for/)

import { packageList } from "./packages.js";
import { handleShotlist } from "./shotlist.js";
import { handleRelease } from "./release.js";
import { handlePublicPortfolio } from "./portfolio.js";
import { handleSlots, handleBook, bookingEvent, decisionButtons, handleTelegramWebhook, handleIcs, rememberTelegramMessage } from "./call.js";

const LABELS = {
  booking: "📅 Nieuwe boeking",
  appointment: "🗓️ Nieuwe afspraak",
  call: "📞 Nieuwe call geboekt",
  shoot: "📸 Nieuwe shoot-boeking",
  sport: "🏅 Nieuwe sport-boeking",
  personal: "👤 Nieuwe persoonlijke shoot",
  contact: "✉️ Nieuw contactbericht",
  cancel: "❌ Afspraak geannuleerd",
  reschedule: "🔁 Afspraak verzet",
  visit: "👀 Portfolio bekeken",
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cors = corsHeaders(request, env);

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (url.pathname === "/health") return json({ ok: true }, 200, cors);

    if (url.pathname.startsWith("/portfolio/")) {
      const res = await handlePublicPortfolio(request, env, url, cors);
      if (res) return res;
    }

    if (url.pathname === "/call/slots" && request.method === "GET") {
      try {
        return json(await handleSlots(env, url.searchParams.get("region")), 200, { ...cors, "cache-control": "no-store" });
      } catch (err) {
        console.error(err);
        return json({ error: "slots_failed" }, 500, cors);
      }
    }

    if (url.pathname === "/call/ics" && request.method === "GET") return handleIcs(env, url);

    if (url.pathname === "/book/packages" && request.method === "GET") {
      return json({ region: url.searchParams.get("region") === "us" ? "us" : "be", packages: packageList(url.searchParams.get("region")) }, 200, { ...cors, "cache-control": "public, max-age=300" });
    }
    if (url.pathname === "/book/slots" && request.method === "GET") {
      const r = await handleSlots(env, url.searchParams.get("region"), { kind: "shoot", packageId: url.searchParams.get("package") });
      return json(r, r.error ? 400 : 200, { ...cors, "cache-control": "no-store" });
    }

    if ((url.pathname === "/call/book" || url.pathname === "/book") && request.method === "POST") {
      if (!originAllowed(request, env)) return json({ error: "Origin not allowed" }, 403, cors);
      try {
        const body = await readBody(request);
        if (url.pathname === "/book") body.kind = "shoot"; else delete body.kind;
        const res = await handleBook(env, body);
        if (res.spam) return json({ ok: true }, 200, cors);
        if (res.error) return json({ error: res.error }, res.status, cors);
        const b = res.booking;
        const msg = await sendTelegram(env, bookingEvent(b, res.cfg, env), decisionButtons(b));
        if (msg && msg.message_id) await rememberTelegramMessage(env, b.start, msg.chat.id, msg.message_id).catch(() => {});
        return json({ ok: true, id: b.id, start: b.start, minutes: b.minutes }, 200, cors);
      } catch (err) {
        console.error(err);
        return json({ error: "book_failed" }, 500, cors);
      }
    }

    if (url.pathname === "/telegram/webhook" && request.method === "POST") {
      return handleTelegramWebhook(request, env, { renderEvent, tg });
    }

    if (url.pathname === "/release" || url.pathname === "/release/count") {
      try {
        return await handleRelease(request, env, url, { json, cors, originAllowed });
      } catch (err) {
        console.error(err);
        return json({ error: "release_failed" }, 500, cors);
      }
    }

    if (url.pathname === "/shotlist/state") {
      try {
        return await handleShotlist(request, env, url, { json, cors, originAllowed });
      } catch (err) {
        console.error(err);
        return json({ error: "shotlist_failed" }, 500, cors);
      }
    }

    if (request.method !== "POST") return json({ error: "Method not allowed" }, 405, cors);

    try {
      let event;
      if (url.pathname === "/notify") {
        if (!originAllowed(request, env)) return json({ error: "Origin not allowed" }, 403, cors);
        const data = await readBody(request);
        if (data._gotcha || data.website_url) return json({ ok: true }, 200, cors); // honeypot: spam stil negeren
        if (!data.source) {
          const ref = request.headers.get("referer");
          if (ref) { try { const u = new URL(ref); data.source = u.hostname + u.pathname; } catch {} }
        }
        // Bezoekerslog van de portfolio-/klantpagina's (e-mail-login): geen boeking.
        if (data.actie) {
          const v = await visitEvent(env, data);
          if (v) await sendTelegram(env, v);
          return json({ ok: true }, 200, cors);
        }
        event = fromForm(data);
      } else if (url.pathname === "/webhook/calcom") {
        if (!checkSecret(url, env)) return json({ error: "Unauthorized" }, 401, cors);
        event = fromCalcom(await request.json());
      } else if (url.pathname === "/webhook/calendly") {
        if (!checkSecret(url, env)) return json({ error: "Unauthorized" }, 401, cors);
        event = fromCalendly(await request.json());
      } else {
        return json({ error: "Not found" }, 404, cors);
      }

      event.receivedAt = new Date().toISOString();
      event.id = crypto.randomUUID();

      await Promise.all([sendTelegram(env, event), saveToR2(env, event)]);
      return json({ ok: true, id: event.id }, 200, cors);
    } catch (err) {
      console.error(err);
      return json({ error: "Er ging iets mis" }, 500, cors);
    }
  },
};

// ---------- Bronnen omzetten naar één formaat ----------

function fromForm(d) {
  const type = LABELS[d.type] ? d.type : "booking";
  const known = ["type","source","name","naam","email","phone","telefoon","date","datum","time","tijd","service","dienst","message","bericht","_gotcha","website_url"];
  const rest = Object.fromEntries(Object.entries(d).filter(([k, v]) => !known.includes(k) && v !== ""));
  return {
    type,
    source: d.source || "website",
    name: d.name || d.naam,
    email: d.email,
    phone: d.phone || d.telefoon,
    date: d.date || d.datum,
    time: d.time || d.tijd,
    service: d.service || d.dienst,
    message: d.message || d.bericht,
    extra: rest,
  };
}

// Inloggen op een portfoliopagina = bezoek. Andere acties ("pakket" aangeklikt, "boeking") negeren we:
// een echte boeking komt al als aparte melding binnen via het boekingsformulier zelf.
// Dezelfde persoon op dezelfde pagina meldt maximaal één keer per 30 minuten (herladen = geen nieuwe melding).
const VISIT_QUIET_MS = 30 * 60 * 1000;
async function visitEvent(env, d) {
  if (d.actie !== "bezoek") return null;
  const email = String(d.email || "").trim().toLowerCase().slice(0, 160);
  const page = String(d.groep || d.pagina || "").slice(0, 80);
  if (env.BOOKINGS && email) {
    const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(email + "|" + (d.pagina || "")));
    const key = "visits/seen/" + [...new Uint8Array(h)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
    const prev = await env.BOOKINGS.head(key).catch(() => null);
    const at = prev && Date.parse((prev.customMetadata || {}).at || "");
    if (at && Date.now() - at < VISIT_QUIET_MS) return null;
    await env.BOOKINGS.put(key, "", { customMetadata: { at: new Date().toISOString() } }).catch(() => {});
  }
  return {
    type: "visit",
    source: d.source || "website",
    name: d.naam || d.name,
    email,
    extra: { Pagina: page, Bezoek: d.detail === "nieuw" ? "Nieuwe bezoeker (net ingelogd)" : d.detail === "terug" ? "Terugkerende bezoeker" : String(d.detail || "").slice(0, 80) },
  };
}

function fromCalcom(body) {
  const p = body.payload || {};
  const attendee = (p.attendees || [])[0] || {};
  const map = { BOOKING_CREATED: "booking", BOOKING_CANCELLED: "cancel", BOOKING_RESCHEDULED: "reschedule" };
  return {
    type: map[body.triggerEvent] || "booking",
    source: "Cal.com",
    name: attendee.name,
    email: attendee.email,
    phone: p.responses?.attendeePhoneNumber?.value || attendee.phoneNumber,
    date: formatDate(p.startTime, attendee.timeZone),
    service: p.title || p.type,
    message: p.description || p.additionalNotes,
    extra: { location: p.location },
  };
}

function fromCalendly(body) {
  const p = body.payload || {};
  const ev = p.scheduled_event || {};
  return {
    type: body.event === "invitee.canceled" ? "cancel" : "booking",
    source: "Calendly",
    name: p.name,
    email: p.email,
    phone: p.text_reminder_number,
    date: formatDate(ev.start_time, p.timezone),
    service: ev.name,
    message: (p.questions_and_answers || []).map((q) => `${q.question}: ${q.answer}`).join("\n"),
    extra: {},
  };
}

// ---------- Telegram ----------

export function renderEvent(e) {
  const lines = [`<b>${LABELS[e.type] || "🔔 Nieuwe melding"}</b>`, ""];
  const add = (label, v) => v && lines.push(`<b>${label}:</b> ${esc(v)}`);
  add("Naam", e.name);
  add("E-mail", e.email);
  add("Telefoon", e.phone);
  add("Dienst", e.service);
  add("Datum", [e.date, e.time].filter(Boolean).join(" "));
  for (const [k, v] of Object.entries(e.extra || {})) if (v) add(k, String(v).slice(0, 300));
  if (e.message) lines.push("", `<b>Bericht:</b>\n${esc(e.message)}`);
  lines.push("", `<i>Bron: ${esc(e.source)}</i>`);
  return lines.join("\n");
}

export async function sendTelegram(env, e, replyMarkup) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) throw new Error("Telegram secrets ontbreken");
  const body = {
    chat_id: env.TELEGRAM_CHAT_ID,
    text: renderEvent(e).slice(0, 4000),
    parse_mode: "HTML",
    disable_web_page_preview: true,
  };
  if (replyMarkup) body.reply_markup = replyMarkup;
  const res = await tg(env, "sendMessage", body);
  if (!res.ok) throw new Error(`Telegram fout: ${res.status} ${await res.text()}`);
  const j = await res.json().catch(() => ({}));
  return j.result || null;
}

export function tg(env, method, body) {
  return fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

// ---------- R2 opslag (optioneel) ----------

async function saveToR2(env, e) {
  if (!env.BOOKINGS) return; // geen R2 binding -> overslaan
  const day = e.receivedAt.slice(0, 10);
  await env.BOOKINGS.put(`${e.type}/${day}/${e.id}.json`, JSON.stringify(e, null, 2), {
    httpMetadata: { contentType: "application/json" },
  });
}

// ---------- Helpers ----------

async function readBody(request) {
  const ct = request.headers.get("content-type") || "";
  if (ct.includes("application/json")) return await request.json();
  return Object.fromEntries((await request.formData()).entries());
}

function originAllowed(request, env) {
  if (!env.ALLOWED_ORIGINS) return true;
  const origin = request.headers.get("origin");
  return !origin || env.ALLOWED_ORIGINS.split(",").map((s) => s.trim()).includes(origin);
}

function corsHeaders(request, env) {
  const origin = request.headers.get("origin") || "*";
  const allowed = !env.ALLOWED_ORIGINS || env.ALLOWED_ORIGINS.split(",").map((s) => s.trim()).includes(origin);
  return {
    "Access-Control-Allow-Origin": allowed ? origin : "null",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type",
    Vary: "Origin",
  };
}

function checkSecret(url, env) {
  return !env.WEBHOOK_SECRET || url.searchParams.get("key") === env.WEBHOOK_SECRET;
}

function formatDate(iso, tz) {
  if (!iso) return undefined;
  try {
    return new Date(iso).toLocaleString("nl-BE", { timeZone: tz || "Europe/Brussels", dateStyle: "full", timeStyle: "short" });
  } catch {
    return iso;
  }
}

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function json(obj, status, headers) {
  return new Response(JSON.stringify(obj), { status, headers: { ...headers, "content-type": "application/json" } });
}
