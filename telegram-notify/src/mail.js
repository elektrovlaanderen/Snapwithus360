// Mails versturen via Gmail API met een Google-serviceaccount (domain-wide delegation).
// Nodig:
//   secret GOOGLE_SA  -> de JSON-sleutel van het serviceaccount (zelfde als snap360-mailer)
//   var    MAIL_FROM  -> afzender, bv. info@snap360us.com (moet een mailbox in jouw Google Workspace zijn)

import { formatIn, buildIcs, icsUrl } from "./call.js";

const b64url = (buf) =>
  btoa(typeof buf === "string" ? buf : String.fromCharCode(...new Uint8Array(buf)))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

function utf8b64url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function accessToken(sa, subject) {
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64url(JSON.stringify({
    iss: sa.client_email, sub: subject, scope: "https://www.googleapis.com/auth/gmail.send",
    aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600,
  }));
  const pem = sa.private_key.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(`${header}.${claim}`));
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${header}.${claim}.${b64url(sig)}`,
  });
  const j = await res.json();
  if (!j.access_token) throw new Error("Google token: " + (j.error_description || j.error || res.status));
  return j.access_token;
}

const encWord = (s) => `=?UTF-8?B?${btoa(unescape(encodeURIComponent(s)))}?=`;

export async function sendMail(env, { to, subject, html, text, ics }) {
  if (!env.GOOGLE_SA) throw new Error("GOOGLE_SA ontbreekt");
  const sa = JSON.parse(env.GOOGLE_SA);
  const from = env.MAIL_FROM || "info@snap360us.com";
  const token = await accessToken(sa, from);
  const boundary = "b" + crypto.randomUUID().replace(/-/g, "");
  const mixed = "m" + crypto.randomUUID().replace(/-/g, "");
  const alt = [
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    "",
    `--${boundary}`, "Content-Type: text/plain; charset=UTF-8", "", text,
    `--${boundary}`, "Content-Type: text/html; charset=UTF-8", "", html,
    `--${boundary}--`,
  ];
  const head = [
    `From: ${encWord(env.MAIL_FROM_NAME || "SNAP360")} <${from}>`,
    `To: ${to}`,
    `Reply-To: ${from}`,
    `Subject: ${encWord(subject)}`,
    "MIME-Version: 1.0",
  ];
  const icsB64 = ics ? btoa(unescape(encodeURIComponent(ics))).replace(/.{1,76}/g, "$&\r\n").trim() : "";
  const mime = (ics
    ? [...head, `Content-Type: multipart/mixed; boundary="${mixed}"`, "",
       `--${mixed}`, ...alt,
       `--${mixed}`, 'Content-Type: text/calendar; charset=UTF-8; method=PUBLISH; name="snap360-call.ics"',
       'Content-Disposition: attachment; filename="snap360-call.ics"', "Content-Transfer-Encoding: base64", "", icsB64,
       `--${mixed}--`, ""]
    : [...head, ...alt, ""]).join("\r\n");
  const res = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({ raw: utf8b64url(mime) }),
  });
  if (!res.ok) {
    const body = (await res.text()).slice(0, 300);
    console.error(JSON.stringify({ mail: "failed", to, subject, status: res.status, body }));
    throw new Error(`Gmail ${res.status}: ${body.slice(0, 200)}`);
  }
  console.log(JSON.stringify({ mail: "sent", to, subject, withIcs: !!ics }));
}

// ---------- Bevestigings- en weigeringsmail (SNAP360-huisstijl) ----------

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function decisionMail(b, accepted) {
  return customerMail(b, accepted ? "accepted" : "declined");
}

// kind: accepted | declined | rescheduled | cancelled
export function customerMail(b, kind) {
  const en = b.lang === "en";
  const tz = b.visitorTz || (b.region === "us" ? "America/Los_Angeles" : "Europe/Brussels");
  const when = formatIn(b.start, tz, en ? "en-US" : "nl-BE");
  const was = b.previousStart ? formatIn(b.previousStart, tz, en ? "en-US" : "nl-BE") : "";
  const first = esc((b.name || "").split(" ")[0]);
  const z = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const s = new Date(b.start), e = new Date(s.getTime() + (b.minutes || 30) * 60000);
  const gcal = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(en ? "Call with SNAP360" : "Call met SNAP360")}&dates=${z(s)}/${z(e)}&details=${encodeURIComponent("snapwithus360.com · +32 476 61 10 99")}`;
  const rebook = b.region === "us" ? "https://snapwithus360.com/us/call/" : `https://snapwithus360.com/call/${en ? "?lang=en" : ""}`;
  const accepted = kind === "accepted" || kind === "rescheduled";

  const T = {
    en: {
      accepted: { subject: `Confirmed: your call with SNAP360 on ${when}`, h: "Your call is confirmed", p: `Hi ${first}, thanks for booking. We'll reach out at the time below.`, btn: "Add to Google Calendar", url: gcal, foot: "Need to change something? Just reply to this e-mail." },
      declined: { subject: "About your call with SNAP360", h: "Let's pick another time", p: `Hi ${first}, unfortunately the time below doesn't work for us after all. Sorry about that! Please choose another moment that suits you.`, btn: "Pick a new time", url: rebook, foot: "Questions? Just reply to this e-mail." },
      rescheduled: { subject: `New time: your call with SNAP360 on ${when}`, h: "Your call has moved", p: `Hi ${first}, we've moved your call${was ? ` (was ${esc(was)})` : ""} to the new time below. Your calendar invite has been updated too.`, btn: "Add to Google Calendar", url: gcal, foot: "Doesn't work for you? Just reply to this e-mail." },
      cancelled: { subject: "Your call with SNAP360 is cancelled", h: "Your call is cancelled", p: `Hi ${first}, unfortunately we had to cancel the call below. Sorry about that! Feel free to book a new time whenever it suits you.`, btn: "Book a new time", url: rebook, foot: "Questions? Just reply to this e-mail." },
    },
    nl: {
      accepted: { subject: `Bevestigd: je call met SNAP360 op ${when}`, h: "Je call is bevestigd", p: `Hoi ${first}, bedankt voor je boeking. We nemen contact met je op op het moment hieronder.`, btn: "Zet in Google Agenda", url: gcal, foot: "Iets veranderd? Antwoord gewoon op deze mail." },
      declined: { subject: "Over je call met SNAP360", h: "Laten we een ander moment kiezen", p: `Hoi ${first}, helaas past het moment hieronder toch niet voor ons. Sorry daarvoor! Kies gerust een ander moment dat jou past.`, btn: "Kies een nieuw moment", url: rebook, foot: "Vragen? Antwoord gewoon op deze mail." },
      rescheduled: { subject: `Nieuw moment: je call met SNAP360 op ${when}`, h: "Je call is verplaatst", p: `Hoi ${first}, we hebben je call${was ? ` (was ${esc(was)})` : ""} verplaatst naar het nieuwe moment hieronder. Je agenda-uitnodiging is ook aangepast.`, btn: "Zet in Google Agenda", url: gcal, foot: "Past het niet? Antwoord gewoon op deze mail." },
      cancelled: { subject: "Je call met SNAP360 is geannuleerd", h: "Je call is geannuleerd", p: `Hoi ${first}, helaas moeten we de call hieronder annuleren. Sorry daarvoor! Plan gerust een nieuw moment in wanneer het jou past.`, btn: "Plan een nieuw moment", url: rebook, foot: "Vragen? Antwoord gewoon op deze mail." },
    },
  };
  const L = T[en ? "en" : "nl"][kind];

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body style="margin:0;background:#000;padding:32px 12px;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center">
<table role="presentation" width="100%" style="max-width:560px;background:#0D0D0D;border:1px solid #1E1E1E;border-radius:3px" cellspacing="0" cellpadding="0">
<tr><td style="padding:28px 32px;border-bottom:1px solid #1E1E1E"><img src="https://snapwithus360.com/Assets/snap360-logo.png" alt="SNAP360" height="30" style="display:block;height:30px"></td></tr>
<tr><td style="padding:34px 32px 10px">
<div style="font-size:11px;font-weight:bold;letter-spacing:3px;text-transform:uppercase;color:#DD9A3E;margin-bottom:12px">SNAP360</div>
<div style="font-size:30px;line-height:1.1;font-weight:bold;color:#fff;text-transform:uppercase;letter-spacing:1px;margin-bottom:16px">${L.h}</div>
<div style="font-size:15px;line-height:1.6;color:rgba(255,255,255,.7)">${L.p}</div>
</td></tr>
<tr><td style="padding:20px 32px"><div style="border:1px solid rgba(221,154,62,.35);background:rgba(221,154,62,.07);border-radius:3px;padding:16px 18px;color:#DD9A3E;font-size:16px;font-weight:bold">${esc(when)}${accepted ? ` · ${b.minutes || 30} min` : ""}</div></td></tr>
<tr><td style="padding:8px 32px 30px"><a href="${L.url}" style="display:inline-block;background:#DD9A3E;color:#000;text-decoration:none;font-weight:bold;font-size:13px;letter-spacing:2px;text-transform:uppercase;padding:14px 26px;border-radius:3px;margin:0 8px 8px 0">${L.btn} →</a>${accepted ? `<a href="${icsUrl(b)}" style="display:inline-block;border:1px solid #3a3a3a;color:#fff;text-decoration:none;font-weight:bold;font-size:13px;letter-spacing:2px;text-transform:uppercase;padding:13px 22px;border-radius:3px;margin:0 0 8px">Apple / Outlook →</a>` : ""}</td></tr>
<tr><td style="padding:22px 32px;border-top:1px solid #1E1E1E;font-size:12px;line-height:1.6;color:rgba(255,255,255,.45)">${L.foot}<br>SNAPWITHUS360.com · +32 476 61 10 99</td></tr>
</table></td></tr></table></body></html>`;

  const text = `${L.h}\n\n${L.p.replace(/&amp;/g, "&")}\n\n${when}\n\n${L.btn}: ${L.url}${accepted ? `\nApple / Outlook: ${icsUrl(b)}` : ""}\n\n${L.foot}\nSNAPWITHUS360.com · +32 476 61 10 99`;
  const ics = accepted ? buildIcs(b) : kind === "cancelled" && b.mailSent ? buildIcs(b, true) : undefined;
  return { to: b.email, subject: L.subject, html, text, ics };
}
