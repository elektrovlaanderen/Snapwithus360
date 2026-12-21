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

import { sendMail, decisionMail, customerMail, hostMail } from "./mail.js";
import { zoomEnabled, createZoomMeeting, moveZoomMeeting, deleteZoomMeeting } from "./zoom.js";
import { packageFor, formatPrice } from "./packages.js";

const SLOT_PREFIX = "calls/slot/";

export function callConfig(env, region = "be", kind = "call", minutes) {
  // Regio "us" heeft eigen uren in Amerikaanse tijd (CALL_US_* / SHOOT_US_*).
  const us = region === "us";
  const shoot = kind === "shoot";
  const P = shoot ? "SHOOT" : "CALL";
  const v = (name, def) => (us && env[`${P}_US_${name}`]) || env[`${P}_${name}`] || def;
  const callMin = parseInt(v("MINUTES", "30"), 10);
  return {
    kind: shoot ? "shoot" : "call",
    region: us ? "us" : "be",
    tz: us ? env.CALL_US_TZ || "America/Los_Angeles" : env.CALL_TZ || "Europe/Brussels",
    days: parseInt(v("DAYS", shoot ? "21" : "14"), 10),
    weekdays: v("WEEKDAYS", shoot ? "1,2,3,4,5,6" : "1,2,3,4,5").split(",").map((n) => parseInt(n, 10)),
    start: (us && env[`${P}_US_START`]) || (!us && env[`${P}_START`]) || (shoot ? "09:00" : us ? "09:00" : "10:00"),
    end: (us && env[`${P}_US_END`]) || (!us && env[`${P}_END`]) || (shoot ? "18:00" : "17:00"),
    minutes: shoot ? minutes || 60 : minutes || callMin,
    step: shoot ? 30 : callMin,
    buffer: shoot ? parseInt(v("BUFFER_MIN", "30"), 10) : 0,
    noticeH: parseFloat(v("NOTICE_H", shoot ? "24" : "12")),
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
    for (let t = toMin(cfg.start); t + cfg.minutes <= toMin(cfg.end); t += cfg.step || cfg.minutes) {
      const start = zonedToUtc(ymd, fromMin(t), cfg.tz);
      if (start.getTime() >= earliest) out.push(start.toISOString());
    }
  }
  return [...new Set(out)];
}

// Alle bezette blokken in de agenda: [start, einde incl. reistijd). Calls en shoots samen.
async function busyBlocks(env, excludeKey) {
  const out = [];
  if (!env.BOOKINGS) return out;
  let cursor;
  do {
    const res = await env.BOOKINGS.list({ prefix: SLOT_PREFIX, cursor, include: ["customMetadata"] });
    for (const o of res.objects) {
      if (o.key === excludeKey) continue;
      const start = Date.parse(o.key.slice(SLOT_PREFIX.length).replace(/\.json$/, ""));
      if (isNaN(start)) continue;
      const m = o.customMetadata || {};
      const len = (parseInt(m.minutes || "30", 10) + parseInt(m.buffer || "0", 10)) * 60000;
      out.push([start, start + len]);
    }
    cursor = res.truncated ? res.cursor : undefined;
  } while (cursor);
  return out;
}

export async function freeSlots(env, cfg, excludeKey) {
  const busy = await busyBlocks(env, excludeKey);
  const len = (cfg.minutes + cfg.buffer) * 60000;
  return allSlots(cfg).filter((iso) => {
    const a = Date.parse(iso), b = a + len;
    return !busy.some(([s, e]) => a < e && b > s);
  });
}

// Boeking opslaan met duur/reistijd als metadata (nodig voor de overlap-controle).
export async function putSlot(env, b) {
  await env.BOOKINGS.put(`${SLOT_PREFIX}${b.start}.json`, JSON.stringify(b, null, 2), {
    httpMetadata: { contentType: "application/json" },
    customMetadata: { minutes: String(b.minutes || 30), buffer: String(b.buffer || 0), kind: b.kind || "call" },
  });
}

export async function handleSlots(env, region, opts = {}) {
  let minutes = opts.minutes;
  if (opts.kind === "shoot" && opts.packageId) {
    const pkg = packageFor(opts.packageId, region);
    if (!pkg) return { error: "package" };
    minutes = pkg.minutes;
  }
  const cfg = callConfig(env, region, opts.kind, minutes);
  const slots = await freeSlots(env, cfg, opts.excludeKey);
  return { region: cfg.region, kind: cfg.kind, tz: cfg.tz, minutes: cfg.minutes, slots };
}

// Valideert en reserveert. Geeft { error, status } of { booking } terug.
export async function handleBook(env, body) {
  const kind = body.kind === "shoot" ? "shoot" : "call";
  const region = body.region === "us" ? "us" : "be";
  let pkg = null;
  if (kind === "shoot") {
    pkg = packageFor(String(body.package || ""), region);
    if (!pkg) return { status: 400, error: "package" };
  }
  const cfg = callConfig(env, region, kind, pkg ? pkg.minutes : undefined);
  const start = String(body.start || "");
  const name = String(body.name || "").trim().slice(0, 120);
  const email = String(body.email || "").trim().slice(0, 160);
  const address = String(body.address || "").trim().slice(0, 200);
  if (body._gotcha) return { spam: true };
  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { status: 400, error: "invalid" };
  if (kind === "shoot" && address.length < 5) return { status: 400, error: "address" };
  const via = kind === "call" && body.via === "zoom" ? "zoom" : "phone";
  const phone = String(body.phone || "").trim().slice(0, 40);
  if (kind === "call" && via === "phone" && phone.replace(/\D/g, "").length < 7) return { status: 400, error: "phone" };
  if (!env.BOOKINGS) return { status: 500, error: "no_storage" };
  if (!(await freeSlots(env, cfg)).includes(start)) return { status: 409, error: "unavailable" };
  if (await env.BOOKINGS.head(`${SLOT_PREFIX}${start}.json`)) return { status: 409, error: "taken" };

  const booking = {
    id: crypto.randomUUID(),
    kind,
    start,
    minutes: cfg.minutes,
    buffer: cfg.buffer,
    name,
    email,
    phone,
    ...(kind === "call" ? { via } : {}),
    topic: kind === "shoot" ? pkg.label : String(body.topic || "").trim().slice(0, 80),
    note: String(body.note || "").trim().slice(0, 1500),
    visitorTz: String(body.tz || "").slice(0, 60),
    lang: body.lang === "en" ? "en" : "nl",
    region: cfg.region,
    bookedAt: new Date().toISOString(),
  };
  if (kind === "shoot") {
    booking.package = { id: pkg.id, category: pkg.category, label: pkg.label, price: pkg.price, currency: pkg.currency, priceNote: pkg.priceNote, priceText: pkg.priceText, priceFrom: pkg.priceFrom };
    // Extra vragen per pakket (sport)
    const clip = (v, n) => String(v || "").trim().slice(0, n);
    if (pkg.fields.includes("sport")) booking.sport = clip(body.sport, 60);
    if (pkg.fields.includes("purpose")) booking.purpose = clip(body.purpose, 60);
    if (pkg.fields.includes("club")) booking.club = clip(body.club, 100);
    if (pkg.fields.includes("participants")) booking.participants = Math.max(0, Math.min(1000, parseInt(body.participants, 10) || 0)) || undefined;
    if (pkg.fields.includes("payer")) booking.payer = body.payer === "parents" ? "parents" : "club";
    booking.address = address;
    booking.propertyType = String(body.propertyType || "").trim().slice(0, 80);
    booking.payment = { status: "open" }; // betaling volgt later
  }
  await putSlot(env, booking);
  return { booking, cfg };
}

export function formatIn(iso, tz, locale = "nl-BE") {
  return new Date(iso).toLocaleString(locale, { timeZone: tz, weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
}

// ---------- Telegram: Accepteren / Weigeren ----------

// Jouw eigen tijdzone (waar jij bent). Telegram en het dashboard tonen afspraken eerst in deze tijd.
export const ownerTz = (env) => (env && env.OWNER_TZ) || "America/Los_Angeles";
export function tzLabel(tz) {
  return { "America/Los_Angeles": "Pacific", "Europe/Brussels": "België", "America/New_York": "Eastern", "America/Chicago": "Central", "America/Denver": "Mountain" }[tz] || String(tz).split("/").pop().replace(/_/g, " ");
}

export function bookingEvent(b, cfg, env) {
  const extra = {};
  const me = ownerTz(env);
  const shoot = b.kind === "shoot";
  if (shoot) {
    extra["Adres"] = b.address;
    if (b.propertyType) extra["Type pand"] = b.propertyType;
    if (b.club) extra["Club"] = b.club;
    if (b.sport) extra["Sport"] = b.sport;
    if (b.purpose) extra["Doel"] = b.purpose;
    if (b.participants) extra["Deelnemers"] = String(b.participants);
    if (b.payer) extra["Betaalt"] = b.payer === "parents" ? "De ouders (bestellen zelf)" : "De club";
    if (b.package) extra["Prijs"] = [formatPrice(b.package), b.package.priceNote].filter(Boolean).join(" · ");
  }
  if (!shoot) extra["Via"] = b.via === "zoom" ? "🎥 Zoom" : "📞 Telefoon (jij belt)";
  if (b.meetLink) extra["Zoom-link"] = b.meetLink;
  // Jouw tijd staat bovenaan (Datum); hier de andere tijdzones ter info.
  if (cfg.tz !== me) extra[`Tijd ${cfg.tz === "Europe/Brussels" ? "in België" : `(${tzLabel(cfg.tz)})`}`] = formatIn(b.start, cfg.tz);
  if (b.visitorTz && b.visitorTz !== me && b.visitorTz !== cfg.tz) extra["Tijd bij klant"] = `${formatIn(b.start, b.visitorTz)} (${tzLabel(b.visitorTz)})`;
  const page = shoot ? (cfg.region === "us" ? "us/book" : "boeken") : (cfg.region === "us" ? "us/call" : "call");
  return {
    type: shoot ? ({ sport: "sport", personal: "personal" }[b.package && b.package.category] || "shoot") : "call",
    source: `snapwithus360.com/${page}${cfg.region === "us" ? " (USA)" : ""}`,
    name: b.name,
    email: b.email,
    phone: b.phone,
    service: b.topic,
    date: `${formatIn(b.start, me)} · jouw tijd (${tzLabel(me)}) · ${durText(b.minutes)}${shoot ? " ter plaatse" : ""}`,
    message: b.note,
    extra,
  };
}

// 30 -> "30 min", 120 -> "2 u", 540 -> "hele dag (9 u)"
function durText(m) {
  m = m || 30;
  if (m >= 480) return `hele dag (${Math.round(m / 60)} u)`;
  if (m < 60) return `${m} min`;
  const h = m / 60;
  return `${Number.isInteger(h) ? h : h.toFixed(1).replace(".", ",")} u`;
}

const cfgFor = (env, b) => callConfig(env, b.region, b.kind, b.minutes);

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
  const tz = b.visitorTz || (b.region === "us" ? "America/Los_Angeles" : "Europe/Brussels");
  const en = b.lang === "en";
  const shoot = b.kind === "shoot";
  const when = formatIn(b.start, tz, en ? "en-US" : "nl-BE");
  const first = (b.name || "").split(" ")[0];
  const what = shoot ? (en ? "photo shoot" : "fotoshoot") : "call";
  const rebook = shoot
    ? (b.region === "us" ? "https://snapwithus360.com/us/book/" : "https://snapwithus360.com/boeken/")
    : (b.region === "us" ? "https://snapwithus360.com/us/call/" : "https://snapwithus360.com/call/");
  if (accepted) {
    return en
      ? `Hi ${first}, your ${what} with SNAP360 on ${when} is confirmed.${shoot && b.address ? ` See you at ${b.address}.` : ""} Talk soon! – Tom, SNAP360`
      : `Hoi ${first}, je ${what} met SNAP360 op ${when} is bevestigd.${shoot && b.address ? ` Tot dan op ${b.address}.` : " Tot dan!"} – Tom, SNAP360`;
  }
  return en
    ? `Hi ${first}, unfortunately ${when} doesn't work for us after all. Feel free to pick another time here: ${rebook} – Tom, SNAP360`
    : `Hoi ${first}, helaas past ${when} toch niet voor ons. Kies gerust een ander moment via ${rebook} – Tom, SNAP360`;
}

// Geheime sleutel voor de webhook, afgeleid van de bot-token (geen extra secret nodig).
export async function webhookSecret(env) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("snap360-webhook:" + env.TELEGRAM_BOT_TOKEN));
  return [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, "0")).join("").slice(0, 48);
}

// Beslissing uitvoeren (gedeeld door Telegram-knoppen en het admin-dashboard).
// Geeft { error } of { booking, accepted, mailLine } terug.
export async function decideBooking(env, start, accepted, { renderEvent, tg }, tgMessage) {
  const key = `${SLOT_PREFIX}${start}.json`;
  const obj = env.BOOKINGS && (await env.BOOKINGS.get(key));
  if (!obj) return { error: "not_found" };
  const b = await obj.json();
  if (b.status) return { error: "already", booking: b };

  const cfg = cfgFor(env, b);
  b.status = accepted ? "accepted" : "declined";
  b.decidedAt = new Date().toISOString();

  // Zoom gekozen: eerst de meeting aanmaken, zodat de link in de mail en de agenda staat
  const zoomLine = accepted && b.kind !== "shoot" && b.via === "zoom" ? await attachZoom(env, b) : "";

  let mailLine = "";
  if (b.email) {
    try {
      await sendMail(env, decisionMail(b, accepted));
      mailLine = `\n📧 ${accepted ? "Bevestigingsmail" : "Mail"} verstuurd naar ${b.email}`;
      b.mailSent = true;
    } catch (err) {
      console.error(err);
      b.mailError = String(err.message || err).slice(0, 200);
      mailLine = `\n⚠️ Mail niet verstuurd (${b.mailError.slice(0, 120).replace(/</g, "")})`;
    }
  }

  const hostLine = accepted && b.kind !== "shoot" ? await notifyHost(env, b, "accepted") : "";

  const json = JSON.stringify(b, null, 2);
  const meta = { httpMetadata: { contentType: "application/json" } };
  if (accepted) {
    await putSlot(env, b);
  } else {
    // Weigeren: uur vrijgeven, boeking archiveren
    await env.BOOKINGS.put(`calls/declined/${start}-${b.id}.json`, json, meta);
    await env.BOOKINGS.delete(key);
  }

  // Telegram-bericht bijwerken (vanaf de knop zelf, of via het opgeslagen bericht-id)
  const msg = tgMessage || (b.tgChat && b.tgMsg ? { chat: b.tgChat, id: b.tgMsg } : null);
  if (msg && tg) {
    const status = (accepted
      ? "✅ <b>Geaccepteerd</b>"
      : "❌ <b>Geweigerd</b> · het uur is weer vrij in je agenda") + zoomLine + mailLine + hostLine;
    const buttons = [];
    const wa = waNumber(b.phone);
    if (wa) {
      buttons.push([{
        text: accepted ? "💬 Ook via WhatsApp bevestigen" : "💬 Ook via WhatsApp laten weten",
        url: `https://wa.me/${wa}?text=${encodeURIComponent(clientMessage(b, accepted))}`,
      }]);
    }
    await tg(env, "editMessageText", {
      chat_id: msg.chat,
      message_id: msg.id,
      text: (renderEvent(bookingEvent(b, cfg, env)) + `\n\n${status}`).slice(0, 4000),
      parse_mode: "HTML",
      disable_web_page_preview: true,
      reply_markup: { inline_keyboard: buttons },
    }).catch(() => {});
  }
  return { booking: b, accepted, mailLine: zoomLine + mailLine + hostLine };
}

// Geaccepteerde call verplaatsen naar een nieuw vrij moment.
export async function rescheduleBooking(env, oldStart, newStart, { renderEvent, tg }) {
  const oldKey = `${SLOT_PREFIX}${oldStart}.json`;
  const obj = await env.BOOKINGS.get(oldKey);
  if (!obj) return { error: "not_found" };
  const b = await obj.json();
  if (b.status !== "accepted") return { error: "not_accepted" };
  if (newStart === oldStart) return { error: "same" };
  const cfg = cfgFor(env, b);
  if (!(await freeSlots(env, cfg, oldKey)).includes(newStart)) return { error: "unavailable" };
  const newKey = `${SLOT_PREFIX}${newStart}.json`;
  if (await env.BOOKINGS.head(newKey)) return { error: "taken" };

  b.previousStart = oldStart;
  b.start = newStart;
  b.sequence = (b.sequence || 0) + 1;
  b.rescheduledAt = new Date().toISOString();
  delete b.mailError;

  let zoomLine = "";
  if (b.zoomId) {
    try { await moveZoomMeeting(env, b); zoomLine = "\n🎥 Zoom-meeting verplaatst (zelfde link)"; }
    catch (err) { zoomLine = `\n⚠️ Zoom-meeting niet verplaatst (${esc(String(err.message || err).slice(0, 120))}), pas hem zelf aan in Zoom`; }
  }

  let mailLine = "";
  if (b.email) {
    try {
      await sendMail(env, customerMail(b, "rescheduled"));
      mailLine = `\n📧 Mail met nieuw moment verstuurd naar ${b.email}`;
    } catch (err) {
      console.error(JSON.stringify({ action: "reschedule", mailError: String(err.message || err) }));
      b.mailError = String(err.message || err).slice(0, 200);
      mailLine = `\n⚠️ Mail niet verstuurd (${b.mailError.slice(0, 120).replace(/</g, "")})`;
    }
  }
  if (b.kind !== "shoot") mailLine += zoomLine + (await notifyHost(env, b, "rescheduled"));
  await putSlot(env, b);
  await env.BOOKINGS.delete(oldKey);

  if (tg) {
    const me = ownerTz(env);
    const note = `🔁 <b>Verplaatst</b> van ${formatIn(oldStart, me)} naar ${formatIn(newStart, me)} (jouw tijd, ${tzLabel(me)})` + mailLine;
    if (b.tgChat && b.tgMsg) {
      await tg(env, "editMessageText", {
        chat_id: b.tgChat, message_id: b.tgMsg,
        text: (renderEvent(bookingEvent(b, cfg, env)) + `\n\n✅ <b>Geaccepteerd</b>\n${note}`).slice(0, 4000),
        parse_mode: "HTML", disable_web_page_preview: true, reply_markup: { inline_keyboard: [] },
      }).catch(() => {});
    }
    await tg(env, "sendMessage", { chat_id: env.TELEGRAM_CHAT_ID, text: `${note}\n<b>${esc(b.name)}</b>`, parse_mode: "HTML" }).catch(() => {});
  }
  return { booking: b, mailLine };
}

// Geaccepteerde call annuleren: uur vrijgeven, klant mailen.
export async function cancelBooking(env, start, { renderEvent, tg }) {
  const key = `${SLOT_PREFIX}${start}.json`;
  const obj = await env.BOOKINGS.get(key);
  if (!obj) return { error: "not_found" };
  const b = await obj.json();
  const cfg = cfgFor(env, b);
  b.status = "cancelled";
  b.cancelledAt = new Date().toISOString();

  let zoomLine = "";
  if (b.zoomId) {
    try { await deleteZoomMeeting(env, b); zoomLine = "\n🎥 Zoom-meeting verwijderd"; }
    catch (err) { zoomLine = `\n⚠️ Zoom-meeting niet verwijderd (${esc(String(err.message || err).slice(0, 120))})`; }
  }

  let mailLine = "";
  if (b.email) {
    try {
      await sendMail(env, customerMail(b, "cancelled"));
      mailLine = `\n📧 Annuleringsmail verstuurd naar ${b.email}`;
    } catch (err) {
      console.error(JSON.stringify({ action: "cancel", mailError: String(err.message || err) }));
      b.mailError = String(err.message || err).slice(0, 200);
      mailLine = `\n⚠️ Mail niet verstuurd (${b.mailError.slice(0, 120).replace(/</g, "")})`;
    }
  }
  if (b.kind !== "shoot") mailLine += zoomLine + (await notifyHost(env, b, "cancelled"));
  await env.BOOKINGS.put(`calls/declined/${start}-${b.id}.json`, JSON.stringify(b, null, 2), { httpMetadata: { contentType: "application/json" } });
  await env.BOOKINGS.delete(key);

  if (tg && b.tgChat && b.tgMsg) {
    await tg(env, "editMessageText", {
      chat_id: b.tgChat, message_id: b.tgMsg,
      text: (renderEvent(bookingEvent(b, cfg, env)) + `\n\n🚫 <b>Geannuleerd</b> · het uur is weer vrij` + mailLine).slice(0, 4000),
      parse_mode: "HTML", disable_web_page_preview: true, reply_markup: { inline_keyboard: [] },
    }).catch(() => {});
  }
  return { booking: b, mailLine };
}

const esc = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function whatsappLink(b, accepted) {
  const wa = waNumber(b.phone);
  return wa ? `https://wa.me/${wa}?text=${encodeURIComponent(clientMessage(b, accepted))}` : null;
}

export async function handleTelegramWebhook(request, env, helpers) {
  const { tg } = helpers;
  const ok = () => new Response("ok");
  if (request.headers.get("x-telegram-bot-api-secret-token") !== (await webhookSecret(env))) {
    return new Response("forbidden", { status: 403 });
  }
  const update = await request.json().catch(() => ({}));

  // Bot toegevoegd aan een groep: laat de groep-ID weten (om meldingen naar die groep te sturen).
  const mcm = update.my_chat_member;
  if (mcm && mcm.chat && /group/.test(mcm.chat.type) && ["member", "administrator"].includes(mcm.new_chat_member && mcm.new_chat_member.status)) {
    const id = String(mcm.chat.id), title = esc(mcm.chat.title || "groep");
    const active = id === String(env.TELEGRAM_CHAT_ID);
    await tg(env, "sendMessage", { chat_id: id, parse_mode: "HTML",
      text: active ? "✅ Meldingen komen in deze groep binnen." : `👋 Hallo! Groep-ID: <code>${id}</code>\nZodra deze ID ingesteld is, komen alle SNAP360-meldingen hier binnen.` }).catch(() => {});
    if (!active) await tg(env, "sendMessage", { chat_id: env.TELEGRAM_CHAT_ID, parse_mode: "HTML",
      text: `ℹ️ De bot is toegevoegd aan groep <b>${title}</b>\nGroep-ID: <code>${id}</code>` }).catch(() => {});
    return ok();
  }

  const cq = update.callback_query;
  if (!cq || !cq.data || !cq.message) return ok();

  // Alleen jij (jouw chat) mag beslissen
  if (String(cq.message.chat.id) !== String(env.TELEGRAM_CHAT_ID)) {
    await tg(env, "answerCallbackQuery", { callback_query_id: cq.id, text: "Niet toegestaan" });
    return ok();
  }

  const [action, start] = [cq.data.slice(0, 3), cq.data.slice(4)];
  const res = await decideBooking(env, start, action === "acc", helpers, { chat: cq.message.chat.id, id: cq.message.message_id });
  if (res.error === "not_found") {
    await tg(env, "answerCallbackQuery", { callback_query_id: cq.id, text: "Deze afspraak bestaat niet meer." });
    await tg(env, "editMessageReplyMarkup", { chat_id: cq.message.chat.id, message_id: cq.message.message_id, reply_markup: { inline_keyboard: [] } });
  } else if (res.error === "already") {
    await tg(env, "answerCallbackQuery", { callback_query_id: cq.id, text: "Al verwerkt." });
  } else {
    await tg(env, "answerCallbackQuery", { callback_query_id: cq.id, text: res.accepted ? "Geaccepteerd" : "Geweigerd, moment vrijgegeven" });
  }
  return ok();
}

// Telegram-bericht-id bij de boeking bewaren, zodat het dashboard het later kan bijwerken.
export async function rememberTelegramMessage(env, start, chat, id) {
  const key = `${SLOT_PREFIX}${start}.json`;
  const obj = await env.BOOKINGS.get(key);
  if (!obj) return;
  const b = await obj.json();
  b.tgChat = chat; b.tgMsg = id;
  await putSlot(env, b);
}

export { SLOT_PREFIX };

// ---------- Agenda-bestand (.ics) voor Apple Agenda / Outlook ----------

export function buildIcs(b, cancel = false, host = false) {
  const z = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const s = new Date(b.start), e = new Date(s.getTime() + (b.minutes || 30) * 60000);
  const en = b.lang === "en";
  const shoot = b.kind === "shoot";
  const pk = b.package ? ` – ${b.package.label}` : "";
  const title = host
    ? `${b.via === "zoom" ? "Zoom" : "Bellen"}: ${b.name}${b.topic ? ` (${b.topic})` : ""}`
    : shoot ? (en ? `Photo shoot SNAP360${pk}` : `Fotoshoot SNAP360${pk}`) : en ? "Call with SNAP360" : "Call met SNAP360";
  const icsEsc = (t) => String(t).replace(/\\/g, "\\\\").replace(/[,;]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SNAP360//Call//NL", "CALSCALE:GREGORIAN", cancel ? "METHOD:CANCEL" : "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${b.id}${host ? "-host" : ""}@snapwithus360.com`,
    `SEQUENCE:${(b.sequence || 0) + (cancel ? 1 : 0)}`,
    cancel ? "STATUS:CANCELLED" : "STATUS:CONFIRMED",
    `DTSTAMP:${z(new Date())}`, `DTSTART:${z(s)}`, `DTEND:${z(e)}`,
    `SUMMARY:${icsEsc(title)}`,
    ...(shoot && b.address ? [`LOCATION:${icsEsc(b.address)}`] : b.meetLink ? [`LOCATION:${icsEsc(b.meetLink)}`, `URL:${b.meetLink}`] : []),
    `DESCRIPTION:${icsEsc(host ? hostDescription(b) : (b.meetLink ? `Zoom: ${b.meetLink}\n` : b.via === "phone" && !shoot && b.phone ? (en ? `We'll call you at ${b.phone}\n` : `We bellen je op ${b.phone}\n`) : "") + "snapwithus360.com · België +32 476 61 10 99 · USA +1 (702) 881-0971")}`,
    "ORGANIZER;CN=SNAP360:mailto:info@snap360us.com",
    ...(cancel ? [] : ["BEGIN:VALARM", shoot ? "TRIGGER:-PT2H" : "TRIGGER:-PT15M", "ACTION:DISPLAY", `DESCRIPTION:${icsEsc(title)}`, "END:VALARM"]),
    "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n");
}

function hostDescription(b) {
  return [
    b.meetLink && `Zoom: ${b.meetLink}`,
    b.zoomPassword && `Wachtwoord: ${b.zoomPassword}`,
    b.via === "phone" && b.phone && `Bellen naar: ${b.phone}`,
    `${b.name} · ${b.email}${b.phone && b.via === "zoom" ? ` · ${b.phone}` : ""}`,
    b.topic, b.note,
  ].filter(Boolean).join("\n");
}

// Zoom-meeting voor een geaccepteerde call. Zet b.meetLink en geeft een regel voor Telegram terug.
async function attachZoom(env, b) {
  if (b.meetLink) return "";
  if (zoomEnabled(env)) {
    try {
      const m = await createZoomMeeting(env, b);
      b.zoomId = m.id; b.meetLink = m.joinUrl; b.zoomPassword = m.password;
      return "\n🎥 Zoom-meeting aangemaakt";
    } catch (err) {
      console.error(JSON.stringify({ action: "zoom", error: String(err.message || err) }));
      if (env.ZOOM_LINK) b.meetLink = env.ZOOM_LINK;
      return `\n⚠️ Zoom-meeting niet aangemaakt (${esc(String(err.message || err).slice(0, 120))})` +
        (b.meetLink ? ", vaste Zoom-link gebruikt" : ", stuur zelf een link");
    }
  }
  if (env.ZOOM_LINK) { b.meetLink = env.ZOOM_LINK; return ""; }
  return "\n⚠️ Zoom is niet gekoppeld: stuur zelf een link";
}

// Kopie naar jezelf (met agenda-uitnodiging), zodat de call + Zoom-link ook in jouw agenda staat.
async function notifyHost(env, b, kind) {
  const to = env.OWNER_EMAIL;
  if (!to) return "";
  try {
    await sendMail(env, hostMail(b, kind, to, callConfig(env, b.region, b.kind, b.minutes).tz));
    return `\n📅 Agenda-uitnodiging naar ${esc(to)}`;
  } catch (err) {
    console.error(JSON.stringify({ action: "hostMail", error: String(err.message || err) }));
    return "\n⚠️ Agenda-uitnodiging voor jezelf niet verstuurd";
  }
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
