# Shotlists

Interne pagina (noindex) op snapwithus360.com/shotlist.

- `index.html` – dashboard: kies een project
- `project.html?p=<id>` – de shotlist om af te vinken
- `projects.json` – lijst van projecten (id, title, subtitle, location, date, count)
- `projects/<id>.json` – de shots per project, in secties. Elk shot heeft een vaste `id`
  (bv. `bh-01`): verander die niet meer na de shoot, anders gaat het vinkje verloren.

Wat aangevinkt is, bewaart de worker `telegram-notify` (notify.snap360us.com, route
`/shotlist/state`) in R2 onder `shotlists/<id>.json`. Zonder verbinding onthoudt de pagina
de vinkjes op het toestel en stuurt ze door zodra er weer netwerk is.

Nieuw project: voeg `projects/<id>.json` toe en zet het project in `projects.json`
(`count` = aantal shots).
