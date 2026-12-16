// Controle vóór elke deploy: is de code van het dashboard en de boekingspagina's geldig?
// Een syntaxfout in de pagina-scripts maakt de pagina leeg, dus die stoppen we hier.
import { readFileSync } from "node:fs";

let fouten = 0;
function check(naam, html) {
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  for (const js of scripts) {
    try { new Function(js); } catch (e) { fouten++; console.error(`FOUT in ${naam}: ${e.message}`); }
  }
  if (!fouten) console.log(`ok: ${naam}`);
}

const { PAGE } = await import(new URL("../admin/src/page.js", import.meta.url));
check("dashboard", PAGE);
for (const f of ["call/index.html", "boeken/index.html", "shotlist/index.html", "shotlist/project.html", "shotlist/release.html", "for/index.html"]) check(f, readFileSync(new URL(`../${f}`, import.meta.url), "utf8"));
await import(new URL("../telegram-notify/src/index.js", import.meta.url));
console.log("ok: worker laadt");
if (fouten) process.exit(1);
