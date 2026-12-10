// Generates the standalone case-study pages in site/cases/<slug>.html, in the design system of the
// Steam case study (its CSS and script are read from src/app.js, so the pages stay in sync with it).
//   node site/cases/src/gen.mjs            -> every page in specs.mjs
//   node site/cases/src/gen.mjs elithia    -> one page
// Image sources in specs: "cs:2025/06/x.jpg" (hotlinked from cromaticstudios.com) or
// "m:<dir>/<name>" (site/media/<dir>/<name>.jpg, swapped for the hashed /assets/m/... URL by build.mjs).
// Ratios come from dims.json (refresh it when images change); videos carry their own "r".
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PAGES as PAGES0 } from "./specs.mjs";
import { PAGES128 } from "./specs128.mjs";
import { UNCHAIN } from "./specs129-unchain.mjs";
import { STUDIO_PAGES } from "./specs129-studio.mjs";
import { TOSKANI } from "./specs130-toskani.mjs";
import { VENEVO } from "./specs134-venevo.mjs";
import { PRINTOTECA, STICKER } from "./specs130-social.mjs";
import { ECHO } from "./specs159-echo.mjs"; // r159: Echo School, a feed of its Instagram
import { DARYA, TRACY } from "./specs179-core.mjs"; // r179: Darya Hope and Tracy J, from their Core decks
import { LITORSAL, LACALUT } from "./specs260-zdrovit.mjs"; // TASK-026: two brands from the Zdrovit yard
import { MAXIMAG } from "./specs264-maximag.mjs"; // TASK-064: Maximag, out of the Lacalut page onto its own
import { ZDROVIT_WEB, EXTEND } from "./specs270-zdrovit-web.mjs"; // TASK-076: the Zdrovit brands' product sites, Aspasia first
import { ZDROVIT_WEB_B } from "./specs271-zdrovit-web-b.mjs"; // TASK-076, second half (Mira): Prevomit, Slaboficat, Supramax, Vizik, Vizimel, OchiSan
import { OMA } from "./specs506-oma.mjs"; // r506: OMA Coffee, a case page in place of the horizontal brand canvas
import { existsSync } from "node:fs";
// r129: rebuilt pages replace the older spec with the same slug
const OVERRIDES = [UNCHAIN];
try { const p = new URL("./specs129-craft.mjs", import.meta.url); if (existsSync(p)) OVERRIDES.push((await import(p)).CRAFT); } catch (e) { console.warn("craft spec", e.message); }
// r135: Infinity Capital, rebuilt from the deck's Direction 2 (slides 30-46), with its own animated blocks
try { const p = new URL("./specs135-infinity.mjs", import.meta.url); if (existsSync(p)) OVERRIDES.push((await import(p)).INFINITY); } catch (e) { console.warn("infinity spec", e.message); }
const PAGES = [...PAGES0, ...PAGES128, ...STUDIO_PAGES, TOSKANI, VENEVO, PRINTOTECA, STICKER, ECHO, DARYA, TRACY, LITORSAL, LACALUT, MAXIMAG, ...ZDROVIT_WEB, ...ZDROVIT_WEB_B, OMA].map((p) => OVERRIDES.find((o) => o && o.slug === p.slug) || p)
  .map((p) => (EXTEND[p.slug] ? EXTEND[p.slug](p) : p)); // TASK-076: a chapter added to an existing page (Help 4 Brain's landing page)

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..", "..");
const DIMS = JSON.parse(readFileSync(join(here, "dims.json"), "utf8"));
const js = readFileSync(join(root, "src", "app.js"), "utf8");
const lit = /var steamCaseHtml = ("(?:[^"\\]|\\.)*");/.exec(js);
if (!lit) throw new Error("steamCaseHtml not found in src/app.js");
const steam = new Function(`return ${lit[1]}`)();
const STEAM_CSS = /<style>([\s\S]*?)<\/style>/.exec(steam)[1];
const STEAM_JS = /<script>([\s\S]*?)<\\?\/script>\s*<\/body>/.exec(steam)[1].replace("querySelectorAll('video')", "querySelectorAll('video:not([data-manual])')");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const CS = "https://cromaticstudios.com/wp-content/uploads/";
// cromaticstudios.com images are served from local, recompressed copies (site/media/cs/) when present
const loc = (src) => {
  if (!src || !src.startsWith("cs:") || !/\.(jpe?g|png)$/i.test(src)) return src;
  const k = "m:cs/" + src.split("/").pop().replace(/\.[^.]+$/, "").replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "");
  return DIMS[k] ? k : src;
};
const D = (src) => DIMS[loc(src)] || DIMS[src];
const url = (src) => { src = loc(src); return src.startsWith("cs:") ? CS + encodeURI(src.slice(3)) : src; };
const ratio = (it) => {
  if (it.r) return +it.r;
  const d = D(it.img || it.poster);
  if (!d) throw new Error(`no dims for ${it.img || it.poster}`);
  return d[0] / d[1];
};
const r4 = (n) => (+n).toFixed(3).replace(/\.?0+$/, "");

const PILLARS = {
  brand: { id: "branding-design", cls: "brand", pills: ["Branding", "&amp; Design"], label: "Branding &amp; Design", aria: "Branding and Design" },
  marketing: { id: "growth-content", cls: "marketing", pills: ["Growth", "&amp; Content"], label: "Growth &amp; Content", aria: "Growth and Content" },
  product: { id: "product-design", cls: "product", pills: ["Product", "Design"], label: "Product Design", aria: "Product Design" },
  video: { id: "photo-video", cls: "video", pills: ["Photo", "&amp; Video"], label: "Photo &amp; Video", aria: "Photo and Video" }
};

// ---- media ----
function inner(it, eager) {
  if (it.video) {
    const pre = it.preload || "metadata";
    // long films play on demand, with controls: they are too heavy to start on their own
    if (it.manual) return `<video src="${url(it.video)}"${it.poster ? ` poster="${url(it.poster)}"` : ""} controls playsinline preload="none" data-manual aria-label="${esc(it.alt || "")}"></video>`;
    return `<video src="${url(it.video)}"${it.poster ? ` poster="${url(it.poster)}"` : ""} autoplay muted loop playsinline preload="${pre}" aria-label="${esc(it.alt || "")}"></video>`;
  }
  const d = D(it.img);
  const wh = d ? ` width="${d[0]}" height="${d[1]}"` : "";
  return `<img src="${url(it.img)}" alt="${esc(it.alt || "")}"${wh} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}
function fig(it, { cls = "", eager = false } = {}) {
  const c = [cls, it.full ? "full-sm" : "", it.hideSm ? "hide-sm" : "", it.onlySm ? "only-sm" : ""].filter(Boolean).join(" "); // (only-sm, TASK-093: a phone cut of a piece shown wide elsewhere)
  const fit = it.contain ? ` frame--contain` : "";
  const bg = it.bg ? ` style="--frame-bg:${it.bg}"` : "";
  // TASK-062: a Lottie piece (it.czl: its name in src/lottie-ui) over its still (it.img); the page's script mounts it when
  // the frame comes near and plays it only while it is on screen; with reduced motion the still stays
  const czl = it.czl ? ` data-czl="${it.czl}"${it.at ? ` data-czl-at="${it.at}"` : ""}` : "";
  return `<figure${c ? ` class="${c}"` : ""} style="--r:${r4(ratio(it))}"${it.fixed ? " data-fixed-ratio" : ""}>
  <div class="frame${fit}"${bg}${czl}>${inner(it, eager)}</div>${it.cap ? `\n  <figcaption>${it.cap}</figcaption>` : ""}
</figure>`;
}
const titlePills = (words) => `<h4>${words.map((w, i) => `<span class="pill" style="--rot:${i % 2 ? 4 + ((w.length * 3) % 8) : -5 - ((w.length * 2) % 7)}deg">${w}</span>`).join(" ")}</h4>`; // (a space between the pills: flex items, so it is not drawn, but the title reads as words, not "Thewebsite")
let railN = 0;
function row(items, cap, wrap = false) {
  // on phones a wide row would shrink to slivers: landscape items take a line each, the rest go two by two
  // (wrap: the row breaks on phones anyway, its full items taking a line each: TASK-062, a mockup next to its poster)
  const rs = items.map(ratio);
  const sum = rs.reduce((a, b) => a + b, 0);
  const crowded = wrap || items.length >= 3 && sum > 1.6 || items.length === 2 && sum > 2.6;
  const figs = items.map((it, i) => fig({ ...it, full: it.full || (crowded && rs[i] > 1.15) }));
  const body = `<div class="row${crowded ? " row--wrap-sm" : ""}">\n${figs.join("\n")}\n</div>`;
  return cap ? `<div class="stack">\n${body}\n<figcaption>${cap}</figcaption>\n</div>` : body;
}
// r137: an editorial spread, people and products in one grid. On wide screens each item takes a cell of a
// 12-column grid of square-ish units (at: [col start, col end, row start, row end]; b.rows rows, 8 by default):
// photos fill their cell (pos: object-position), products sit whole on a colour card (contain, bg), tilted a little
// (tilt; white backgrounds melt into the card), with an optional pill label (tag); a piece with its own background
// lies on the card as a printed card (card: true); a text tile (text) can take a cell too. On phones the items flow two
// by two in source order (sm: 1 or 2 columns, smr: the frame's ratio there).
// r394: a piece whose own rounded outline is its edge (edge: [ratio, radius]): the card takes the artwork's ratio, its
// corners and nothing else (no ring, no padding, no zoom), sitting on the bottom of its cell (it may take a few px of the
// gap above, never more than the ratio needs). b.arr keeps a spread's shape (12/arr) when it counts in finer rows (rows: 16).
function mix(b) {
  const rows = b.rows || 8;
  const cells = b.mix.map((it) => {
    const [c1, c2, r1, r2] = it.at;
    const st = `--c:${c1}/${c2};--rw:${r1}/${r2};--sm:${it.sm || 2};--smr:${r4(it.smr || (it.text ? 0 : ratio(it)))}`;
    if (it.text) return `  <div class="mix-cell mix-text" style="${st};--field:${it.bg || "var(--accent)"};--field-fg:${it.fg || "var(--ink)"}"><p>${it.text}</p></div>`;
    const v = [st, it.bg ? `--frame-bg:${it.bg}` : "", it.tilt ? `--tilt:${it.tilt}deg` : "", it.pos ? `--op:${it.pos}` : ""].filter(Boolean).join(";");
    const ve = it.edge ? `${v};--ar:${it.edge[0]};--er:${it.edge[1]}` : v;
    return `  <figure class="mix-cell${it.contain ? " mix-prod" : ""}${it.card ? " mix-card" : ""}${it.edge ? " mix-edge" : ""}" style="${ve}">
    <div class="frame">${inner(it)}</div>${it.tag ? `<span class="mix-tag">${it.tag}</span>` : ""}
  </figure>`;
  });
  const body = `<div class="mix" style="--rows:${rows}${b.arr ? `;--arr:${b.arr}` : ""}">\n${cells.join("\n")}\n</div>`;
  return b.cap ? `<div class="stack">\n${body}\n<figcaption>${b.cap}</figcaption>\n</div>` : body;
}
function block(b) {
  // r135: a page's own markup (animated illustration blocks), with an optional caption
  if (b.raw) return b.cap ? `<div class="stack">\n${b.raw}\n<figcaption>${b.cap}</figcaption>\n</div>` : b.raw;
  if (b.img || b.video) return fig(b);
  if (b.row) return row(b.row, b.cap, b.wrap);
  if (b.mix) return mix(b);
  if (b.rail) {
    railN++;
    const label = b.rail.join(" ").replace(/&amp;/g, "and");
    return `<div class="rail bleed" data-rail>
  <div class="rail-head">
    ${titlePills(b.rail)}
    <div class="rail-btns"><button type="button" data-prev aria-label="Previous: ${esc(label)}">←</button><button type="button" data-next aria-label="Next: ${esc(label)}">→</button></div>
  </div>
  <div class="track" tabindex="0" aria-label="${esc(label)}, scroll horizontally">
${b.items.map((it) => fig(it)).join("\n")}
  </div>${b.cap ? `\n  <figcaption class="rail-cap">${b.cap}</figcaption>` : ""}
</div>`;
  }
  if (b.stack) {
    return `<div class="stack">
${b.head ? `<div class="rail-head">${titlePills(b.head)}</div>\n` : ""}${b.stack.map(block).join("\n")}${b.cap ? `\n<figcaption>${b.cap}</figcaption>` : ""}
</div>`;
  }
  if (b.site) return site(b);
  if (b.field) {
    // low-resolution artwork presented as cards on a brand colour field
    return `<figure class="field" style="--field:${b.field}${b.fg ? `;--field-fg:${b.fg}` : ""}">
  <div class="field-inner${b.items.length > 1 ? " field-inner--multi" : ""}">
${b.items.map((it) => `    <div class="field-card" style="--r:${r4(ratio(it))}">${inner(it)}</div>`).join("\n")}
  </div>${b.cap ? `\n  <figcaption>${b.cap}</figcaption>` : ""}
</figure>`;
  }
  if (b.statement) return `<div class="statement" style="--field:${b.bg || "var(--accent)"};--field-fg:${b.fg || "var(--ink)"}"><p>${b.statement}</p>${b.sub ? `<span>${b.sub}</span>` : ""}</div>`;
  if (b.btn) return `<a class="btn site-link" href="${b.btn.href}" target="_blank" rel="noopener">${b.btn.label} <span aria-hidden="true">↗</span></a>`;
  throw new Error("unknown block " + JSON.stringify(b).slice(0, 80));
}
function screen(s, sr, w) {
  if (s.video) return `<div class="screen" style="--sr:${sr}"><video src="${url(s.video)}"${s.poster ? ` poster="${url(s.poster)}"` : ""} autoplay muted loop playsinline preload="metadata" aria-label="${esc(s.alt || "")}"></video></div>`;
  const d = D(s.img);
  const tall = d ? d[1] / d[0] : 3;
  const dur = Math.round(Math.min(60, Math.max(14, tall * (w > 600 ? 5 : 2.4))));
  return `<div class="screen${s.scroll ? " screen--scroll" : ""}" style="--sr:${sr};--dur:${dur}s"><img src="${url(s.img)}" alt="${esc(s.alt || "")}" loading="lazy" decoding="async"></div>`;
}
function site(b) {
  const s = b.site;
  const out = [];
  out.push(`<div class="stack">`);
  if (b.head) out.push(`<div class="rail-head">${titlePills(b.head)}</div>`);
  out.push(`<div class="row site-row">`);
  if (s.d) {
    const sr = s.d.r || 1.6;
    out.push(`<figure class="hide-sm" style="--r:${r4(sr)}">
  <div class="device">
    <div class="device-bar" aria-hidden="true"><i></i><i></i><i></i><span>${s.label}</span></div>
    ${screen(s.d, r4(sr), 1440)}
  </div>
</figure>`);
  }
  if (s.m) {
    const sr = s.m.r || 0.462;
    out.push(`<figure class="full-sm${s.d ? "" : ""}" style="--r:${r4(sr)}">
  <div class="device device--phone">
    <div class="device-bar" aria-hidden="true"><i></i><span>${s.label}</span></div>
    ${screen(s.m, r4(sr), 390)}
  </div>
</figure>`);
  }
  out.push(`</div>`);
  if (b.cap) out.push(`<figcaption>${b.cap}</figcaption>`);
  if (s.href) out.push(`<a class="btn site-link" href="${s.href}" target="_blank" rel="noopener">Visit ${s.label} <span aria-hidden="true">↗</span></a>`);
  out.push(`</div>`);
  return out.join("\n");
}

// ---- page ----
function page(P, all) {
  railN = 0;
  const pills = [...new Set((P.chapters || []).map((c) => c.pillar))].map((k) => PILLARS[k]);
  const firstId = pills.length ? "#" + pills[0].id : "#result";
  const accent = P.accent;
  const h = [];
  h.push(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(P.name)} — Cromatic Studios</title>
<meta name="description" content="${esc(P.desc)}">
<link rel="canonical" href="%%SITE_URL%%/work/${P.slug}/">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(P.name)} — Cromatic Studios">
<meta property="og:description" content="${esc(P.desc)}">
<meta property="og:url" content="%%SITE_URL%%/work/${P.slug}/">${P.og ? `\n<meta property="og:image" content="${url(P.og)}">` : ""}
<link rel="icon" href="/favicon.ico" sizes="32x32">
<script>(function(){try{if(/[?&]embed\\b/.test(location.search)||window.self!==window.top)document.documentElement.classList.add("embed")}catch(e){document.documentElement.classList.add("embed")}})();</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Darker+Grotesque:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
<style>${STEAM_CSS}
/* ---- case pages built on the Steam system: brand accent, embed mode, extras ---- */
:root{--accent:${accent.bg};--accent-fg:${accent.fg || "var(--ink)"};--accent-ink:${accent.ink};--frame-bg:#d9d9d9}
.solution-intro{background:var(--accent);color:var(--accent-fg)}
.quote blockquote p{color:var(--accent-ink)}
.quote blockquote .q-en{font-size:clamp(17px,1.5vw,21px);line-height:1.4;font-weight:500;margin:.9em 0 0;opacity:.85}html[lang="ro"] .quote blockquote .q-en{display:none}
.frame{background:var(--frame-bg)}
.frame--contain img{object-fit:contain}
.frame[data-czl] .czl{position:absolute;inset:0;width:100%!important;height:100%!important;opacity:0;transition:opacity .6s ease;pointer-events:none;contain:strict}
.frame[data-czl] .czl.on{opacity:1}
.frame[data-czl] .czl canvas{display:block;width:100%;height:100%}
.frame::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1.5px rgba(18,18,18,.1);pointer-events:none}
.to-result b.is-text{font-size:var(--fs-lead)}
.cs-back{position:fixed;left:14px;top:14px;z-index:9999;padding:10px 16px;border-radius:999px;background:#FED012;color:#0d0c09;border:2.5px solid #0d0c09;font:800 14px/1 system-ui,sans-serif;text-decoration:none}
html.embed .cs-back{display:none}
html:not(.embed) .page{padding-top:64px}
.rail-cap{margin-top:var(--caption-gap);padding-inline:var(--media-pad)}
.hero-media figure:only-child .frame{max-height:min(78svh,820px)}
.hero-media figure:only-child .frame[data-czl]{max-height:none} /* TASK-121: a Lottie hero (Litorsal's metro train) keeps its own ratio, so the canvas fits the frame exactly */
.hero-row{display:flex;gap:var(--gutter)}
.hero-row>figure{flex:var(--r) 1 0;min-width:0}
/* a full-page capture, scrolled slowly inside the device frame */
.screen--scroll img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 0;animation:shot-scroll var(--dur,30s) ease-in-out 1s infinite alternate}
.device:hover .screen--scroll img{animation-play-state:paused}
@keyframes shot-scroll{0%,6%{object-position:50% 0}94%,100%{object-position:50% 100%}}
.screen video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.result .btn{margin-top:clamp(28px,3vw,44px)}
.problem .inner>.quote:first-child{margin-top:0;padding-top:2%} /* r473d: an opening with no words starts on its quote */
.result .result-media{margin-top:clamp(36px,5vw,72px)}
.result figcaption{color:#b9b9b9}
/* a film that opens the page */
.film{background:#0d0c09;border-color:#0d0c09}
.film-frame{position:relative;width:min(100%,calc((100svh - 2 * var(--gutter) - 4px) * 16 / 9));aspect-ratio:16/9;margin-inline:auto}
.film-frame iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
figure.only-sm{display:none}
@media (max-width:640px){
  figure.only-sm{display:block}
  .row--wrap-sm>figure{flex-basis:calc(50% - var(--gutter) / 2)}
  .row--wrap-sm>figure.full-sm{flex-basis:100%}
  .hero-row{flex-wrap:wrap}
  .hero-row>figure{flex-basis:100%}
}
/* colour fields and statements */
.field{border-radius:var(--radius-m);background:var(--field);padding:clamp(22px,5vw,80px) clamp(16px,5vw,80px)}
.field figcaption{color:var(--field-fg,rgba(255,255,255,.85));margin-top:clamp(16px,2vw,28px)}
.field-inner{display:flex;flex-wrap:wrap;justify-content:center;gap:clamp(14px,2.4vw,36px)}
.field-card{width:min(100%,860px);aspect-ratio:var(--r);border-radius:14px;overflow:hidden;box-shadow:0 30px 60px -24px rgba(0,0,0,.45),0 0 0 1px rgba(0,0,0,.06)}
.field-inner--multi .field-card{width:auto;flex:var(--r) 1 0;min-width:0;max-width:640px}
.field-card img,.field-card video{width:100%;height:100%;object-fit:cover}
.statement{border-radius:var(--radius-m);background:var(--field);color:var(--field-fg);padding:clamp(28px,6vw,96px) clamp(22px,5vw,80px);display:grid;gap:18px}
.statement p{font-size:var(--fs-h2);line-height:var(--lh-h2);font-weight:900;letter-spacing:-.01em;max-width:14em}
.statement span{font-size:var(--fs-lead);line-height:var(--lh-lead);font-weight:700;max-width:28em;opacity:.85}
@media (max-width:640px){.field-inner--multi{flex-direction:column;align-items:center}.field-inner--multi .field-card{flex:none;width:100%}}
/* editorial spreads: people and products in one grid (r137) */
.mix{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));grid-template-rows:repeat(var(--rows),minmax(0,1fr));gap:var(--gutter);aspect-ratio:12/var(--arr,var(--rows))}
.mix-cell{grid-column:var(--c);grid-row:var(--rw);position:relative;min-width:0;min-height:0;margin:0}
.mix-cell .frame{height:100%;aspect-ratio:auto}
.mix-cell .frame>img{object-position:var(--op,50% 50%);transition:transform .6s cubic-bezier(.2,.75,.2,1)}
.mix-prod .frame>img{object-fit:contain;padding:clamp(14px,9%,56px);transform:rotate(var(--tilt,0deg));mix-blend-mode:multiply}
.mix-prod:hover .frame>img{transform:rotate(0deg) scale(1.04)}
.mix-card .frame{display:grid;place-items:center}
.mix-edge{align-self:end}
.mix-edge .frame{height:auto;aspect-ratio:var(--ar);border-radius:var(--er);background:var(--frame-bg,#fff)}
.mix-edge .frame::after{display:none}
.mix-edge .frame>img,.mix-edge:hover .frame>img{object-fit:fill;transform:none}
.mix-card .frame>img{width:auto;height:auto;max-width:76%;max-height:72%;padding:0;object-fit:fill;mix-blend-mode:normal;border-radius:0;box-shadow:none}
.mix-cell:not(.mix-prod):hover .frame>img{transform:scale(1.03)}
.mix-tag{position:absolute;left:12px;top:12px;padding:3px 12px 5px;border:var(--line);border-radius:999px;background:var(--white);font-size:var(--fs-small);line-height:var(--lh-small);font-weight:800;transform:rotate(-4deg);pointer-events:none}
.mix-text{border-radius:var(--radius-m);background:var(--field);color:var(--field-fg);padding:clamp(18px,2.2vw,34px);display:flex;align-items:flex-end}
.mix-text p{font-size:clamp(1.0625rem,.55rem + .95vw,1.5rem);line-height:1.18;font-weight:900;max-width:22em}
@media (max-width:640px){
  .mix{grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:none;aspect-ratio:auto}
  .mix-cell{grid-column:span var(--sm);grid-row:auto}
  .mix-cell .frame{height:auto;aspect-ratio:var(--smr)}
  .mix-text{min-height:0}
  .mix-text p{font-size:var(--fs-body);line-height:var(--lh-body)}
  .mix-tag{left:8px;top:8px;padding:2px 10px 4px}
}
@media (prefers-reduced-motion:reduce){.mix-cell .frame>img{transition:none}}
/* the first image: a mask that opens from the bottom, the picture settling from a slow zoom, then a light parallax */
.hero-media{animation:none}
.hero-media .frame,.film-frame{clip-path:inset(0 0 0 0 round 24px);animation:hero-wipe 1.1s cubic-bezier(.16,1,.3,1) .12s both}
.hero-row>figure:nth-child(2) .frame{animation-delay:.24s}
.hero-media .frame>img,.hero-media .frame>video{scale:1.04;translate:0 var(--py,0px);will-change:scale,translate,filter;animation:hero-settle 1.6s cubic-bezier(.16,1,.3,1) .12s both}
@keyframes hero-wipe{from{clip-path:inset(100% 0 0 0 round 24px)}to{clip-path:inset(0 0 0 0 round 24px)}}
@keyframes hero-settle{from{scale:1.12;filter:blur(10px) brightness(1.25)}to{scale:1.04;filter:none}}
.hero-media .frame[data-czl]>img{scale:1;translate:none;animation:none;will-change:auto} /* (and its still sits still: the canvas fades in over it without a jump) */
@media (prefers-reduced-motion:reduce){
  .screen--scroll img{animation:none}
  .hero-media .frame,.film-frame,.hero-media .frame>img,.hero-media .frame>video{animation:none;clip-path:none;scale:1;translate:none}
}${P.css ? `\n/* ---- this page's own blocks ---- */\n${P.css}` : ""}
</style>
</head>
<body>
<a class="cs-back" href="/site/#work">← Cromatic Studios</a>
<main class="page">
`);
  if (P.film) {
    h.push(`  <section class="card film" aria-label="${esc(P.film.title)}">
    <div class="film-frame"><iframe src="https://www.youtube-nocookie.com/embed/${P.film.id}?rel=0&amp;modestbranding=1&amp;playsinline=1" title="${esc(P.film.title)}" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>
  </section>
`);
  }
  // hero
  const heroMedia = P.heroHtml ? P.heroHtml : P.hero ? (Array.isArray(P.hero)
    ? `<div class="hero-row">${P.hero.map((it) => fig(it, { eager: true })).join("")}</div>`
    : fig({ fixed: P.hero.fixed !== false, ...P.hero, r: P.hero.r || (P.hero.fixed === false ? undefined : 1.778) }, { eager: true })) : "";
  const DXh = (P.decor || {}).hero; // r474d: a decorative piece in the hero (Yoshi's gyoza)
  if (P.heroFull) h.push(`  <header class="card hero hero--full">\n${P.heroFull}\n  </header>\n`); // r515: a page that brings its own first fold (OMA: Anne's wordmark stage, the whole card)
  else h.push(`  <header class="card hero">${DXh ? `\n    ${DXh}` : ""}
    <div class="inner">
      <div class="hero-top">
        <div class="hero-title">
          <p class="client-name">${P.name}</p>
          <h1>${P.title}</h1>
        </div>
        <div class="hero-info">${pills.length ? `
          <div class="client-row">
            <ul class="pills" aria-label="Jump to a pillar">
${pills.map((p) => `              <li><a class="pill pill--${p.cls}" href="#${p.id}">${p.label}</a></li>`).join("\n")}
            </ul>
          </div>` : ""}
          <ul class="info">
${P.info.map((l) => `            <li>${l}</li>`).join("\n")}
          </ul>
        </div>
      </div>${heroMedia ? `
      <div class="hero-media">
        ${heroMedia}
      </div>` : ""}
    </div>
  </header>
`);
  // problem + solution
  const pr = P.problem;
  const DX = P.decor || {}; // r474: a page's decorative pieces at fixed spots (Yoshi's menu characters)
  if (pr.raw) h.push(`  <section class="card problem problem--raw" id="problem">\n${pr.raw}\n  </section>\n`); // r515: its own words and layout (OMA: Anne's opening text)
  else h.push(`  <section class="card problem" id="problem">${DX["problem-top"] ? `\n    ${DX["problem-top"]}` : ""}
    <div class="inner">
${pr.h || (pr.p && pr.p.length) ? `      <div class="sec-head">${pr.h ? `
        <h2>${pr.h}</h2>` : ""}${pr.p && pr.p.length ? `
        <div class="prose">
${pr.p.map((p) => `          <p>${p}</p>`).join("\n")}
        </div>` : ""}
      </div>` : ""}${pr.media ? `
      <div class="problem-media stack">
${pr.media.map(block).join("\n")}
      </div>` : ""}${pr.quote ? `
      <div class="quote">
        <blockquote>
          <p data-lines${pr.quote.lang ? ` lang="${pr.quote.lang}"` : ""}>“${pr.quote.text}”</p>${pr.quote.en ? `
          <p class="q-en">${pr.quote.en}</p>` : "" /* r480: a client's line in Romanian keeps its words, the English under it */}
          <cite>${pr.quote.cite}</cite>
        </blockquote>
      </div>` : ""}
      <div class="handoff">
        <div class="solution-intro" id="solution">${DX.solution ? `\n          ${DX.solution}` : ""}
          <h2>${P.solution.h}</h2>
          <p>${P.solution.p}</p>
        </div>
        <a class="to-result" href="${firstId}">
          <b${P.solution.stat.length > 14 ? ' class="is-text"' : ""}>${P.solution.stat}</b>
${P.solution.statText ? `          <span>${P.solution.statText}</span>\n` : ""}          <span class="to-result-go">Drop for more <span class="go-icon" aria-hidden="true">↓</span></span>
        </a>
      </div>
    </div>
  </section>
`);
  const seen = {};
  for (const [ci, c] of (P.chapters || []).entries()) {
    const pl = PILLARS[c.pillar];
    seen[c.pillar] = (seen[c.pillar] || 0) + 1;
    const cid = seen[c.pillar] > 1 ? `${pl.id}-${seen[c.pillar]}` : pl.id;
    const words = c.pills || pl.pills;
    const pillTitle = `<span class="pill-title"><span class="pill pill--${pl.cls}">${words[0]}</span> <span class="pill pill--accent">${words[1]}</span></span>`;
    if (c.raw) { h.push(`  <section class="card chapter chapter--${pl.cls} chapter--raw" id="${cid}" aria-label="${pl.aria}">\n${c.raw.replace("%PILLS%", pillTitle)}\n  </section>\n`); continue; } // r515: a chapter in its own layout, our pills kept (OMA's wordmark, as Anne set it)
    h.push(`  <section class="card chapter chapter--${pl.cls}" id="${cid}" aria-label="${pl.aria}">
    <div class="chapter-side">
      <div>
        <span class="pill-title"><span class="pill pill--${pl.cls}">${words[0]}</span> <span class="pill pill--accent">${words[1]}</span></span>
${c.text ? `        <p class="chapter-text">${c.text}</p>\n` : ""}${c.deliverables && c.deliverables.length ? `        <ul class="deliverables">
${c.deliverables.map((d) => `          <li>${d}</li>`).join("\n")}
        </ul>` : ""}${DX["side-" + ci] ? `\n        ${DX["side-" + ci]}` : ""}
      </div>
    </div>
    <div class="chapter-media">
${c.media.map(block).join("\n")}
    </div>
  </section>
`);
  }
  // result
  const R = P.result;
  h.push(`  <section class="card result" id="result">
    <div class="inner">
      ${DX.result || ""}<p class="result-text">${R.text}</p>${R.media ? `
      <div class="stack result-media">
${R.media.map(block).join("\n")}
      </div>` : ""}${P.link ? `
      <a class="btn" href="${P.link.href}" target="_blank" rel="noopener">${P.link.label} <span aria-hidden="true">↗</span></a>` : ""}
    </div>
  </section>
`);
  // related
  const rel = P.related.map((s) => all.find((x) => x.slug === s) || STEAM).filter(Boolean);
  h.push(`  <section class="card related" aria-labelledby="related-title">
    <div class="inner">
      <div class="rail bleed" data-rail>
        <div class="rail-head">
          <h2 id="related-title">Related projects</h2>
          <div class="rail-btns"><button type="button" data-prev aria-label="Previous projects">←</button><button type="button" data-next aria-label="Next projects">→</button></div>
        </div>
        <div class="track" tabindex="0" aria-label="Related projects, scroll horizontally">
${rel.map((q) => `          <article class="proj">
            ${fig({ ...q.cover, r: 1.778, fixed: true, alt: "" }).replace("<figure", "<figure").replace(/\n\s*/g, "")}
            <h3>${q.name}</h3>
            <p>${q.tagline}</p>
            <ul class="pills">${[...new Set((q.chapters || []).map((c) => c.pillar))].map((k) => `<li><span class="pill pill--${PILLARS[k].cls}">${PILLARS[k].label}</span></li>`).join("")}</ul>
            <a class="cover" href="/work/${q.slug}/" aria-label="${esc(q.name.replace(/<[^>]+>/g, ""))} case study"></a>
          </article>`).join("\n")}
        </div>
      </div>
    </div>
  </section>

  <section class="card cta">
    <div class="inner">
      <h2>What is your winning soundtrack?</h2>
      <a class="btn" href="/site/#contact">We can bring the mixtape</a>
    </div>
  </section>

</main>

${P.czl ? `<script type="application/json" id="czl-assets">${JSON.stringify(P.czl)}</script>\n` : ""}<script>${STEAM_JS}
// hero parallax: the first image drifts a little slower than the page
(function(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const media=[...document.querySelectorAll('.hero-media .frame>img,.hero-media .frame>picture>img,.hero-media .frame>video')];
  if(!media.length)return;
  let raf=0;
  const run=()=>{raf=0;media.forEach(m=>{const f=m.closest('.frame').getBoundingClientRect();if(f.bottom<0||f.top>innerHeight)return;const k=(f.top+f.height/2-innerHeight/2)/innerHeight;m.style.setProperty('--py',(Math.max(-1,Math.min(1,k))*-f.height*.035).toFixed(1)+'px')})};
  addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(run)},{passive:true});
  addEventListener('resize',run);run();
})();
// rails: a vertical wheel or trackpad gesture over a rail scrolls it sideways until it reaches an end
// (r137c: Steam's own script now does this for its [data-rail] tracks and marks them _wheel; not twice)
document.querySelectorAll('.track').forEach(t=>{
  if(t._wheel)return;
  t.addEventListener('wheel',e=>{
    if(e.ctrlKey||Math.abs(e.deltaX)>=Math.abs(e.deltaY))return;
    const max=t.scrollWidth-t.clientWidth;
    if(max<=1)return;
    const d=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?t.clientWidth:1);
    if((d>0&&t.scrollLeft>=max-1)||(d<0&&t.scrollLeft<=1))return;
    e.preventDefault();
    t.style.scrollSnapType='none';clearTimeout(t._ws);t._ws=setTimeout(()=>{t.style.scrollSnapType=''},220);
    t.scrollLeft=Math.max(0,Math.min(max,t.scrollLeft+d));
  },{passive:false});
});
// embedded in the drive: keep links between case studies inside the frame
if(document.documentElement.classList.contains('embed'))document.querySelectorAll('a[href^="/work/"]').forEach(a=>{a.href=a.getAttribute('href')+'?embed=1'});${P.js ? `\n// ---- this page's own blocks ----\n${P.js}` : ""}
<\/script>
</body>
</html>
`);
  return h.join("");
}
// Steam's own page, for the related rails
const STEAM = { slug: "steam", name: "Steam", tagline: "Refreshing a pioneer brand for its community.", cover: { img: "cs:2025/06/Steam-Cromaticstudios-1.jpg" }, chapters: [{ pillar: "brand" }, { pillar: "marketing" }, { pillar: "product" }] };
DIMS["cs:2025/06/Steam-Cromaticstudios-1.jpg"] ||= [704, 600, 0];

const only = process.argv[2];
for (const P of PAGES) {
  if (only && P.slug !== only) continue;
  const html = page(P, PAGES);
  writeFileSync(join(here, "..", `${P.slug}.html`), html);
  console.log(`site/cases/${P.slug}.html ${(html.length / 1024).toFixed(0)} KB`);
}
