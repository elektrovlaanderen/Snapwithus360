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

const SLOT_PREFIX = "calls/slot/";

export function callConfig(env) {
  return {
    tz: env.CALL_TZ || "Europe/Brussels",
    days: parseInt(env.CALL_DAYS || "14", 10),
    weekdays: (env.CALL_WEEKDAYS || "1,2,3,4,5").split(",").map((n) => parseInt(n, 10)),
    start: env.CALL_START || "10:00",
    end: env.CALL_END || "17:00",
    minutes: parseInt(env.CALL_MINUTES || "30", 10),
    noticeH: parseFloat(env.CALL_NOTICE_H || "12"),
    blocked: (env.CALL_BLOCKED || "").split(",").map((s) => s.trim()).filter(Boolean),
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

export async function handleSlots(env) {
  const cfg = callConfig(env);
  const booked = await bookedSet(env);
  const slots = allSlots(cfg).filter((s) => !booked.has(s));
  return { tz: cfg.tz, minutes: cfg.minutes, slots };
}

// Valideert en reserveert. Geeft { error, status } of { booking } terug.
export async function handleBook(env, body) {
  const cfg = callConfig(env);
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
    bookedAt: new Date().toISOString(),
  };
  await env.BOOKINGS.put(key, JSON.stringify(booking, null, 2), { httpMetadata: { contentType: "application/json" } });
  return { booking, cfg };
}

export function formatIn(iso, tz, locale = "nl-BE") {
  return new Date(iso).toLocaleString(locale, { timeZone: tz, weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
}
