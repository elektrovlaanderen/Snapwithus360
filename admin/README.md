# SNAP360 admin-dashboard

Aparte worker (`snap360-admin`) met overzicht van calls en aanvragen.
Het **adres** en de **Access-instellingen** staan bewust niet in deze (openbare) repo,
maar als GitHub-secrets. De deploy maakt de config pas aan tijdens de GitHub Action.

## Secrets (GitHub → Settings → Secrets → Actions)
| Secret | Inhoud |
|---|---|
| `ADMIN_HOST` | het verborgen adres, bv. `iets-onvoorspelbaars.snap360us.com` |
| `ADMIN_ACCESS` | `<team>:<aud>` van de Cloudflare Access-applicatie voor dat adres |

Zonder `ADMIN_HOST` wordt de admin niet gedeployd. Zonder geldige `ADMIN_ACCESS` geeft de worker altijd 403.

## Beveiliging
- Cloudflare Access (Zero Trust) voor het adres, enkel `ADMIN_EMAIL` toegelaten.
- De worker controleert de Access-token zelf nog eens (handtekening, team, aud, e-mail, vervaldatum).
- Geen workers.dev- of preview-adres (anders zou Access omzeild kunnen worden).
- POST-acties enkel vanaf het dashboard zelf (Origin-controle), `noindex`, geen caching.
- Dashboard: Access-applicatie aangemaakt op 2026-12-14.
