// Releases (talent / location) en spec agreements die op de iPad ondertekend worden via /shotlist/release.html.
// De pagina maakt de pdf; hier bewaren we hem in R2 en mailen we een kopie.
//
//   POST /release        { project, type, name, email, signedAt, sendCopy, pdf (base64) } -> { ok, id, mailed }
//   GET  /release/count?project=<id>                                                         -> { count }
//
// Ondertekende releases bevatten persoonsgegevens: ze zijn hier enkel te schrijven, niet te lezen.
// Bekijken en downloaden gebeurt in het admin-dashboard (achter Cloudflare Access).

import { sendMail } from "./mail.js";

const ID = /^[a-z0-9][a-z0-9-]{0,59}$/;
const TYPES = { talent: "Talent release", location: "Location release", agreement: "Spec agreement" };
const MAX_B64 = 6 * 1024 * 1024; // ~4,5 MB pdf

export async function handleRelease(request, env, url, { json, cors, originAllowed }) {
  const headers = { ...cors, "cache-control": "no-store" };
  if (!env.BOOKINGS) return json({ error: "no_storage" }, 500, headers);

  if (url.pathname === "/release/count" && request.method === "GET") {
    const project = url.searchParams.get("project") || "";
    if (!ID.test(project)) return json({ error: "bad_project" }, 400, headers);
    let count = 0, cursor;
    do {
      const res = await env.BOOKINGS.list({ prefix: `releases/${project}/`, cursor });
      count += res.objects.length;
      cursor = res.truncated ? res.cursor : undefined;
    } while (cursor);
    return json({ count }, 200, headers);
  }

  if (url.pathname !== "/release" || request.method !== "POST") return json({ error: "Not found" }, 404, headers);
  if (!originAllowed(request, env)) return json({ error: "Origin not allowed" }, 403, headers);

  let b;
  try { b = await request.json(); } catch { return json({ error: "bad_json" }, 400, headers); }
  const project = String(b.project || "");
  const type = TYPES[b.type] ? b.type : null;
  const name = clean(b.name, 120);
  const pdf = typeof b.pdf === "string" ? b.pdf.replace(/^data:application\/pdf;base64,/, "") : "";
  if (!ID.test(project) || !type || !name) return json({ error: "missing_fields" }, 400, headers);
  if (!pdf || pdf.length > MAX_B64 || !pdf.startsWith("JVBER")) return json({ error: "bad_pdf" }, 400, headers);

  const id = /^[A-Za-z0-9-]{8,40}$/.test(b.id || "") ? b.id : crypto.randomUUID();
  const signedAt = validIso(b.signedAt) || new Date().toISOString();
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email || "") ? String(b.email).slice(0, 160) : "";
  const key = `releases/${project}/${signedAt.slice(0, 10)}/${id}.pdf`;

  // Zelfde id opnieuw (wachtrij op de iPad die opnieuw verstuurt): niet dubbel bewaren of mailen.
  const existing = await env.BOOKINGS.head(key);
  if (existing) return json({ ok: true, id, duplicate: true }, 200, headers);

  const bytes = Uint8Array.from(atob(pdf), (c) => c.charCodeAt(0));
  await env.BOOKINGS.put(key, bytes, {
    httpMetadata: { contentType: "application/pdf" },
    customMetadata: { project, type, name, email, signedAt, projectTitle: clean(b.projectTitle, 120), role: clean(b.role, 120) },
  });

  const filename = fileName(type, name, signedAt);
  const mailed = [];
  const attachments = [{ filename, type: "application/pdf", b64: pdf }];
  const what = `${TYPES[type]} — ${name}`;
  const projectTitle = clean(b.projectTitle, 120) || project;
  if (env.GOOGLE_SA) {
    if (env.OWNER_EMAIL) {
      try {
        await sendMail(env, {
          to: env.OWNER_EMAIL,
          subject: `✍️ ${what} (${projectTitle})`,
          text: `${what} is ondertekend voor ${projectTitle} op ${signedAt}.\nDe pdf zit in de bijlage en staat ook in het dashboard onder Releases.`,
          html: `<p><b>${esc(what)}</b> is ondertekend voor <b>${esc(projectTitle)}</b>.</p><p>De pdf zit in de bijlage en staat ook in het dashboard onder Releases.</p>`,
          attachments,
        });
        mailed.push("owner");
      } catch (e) { console.error("release mail owner", e.message); }
    }
    if (b.sendCopy && email) {
      try {
        await mailSigner(env, { to: email, name, type, projectTitle, attachments });
        mailed.push("signer");
      } catch (e) { console.error("release mail signer", e.message); }
    }
  }
  return json({ ok: true, id, mailed }, 200, headers);
}

async function mailSigner(env, { to, name, type, projectTitle, attachments }) {
  await sendMail(env, {
    to,
    subject: `Your signed ${TYPES[type].toLowerCase()} — ${projectTitle}`,
    text: `Hi ${name},\n\nThank you! Attached is a copy of the ${TYPES[type].toLowerCase()} you signed for ${projectTitle}.\n\nSNAP360\nsnapwithus360.com`,
    html: `<p>Hi ${esc(name)},</p><p>Thank you! Attached is a copy of the ${esc(TYPES[type].toLowerCase())} you signed for ${esc(projectTitle)}.</p><p>SNAP360<br><a href="https://snapwithus360.com">snapwithus360.com</a></p>`,
    attachments,
  });
}

// Dashboard: e-mailadres van een ondertekende release aanpassen (typfout) en de kopie opnieuw sturen.
// De pdf zelf blijft ongewijzigd (die is ondertekend); enkel het adres in de gegevens wordt aangepast.
export const RELEASE_KEY = /^releases\/[a-z0-9-]+\/\d{4}-\d{2}-\d{2}\/[A-Za-z0-9-]+\.pdf$/;
export async function resendRelease(env, key, email, send = true) {
  email = String(email || "").trim().slice(0, 160);
  if (!RELEASE_KEY.test(key)) return { error: "invalid" };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "bad_email" };
  const obj = await env.BOOKINGS.get(key);
  if (!obj) return { error: "not_found" };
  const m = { ...(obj.customMetadata || {}) };
  const bytes = new Uint8Array(await obj.arrayBuffer());
  const old = m.email || "";
  m.email = email;
  if (old && old !== email) m.emailWas = old.slice(0, 160);
  m.emailChangedAt = new Date().toISOString();
  await env.BOOKINGS.put(key, bytes, { httpMetadata: { contentType: "application/pdf" }, customMetadata: m });
  if (!send) return { ok: true, mailed: false };
  if (!env.GOOGLE_SA) return { ok: true, mailed: false, mailError: "no_mail" };
  const type = TYPES[m.type] ? m.type : "talent";
  let b64 = "";
  for (let i = 0; i < bytes.length; i += 0x8000) b64 += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  b64 = btoa(b64);
  try {
    await mailSigner(env, {
      to: email, name: m.name || "there", type, projectTitle: m.projectTitle || m.project || "",
      attachments: [{ filename: fileName(type, m.name || "release", m.signedAt || key.split("/")[2]), type: "application/pdf", b64 }],
    });
    console.log("release resend ok", key);
    return { ok: true, mailed: true };
  } catch (e) {
    console.error("release resend", e.message);
    return { ok: true, mailed: false, mailError: String(e.message || e).slice(0, 200) };
  }
}

export function fileName(type, name, signedAt) {
  const slug = String(name).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "release";
  const pre = { location: "Location-release", agreement: "Spec-agreement" }[type] || "Talent-release";
  return `${pre}-${slug}-${String(signedAt).slice(0, 10)}.pdf`;
}

function clean(s, n) { return String(s || "").replace(/[\r\n\t]+/g, " ").trim().slice(0, n); }
function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function validIso(s) {
  if (typeof s !== "string" || s.length > 40) return null;
  const t = Date.parse(s);
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
}
