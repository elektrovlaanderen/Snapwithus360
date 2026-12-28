// Startpunt van de worker. index.js blijft zonder Cloudflare-import, zodat scripts/check-js.mjs
// en het admin-dashboard hem gewoon kunnen laden.
import { WorkerEntrypoint } from "cloudflare:workers";
import { tg } from "./index.js";

export { default } from "./index.js";

// Bezoekmeldingen van het uploadportaal (worker snap360-portaal). Alleen bereikbaar via een
// service binding binnen jouw eigen Cloudflare-account, niet via het internet.
export class Visits extends WorkerEntrypoint {
  async send(text) {
    return (await this.call("sendMessage", { text })).message_id;
  }

  async edit(id, text) {
    await this.call("editMessageText", { message_id: id, text });
  }

  async call(method, body) {
    const res = await tg(this.env, method, {
      chat_id: this.env.TELEGRAM_CHAT_ID,
      ...body,
      text: String(body.text).slice(0, 4000),
      disable_web_page_preview: true,
    });
    const j = await res.json().catch(() => ({}));
    if (j.ok) return j.result || {};
    // Bericht intussen gewist of ongewijzigd: opnieuw proberen heeft geen zin.
    if (method === "editMessageText" && res.status === 400) return {};
    throw new Error(`Telegram ${method}: ${res.status} ${j.description || ""}`);
  }
}
