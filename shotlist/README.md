# Shotlists

Interne pagina (noindex) op snapwithus360.com/shotlist.

- `index.html` – dashboard: kies een shoot
- `project.html?p=<id>` – het volledige plan van een shoot, in tabbladen (shots, schedule,
  interview, spots, …). Lijsten met `checks` zijn afvinkbaar.
- `projects.json` – lijst van shoots (id, title, subtitle, location, date)
- `projects/<id>.json` – het plan: `tabs[]` met `sections[]`. Een sectie kan `checks`,
  `text`, `bullets`, `numbered`, `note`, `schedule`, `beats` of `table` bevatten. Het
  tabblad met `"progress": true` telt als shotlist (voortgangsbalk + dashboard).
  Elk afvinkbaar item heeft een vaste `id` (bv. `bh-01`): verander die niet meer na de
  shoot, anders gaat het vinkje verloren. `schedule`-rijen: [start, eind (24u), label, wat, wie];
  de huidige rij licht op in de tijdzone `tz` op de dag `date`.

Wat aangevinkt is, bewaart de worker `telegram-notify` (notify.snap360us.com, route
`/shotlist/state`) in R2 onder `shotlists/<id>.json`. Zonder verbinding onthoudt de pagina
de vinkjes op het toestel en stuurt ze door zodra er weer netwerk is.

Nieuwe shoot: voeg `projects/<id>.json` toe en zet de shoot in `projects.json`.
Huisstijl: zwart, goud #DD9A3E, Bebas Neue + Outfit, logo uit /Assets/logo.
