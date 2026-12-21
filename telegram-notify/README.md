# Telegram-meldingen voor je website

Elke boeking, call-aanvraag of afspraak op je website → direct een bericht in Telegram.
Draait als Cloudflare Worker (gratis tier volstaat), bewaart alles in R2, en deployt automatisch via GitHub.

## 1. Bot maken bij BotFather (2 min)

1. Open Telegram, zoek **@BotFather**, stuur `/newbot`.
2. Kies een naam (bv. `Mijn Boekingen`) en een username die eindigt op `bot`.
3. Je krijgt een **token** zoals `7123456789:AAH...` → dat is `TELEGRAM_BOT_TOKEN`. Deel dit met niemand.
4. Open je nieuwe bot en stuur hem `/start` (anders mag hij jou geen berichten sturen).
5. Ga in je browser naar `https://api.telegram.org/bot<JOUW_TOKEN>/getUpdates`
   en zoek `"chat":{"id":123456789` → dat getal is `TELEGRAM_CHAT_ID`.
   - Wil je meldingen in een **groep**? Voeg de bot toe aan de groep: hij antwoordt meteen met de groep-ID
     (begint met `-`). Zet die als `TELEGRAM_CHAT_ID`. Iedereen in de groep kan dan accepteren/weigeren.
     Wordt de groep later een "supergroep" (bv. na admin-rechten), dan verandert de ID: bot opnieuw toevoegen.

## 2. R2-bucket aanmaken

Cloudflare dashboard → **R2** → *Create bucket* → naam `bookings`.
(Geen opslag nodig? Verwijder het `[[r2_buckets]]`-blok uit `wrangler.toml`.)

Zet in `wrangler.toml` bij `ALLOWED_ORIGINS` je eigen domein(en).

## 3. GitHub-secrets instellen

Staat in de repo Snapwithus360; de workflow staat in .github/workflows/deploy-telegram-notify.yml. Ga naar **Settings → Secrets and variables → Actions** en voeg toe:

| Secret | Waar vind je het |
|---|---|
| `CLOUDFLARE_API_TOKEN` | Cloudflare → My Profile → API Tokens → *Create Token* → template **Edit Cloudflare Workers** |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare dashboard, rechts op de Workers-pagina |
| `TELEGRAM_BOT_TOKEN` | stap 1.3 |
| `TELEGRAM_CHAT_ID` | stap 1.5 |
| `WEBHOOK_SECRET` | zelf verzinnen, lange random string (voor Cal.com/Calendly) |

Elke push naar `main` deployt de worker. Je URL wordt iets als
`https://notify.snap360us.com` (of koppel een eigen route zoals `api.jouwdomein.be`).

Test: `https://telegram-notify.<…>.workers.dev/health` → `{"ok":true}`

## 4. Koppelen aan je website

### a) Eigen formulieren (boeking, call, afspraak, contact)

Zet op elk formulier een verborgen `type`-veld: `booking`, `appointment`, `call` of `contact`.

```html
<form id="boekForm">
  <input type="hidden" name="type" value="booking">
  <input name="name" placeholder="Naam" required>
  <input name="email" type="email" placeholder="E-mail">
  <input name="phone" placeholder="Telefoon">
  <input name="service" placeholder="Dienst">
  <input name="date" type="date">
  <input name="time" type="time">
  <textarea name="message" placeholder="Bericht"></textarea>
  <!-- honeypot tegen spam: niet weghalen -->
  <input name="_gotcha" style="display:none" tabindex="-1" autocomplete="off">
  <button>Versturen</button>
</form>

<script>
const NOTIFY_URL = "https://notify.snap360us.com/notify";
document.querySelectorAll("form[id]").forEach(form => {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const res = await fetch(NOTIFY_URL, { method: "POST", body: new FormData(form) });
    alert(res.ok ? "Bedankt! We nemen snel contact op." : "Er ging iets mis, probeer opnieuw.");
    if (res.ok) form.reset();
  });
});
</script>
```

Werkt je formulier al met eigen code? Voeg dan gewoon één `fetch(NOTIFY_URL, …)` toe na het opslaan.

### b) Cal.com
Settings → Developer → Webhooks → *New*:
URL `https://notify.snap360us.com/webhook/calcom?key=<WEBHOOK_SECRET>`, triggers: Booking Created / Cancelled / Rescheduled.

### c) Calendly
Webhooks (vereist betaald plan) → URL `https://notify.snap360us.com/webhook/calendly?key=<WEBHOOK_SECRET>`,
events `invitee.created` en `invitee.canceled`.

## Lokaal testen

```bash
cp .dev.vars.example .dev.vars   # vul je echte waarden in
npm install && npm run dev
curl -X POST localhost:8787/notify -H 'content-type: application/json' -d '{"type":"call","name":"Test","phone":"0470123456"}'
```

## Opslag in R2
Elke melding komt in de bucket als `<type>/<datum>/<id>.json`, bv. `booking/2026-12-14/….json`.

## Calls accepteren/weigeren + bevestigingsmail
- Geboekte calls via /call en /us/call komen in Telegram met knoppen ✅ Accepteren / ❌ Weigeren.
- Bij een beslissing krijgt de klant een mail vanaf `MAIL_FROM` (info@snap360us.com) via de Gmail API.
- Nodig: GitHub-secret `GOOGLE_SA` = JSON-sleutel van serviceaccount `snap360-mailer@snap360-mailer.iam.gserviceaccount.com`
  met domain-wide delegation voor scope `https://www.googleapis.com/auth/gmail.send`.
- De deploy zet `GOOGLE_SA` als worker-secret en registreert de Telegram-webhook automatisch.
- GOOGLE_SA ingesteld op 2026-12-14.

## Zoom: automatisch een meeting per call

Kiest een klant op /call voor **Zoom** en accepteer jij de call (Telegram of dashboard), dan:
- maakt de worker een eigen Zoom-meeting aan op dat uur;
- krijgt de klant de link (en de code) in de bevestigingsmail en in de agendaknoppen;
- krijg jij een mail met agenda-uitnodiging op `OWNER_EMAIL` (wrangler.toml), en de link staat ook in Telegram;
- verplaats je de call, dan schuift de meeting mee (zelfde link); annuleer je, dan wordt de meeting verwijderd.

Kiest de klant **telefoon**, dan staat het nummer in jouw uitnodiging en in Telegram.

### Zoom-app aanmaken (eenmalig, ±5 min)
1. Ga naar https://marketplace.zoom.us → **Develop → Build App** → kies **Server-to-Server OAuth App**.
2. Geef een naam (bv. `SNAP360 boekingen`), vul bij *Information* je naam en e-mail in.
3. Bij **Scopes** → *Add Scopes* → zoek **Meeting** en vink aan: meetings aanmaken, bijwerken en verwijderen
   (`meeting:write:meeting`, `meeting:update:meeting`, `meeting:delete:meeting`, of de `:admin`-varianten).
4. **Activation** → *Activate your app*.
5. Neem van de pagina **App Credentials** de drie waarden over als GitHub-secrets
   (Settings → Secrets and variables → Actions):

| Secret | Waarde |
|---|---|
| `ZOOM_ACCOUNT_ID` | Account ID |
| `ZOOM_CLIENT_ID` | Client ID |
| `ZOOM_CLIENT_SECRET` | Client Secret |

Daarna: push naar `main` (of start de workflow handmatig). Zonder deze secrets gebruikt de worker de vaste `ZOOM_LINK`,
of zegt de mail dat de link nog volgt (en waarschuwt Telegram je).

Let op: met een gratis Zoom-account duurt elke meeting max. 40 min. Voor een call van 30 min is dat genoeg.
