// Agenda voor /call: beschikbare tijdsloten + boeken.
//
// Beschikbaarheid stel je in via [vars] in wrangler.toml (alles optioneel):
//   CALL_TZ         tijdzone van jouw agenda          (standaard Europe/Brussels)
//   CALL_DAYS       hoeveel dagen vooruit boekbaar     (standaard 14)
//   CALL_WEEKDAYS   welke dagen, 1=ma … 7=zo           (standaard 1,2,3,4,5)
//   CALL_START      eerste tijdslot                    (standaard 10:00)
//   CALL_END        einde van de dag                   (standaard 17:00)
//   CALL_MINUTES    duur van een call                  (standaard 30)
//   CALL_NOTICE_H   minimaal zoveel uur op voorhand    (standaard 12)
//   CALL_BLOCKED    vrije dagen, komma-gescheiden      (bv. 2026-12-25,2026-12-26)
//
// Geboekte slots worden bewaard in R2 als calls/slot/<UTC-start>.json,
// zodat niemand twee keer hetzelfde uur kan boeken.

import { sendMail, decisionMail } from "./mail.js";

const SLOT_PREFIX = "calls/slot/";

export function callConfig(env, region = "be") {
  // Regio "us" heeft eigen uren in Amerikaanse tijd (CALL_US_*), de rest valt terug op de algemene instellingen.
  const us = region === "us";
  const v = (name, def) => (us && env[`CALL_US_${name}`]) || env[`CALL_${name}`] || def;
  return {
    region: us ? "us" : "be",
    tz: us ? env.CALL_US_TZ || "America/Los_Angeles" : env.CALL_TZ || "Europe/Brussels",
    days: parseInt(v("DAYS", "14"), 10),
    weekdays: v("WEEKDAYS", "1,2,3,4,5").split(",").map((n) => parseInt(n, 10)),
    start: us ? env.CALL_US_START || "09:00" : env.CALL_START || "10:00",
    end: us ? env.CALL_US_END || "17:00" : env.CALL_END || "17:00",
    minutes: parseInt(v("MINUTES", "30"), 10),
    noticeH: parseFloat(v("NOTICE_H", "12")),
    blocked: v("BLOCKED", "").split(",").map((s) => s.trim()).filter(Boolean),
  };
}

// Offset (minuten) van een tijdzone op een bepaald moment.
function tzOffset(date, tz) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
    }).formatToParts(date).map((x) => [x.type, x.value])
  );
  const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  return (asUtc - date.getTime()) / 60000;
}

// "2026-12-15" + "10:30" in tijdzone tz -> Date (UTC)
function zonedToUtc(dateStr, timeStr, tz) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = timeStr.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  let off = tzOffset(new Date(guess), tz);
  let t = guess - off * 60000;
  const off2 = tzOffset(new Date(t), tz); // corrigeren rond zomer/wintertijd
  if (off2 !== off) t = guess - off2 * 60000;
  return new Date(t);
}

function localDateParts(date, tz) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", weekday: "short" })
      .formatToParts(date).map((x) => [x.type, x.value])
  );
  const wd = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }[p.weekday];
  return { ymd: `${p.year}-${p.month}-${p.day}`, wd };
}

const toMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const fromMin = (n) => `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;

export function allSlots(cfg, now = new Date()) {
  const out = [];
  const earliest = now.getTime() + cfg.noticeH * 3600000;
  for (let i = 0; i <= cfg.days; i++) {
    const { ymd, wd } = localDateParts(new Date(now.getTime() + i * 86400000), cfg.tz);
    if (!cfg.weekdays.includes(wd) || cfg.blocked.includes(ymd)) continue;
    for (let t = toMin(cfg.start); t + cfg.minutes <= toMin(cfg.end); t += cfg.minutes) {
      const start = zonedToUtc(ymd, fromMin(t), cfg.tz);
      if (start.getTime() >= earliest) out.push(start.toISOString());
    }
  }
  return [...new Set(out)];
}

async function bookedSet(env) {
  const set = new Set();
  if (!env.BOOKINGS) return set;
  let cursor;
  do {
    const res = await env.BOOKINGS.list({ prefix: SLOT_PREFIX, cursor });
    for (const o of res.objects) set.add(o.key.slice(SLOT_PREFIX.length).replace(/\.json$/, ""));
    cursor = res.truncated ? res.cursor : undefined;
  } while (cursor);
  return set;
}

export async function handleSlots(env, region) {
  const cfg = callConfig(env, region);
  const booked = await bookedSet(env);
  const slots = allSlots(cfg).filter((s) => !booked.has(s));
  return { region: cfg.region, tz: cfg.tz, minutes: cfg.minutes, slots };
}

// Valideert en reserveert. Geeft { error, status } of { booking } terug.
export async function handleBook(env, body) {
  const cfg = callConfig(env, body.region);
  const start = String(body.start || "");
  const name = String(body.name || "").trim().slice(0, 120);
  const email = String(body.email || "").trim().slice(0, 160);
  if (body._gotcha) return { spam: true };
  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { status: 400, error: "invalid" };
  if (!allSlots(cfg).includes(start)) return { status: 409, error: "unavailable" };
  if (!env.BOOKINGS) return { status: 500, error: "no_storage" };

  const key = `${SLOT_PREFIX}${start}.json`;
  if (await env.BOOKINGS.head(key)) return { status: 409, error: "taken" };

  const booking = {
    id: crypto.randomUUID(),
    start,
    minutes: cfg.minutes,
    name,
    email,
    phone: String(body.phone || "").trim().slice(0, 40),
    topic: String(body.topic || "").trim().slice(0, 80),
    note: String(body.note || "").trim().slice(0, 1500),
    visitorTz: String(body.tz || "").slice(0, 60),
    lang: body.lang === "en" ? "en" : "nl",
    region: cfg.region,
    bookedAt: new Date().toISOString(),
  };
  await env.BOOKINGS.put(key, JSON.stringify(booking, null, 2), { httpMetadata: { contentType: "application/json" } });
  return { booking, cfg };
}

export function formatIn(iso, tz, locale = "nl-BE") {
  return new Date(iso).toLocaleString(locale, { timeZone: tz, weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
}

// ---------- Telegram: Accepteren / Weigeren ----------

export function bookingEvent(b, cfg) {
  const extra = {};
  if (b.visitorTz && b.visitorTz !== cfg.tz) extra["Tijd bij klant"] = `${formatIn(b.start, b.visitorTz)} (${b.visitorTz})`;
  if (cfg.tz !== "Europe/Brussels") extra["Belgische tijd"] = formatIn(b.start, "Europe/Brussels");
  return {
    type: "call",
    source: cfg.region === "us" ? "snapwithus360.com/us/call (USA)" : "snapwithus360.com/call",
    name: b.name,
    email: b.email,
    phone: b.phone,
    service: b.topic,
    date: `${formatIn(b.start, cfg.tz)}${cfg.region === "us" ? " Pacific" : ""} (${b.minutes} min)`,
    message: b.note,
    extra,
  };
}

export function decisionButtons(b) {
  return {
    inline_keyboard: [[
      { text: "✅ Accepteren", callback_data: `acc:${b.start}` },
      { text: "❌ Weigeren", callback_data: `dec:${b.start}` },
    ]],
  };
}

// Telefoonnummer -> wa.me formaat (Belgische 0-nummers worden +32)
function waNumber(phone) {
  let d = String(phone || "").replace(/[^\d+]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  else if (d.startsWith("00")) d = d.slice(2);
  else if (d.startsWith("0")) d = "32" + d.slice(1);
  return d.length >= 8 ? d : null;
}

function clientMessage(b, accepted) {
  const tz = b.visitorTz || "Europe/Brussels";
  const en = b.lang === "en";
  const when = formatIn(b.start, tz, en ? "en-US" : "nl-BE");
  const first = (b.name || "").split(" ")[0];
  if (accepted) {
    return en
      ? `Hi ${first}, your call with SNAP360 on ${when} is confirmed. Talk soon! – Tom, SNAP360`
      : `Hoi ${first}, je call met SNAP360 op ${when} is bevestigd. Tot dan! – Tom, SNAP360`;
  }
  return en
    ? `Hi ${first}, unfortunately ${when} doesn't work for us after all. Feel free to pick another time here: ${b.region === "us" ? "https://snapwithus360.com/us/call/" : "https://snapwithus360.com/call/?lang=en"} – Tom, SNAP360`
    : `Hoi ${first}, helaas past ${when} toch niet voor ons. Kies gerust een ander moment via https://snapwithus360.com/call/ – Tom, SNAP360`;
}

// Geheime sleutel voor de webhook, afgeleid van de bot-token (geen extra secret nodig).
export async function webhookSecret(env) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("snap360-webhook:" + env.TELEGRAM_BOT_TOKEN));
  return [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, "0")).join("").slice(0, 48);
}

export async function handleTelegramWebhook(request, env, { renderEvent, tg }) {
  const ok = () => new Response("ok");
  if (request.headers.get("x-telegram-bot-api-secret-token") !== (await webhookSecret(env))) {
    return new Response("forbidden", { status: 403 });
  }
  const update = await request.json().catch(() => ({}));
  const cq = update.callback_query;
  if (!cq || !cq.data || !cq.message) return ok();

  // Alleen jij (jouw chat) mag beslissen
  if (String(cq.message.chat.id) !== String(env.TELEGRAM_CHAT_ID)) {
    await tg(env, "answerCallbackQuery", { callback_query_id: cq.id, text: "Niet toegestaan" });
    return ok();
  }

  const [action, start] = [cq.data.slice(0, 3), cq.data.slice(4)];
  const key = `${SLOT_PREFIX}${start}.json`;
  const obj = env.BOOKINGS && (await env.BOOKINGS.get(key));
  if (!obj) {
    await tg(env, "answerCallbackQuery", { callback_query_id: cq.id, text: "Deze afspraak bestaat niet meer." });
    await tg(env, "editMessageReplyMarkup", { chat_id: cq.message.chat.id, message_id: cq.message.message_id, reply_markup: { inline_keyboard: [] } });
    return ok();
  }
  const b = await obj.json();
  if (b.status) {
    await tg(env, "answerCallbackQuery", { callback_query_id: cq.id, text: "Al verwerkt." });
    return ok();
  }

  const cfg = callConfig(env, b.region);
  const accepted = action === "acc";
  b.status = accepted ? "accepted" : "declined";
  b.decidedAt = new Date().toISOString();

  if (accepted) {
    await env.BOOKINGS.put(key, JSON.stringify(b, null, 2), { httpMetadata: { contentType: "application/json" } });
  } else {
    // Weigeren: uur vrijgeven, boeking archiveren
    await env.BOOKINGS.put(`calls/declined/${start}-${b.id}.json`, JSON.stringify(b, null, 2), { httpMetadata: { contentType: "application/json" } });
    await env.BOOKINGS.delete(key);
  }

  let mailLine = "";
  if (b.email) {
    try {
      await sendMail(env, decisionMail(b, accepted));
      mailLine = `\n📧 ${accepted ? "Bevestigingsmail" : "Mail"} verstuurd naar ${b.email}`;
      b.mailSent = true;
    } catch (err) {
      console.error(err);
      mailLine = `\n⚠️ Mail niet verstuurd (${String(err.message || err).slice(0, 120).replace(/</g, "")})`;
    }
  }

  const status = (accepted
    ? "✅ <b>Geaccepteerd</b>"
    : "❌ <b>Geweigerd</b> · het uur is weer vrij in je agenda") + mailLine;
  const buttons = [];
  const wa = waNumber(b.phone);
  if (wa) {
    buttons.push([{
      text: accepted ? "💬 Ook via WhatsApp bevestigen" : "💬 Ook via WhatsApp laten weten",
      url: `https://wa.me/${wa}?text=${encodeURIComponent(clientMessage(b, accepted))}`,
    }]);
  }
  const mailNote = "";

  await tg(env, "editMessageText", {
    chat_id: cq.message.chat.id,
    message_id: cq.message.message_id,
    text: (renderEvent(bookingEvent(b, cfg)) + `\n\n${status}` + mailNote).slice(0, 4000),
    parse_mode: "HTML",
    disable_web_page_preview: true,
    reply_markup: { inline_keyboard: buttons },
  });
  await tg(env, "answerCallbackQuery", { callback_query_id: cq.id, text: accepted ? "Afspraak geaccepteerd" : "Afspraak geweigerd, uur vrijgegeven" });
  return ok();
}

// ---------- Agenda-bestand (.ics) voor Apple Agenda / Outlook ----------

export function buildIcs(b) {
  const z = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const s = new Date(b.start), e = new Date(s.getTime() + (b.minutes || 30) * 60000);
  const en = b.lang === "en";
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SNAP360//Call//NL", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${b.id}@snapwithus360.com`,
    `DTSTAMP:${z(new Date())}`, `DTSTART:${z(s)}`, `DTEND:${z(e)}`,
    `SUMMARY:${en ? "Call with SNAP360" : "Call met SNAP360"}`,
    "DESCRIPTION:snapwithus360.com · +32 476 61 10 99",
    "ORGANIZER;CN=SNAP360:mailto:info@snap360us.com",
    "BEGIN:VALARM", "TRIGGER:-PT15M", "ACTION:DISPLAY", `DESCRIPTION:${en ? "Call with SNAP360" : "Call met SNAP360"}`, "END:VALARM",
    "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n");
}

export function icsUrl(b) {
  return `https://notify.snap360us.com/call/ics?s=${encodeURIComponent(b.start)}&id=${encodeURIComponent(b.id)}`;
}

// GET /call/ics?s=<start>&id=<id> -> alleen voor geaccepteerde boekingen met juiste id
export async function handleIcs(env, url) {
  const start = url.searchParams.get("s") || "";
  const id = url.searchParams.get("id") || "";
  const obj = env.BOOKINGS && /^[0-9T:.\-Z]+$/.test(start) && (await env.BOOKINGS.get(`${SLOT_PREFIX}${start}.json`));
  if (!obj) return new Response("Niet gevonden", { status: 404 });
  const b = await obj.json();
  if (b.id !== id || b.status !== "accepted") return new Response("Niet gevonden", { status: 404 });
  return new Response(buildIcs(b), {
    headers: {
      "content-type": "text/calendar; charset=utf-8",
      "content-disposition": 'inline; filename="snap360-call.ics"',
      "cache-control": "no-store",
    },
  });
}
