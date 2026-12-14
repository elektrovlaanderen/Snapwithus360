// Zoom-meetings automatisch aanmaken, verplaatsen en verwijderen (Server-to-Server OAuth-app).
// Nodig (secrets): ZOOM_ACCOUNT_ID, ZOOM_CLIENT_ID, ZOOM_CLIENT_SECRET
// Zonder deze secrets valt alles terug op de vaste ZOOM_LINK (of "link volgt nog").

const API = "https://api.zoom.us/v2";

export const zoomEnabled = (env) => !!(env.ZOOM_ACCOUNT_ID && env.ZOOM_CLIENT_ID && env.ZOOM_CLIENT_SECRET);

async function zoomToken(env) {
  const res = await fetch(
    `https://zoom.us/oauth/token?grant_type=account_credentials&account_id=${encodeURIComponent(env.ZOOM_ACCOUNT_ID)}`,
    { method: "POST", headers: { authorization: "Basic " + btoa(`${env.ZOOM_CLIENT_ID}:${env.ZOOM_CLIENT_SECRET}`) } }
  );
  const j = await res.json().catch(() => ({}));
  if (!j.access_token) throw new Error("Zoom token: " + (j.reason || j.error || res.status));
  return j.access_token;
}

async function zoomFetch(env, method, path, body) {
  const res = await fetch(API + path, {
    method,
    headers: { authorization: `Bearer ${await zoomToken(env)}`, "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return {};
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Zoom ${res.status}: ${j.message || ""}`.trim());
  return j;
}

const isoZ = (iso) => new Date(iso).toISOString().replace(/\.\d{3}Z$/, "Z");

// Nieuwe meeting voor een geaccepteerde call. Geeft { id, joinUrl, password } terug.
export async function createZoomMeeting(env, b) {
  const m = await zoomFetch(env, "POST", "/users/me/meetings", {
    topic: `SNAP360 × ${b.name}`.slice(0, 200),
    type: 2,
    start_time: isoZ(b.start),
    duration: b.minutes || 30,
    timezone: "UTC",
    agenda: [b.topic, b.note].filter(Boolean).join("\n").slice(0, 1900),
    settings: { join_before_host: true, jbh_time: 5, waiting_room: false, mute_upon_entry: false, approval_type: 2 },
  });
  return { id: String(m.id), joinUrl: m.join_url, password: m.password || "" };
}

export async function moveZoomMeeting(env, b) {
  await zoomFetch(env, "PATCH", `/meetings/${encodeURIComponent(b.zoomId)}`, {
    start_time: isoZ(b.start), duration: b.minutes || 30, timezone: "UTC",
  });
}

export async function deleteZoomMeeting(env, b) {
  await zoomFetch(env, "DELETE", `/meetings/${encodeURIComponent(b.zoomId)}`);
}
