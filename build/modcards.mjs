// r650 (Daniel, 23 Dec, the audit's idea 2) · a link into Winter mode has its own card in a chat. WhatsApp, iMessage,
// Instagram, Facebook and LinkedIn read the page's head from the server, so the two home pages get a second copy whose
// sharing tags speak of the lit tree: /index.mod-skywinter.html and /ro/index.mod-skywinter.html. server.js answers with
// it when the address carries ?mod=skywinter and keeps the file's own address closed. The friend's name is never in it: it
// travels after the #, which no browser and no chat sends.
// Everything that is not a sharing tag stays word for word: title, description, canonical, robots, hreflang, schema, body.
// og:url is the one address that changes: Facebook reads the page named there instead of the link, so with "/" in it the
// card would be the general one again (search engines go by the canonical, which still says "/").
// The pictures (src/og/winter-<lang>.jpg, 1200x630) are the page's own scene, on a day without holidays: a link works all year.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const CARD = {
  en: { file: "index.html", title: "A friend left the tree lit for you", desc: "Snow, eight stars and a tree full of lights. A winter night from Cromatic Studios, the brand studio on Strada Olari 9, Bucharest.",
    alt: "A tree drawn in points of yellow light on a field of snow at night. Under a string of coloured bulbs: Lit for you" },
  ro: { file: "ro/index.html", title: "Un prieten ți-a lăsat bradul aprins", desc: "Zăpadă, opt stele și un brad plin de luminițe. O noapte de iarnă de la Cromatic Studios, studioul de branding de pe Strada Olari 9, București.",
    alt: "Un brad desenat din puncte de lumină galbenă, noaptea, pe un câmp de zăpadă. Sub un șir de becuri colorate: Aprins pentru tine" }
};
const at = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

export function modCards({ pub, root, SITE, hash, mod = "skywinter", shot = "winter" }) {
  mkdirSync(join(pub, "assets", "og"), { recursive: true });
  for (const [lang, c] of Object.entries(CARD)) {
    const buf = readFileSync(join(root, "src", "og", `${shot}-${lang}.jpg`)), img = `assets/og/${shot}-${lang}.${hash(buf)}.jpg`;
    writeFileSync(join(pub, img), buf);
    let h = readFileSync(join(pub, c.file), "utf8");
    const set = (attr, name, v) => {
      const re = new RegExp(`(<meta ${attr}="${name}" content=")[^"]*(">)`);
      if (!re.test(h)) throw new Error(`[modcards] ${c.file} has no ${name}`); // never ship half a card
      h = h.replace(re, (m, a, b) => a + at(v) + b);
    };
    const url = /<meta property="og:url" content="([^"]*)">/.exec(h)?.[1];
    set("property", "og:url", `${url}?mod=${mod}`);
    set("property", "og:title", c.title); set("name", "twitter:title", c.title);
    set("property", "og:description", c.desc); set("name", "twitter:description", c.desc);
    set("property", "og:image", `${SITE}/${img}`); set("name", "twitter:image", `${SITE}/${img}`);
    set("property", "og:image:alt", c.alt);
    h = h.replace(/(<meta name="twitter:image" content="[^"]*">)/, (m) => `${m}\n<meta name="twitter:image:alt" content="${at(c.alt)}">`);
    writeFileSync(join(pub, c.file.replace(/index\.html$/, `index.mod-${mod}.html`)), h);
  }
  console.log(`[modcards] ?mod=${mod}: its own sharing card on / and /ro/`);
}
