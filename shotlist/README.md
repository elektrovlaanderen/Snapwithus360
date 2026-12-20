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

## Releases (iPad)

`release.html?p=<id>&type=talent|location` – de persoon vult zijn gegevens in, leest de release
en tekent met vinger of Apple Pencil. De pagina maakt zelf de pdf (jsPDF in `vendor/`, MIT) en
stuurt die naar de worker (`POST /release`). Die bewaart hem in R2 onder
`releases/<project>/<datum>/<id>.pdf` en mailt een kopie naar OWNER_EMAIL en, indien gevraagd,
naar de ondertekenaar. Zonder verbinding blijft de release op de iPad staan en wordt hij later
automatisch verstuurd. Bekijken/downloaden: admin-dashboard → tab Releases (achter Cloudflare
Access). De worker kan releases enkel opslaan, niet teruggeven.

De teksten (talent/location) staan in `release.html` (functie `paragraphs`). Laat ze nakijken
door een advocaat voor je ze breed gebruikt.

License agreement (betaalde shoots): zet `license` {deliverables, usage, adFee} in het project i.p.v. `spec`. Dan toont de releasepagina een License agreement: inbegrepen gebruik na betaling van de factuur, paid ads tegen een eenmalige license fee. Zonder `spec` of `license` is er geen agreement.

Templates: op de releasepagina maken "Blank template" en "All templates (one PDF)" niet-ondertekende
pdf's (met de projectgegevens al ingevuld) om vooraf naar de klant te sturen. Het tabblad Releases op
de projectpagina linkt ernaar.
