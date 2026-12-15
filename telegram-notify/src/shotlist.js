// Shotlists: welke shots al gedraaid zijn, per project.
// De lijsten zelf staan als JSON op de website (/shotlist/projects/<id>.json);
// hier bewaren we enkel wat aangevinkt is, in R2 onder shotlists/<id>.json.
//
//   GET  /shotlist/state?project=<id>                -> { project, done: { itemId: isoTijd } }
//   GET  /shotlist/state?projects=<id>,<id>          -> { states: { <id>: { done } } }
//   POST /shotlist/state { project, item, done }     -> vinkje zetten of weghalen

const ID = /^[a-z0-9][a-z0-9-]{0,59}$/;

export async function handleShotlist(request, env, url, { json, cors, originAllowed }) {
  const headers = { ...cors, "cache-control": "no-store" };
  if (!env.BOOKINGS) return json({ error: "no_storage" }, 500, headers);

  if (request.method === "GET") {
    const many = url.searchParams.get("projects");
    if (many) {
      const ids = many.split(",").map((s) => s.trim()).filter((s) => ID.test(s)).slice(0, 50);
      const states = {};
      await Promise.all(ids.map(async (id) => { states[id] = { done: await readDone(env, id) }; }));
      return json({ states }, 200, headers);
    }
    const project = url.searchParams.get("project") || "";
    if (!ID.test(project)) return json({ error: "bad_project" }, 400, headers);
    return json({ project, done: await readDone(env, project) }, 200, headers);
  }

  if (request.method === "POST") {
    if (!originAllowed(request, env)) return json({ error: "Origin not allowed" }, 403, headers);
    let body;
    try { body = await request.json(); } catch { return json({ error: "bad_json" }, 400, headers); }
    const project = String(body.project || "");
    const changes = Array.isArray(body.changes) ? body.changes : [{ item: body.item, done: body.done, at: body.at }];
    if (!ID.test(project)) return json({ error: "bad_project" }, 400, headers);
    if (!changes.length || changes.length > 500) return json({ error: "bad_changes" }, 400, headers);

    const done = await readDone(env, project);
    for (const c of changes) {
      const item = String(c.item || "");
      if (!ID.test(item)) continue;
      if (c.done) done[item] = validIso(c.at) || new Date().toISOString();
      else delete done[item];
    }
    await env.BOOKINGS.put(key(project), JSON.stringify({ project, done, updated: new Date().toISOString() }), {
      httpMetadata: { contentType: "application/json" },
    });
    return json({ ok: true, project, done }, 200, headers);
  }

  return json({ error: "Method not allowed" }, 405, headers);
}

function key(project) {
  return `shotlists/${project}.json`;
}

async function readDone(env, project) {
  const obj = await env.BOOKINGS.get(key(project));
  if (!obj) return {};
  try { return (await obj.json()).done || {}; } catch { return {}; }
}

function validIso(s) {
  if (typeof s !== "string" || s.length > 40) return null;
  const t = Date.parse(s);
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
}
