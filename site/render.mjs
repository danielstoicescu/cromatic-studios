// Renders the lo-fi website: /site/ (home) and /work/<slug>/ (case pages). Plain HTML, a small
// stylesheet and a few lines of script; no WebGL. `A(name)` resolves an asset variable from
// src/app.js to { src, w, h } (src is root-relative, e.g. /assets/abc.png).
import { NAV, SERVICE_CARDS, PROJECTS, ZDROVIT_BRANDS, STREETS, CLIENT_BADGES, FRIENDS, CREW, CREW_INFO, CREW_COLORS, CREW_PHOTOS, CREW_FACE_VARS, FORM, CASES, CANVASES, OFFICES } from "./data.mjs";
import { STUDIO, FAQ, studioNode } from "../build/seo.mjs";
import { SAME_AS, clip } from "../build/seo-pages.mjs";
import { existsSync } from "node:fs";
import { HK_GL_PRE, glLayout } from "./hero-gl-layout.mjs";
import { makeTm } from "./tm-case.mjs";
import { makeLp } from "./lp-case.mjs";
const HUBS = await import("./hubs.mjs").catch(() => ({}));
const INDUSTRIES = HUBS.INDUSTRIES || [], SERVICE_PAGES = HUBS.SERVICE_PAGES || [], SERVICE_SUB = HUBS.SERVICE_SUBPAGES || []; // r494: secondary service pages
const SERVICE_SALE = HUBS.SERVICE_SALE || {}; // r607: what a service page says on top of its own words, as a sales page

const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const strip = (h) => String(h).replace(/<[^>]+>/g, "");
// r133: the star left the visual language: buttons carry the spinning yellow cup instead
// r349: one small glyph per street for the street buttons (24px grid, 2px ink line): a cup, a rising line, a cross, a short cut
const STREET_ICONS = {
  A: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3.5c-.8 1 .8 2 0 3M12 3.5c-.8 1 .8 2 0 3"/></svg>`,
  B: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4v16h16"/><path d="M7 15l4-4 3 3 5-6"/><path d="M15 8h4v4"/></svg>`,
  C: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 4h5v5.5H20v5h-5.5V20h-5v-5.5H4v-5h5.5z"/></svg>`,
  D: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19c4 0 4-6 8-6s4-6 8-6"/><path d="M16 7h4v4"/><circle cx="4" cy="19" r="1.2" fill="currentColor"/></svg>`,
};
// r377 (Daniel: "Scoatem cafeaua"): the spinning cup is off the buttons too; they carry their words alone
const STAR = "";
// r365 (Daniel picked variant B, 28 Oct): the drive buttons are a paper pill with a thin yellow ring and a soft shadow,
// and the city's own Dacia 1300 (rendered from the map's model, three-quarter view from above, site/media/drive-car/)
// parked over the pill's left edge. The roll is a 10-frame strip (22 KB) moved in steps with a transform on hover; the
// strip's first frame is the parked car (and all there is with reduced motion). A fixed 56 x 34 box: no layout shift


// r143: `kz` (the kinetic cups bundle) no longer plays on /site/; `heroCity` is the still of the city its first fold stands on
// r480b (Daniel, 16 Nov: "Spune-ne visul" goes): the contact door's label, in one place while he picks the final one.
// The Romanian is in site/i18n/ro.json under the same English key ("One coffee away", and the services line using it)
const CTA_DOOR = "One coffee away";

export function makeRender({ SITE, A, cssHref, jsHref, hkHref = "", tmc = null, lpc = null, fonts, kz, heroCity = null, canvases = {}, coffee = null }) {
  const img = (name, alt = "", cls = "", eager = false) => {
    const a = A(name);
    if (!a) return "";
    return `<img src="${a.src}"${a.w ? ` width="${a.w}" height="${a.h}"` : ""} alt="${esc(alt)}"${cls ? ` class="${cls}"` : ""}${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
  };
  const vid = (name, poster, cls = "") => {
    const a = name.startsWith("/") ? { src: name } : A(name); // a path: the film's own file, for a card whose deck cut is too small
    if (!a) return "";
    const VP = { boxesvideo_default: "m:two-minutes/boxes-poster", labBox: "m:two-minutes/lab-poster" }; // r480b (Tudor, UI 10): stills for the films that had none
    const p = (poster || VP[name]) && A(poster || VP[name]);
    // played only while on screen (site.js); nothing downloads before that
    return `<video class="lv ${cls}" data-src="${a.src}"${p ? ` poster="${p.src}"` : ""} muted loop playsinline preload="none" aria-hidden="true"></video>`;
  };

  const head = ({ title, desc, path, image, ld, preload = "", extra = "" }) => `<!DOCTYPE html><html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<meta name="theme-color" content="#FED012">
<meta name="color-scheme" content="light">
<link rel="canonical" href="${SITE}${path}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Cromatic Studios">
<meta property="og:locale" content="en_US">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${image ? SITE + image : SITE + "/og.jpg"}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="${fonts}" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link rel="stylesheet" href="${fonts}"></noscript>
<script>document.documentElement.classList.add("js")</script>${/* r455: mods (worlds). The mode is on <html> before the first paint (no flash); only where a mod applies, never on the work pages. r651: Winter mode is a season, 1 December to the end of February, by the clock in Bucharest (both edges fall in its winter time, UTC+2; ?czday=2027-03-01 looks ahead, as in mods.js, which asks the same __czSeason). Outside it a remembered choice of winter is forgotten here, before the paint, so the page is simply the normal one; a link (?mod=skywinter, and the rest of that visit in its tab, "cz-mod-link") always works */ ""}<script>(function(d,l){try{if(!/^\\/(ro\\/)?$/.test(l.pathname))return;d.classList.add("mods-ok");var m=/[?&]mod=([a-z]+)/.exec(l.search),K="cz-mod",S=window.__czSeason=function(){var q=/[?&]czday=\\d{4}-(\\d\\d)-\\d\\d(?:&|$)/.exec(l.search),n=q?q[1]-1:new Date(Date.now()+72e5).getUTCMonth();return n===11||n<2},g=function(s,k){var x=s.getItem(K);if(x==="skywinter"&&!k&&!S()){s.removeItem(K);x=null}return x},v=m?m[1]:g(sessionStorage,sessionStorage.getItem(K+"-link"))||g(localStorage);if(v==="sky"||v==="skywhite"||v==="skywinter"){d.classList.add("m-sky");if(v==="skywhite")d.classList.add("m-white");if(v==="skywinter")d.classList.add("m-winter");("__MKF__"+(v==="skywinter"?","+"__MKW__":"")).split(",").forEach(function(u){if(u.charAt(0)!=="/")return;var k=document.createElement("link");k.rel="preload";k.as="font";k.type="font/woff2";k.crossOrigin="anonymous";k.href=u;document.head.appendChild(k)});if(!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches))d.classList.add("mk-pre")}}catch(e){}})(document.documentElement,location)</script>${/* r630 · Winter's "a tree left lit for Ana" (site/winter-name.js): the name comes in the address's fragment (#for=, #pentru=), which no browser sends to a server. It is taken out of the address here, before any other script of the page, kept for this tab, and the page starts once more on the clean address: the browser's own record of the visit (performance entries) would keep it otherwise, and analytics can read that. A link opened in a page already here goes the same way, ahead of anyone who listens for a change of address. winter-name.js checks the name before showing it. Without sessionStorage: no second start, the name lives in memory */ ""}<script>(function(w,l){var K="cz-for-raw",s;try{s=w.sessionStorage}catch(e){}function f(){var m=/^#(?:for|pentru)=(.*)$/i.exec(l.hash),ok=0;if(!m)return false;w.__czFor=m[1].slice(0,240);try{history.replaceState(history.state,"",l.pathname+l.search)}catch(e){}try{s.setItem(K,w.__czFor);ok=1}catch(e){}if(ok&&!l.hash){try{w.stop()}catch(e){}l.reload()}return true}try{if(!f()&&s){var r=s.getItem(K);if(r!==null){s.removeItem(K);w.__czFor=r}}if(w.__czFor!=null&&document.documentElement.classList.contains("m-winter"))document.documentElement.classList.add("mk-for");["popstate","hashchange"].forEach(function(k){w.addEventListener(k,function(e){if(f())e.stopImmediatePropagation()},true)})}catch(e){}})(window,location)</script>${/* r356b: before the first paint (site.js set it, deferred): the wall of work was laid out without it first, a 0.78 CLS on desktop */ ""}
<link rel="stylesheet" href="${cssHref}">
<script src="${jsHref}" defer></script>${extra}
${preload}
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>` : ""}
</head><body>`;

  // r363: Google Maps directions to the studio (the destination from STUDIO, url-encoded) and a small pin for the button
  const DIR_URL = `https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent(`Cromatic Studios, ${STUDIO.street}, ${STUDIO.postalCode} ${STUDIO.city}, Romania`)}`;
  const PIN = `<svg class="ftr-pin" viewBox="0 0 16 20" width="16" height="20" aria-hidden="true"><path d="M8 19s6-6.1 6-10.6A6 6 0 0 0 2 8.4C2 12.9 8 19 8 19z" fill="#FED012" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="8" cy="8.3" r="2.2" fill="currentColor"/></svg>`;
  // r366 (Ilinca): drawn at 3x for the phones; the still is what loads, the roll strip only on the first hover or focus
  const DK = () => { const r = A("m:drive-car/dacia-1300-roll.webp"), s = A("m:drive-car/dacia-1300-parked.webp"); return r && s ? `<span class="dk" aria-hidden="true"><i class="dk-roll" style="--dk-s:url(${s.src});--dk-r:url(${r.src})"></i></span>` : ""; };
  const logo = A("logoLandscape");
  const header = (home) => `<a class="skip" href="#main">Skip to content</a>
<header class="hdr">
  <div class="wrap hdr-in">
    <a class="brand" href="/site/">${logo ? `<img src="${logo.src}" alt="Cromatic Studios" width="${logo.w}" height="${logo.h}">` : "Cromatic Studios"}</a>
    <nav class="nav" aria-label="Main">
      ${NAV.map(([h, l]) => `<a href="${h.startsWith("/") || home ? h : "/site/" + h}">${l}</a>`).join("")}
      ${/* r624 (Daniel, 22 Dec: "punem mods în loc de drive, sus, în header, și introducem drive în meniu") · where the mods apply (html.mods-ok, the home page) MODS takes the Drive button's place and the city is the last word of the menu, the car before it. Elsewhere it stays hidden and the Drive button keeps its place. */ ""}<a class="nav-drive dk-nav" href="/" aria-label="Drive in the Cromatic City">${DK()}<span>Drive</span></a>
    </nav>
    <a class="drive-btn dk-host" href="/" title="Our work as a 3D city of Bucharest, to drive through">${DK()}<span>Drive in the Cromatic City</span></a>
    <a class="drive-mini dk-host" href="/" aria-label="Drive in the Cromatic City">${DK()}<span>Drive</span></a>
    ${/* r466 · the way into the mods (worlds), next to the city, in every mod. Shown only where the head switch says a mod applies (html.mods-ok, mods.css); the list is built by mods.js. Without the mods it stays hidden. */ ""}<button class="mods-btn" type="button" aria-expanded="false" hidden><svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 12.5 7 4l6 3.5" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="3" cy="12.5" r="1.9"/><circle cx="7" cy="4" r="1.9"/><circle cx="13" cy="7.5" r="1.9"/></svg><span>MODS</span><span class="mods-cur"></span></button>
    <button class="menu-btn" aria-label="Menu" aria-expanded="false" aria-controls="mnav"><span></span><span></span></button>
  </div>
  <nav id="mnav" class="mnav" aria-label="Mobile">
    ${NAV.map(([h, l]) => `<a href="${h.startsWith("/") || home ? h : "/site/" + h}">${l}</a>`).join("")}
    <a class="drive-btn dk-host" href="/">${DK()}<span>Drive in the Cromatic City</span></a>
    ${/* r624 · where the mods apply the city is a row of the phone menu like the others, its car before the words, in place of the pill above (mods.css). r470's MODS row is gone: on a phone MODS sits in the header now, in Drive's place, so there is one way in */ ""}<a class="mnav-drive dk-nav" href="/">${DK()}<span>Drive in the Cromatic City</span></a>
  </nav>
</header>`;

  const footer = `<footer class="ftr">
  <div class="wrap ftr-in">
    <div>
      ${logo ? `<img class="ftr-logo" src="${logo.src}" alt="Cromatic Studios" width="${logo.w}" height="${logo.h}" loading="lazy">` : ""}
      <p>Independent creative studio. Strategy, identity, digital experiences, film and content. Bucharest, since 2012.</p>
    </div>
    ${/* r363 (Daniel): the address, plainly, and a way there (Google Maps directions, a new tab); the data is STUDIO's (build/seo.mjs) */ ""}<address class="ftr-addr">
      <span class="ftr-k mono">The studio</span>
      <b class="ftr-street">${STUDIO.street}</b>
      <span class="ftr-city">${STUDIO.postalCode} Bucharest, Sector 2</span>
      <a class="ftr-dir" href="${DIR_URL}" target="_blank" rel="noopener">${PIN}<span>Get directions</span></a>
      <span class="ftr-reach"><a href="mailto:${STUDIO.email}">${STUDIO.email}</a><br><a href="tel:+40728978068">${STUDIO.phone}</a></span>
    </address>
    <div class="ftr-links">
      <a href="/site/#work">Work</a><a href="/site/#services">Services</a><a href="/site/#contact">Start a project</a>
      <a href="/branding-bucharest/">Branding in Bucharest</a><a href="/coffee-branding/">Specialty coffee branding</a><a href="/beauty-medical-branding/">Medical and beauty branding</a><a href="/">Drive in the Cromatic City</a><a href="${STUDIO.legalUrl}">cromaticstudios.com</a>
    </div>
  </div>
  ${/* r139c: the last line is the strip every page ends with (build/footer.mjs fills it in, in the page's language) */ ""}<div class="cz-foot" data-czf></div>
</footer>
</body></html>`;

  const pill = (text, color, rot = 0, tag = "span") => `<${tag} class="pill" style="--pc:${color};--rot:${rot}deg">${text}</${tag}>`;

  const projectCard = (p, i) => {
    const media = p.vid ? vid(p.vid, p.vidPoster || p.img) : p.img ? img(p.img, p.name) : "";
    const badge = p.badge ? img(p.badge, "", "pc-badge") : "";
    const inner = `
      <span class="pc-media" style="--bc:${p.c};--bt:${p.t}">${media || `<span class="pc-poster">${esc(p.poster)}</span>`}${badge}</span>
      <span class="pc-body">
        <span class="pc-cat mono">${esc(p.cat)}</span>
        <span class="pc-name">${esc(p.name)}</span>
        <span class="pc-desc">${esc(p.desc)}</span>
        ${p.page ? `<span class="pc-cta">Read the case <i>→</i></span>` : p.wip ? `<span class="pc-cta mono">Work in progress</span>` : ""}
      </span>`;
    return p.page
      ? `<a class="pcard${i < 2 ? " big" : ""}" href="/work/${p.page}/">${inner}</a>`
      : `<article class="pcard">${inner}</article>`;
  };

  // r359: the boarding pass is build/boarding.mjs (filled in per language after the Romanian pages are made); `hidden`
  // = extra hidden inputs (the landings' data-lead fields)
  const contactForm = (hidden = "") => `<div data-czp-slot>${hidden}</div>`;

  // r130j: the portfolio on the lo-fi site is the map's, organised by what we do (3 + 1 domains), in a bento grid
  // of mixed sizes. Every card has a picture: its own media, else the map card's cover (case page og image or the
  // place's own photo, from covers.json), else its poster in the brand's colours.
  const DOMAINS = [
    { k: "brand", t: "Branding & Design", c: "#28C840", lead: "Strategy, names, identities, packaging: brands people repeat when you are not in the room." },
    { k: "ux", t: "UX & UI Design", c: "#B098C8", lead: "Digital experiences and products, from the first flow to the last pixel." },
    { k: "growth", t: "Growth & Content", c: "#F65342", lead: "Content, social and campaigns with taste, not tricks." },
    { k: "video", t: "Video Production", c: "#FED012", lead: "And one more: film, photo and sound, made in house.", plus: true }
  ];
  const DOMAIN_OF = {
    "Investimental": "ux", "Assetto": "ux", "The Aesthetic Court": "ux", "Craft Coffee": "ux", "ESD": "ux", "Techventures Bank": "ux", "Elithia": "ux",
    "Venevo": "ux", "Witanalytica": "ux", "Printoteca": "ux", "Artisan Coffee Gear": "ux", "Altius": "ux", "Lapterra": "ux",
    "Yoshi Izakaya": "growth", "Help 4 Brain": "growth", "Echo School": "growth", "Sticker Republic": "growth", "Litorsal": "growth", "Lacalut": "growth", "Maximag": "growth",
    "Pain Plaisir": "video", "Clinica Sante": "video", "Patiline": "video"
  };
  // sizes that tile six columns: a big square with two wides beside it, a tall one with two longs, a row of
  // three small, a long and a small, two halves; then again
  const SIZES = ["xl", "m", "m", "t", "w", "w", "s", "s", "s", "w", "s", "m", "m"];
  const MAP_ID = { "Two Min Lab": "lab", "Steam Coffee Shop": "steam", "Zdrovit": "zdrovit" };
  // TASK-074 (Daniel, 21 Oct): every Zdrovit brand is on the Zdrovit card only (no portfolio card of its own): one row of
  // all of them, under Medical Avenue; a brand with a case page is red and links to it (the map's card does the same)
  const zdPages = () => ZDROVIT_BRANDS.filter((b) => b.page).map((b) => b.page);
  const zdRow = () => {
    const list = zdSorted();
    if (!list.length) return "";
    // r366 (Daniel, 28 Oct, on a phone: "puncte roșii și numele brandului subliniat... să se alinieze mult mai bine unele
    // sub altele"): one tidy block instead of a stack of red cards: a grid of the brands, each a red dot, its name
    // underlined as the link to its case, the category as a quiet second line; a brand without a case is plain
    return `<div class="zd-park">${/* r611 (Daniel, 21 Dec): Zdrovit is the title over its brands, in place of its card with the city picture */""}<div class="zd-head"><h4 class="zd-t">Zdrovit</h4><p class="zd-sub">Beauty &amp; Supplement Park. The Zdrovit brands we work for.</p></div><ul class="zd-list">${list.map((b) => `<li>${b.page ? `<a class="zd" href="/work/${b.page}/"><b>${esc(b.name)}</b><small>${esc(b.line)}</small></a>` : `<span class="zd zd-off"><b>${esc(b.name)}</b><small>${esc(b.line)}</small></span>`}</li>`).join("")}</ul></div>`;
  };
  const placeId = (name) => "w-" + name.replace(/\W+/g, "").toLowerCase();
  const coverFor = (p, covers) => (MAP_ID[p.name] && covers["place:" + MAP_ID[p.name]]) || covers["place:" + placeId(p.name)] || (p.page && covers[p.page]) || null;
  // r373 (Daniel, 28 Oct: "desktop mai aerisit"): on a desktop the portfolio reads in calm rows of one or two, never a
  // mosaic: a feature beside a companion (7 + 5 of 12 columns), a pair of equals, one wide card; then the same rows with
  // the feature on the other side. A work in progress (Lapterra) keeps its whole row. The last row never leaves a hole:
  // one card left takes the row, two make a pair. Every card carries its desktop row in a class (b-d7, b-d5, b-d6, b-d12);
  // the phone layout (site.css, 700 px and under) keeps its own rhythm by position
  const ROWS = [[7, 5], [6, 6], [12], [5, 7], [6, 6], [12]];
  const bentoPlan = (list) => {
    const out = [];
    let r = 0;
    for (let i = 0; i < list.length;) {
      if (list[i].wip) { out.push("full"); i++; continue; }
      if (list[i].span === 12) { out.push("full"); i++; continue; } // r528: a card that asks for a whole row (OMA) takes it like a work in progress does (b-full: 12/5 on a desktop, 16/10 across a phone), the rows' rhythm unchanged
      // r611 (Daniel, 21 Dec): a card may ask for its width (dw, of 12 columns) when a card follows it; that row sits
      // outside the rhythm, so the rows after it keep theirs (Elithia 7 + Sofmedica 5, then Medcity and Dr. K a pair)
      const nx = list[i + 1];
      if (list[i].dw && nx && !nx.wip && nx.span !== 12) { out.push("d" + list[i].dw, "d" + (12 - list[i].dw)); i += 2; continue; }
      let row = ROWS[r % ROWS.length];
      r++;
      // the cards before the next full-width work (or the end) decide whether this row fits
      let left = 0;
      for (let j = i; j < list.length && !list[j].wip && list[j].span !== 12; j++) left++;
      if (left === 1) row = [12];
      else if (left < row.length) row = [6, 6];
      for (const c of row) { out.push("d" + c); i++; }
    }
    return out;
  };
  const bentoGrid = (list, covers, attrs = "") => { const plan = bentoPlan(list); return `<div class="bento bento-air"${attrs}>${list.map((p, i) => bentoCard(p, i, covers, plan[i], list.length)).join("")}</div>`; };
  // r397: a card picture says how wide it shows (site.css .bento-air), so a phone takes the 720 step (build/images.mjs)
  // and not the 960 file. "auto" first: a browser that knows it measures the lazy picture itself; the rest is for the
  // others (Safari read 100vw and took 1600 at 3x). Phones: cards 3 and 4 of every six are a pair, the rest take the row
  const CARD_D = { d7: "min(680px, 56vw)", d5: "min(480px, 40vw)", d6: "min(580px, 48vw)", d12: "min(1200px, 100vw - 40px)", full: "min(1200px, 100vw - 40px)" };
  const cardSizes = (size, i, n) => {
    const pair = size !== "full" && (i % 6 === 3 || (i % 6 === 2 && i < n - 1));
    return `auto, (max-width: 700px) ${pair ? "calc(50vw - 28px)" : "calc(100vw - 40px)"}, (max-width: 900px) ${/^d(7|5|6)$/.test(size) ? "48vw" : "calc(100vw - 40px)"}, ${CARD_D[size] || CARD_D.d12}`;
  };
  const bentoCard = (p, i, covers, plan, n = 0) => {
    const own = MAP_ID[p.name] && covers["place:" + MAP_ID[p.name]];
    // the card's pill already says the name: a cover with the same alt is read twice (Lighthouse image-redundant-alt)
    const size0 = p.wip ? "full" : plan || SIZES[i % SIZES.length];
    // r612 (Daniel, 21 Dec: "la elithia un card care sa fie mult mai bine incadrat, si in care sa se vada cat mai bine si
    // brandingul"): a card may bring a picture composed for the 4:3 cards (card). It is used where the card is 4:3 on a
    // wide screen (d7, d6); on a phone, where the card at this place in the street is a square or a portrait
    // (site.css, r367), the phone gets the old picture instead, so nothing in the composition is cut.
    // r613 (Daniel, 21 Dec: "lasam doar partea de sus la eltithia cu logo"): the card may also bring its own phone
    // framing (cardM, a 3:4 picture that also fills a square), used before the old picture; and a 12:5 card (d12)
    // takes the card picture too, since its middle band holds the whole composition
    const k6 = i % 6, ph43 = !(k6 === 0 || k6 === 4) && (!(k6 === 2 || k6 === 3) || (k6 === 2 && (i === n - 1 || (plan && plan[i + 1] === "full"))) || (k6 === 3 && plan && plan[i - 1] === "full"));
    const useCard = p.card && !p.vid && !own && /^d(6|7|12)$/.test(size0);
    const media0 = p.vid ? vid(p.vid, p.vidPoster || p.img) : own ? `<img src="${own}" alt="" loading="lazy" decoding="async">` : useCard ? img(p.card, "") : p.img ? img(p.img, "") : (() => { const u = coverFor(p, covers); return u ? `<img src="${u}" alt="" loading="lazy" decoding="async">` : ""; })();
    // r582 (Daniel, 17 Dec: "poza pain plaisir sa fie crop pe centru, nu de sus"): a card may say where its picture is cropped (pos)
    const media1a = p.pos && media0 ? media0.replace(/<img\b/, `<img style="object-position:${esc(p.pos)}"`) : media0;
    const media1 = p.vidPos && media1a ? media1a.replace(/<video\b/, `<video style="object-position:${esc(p.vidPos)}"`) : media1a; // r605: a card film may be cropped too (vidPos)
    const size = size0; // r360 (Daniel, 28 Oct): a work in progress (Lapterra) spans the whole row, with a WIP tag
    const media2 = media1 && /^<img\b(?![^>]*\bsizes=)[^>]*\bloading="lazy"/.test(media1) ? media1.replace(/^<img\b/, `<img sizes="${cardSizes(size, i, n)}"`) : media1; // r397: the card says its width (cardSizes)
    const phOld = useCard && !ph43 && (p.cardM || p.img) && A(p.cardM || p.img);
    const media = phOld ? `<picture><source media="(max-width: 700px)" srcset="${phOld.src}" sizes="${cardSizes(size, i, n).replace(/^auto, /, "")}">${media2}</picture>` : media2;
    // TASK-067: the name on a pill at the bottom (for a case, its way in: a circle in the street's colour, drawn by the
    // pill itself), the category on a chip at the top, the brief on a paper note that opens under the
    // pill (site.css). One element more than before per card: the note. TASK-153 (Coz, 3 Nov): no "Read the case" line,
    // the whole card is the link and the pill's arrow says so
    const inner = `${media ? `<span class="bc-media">${media}</span>` : `<span class="bc-poster">${esc(p.poster)}</span>`}
      <span class="bc-cat mono">${esc(p.cat)}</span>${p.wip ? `<span class="bc-wip mono" aria-label="Work in progress">WIP</span>` : ""}${p.fresh ? `<span class="bc-wip bc-fresh mono">${esc(p.fresh)}</span>` : ""}
      <span class="bc-body"><span class="bc-name">${esc(p.name)}</span><span class="bc-note"><span class="bc-desc">${esc(p.desc)}</span></span></span>`;
    // TASK-139 (Daniel, 29 Oct): the arrow's circle takes the brand's own colour (p.c); a dark one gets a light arrow
    const dk = (() => { const h = String(p.c || "").replace("#", ""); if (h.length !== 6) return false; const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); return 0.2126 * r + 0.7152 * g + 0.0722 * b < 140; })();
    const cls = `bcard b-${size}${media ? " has-media" : ""}${dk ? " bc-dk" : ""}`;
    const st = `--bc:${p.c};--bt:${p.t};--i:${i}`;
    return p.page ? `<a class="${cls}" href="/work/${p.page}/" style="${st}">${inner}</a>` : `<article class="${cls}" style="${st}">${inner}</article>`;
  };
  const workByDomain = (covers) => DOMAINS.map((d) => {
    const list = PROJECTS.filter((p) => !p.small && !p.noCard && (DOMAIN_OF[p.name] || "brand") === d.k)
      .map((p) => ({ p, w: (p.rank ? 10000 - p.rank * 100 : 0) + (p.fresh ? 10 : 0) + (p.page ? 2 : 0) + (p.img || p.vid || coverFor(p, covers) ? 1 : 0) }))
      .sort((a, b) => b.w - a.w).map((x) => x.p);
    const small = d.k === "brand";
    return `<div class="dom" style="--dc:${d.c}">
      <h3 class="dom-h">${d.plus ? `<b class="dom-plus mono">+1</b> ` : ""}<span class="dom-sw"></span>${esc(d.t)} <i class="mono">${list.length} projects</i></h3>
      <p class="dom-lead">${esc(d.lead)}</p>
      <div class="bento">${list.map((p, i) => bentoCard(p, i, covers)).join("")}</div>
      ${small ? zdRow() : ""}
    </div>`;
  }).join("");
  // r131: the portfolio by industry, the way the map lays it out in streets; each street opens its own page. TASK-071
  // (beta 4.0, Daniel: "radius prea mic, fonturile prea înghesuite"): each street opens on a card in the welcome card's
  // line (cream paper, the ink keyline, a hard shadow, a generous radius), its sign hung on it in the street's colour,
  // then the industry, the lead, the way in and the count on a disc in the street's colour
  const STREET_INFO = {
    A: { t: "Specialty coffee, food & drink", lead: "Where we grew up: coffee shops, roasters, a festival, bakeries, a craft beer, a charcuterie and a caviar farm." },
    B: { t: "Banks, investments, fintech, energy & tech", lead: "Banks, brokers, investment groups, a fintech festival, an energy company and a school of technology and digital arts, made clear and human." },
    C: { t: "Clinics, pharma & aesthetic medicine", lead: "Clinics, labs, pharma and aesthetic medicine, from Bucharest to Barcelona." },
    D: { t: "Print on demand & stickers", lead: "Two print shops with a voice: one sings, one sticks." }
  };
  const industryOf = (k) => INDUSTRIES.find((x) => x.street === k);
  // r325: a street's projects in the website's order (cases first, then those with a picture), shared by the portfolio
  // below and by the internal process deck (workStreets, build/prezentare.mjs), so the deck always lists what the site does
  // r517: a freshly delivered project (p.fresh) leads its street
  const streetList = (k, covers) => PROJECTS.filter((p) => p.street === k && !p.small && !p.noCard) /* r611: noCard = shown another way (Zdrovit: the title over its brands) */
    .map((p) => ({ p, w: (p.rank ? 10000 - p.rank * 100 : 0) + (p.fresh ? 10 : 0) + (p.page ? 2 : 0) + (p.img || p.vid || coverFor(p, covers) ? 1 : 0) }))
    .sort((a, b) => b.w - a.w).map((x) => x.p);
  const zdSorted = () => ZDROVIT_BRANDS.slice().sort((a, b) => (a.page ? 0 : 1) - (b.page ? 0 : 1) || a.name.localeCompare(b.name));
  // the portfolio as data: every street, its projects (with the picture its card shows) and, on Medical Avenue, the Zdrovit park
  const workStreets = (covers = {}) => Object.entries(STREETS).map(([k, [street, col]]) => {
    const list = streetList(k, covers);
    const small = k === "C", info = STREET_INFO[k] || { t: "", lead: "" }, ind = industryOf(k);
    const own = (p) => MAP_ID[p.name] && covers["place:" + MAP_ID[p.name]];
    return {
      k, street, col, ink: STREET_INK[k] || "#fff", t: info.t, lead: info.lead, slug: ind?.slug || null,
      cases: new Set([...list.filter((p) => p.page).map((p) => p.page), ...(small ? zdPages() : [])]).size,
      list: list.map((p) => ({ name: p.name, cat: p.cat, desc: p.desc, c: p.c, t: p.t, poster: p.poster, page: p.page || null, wip: !!p.wip, cover: own(p) || (p.img && A(p.img)?.src) || coverFor(p, covers) || null })),
      zd: small ? zdSorted().map((b) => ({ name: b.name, line: b.line, page: b.page || null, cover: (b.page && covers[b.page]) || null })) : []
    };
  }).filter((x) => x.list.length);
  // TASK-139 (Daniel, 29 Oct on r341: "never make letters like that again", no outline copies, no pill): each street
  // opens on a full-bleed band of its own diorama clip (Vera: site/media/streets/<slug>/<slug>.{mp4,webm}, -m.mp4 for
  // phones, poster.jpg / poster-m.jpg; a slow 8 s seamless loop of the street's real buildings, no text). The poster is
  // in the page from the start (no layout shift: the band has its own height); site.js gives the video its sources
  // only near the screen, never with reduced motion, Save-Data or 2g. Scroll parallax (site.js, --bp 0 → 1 while the
  // band crosses the screen): the picture moves slower than the page and settles from a slight zoom, the street's name
  // in solid CromaticSans moves faster than it; the band fades into the paper the street's cards stand on
  // r441 (TASK-152, Coz 2 Nov): the band is the clip and the street's name only: no section number, no drive pill, no pause
  // button (the clip still never plays with reduced motion, Save-Data or 2g, and stops off screen)
  const bandSlug = (street) => street.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  // r443: the band has a clip (the same test as streetBand's video), so its street card carries the pause button
  const streetHasClip = (street) => { const slug = bandSlug(street), m = (n) => A(`m:streets/${slug}/${n}`); return !!(m("poster.jpg") && (m(`${slug}.mp4`) || m(`${slug}-d2-av1.webm`) || m(`${slug}.webm`))); };
  const streetBand = (street) => {
    const slug = bandSlug(street), m = (n) => A(`m:streets/${slug}/${n}`);
    // r382 (Mira's audit: phones fetched 5.4 MB of video on a full scroll): the phone cut is the 540 px, 8 s, ~300 KB
    // re-encode (-m2.mp4, H.264) with an AV1 twin first (-m2-av1.webm, ~170-240 KB); the old -m.mp4 only as a fallback
    // r398 (desktop scroll 7.2 -> 8.9 MB once r382 started the bands at half view): the wide cut is AV1 too
    // (-d2-av1.webm, 1920x800, 190-285 KB, was VP9 540-830 KB at the same SSIM); the H.264 .mp4 stays the fallback
    const pd = m("poster.jpg"), pm = m("poster-m.jpg"), dm = m(`${slug}.mp4`), dw = m(`${slug}-d2-av1.webm`) || m(`${slug}.webm`), mm = m(`${slug}-m2.mp4`) || m(`${slug}-m.mp4`), mw = m(`${slug}-m2-av1.webm`);
    const media = pd ? `<picture class="sb-pic">${pm ? `<source media="(max-width: 700px)" srcset="${pm.src}" width="${pm.w}" height="${pm.h}">` : ""}<img src="${pd.src}" width="${pd.w}" height="${pd.h}" alt="" loading="lazy" decoding="async"></picture>` : "";
    const video = pd && (dm || dw) ? `<video class="sb-vid" muted loop playsinline preload="none" disablepictureinpicture aria-hidden="true" tabindex="-1"${dm ? ` data-d="${dm.src}"` : ""}${dw ? ` data-dw="${dw.src}"` : ""}${mm ? ` data-m="${mm.src}"` : ""}${mw ? ` data-mw="${mw.src}"` : ""}></video>` : "";
    return `<div class="street-band${pd ? " has-media" : ""}">
        <div class="sb-stage"><span class="sb-media">${media}${video}</span><i class="sb-veil" aria-hidden="true"></i></div>
        <div class="sb-copy">
          <p class="sb-name${street.length > 18 ? " is-long" : ""}" aria-hidden="true"><span class="sb-plate">${esc(street)}</span></p>
        </div>
      </div>`;
  };
  const workByStreet = (covers) => Object.entries(STREETS).map(([k, [street, col]]) => {
    const list = streetList(k, covers);
    if (!list.length) return "";
    const small = k === "C"; // TASK-074: the Zdrovit park is on Medical Avenue
    const ind = industryOf(k), info = STREET_INFO[k] || { t: "", lead: "" };
    // r373 (Daniel, 28 Oct: "de scos bulina cu numărul de proiecte pe fiecare stradă"): no count on the band or the card
    // TASK-139 (Daniel, 28 Oct: "next level, să simți că treci dintr-o categorie în alta"): each street opens on its band
    // (streetBand above), then the street's card and sign land on it (site.js sets --sp, 0 → 1)
    return `<div class="dom dom-street" id="street-${k.toLowerCase()}" style="--dc:${col};--dt:${STREET_INK[k] || "#fff"}">
      ${streetBand(street)}
      <div class="street-head">
        <div class="sh-main">
          <h3 class="sh-title"><span class="street-sign"><span class="ss-name">${esc(street)}</span></span> <span class="sh-sub">${esc(info.t)}</span></h3>
          <p class="sh-lead">${esc(info.lead)}</p>
          ${ind ? `<a class="sh-more" href="/industries/${ind.slug}/" aria-label="${esc(info.t)}: the whole street"><span>The whole street</span> <i aria-hidden="true">→</i></a>` : ""}
        </div>
        ${/* r443 (TASK-153, Daniel: WCAG 2.2.2): the band's clip can be paused from here, under the band, never on the clip; shown only once the clip plays (site.js) */ ""}${streetHasClip(street) ? `<button class="sb-pp" type="button" aria-pressed="false" aria-label="Pause the video" hidden><i aria-hidden="true"></i></button>` : ""}
      </div>
      ${bentoGrid(list, covers)}
      ${small ? zdRow() : ""}
    </div>`;
  }).join("");
  // r449: the five service pages with their home card (data.mjs: colour, what you get, for when) and the yellow heart as a drawing, not an emoji
  const SVC5 = SERVICE_PAGES.map((x) => ({ ...x, ...(SERVICE_CARDS[x.slug] || {}) })).filter((x) => x.get);
  // r450s (Daniel, 10 Nov: "mult mai mult ux, poate ui mai cool, cu niste illustrations"): one drawing per service, in code, in the
  // house shapes (flat fills, one ink line, the four-point star). Each is drawn in its END state (what a still page, a
  // reduced-motion visitor or a printer sees); the classes s5-* only say how it gets there when it plays (site.css).
  // They sit in their own element beside the text: a block with an <svg> inside is skipped by the Romanian pass.
  const S5_STAR = "M0-18C2-6 6-2 18 0 6 2 2 6 0 18-2 6-6 2-18 0-6-2-2-6 0-18Z";
  const s5svg = (inner) => `<svg viewBox="0 0 320 220" focusable="false"><g stroke="#0d0c09" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`;
  const s5who = (x, y, r, fill, d) => `<g class="s5-in" style="--d:${d}"><rect x="${x - r - 4}" y="${y + r - 3}" width="${2 * r + 8}" height="130" rx="${r + 4}" fill="${fill}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/></g>`;
  const SV5_ART = {
    // one table seen from above, two coffees, and the words that fall into one sentence (with its full stop); the dream is the star
    "brand-strategy": s5svg(`<circle cx="160" cy="114" r="92" fill="#fbfaf5"/><rect x="72" y="52" width="22" height="11" rx="5.5" fill="#fff" transform="rotate(45 104 62)"/><circle cx="104" cy="62" r="17" fill="#fff"/><circle cx="104" cy="62" r="11" fill="#0d0c09" stroke="none"/><rect x="226" y="160.5" width="22" height="11" rx="5.5" fill="#fff" transform="rotate(45 216 166)"/><circle cx="216" cy="166" r="17" fill="#fff"/><circle cx="216" cy="166" r="11" fill="#0d0c09" stroke="none"/><g transform="rotate(-14 118 164)"><rect x="100" y="142" width="36" height="46" rx="5" fill="#fff"/><path d="M108 155h20M108 164h20M108 173h12" fill="none"/></g><rect class="s5-w" style="--x:-14px;--y:-34px;--r:-18deg" x="84" y="105" width="30" height="18" rx="4" fill="#FED012"/><rect class="s5-w" style="--x:20px;--y:30px;--r:12deg" x="119" y="105" width="40" height="18" rx="4" fill="#119BFE"/><rect class="s5-w" style="--x:-30px;--y:28px;--r:24deg" x="164" y="105" width="22" height="18" rx="4" fill="#F65342"/><rect class="s5-w" style="--x:8px;--y:-32px;--r:-10deg" x="191" y="105" width="34" height="18" rx="4" fill="#B098C8"/><circle class="s5-in" style="--d:9" cx="235" cy="118" r="4.5" fill="#0d0c09" stroke="none"/><g transform="translate(274 42)"><path class="s5-spin" d="${S5_STAR}" fill="#FED012"/></g>`),
    // the three sheets of an identity, fanned out of one pile: colour, type, the mark
    "brand-identity": s5svg(`<g transform="translate(80 116) rotate(-9)"><g class="s5-fan" style="--x:80px;--r:9deg"><rect x="-40" y="-54" width="80" height="108" rx="14" fill="#fff"/><circle cy="-28" r="11" fill="#28C840"/><circle r="11" fill="#119BFE"/><circle cy="28" r="11" fill="#F65342"/></g></g><g transform="translate(240 116) rotate(9)"><g class="s5-fan" style="--x:-80px;--r:-9deg"><rect x="-40" y="-54" width="80" height="108" rx="14" fill="#fff"/><circle r="26" fill="#119BFE"/><path class="s5-spin" d="${S5_STAR}" fill="#fff"/></g></g><g transform="translate(160 108)"><g class="s5-pop"><rect x="-47" y="-62" width="94" height="124" rx="16" fill="#0d0c09"/><text y="17" text-anchor="middle" font-size="50" font-weight="800" letter-spacing="-1.5" fill="#fbfaf5" stroke="none">Aa</text></g></g>`),
    // a page being built block by block, its phone twin, and the pointer that arrives on the button
    "websites-apps": s5svg(`<rect x="30" y="28" width="216" height="162" rx="14" fill="#fbfaf5"/><path d="M30 54h216" fill="none"/><circle cx="48" cy="41" r="4" fill="#F65342" stroke-width="1.5"/><circle cx="62" cy="41" r="4" fill="#FED012" stroke-width="1.5"/><circle cx="76" cy="41" r="4" fill="#28C840" stroke-width="1.5"/><rect class="s5-in" style="--d:0" x="46" y="68" width="104" height="48" rx="8" fill="#FED012"/><rect class="s5-in" style="--d:1" x="162" y="72" width="52" height="8" rx="4" fill="#0d0c09" stroke="none"/><rect class="s5-in" style="--d:2" x="162" y="87" width="36" height="8" rx="4" fill="#0d0c09" stroke="none"/><rect class="s5-in" style="--d:3" x="162" y="102" width="44" height="16" rx="8" fill="#0d0c09" stroke="none"/><rect class="s5-in" style="--d:4" x="46" y="128" width="54" height="46" rx="8" fill="#fff"/><rect class="s5-in" style="--d:5" x="110" y="128" width="54" height="46" rx="8" fill="#fff"/><rect class="s5-in" style="--d:6" x="174" y="128" width="54" height="46" rx="8" fill="#fff"/><rect x="222" y="70" width="72" height="134" rx="14" fill="#fff"/><rect class="s5-in" style="--d:7" x="232" y="86" width="52" height="42" rx="7" fill="#28C840"/><rect class="s5-in" style="--d:8" x="232" y="138" width="44" height="7" rx="3.5" fill="#0d0c09" stroke="none"/><rect class="s5-in" style="--d:9" x="232" y="151" width="30" height="7" rx="3.5" fill="#0d0c09" stroke="none"/><rect class="s5-in" style="--d:10" x="232" y="170" width="52" height="18" rx="9" fill="#F65342"/><g transform="translate(186 108)"><path class="s5-cur" d="M0 0v23l6-6 5 10 5-2.500-5-10h9z" fill="#fff" stroke-width="2"/></g>`),
    // the slate claps, the sound comes up: film, with post and sound in house
    "video-production": s5svg(`<rect x="70" y="96" width="180" height="104" rx="14" fill="#fbfaf5"/><circle cx="114" cy="148" r="25" fill="#FED012"/><path d="M107 136v24l20-12z" fill="#0d0c09"/>${[[158, 16], [172, 38], [186, 24], [200, 48], [214, 20], [228, 32]].map(([x, h], i) => `<rect class="s5-bar" style="--d:${i}" x="${x}" y="${148 - h / 2}" width="7" height="${h}" rx="3.5" fill="#0d0c09" stroke="none"/>`).join("")}<g class="s5-clap"><rect x="70" y="66" width="180" height="24" rx="8" fill="#0d0c09"/><path d="M96 67h18l-11 22H85zM136 67h18l-11 22h-18zM176 67h18l-11 22h-18zM216 67h18l-11 22h-18z" fill="#fbfaf5" stroke="none"/></g>`),
    // one reel, one heart, and the crowd that gathers in front of it
    "social-media-content": s5svg(`<rect x="116" y="12" width="88" height="134" rx="16" fill="#fbfaf5"/><path class="s5-beat" d="M160 96c-24-16-26-38-12-40 7-1 11 4 12 8 1-4 5-9 12-8 14 2 12 24-12 40z" fill="#FED012"/><rect x="134" y="114" width="52" height="8" rx="4" fill="#0d0c09" stroke="none"/><rect x="134" y="127" width="30" height="8" rx="4" fill="#0d0c09" stroke="none"/>${[[-4, "#fff"], [40, "#119BFE"], [84, "#fff"], [236, "#28C840"], [280, "#FED012"], [326, "#119BFE"]].map(([x, c], i) => s5who(x, 158, 13, c, i * 2 + 1)).join("")}${[[-28, "#28C840"], [18, "#FED012"], [62, "#0d0c09"], [110, "#fff"], [160, "#F65342"], [210, "#119BFE"], [258, "#fff"], [304, "#F65342"], [350, "#FED012"]].map(([x, c], i) => s5who(x, 192, 17, c, i * 2)).join("")}`)
  };
  const SV5_DREAM = { "brand-strategy": "Branding", "brand-identity": "Branding", "websites-apps": "Website / App", "video-production": "Video", "social-media-content": "Growth & Social" }; // the boarding pass chip (build/boarding.mjs, data-v) each card ticks on the way to #contact
  const STREET_INK = { A: "#0d0c09", B: "#0d0c09", C: "#0d0c09", D: "#0d0c09", E: "#0d0c09" }; // r387: ink on the Coffee green (8.9:1) and the Fintech blue (6.4:1), was white (2.22, 2.93)
  const SITE_TITLE = "Cromatic Studios · Branding & digital experiences, Bucharest"; // r356: <= 60 characters (the home page now)
  // r356: <= 155 characters
  const HOME_DESC = "Independent brand studio in Bucharest since 2012. Strategy, identity, digital experiences, film and content for indie brands. One coffee away.";
  function home(covers = {}) {
    const ld = { "@context": "https://schema.org", "@graph": [
      studioNode(SITE, SAME_AS),
      { "@type": "WebSite", "@id": `${SITE}/#website`, url: `${SITE}/`, name: "Cromatic Studios", publisher: { "@id": `${SITE}/#studio` }, inLanguage: ["en", "ro"] },
      { "@type": "WebPage", "@id": `${SITE}/site/#page`, url: `${SITE}/site/`, name: SITE_TITLE, isPartOf: { "@id": `${SITE}/#website` }, about: { "@id": `${SITE}/#studio` }, mainEntity: { "@id": `${SITE}/site/#faq` }, inLanguage: "en" },
      { "@type": "FAQPage", "@id": `${SITE}/site/#faq`, mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
      { "@type": "ItemList", "@id": `${SITE}/site/#work`, name: "Case studies by Cromatic Studios", itemListElement: PROJECTS.filter((p) => p.page).filter((p, i, a) => a.findIndex((q) => q.page === p.page) === i).map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/work/${p.page}/`, name: p.name })) },
      { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Cromatic Studios", item: `${SITE}/site/` }] }
    ] };
    // r143 (Daniel): the first fold is no longer the kinetic cups. It is the city, Coffee Street, under the words of the
    // drive's opening (site/onboarding/intro-lab/engine.js): the pill turns place → facade → brand once, then rests
    const hc = heroCity;
    // TASK-106 (Daniel: "a very cool animated banner that takes you to the map"): a muted loop of the city from the
    // Lottie stories (Steam by day, OMA, the Aesthetic Court, Steam by night, the fountain, the Fintech Blvd drift),
    // a landscape cut for screens and the stories' own 9:16 for phones. The still above stays the poster and the LCP:
    // site.js gives the video its sources only after load, only while the hero is on screen, never with reduced motion,
    // Save-Data or a 2g connection. The whole card goes to the map (.hc-hit); the buttons keep their own links.
    // TASK-139 (Daniel, 29 Oct): the first fold is the drive. Vera's 9 s loop (site/media/drive-loop/, 2:1 and a 4:5
    // phone cut) fills the hero card, its first frame is the poster and the LCP; the "Drive it yourself" band it was
    // made for is gone. site.js gives the video its sources only after load, only while the hero is on screen, never
    // with reduced motion, Save-Data or a 2g connection. The whole card goes to the map (.hc-hit)
    const dl = (n) => A(`m:drive-loop/${n}`);
    const hp = { d: dl("poster.jpg"), m: dl("poster-m.jpg") };
    // r358 (Daniel, 28 Oct): the city banner at the end plays the old hero loop (site/media/hero/, TASK-106), so the two
    // bands on the page carry two different videos
    const hv = (n) => A(`m:hero/${n}`);
    const tp = { d: hv("poster.jpg"), m: hv("poster-m.jpg") };
    const heroVideo = (alt = false) => {
      const dm = alt ? hv("drive-d.mp4") : dl("drive-loop.mp4"), dw = alt ? hv("drive-d2-av1.webm") || hv("drive-d-av1.webm") : dl("drive-loop-d2-av1.webm") || dl("drive-loop.webm"), mm = alt ? hv("drive-m2.mp4") : dl("drive-loop-m2.mp4"), mw = alt ? hv("drive-m2-av1.webm") : dl("drive-loop-m2-av1.webm"); // r382: the lighter phone cuts (8 s, 480-540 px, AV1 + H.264, <= 310 KB); r398: the desktop AV1 cuts (-d2-av1: drive-loop 1920x960 353 KB, was VP9 1.14 MB; hero 1600x900 561 KB, was AV1 1.17 MB)
      if (!dm && !dw) return "";
      return `<video class="hc-vid" muted loop playsinline preload="none" disablepictureinpicture aria-hidden="true" tabindex="-1"${dm ? ` data-d="${dm.src}"` : ""}${dw ? ` data-dw="${dw.src}"` : ""}${mm ? ` data-m="${mm.src}"` : ""}${mw ? ` data-mw="${mw.src}"` : ""}></video>
    <button class="hc-pp" type="button" aria-pressed="false" aria-label="Pause the animation" hidden><i aria-hidden="true"></i></button>`;
    };
    // TASK-139 (Daniel, 29 Oct): right under the hero, /onboarding/'s wall of work (three rows that slide in opposite
    // directions with the scroll, site.js), the covers /onboarding/ uses, every case page of PROJECTS once. The picture
    // alone at rest; the name comes up on hover or focus (a first tap shows it on a touch screen, the second opens it)
    const WALL_DIR = new URL("./onboarding/media/covers/", import.meta.url).pathname;
    // tm-domino-card (Daniel, 15 Dec: the coffee domino on every Two Minutes card): a case may show another file from the
    // covers folder than its own <slug>.webp (560 x 380 like the rest); the old file stays where it is, live serves it
    // yoshi-photos (Daniel, 17 Dec: "change it with the new one"): Yoshi's cover is the chef in the YOSHI apron (LOW-RES-27), a new file
    const COVER_FILE = { "two-minutes": "two-minutes-domino", "yoshi-izakaya": "yoshi-izakaya-bowl" }; // r588 (Daniel, 17 Dec): the tuna bowl in front of the YOSHI apron (CRO02135), cropped on the logo and the food
    const coverFile = (pg) => COVER_FILE[pg] || pg;
    // r349: wall(true) is the first fold: the line over it (white on a soft dark scrim behind the words only), the
    // first covers load at once (they are the first paint now); the rows still only follow the normal scroll
    // r377 (Daniel, 29 Oct: out with Echo School, Printoteca and Sticker Republic; in with Craft Coffee, Two Minutes,
    // Steam, Sip and Berero; Altius' logo centred on its cover): the wall's picks are deliberate now, not "every case
    // page with a cover". WALL_ROWS is the order, row by row. Each row is a loop (it runs on its own copy), so what
    // matters is the circle: light, dark and colour covers alternate and the streets mix, so two alike never touch, the
    // wrap-around included. Where each circle starts is set by the first paint: the scroll-linked offset opens row 1
    // around its 3rd cover, row 2 on its last ones and row 3 around its 4th-5th (1280-1440 wide; a phone sees one of
    // those), so the five new picks and Altius sit there: Altius + Craft Coffee, Berero + Steam (Investimental is the
    // phone's middle one), Sip + Two Minutes. WALL_OUT stays off on purpose. A project with a cover in neither list is
    // reported by the build, so a new cover is never dropped silently. PROJECTS and the case pages are not touched.
    // r395 (Daniel, 30 Oct: two paintings from the mural at the studio on the wall): WALL_MURALS are not cases. They take
    // every effect of the wall (the CRT, its scanlines and glitches, the drift and the scroll) but no link, no name card,
    // no focus, and the wall's pointer and tap handling (site.js) ignores them. One in row 1, one in row 3, both where
    // the first paint lands, between a light and a dark cover
    const WALL_MURALS = new Set(["mural-1", "mural-2"]);
    const WALL_ROWS = [
      ["antila", "unchain-festival", "altius", "craft-coffee", "mural-1", "bepco", "yoshi-izakaya", "elithia", "techventures-bank", "the-aesthetic-court", "artisan-coffee-gear", "venevo"],
      ["assetto", "arca-resort", "toskani-med", "kompus", "witanalytica", "clinica-sante", "unde", "investimental", "casa-berero", "steam"],
      ["oma-coffee", "routine-paris", "patiline", "sip-coffee-wine", "two-minutes", "mural-2", "longshield", "slow-coffee-festival", "infinity-capital", "pain-plaisir", "esd"],
    ];
    const WALL_OUT = new Set(["echo-school", "printoteca", "sticker-republic"]);
    const wall = (first = false) => {
      const byPage = new Map();
      PROJECTS.forEach((x) => { if (x.page && !byPage.has(x.page)) byPage.set(x.page, x); });
      const cover = (pg) => existsSync(WALL_DIR + pg + ".webp");
      const has = (pg) => (WALL_MURALS.has(pg) || byPage.has(pg)) && cover(pg);
      const rows = WALL_ROWS.map((r) => r.filter(has).map((pg) => (WALL_MURALS.has(pg) ? { mural: true, page: pg } : byPage.get(pg))));
      if (!wall.checked) {
        wall.checked = true;
        const picked = new Set(WALL_ROWS.flat());
        const gone = WALL_ROWS.flat().filter((pg) => !has(pg)); // a mural needs only its cover
        const loose = [...byPage.keys()].filter((pg) => !picked.has(pg) && !WALL_OUT.has(pg) && cover(pg));
        if (gone.length) console.warn(`[wall] picked but without a project or a cover (skipped): ${gone.join(", ")}`);
        if (loose.length) console.warn(`[wall] cover but not on the wall and not in WALL_OUT: ${loose.join(", ")}`);
      }
      if (rows.some((r) => r.length < 3)) return "";
      if (first) wall.lead = rows[0].slice(0, 2).map((x) => x.page); // r381: preloaded in the head (the first paint shows row 1 from its start)
      // r454 (Daniel, 10 Nov: "la Steam aș vrea să scrie doar Steam și poate le mai scurtăm pe unde se poate, să fie pe un singur
      // rând"): the caption on a set is the brand as people say it, one line; the link still carries the full name (aria-label)
      const HEART_NAME = { steam: "Steam", "unchain-festival": "Unchain", "the-aesthetic-court": "Aesthetic Court", "arca-resort": "ARCA", "slow-coffee-festival": "Slow Coffee", "sip-coffee-wine": "Sip", "techventures-bank": "Techventures" };
      const card = (x, hid, k = 99) => x.mural ? `<div class="pw-case pw-mural" data-k="${x.page}"${hid ? ' aria-hidden="true"' : ""}><img src="/onboarding/media/covers/${x.page}.webp" alt="${hid ? "" : "Mural at the Cromatic Studios studio"}" loading="${first && !hid && k < 5 ? "eager" : "lazy"}" decoding="async" width="560" height="380"></div>` : `<a class="pw-case" href="/work/${x.page}/" data-p="${x.page}" style="--bc:${x.c};--bt:${x.t}"${hid ? ' aria-hidden="true" tabindex="-1"' : ""}><img src="/onboarding/media/covers/${coverFile(x.page)}.webp" alt="" loading="${first && !hid && k < 5 ? "eager" : "lazy"}"${first && !hid && k < 3 ? ' fetchpriority="high"' : ""} decoding="async" width="560" height="380"><span class="pw-name"${hid ? ' aria-hidden="true"' : ""}>${esc(HEART_NAME[x.page] || x.name)}</span></a>`.replace('<a class="pw-case"', HEART_NAME[x.page] && !hid ? `<a class="pw-case" aria-label="${esc(x.name)}"` : '<a class="pw-case"'); // r387: the card's name names the link, the cover is alt="" (image-redundant-alt)
      // r450 (Daniel, 10 Nov, on r449: "nu arata bine cu tv-urile de dimnesiuni diferite si nici textul pe negru mult. vreau alta
      // solutie, mult mai creativa si vizuala"). The first fold is a still composition: the title in ink on the paper, sets of one
      // size standing still. r452 (Daniel, 10 Nov: "Hai să renunțăm la sortarea pe servicii în hero"): no service keys here any more,
      // the services live in their own section under the fold (.sv5); the fold is the title, the heart, the offer and the two ways on.
      // r451: the first eight are the phone's heart (eight bigger sets, the other eight are not even fetched there). Pictures that read on a small tube: the pale ones (white boxes, a logo on white) are out.
      // r466 (Daniel, 11 Nov: "de pe televizoare, hai sa scoatem echo school, yoshi investimental elithia si sa introducem oma venevo aesthetics court arca"): each one swapped in at the same place
      const F5_PICK = ["two-minutes", "steam", "oma-coffee", "clinica-sante", "casa-berero", "unchain-festival", "pain-plaisir", "venevo", "antila", "slow-coffee-festival", "sip-coffee-wine", "techventures-bank", "the-aesthetic-court", "bepco", "arca-resort", "patiline"].filter(has).map((pg) => byPage.get(pg));
      // r456/r457 (Daniel, on beta 4.41: "closer than ever"; the type leads: a bigger title, "brand experiences" the one thing to
      // look at, in yellow): the lead-in and the key words are two spans, the key words yellow on their own ink plate (site.css r457).
      const h1 = `<h1 class="pw-h" id="pw-h">We’re here <span class="pw-l">for the brand</span> <span class="pw-k pw-x">experiences</span> <span class="pw-heart" aria-hidden="true"></span></h1><script>${/* r380 (beta): the h1's "signal lock". Split into inline word spans before the first paint (no flash, no layout change, the same line breaks, still one text block for LCP); the h1 keeps its real text, read once through aria-label. r456: the split goes into the lead-in and the key words' spans; the key words are .si-k. Never with reduced motion. */ ""}(function(){var h=document.getElementById("pw-h");if(!h||!h.animate||matchMedia("(prefers-reduced-motion: reduce)").matches)return;var i=0,k0=-1;h.setAttribute("aria-label",h.textContent.replace(/\\s+/g," ").replace(/💛/g,"").trim());var sp=function(el,key){[].slice.call(el.childNodes).forEach(function(n){if(n.nodeType===3){var f=document.createDocumentFragment();n.data.split(/(\\s+)/).forEach(function(p){if(!p)return;if(/^\\s+$/.test(p)){f.appendChild(document.createTextNode(p));return;}var s=document.createElement("span");s.className=key?"si-w si-k":"si-w";s.setAttribute("aria-hidden","true");s.textContent=p;s.setAttribute("data-t",p);s.style.setProperty("--i",i);if(key&&k0<0)k0=i;i++;f.appendChild(s);});el.replaceChild(f,n);}else if(n.nodeType===1){var c=n.classList;if(c.contains("pw-l")||c.contains("pw-k"))sp(n,key||c.contains("pw-k"));else n.style.setProperty("--i",i);}});};sp(h,false);h.style.setProperty("--n",i);h.style.setProperty("--k0",Math.max(k0,0));h.classList.add("si");})();</script>`;
      const say = `<div class="f5-say"><p class="pw-offer"><span class="pw-o1">Strategy, identity, digital experiences, film and content for indie brands.</span> <span class="pw-o2">Made in <em>Bucharest</em> since 2012.</span></p>
<p class="pw-cta"><a class="btn pw-dream" href="#contact">${CTA_DOOR}</a> <a class="pw-city" href="/city/">or drive in the Cromatic City</a>${/* r627: Winter's first screen has the way to the work too (mods.css shows it only there) */ ""} <a class="pw-work" href="#work">See the work</a></p>
</div>`; /* r480 (Daniel 10 Nov, "se adaugă un buton de contact care duce la boarding pass"; audits Nov): the door to contact in the fold, the city as a text link beside it */ /* r471 (Daniel, 12 Nov: "Made in Bucharest since 2012. - al doilea rand. si mai frumos formatate aceste doua fraze"): the offer and its signature, two lines always; r471b: the city is the one emphasised word (site.css r471b) */ // r457 (Daniel: "nici butonul de Drive ... poate chiar îl scoatem"): no way on in the fold at all; the drive stays in the menu and further down
      wall.lead = F5_PICK.slice(0, 3).map((x) => x.page);
      const sets = `<div class="pw-rows"><div class="pw-row pw-still">${F5_PICK.map((x, k) => card(x, false, k < 8 ? Math.min(k, 4) : 99)).join("")}</div></div>`.replace(/ decoding="async"/g, ' decoding="async" data-f5'); // data-f5: build/images.mjs gives these the heart's own sizes
      // r451: before the first paint, whether the tubes will be drawn (WebGL2, motion allowed): then the sets wait switched off and the rig switches them on; site.js takes the class back if it cannot
      const pre = `<script>try{if(window.WebGL2RenderingContext&&window.IntersectionObserver&&!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("crt-w")}catch(e){}</script>`;
      return `<section class="pwall pw-first f5 f5c" aria-labelledby="pw-h">${pre}
    <div class="f5-h">${h1}</div>
    ${say}
    <div class="f5-wall">${sets}</div>
    <script>${/* r472d (Daniel, 12 Nov: "daca facem textul mai mic in proportie cu inima, cum reusim? mai ales pe desktop?"): the title takes its size from the heart, not from the screen. Before the first paint (the heart's box is known from its pictures' width and height, no font needed) and on every resize: the heart's height (--hh) and the title's column (--tw) go on the fold; site.css r472d sets the title from them. Never a transform; without this script the r472 clamp stays. */ ""}(function(){var s=document.currentScript.parentNode,r=s.querySelector(".pw-still");if(!r)return;var f=function(){var h=r.offsetHeight,w=parseFloat(getComputedStyle(s).gridTemplateColumns)||0;if(!h||!w)return;s.style.setProperty("--hh",h+"px");s.style.setProperty("--tw",w+"px");s.classList.add("hfit")};f();var q=0;addEventListener("resize",function(){cancelAnimationFrame(q);q=requestAnimationFrame(f)})})()</script>
  </section>`;
    };
    // r381: the wall's first two covers (row 1 from its start: what the first paint shows, before site.js slides the
    // rows; the phones' LCP, 2.67 s on PSI) are fetched from the head, at high priority, not after the CSS and the fonts
    // hero-cards: the first fold. The title, much bigger, set as a staircase across the screen (the lead-in, the rest of it,
    // then the key word in yellow, as wide as the screen); the work around it as cards in the air, at different depths, some
    // behind the type and some in front of it. Two layers of cards (back under the type, front over it), each card a real
    // link to its case. Its place at rest is plain CSS (left/top in % of the stage, depth and tilt as custom properties), so
    // the first paint, a page without script and reduced motion all show the same still composition; site/hero-cards.js
    // only adds offsets to it (springs: the drift, the wake of the pointer, the scroll's push, the gather into the heart).
    // HK: [page, x%, y%, z px, tilt deg, layer, phone x%, y%, z, tilt]; x and y are where the card is SEEN (its centre on
    // the screen, in % of the stage), the stylesheet moves it out along its depth so the perspective brings it back there.
    // On a phone y is the row's offset from the middle of the room between the title's lines (--bc in the stylesheet).
    // A phone shows six (Daniel, 3 Dec: "6 or 7 cards instead of 11, bigger"; a film still, a mark, packaging, product
    // photography, a website, a TV spot), laid out the way Luca's spec (motion-spec.md, B6) asks: size from the distance to
    // the middle, two near cards (about 44vw: Steam, Pain Plaisir) bleeding about a third off the left and right edges,
    // the left one higher, four far ones (about 26vw) in the room between "for the brand" and "experiences", each leaning to
    // its own side, neighbours that differ in colour; Berero is a far card here (desktop keeps it near). They end as a
    // fanned hand (site/hero-cards.js; ?phone=sheet and ?phone=deck show the other two endings); the other fourteen are
    // display:none there and lazy. Films on a desktop only, one at a time: Steam's pour (the nearest
    // card) after load; Routine's bottle while the pointer is on it.
    const heroCards = () => {
      const byPage = new Map();
      PROJECTS.forEach((x) => { if (x.page && !byPage.has(x.page)) byPage.set(x.page, x); });
      const cover = (pg) => existsSync(WALL_DIR + pg + ".webp");
      const SHORT = { steam: "Steam", "yoshi-izakaya": "Yoshi", "the-aesthetic-court": "Aesthetic Court", "arca-resort": "ARCA", "slow-coffee-festival": "Slow Coffee", "sip-coffee-wine": "Sip", "techventures-bank": "Techventures", "casa-berero": "Berero" };
      const VID = { steam: "m:covers/steam-cut", "routine-paris": "m:covers/routine" };
      const HK = [
        ["two-minutes", 66, 7, -250, -6, "b", 70, -11, -400, 3],
        ["steam", 79, 46, 190, 5, "f", 7, -6, 82, -5, 3],
        ["oma-coffee", 11, 29, -380, 8, "b", null],
        ["clinica-sante", 57, 69, -440, -5, "b", 30, 8, -380, -3],
        ["casa-berero", 38, 43, 70, -4, "b", 62, 1, -420, 2],
        ["yoshi-izakaya", 50, 43, -164, -1, "b", 40, -13, -380, -3], // round 5: Unchain out (Daniel); Yoshi takes Unchain's place on a phone. Round 6: back in the desktop field (Antila is the eye)
        ["pain-plaisir", 11, 44, 150, -8, "f", 93, 9, 82, 5, 3],
        ["venevo", 52, 53, -520, -10, "b", null],
        ["antila", 86, 72, -260, 9, "b", null],
        ["slow-coffee-festival", 8, 66, -220, 6, "b", null],
        ["sip-coffee-wine", 36, 24, -900, -12, "b", null],
        ["techventures-bank", 31, 70, -320, 4, "b", null],
        ["the-aesthetic-court", 50, 34, -820, 3, "b", null],
        ["bepco", 24, 37, -960, -3, "b", null],
        ["arca-resort", 69, 56, -1000, 7, "b", null],
        ["patiline", 47, 10, -480, 4, "b", null],
        ["routine-paris", 95, 47, 230, -7, "f", null],
        ["kompus", 25, 52, -620, 10, "b", null],
        ["assetto", 90, 33, -700, -8, "b", null],
        ["infinity-capital", 86, 8, -420, -6, "b", null],
      ].filter(([pg]) => byPage.has(pg) && cover(pg));
      if (HK.length < 12) return "";
      const HKL = glLayout(HK); // hero-gl: the desktop composition (golden angle around a clear centre and the eye in it: 14 at rest and 6 waiting), site/hero-gl-layout.mjs
      let eager = 0;
      // round 5, 4:3 cards: a cover whose words run to its sides is fitted to the card's width instead of cut, its flat
      // ground continued above and below (the canvas repeats the cover's edge; the picture's own box shows this colour)
      const FITW = { "infinity-capital": "#505D6F", patiline: "#FFFFFF" };
      // round 6 (Daniel: Antila in the middle "cu alt preview, nu cu ăla"): a card may have its own picture for the fold
      // (560 x 380 like the covers, the 4:3 middle composed for the card); the cover stays the project's everywhere else
      const HK_IMG = { antila: "antila-hero" };
      const card = ([pg, x, y, z, r, , mx, my, mz, mr, mzi, wait, xr, yr, rr, zr, eye], i) => {
        const p = byPage.get(pg), ph = mx != null, v = VID[pg] && A(VID[pg]);
        const ld = ph && eager++ < 6 ? "eager" : "lazy";
        return `<a class="hk-c${ph ? "" : " hk-d"}${wait ? " hk-w" : ""}${eye ? " hk-e" : ""}${FITW[pg] ? " hk-fw" : ""}" href="/work/${pg}/" aria-label="${esc(p.name)}" data-i="${i}"${v ? ` data-v="${v.src}"${pg === "steam" ? " data-vm" : ""}` : ""} style="--x:${x};--y:${y};--z:${z};--r:${r}${FITW[pg] ? `;--fb:${FITW[pg]}` : ""}${xr != null ? `;--xr:${xr};--yr:${yr};--zr:${zr};--rr:${rr}` : ""}${ph ? `;--mx:${mx};--my:${my};--mz:${mz};--mr:${mr}${mzi ? `;--mzi:${mzi}` : ""}` : ""}"><span class="hk-in"><i class="hk-p hk-py"></i><i class="hk-p hk-pb"></i><img src="/onboarding/media/covers/${HK_IMG[pg] || coverFile(pg)}.webp" alt="" width="560" height="380" loading="${ld}" decoding="async" data-hk><span class="hk-n" aria-hidden="true">${esc(SHORT[pg] || p.name)}</span></span></a>`;
      };
      const layer = (l) => HKL.map((c, i) => (c[5] === l ? card(c, i) : "")).join("");
      const h1 = `<h1 class="hk-h" id="hk-h" data-i18n="block"><span class="hk-a">We’re here</span> <span class="hk-b">for the brand</span> <span class="hk-k">experiences</span></h1>`;
      return `<section class="hk" id="hk" aria-labelledby="hk-h"><script>${/* before the first paint: the scroll moment exists only where the springs will run (motion allowed); without it the fold is one screen, still */ ""}try{if(/[?&]type=over\\b/.test(location.search))document.documentElement.classList.add("hk-over");if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&window.requestAnimationFrame)document.currentScript.parentNode.classList.add("hk-live")}catch(e){}</script>
    ${HK_GL_PRE}<div class="hk-type">
      ${h1}
      <div class="hk-say"><p class="pw-offer hk-o"><span class="pw-o1">Strategy, identity, digital experiences, film and content for indie brands.</span> <span class="pw-o2">Made in <em>Bucharest</em> since 2012.</span></p>
<p class="pw-cta hk-cta"><a class="btn pw-dream" href="#contact">${CTA_DOOR}</a> <a class="pw-city" href="/city/">or drive in the Cromatic City</a></p></div>
    </div>
    <div class="hk-stage hk-back">${layer("b")}</div>
    <div class="hk-stage hk-front">${layer("f")}</div>
  </section>`;
    };
    const wallFirst = wall(true);
    // hero-cards (Daniel, 3 Dec: premotio.com as the example for the first fold, "bigger visuals with typography on top"):
    // the TVs make way for the work itself, cards in the air around a bigger title, that gather into the heart on scroll.
    // The TVs stay one ?hero=tvs away (an inert <template> swapped in before the first paint, scripts and all) for the A/B.
    const hk = heroCards();
    const wallPre = hk ? "" : (wall.lead || []).map((pg) => `<link rel="preload" as="image" href="/onboarding/media/covers/${coverFile(pg)}.webp" fetchpriority="high">`).join("\n");
    const preload = wallPre || (false && hp.d ? `${hp.m ? `<link rel="preload" as="image" href="${hp.m.src}" media="(max-width: 700px)" fetchpriority="high">\n` : ""}<link rel="preload" as="image" href="${hp.d.src}"${hp.m ? ' media="(min-width: 701px)"' : ""} fetchpriority="high">` : "");
    return `${head({ title: SITE_TITLE, desc: HOME_DESC, path: "/site/", ld, preload, extra: hk && hkHref ? `<script src="${hkHref}" async></script>` : "" })}
${header(true)}
<main id="main">
  ${/* r349 (Daniel, new order): the wall of work is the first fold, under one line; then the four chapters; then the
     drive (half a screen) where the "place, facade, brand" fold was; then the streets */ ""}${hk ? `${hk}<template id="hk-tvs">${wallFirst}</template><script>if(/[?&]hero=tvs(&|$)/.test(location.search)){(function(){var t=document.getElementById("hk-tvs"),h=document.getElementById("hk");h.parentNode.replaceChild(document.importNode(t.content,true),h);document.documentElement.classList.add("hk-off")})()}</script>${/* stellar-527 · Stellar keeps its star heart (Daniel 22 Dec: "vreau inima din stele"): its hero is the TVs fold the mod was drawn on, laid next to the cards (never instead of them) and shown only under html.m-sky (mods.css); without its CRT tubes. Before the first paint when the visit opens in the mod, else when the mod is switched on (mods.js). */ ""}<script>(function(d){var t=d.getElementById("hk-tvs"),h=d.getElementById("hk");if(!t||!h)return;window.__czMkTv=function(){if(d.querySelector(".pwall.pw-first"))return;var f=d.importNode(t.content,true),c=f.querySelector("script"),s=f.querySelector(".pwall");if(c&&/crt-w/.test(c.textContent))c.parentNode.removeChild(c);if(s)s.classList.add("mk-tv");h.parentNode.insertBefore(f,h.nextSibling)};if(d.documentElement.classList.contains("m-sky"))window.__czMkTv()})(document)</script>` : wallFirst}

  ${/* r449 (Daniel, 10 Nov: "sa facem cardurile de servicii si zona asta cat mai UX si clara"): one services section, the five
     service pages in the order of the road (from a dream to a crowd). Each card: what you get, for when, one link. The
     text is there from the first paint (no reveal). It replaces the four chapters here and "What we carry" further down. */ ""}<section id="services" class="sec sv5">
    <div class="wrap">
      <p class="eyebrow mono">Services</p>
      <h2 class="sv5-h">How we help you along the <em>way</em>.</h2>
      <p class="sv5-lead">Five things we do, in the order most brands need them. Start wherever you are.</p>
      ${/* r450s: the five as stops on one road. A stop's head (name + "for when") is always in view and is the control; its
         panel (the drawing, "you get", the two ways on) opens beside it on a wide screen and under it on a phone, one at
         a time. All ten phrases are in the document from the start; with no script every panel is simply open. */ ""}<ol class="sv5-list">
        ${SVC5.map((x, i) => `<li class="sv5-card${i ? "" : " on"}" style="--sc:${x.c};--i:${i + 1}">
          <div class="sv5-head">
            <h3><button type="button" id="sv5-b${i}" aria-expanded="${i ? "false" : "true"}" aria-controls="sv5-p${i}">${esc(x.name)}</button></h3>
            <p class="sv5-p sv5-when"><span class="mono">For when</span> ${esc(x.when)}</p>
          </div>
          <div class="sv5-panel" id="sv5-p${i}" role="region" aria-labelledby="sv5-b${i}">
            <div class="sv5-art" aria-hidden="true">${SV5_ART[x.slug] || ""}</div>
            <div class="sv5-body">
              <p class="sv5-p"><span class="mono">You get</span> ${esc(x.get)}</p>
              <div class="sv5-act"><a class="sv5-go" href="/services/${x.slug}/" aria-describedby="sv5-b${i}">See how we do it <i>→</i></a><a class="sv5-start" href="#contact" data-dream="${esc(SV5_DREAM[x.slug] || "")}">Start a project</a></div>
            </div>
          </div>
        </li>`).join("")}
      </ol>
      <p class="sv5-end">Not sure where you start? We are <a href="#contact">${CTA_DOOR.toLowerCase()}</a>, and we will find the place together.</p>
    </div>
  </section>

  <section class="hero hero-city hc-half" aria-labelledby="hc-h">
   <div class="hc-card">
    ${hp.d ? `<picture class="hc-pic">${hp.m ? `<source media="(max-width: 700px)" srcset="${hp.m.src}" width="${hp.m.w}" height="${hp.m.h}">` : ""}<img src="${hp.d.src}" width="${hp.d.w}" height="${hp.d.h}" alt="The 3D city of Bucharest at sunset, a vintage Dacia 1300 on the road" loading="lazy" decoding="async"></picture>` : ""}
    ${heroVideo()}
    <i class="hc-shade" aria-hidden="true"></i>
    <a class="hc-hit" href="/" tabindex="-1" aria-hidden="true"></a>
    <div class="wrap hc-in hc-ed">
      <div class="hc-ed-l">
        <p class="hc-kick mono">The Cromatic City</p>
        <h2 class="hc-h" id="hc-h">Drive through the portfolio</h2>
      </div>
      <div class="hc-ed-r">
        <p class="hc-ed-p">Every project is a place in a city we built for it. Drive through it, or read it street by street.</p>
        <div class="hc-ed-a"><a class="btn btn-y dk-host" href="/">${DK()}<span>Drive in the Cromatic City</span></a>
        <a class="hc-classic" href="#streets">or continue to our works in the classic way <span aria-hidden="true">↓</span></a></div>
      </div>
    </div>
   </div>
  </section>

  <section id="work" class="sec sec-alt">
    <div class="wrap">
      <nav class="streets-nav" id="streets" aria-label="Industries">${Object.entries(STREETS).map(([k, [street, col]]) => PROJECTS.some((p) => p.street === k && !p.small) ? `<a href="#street-${k.toLowerCase()}" style="--dc:${col}"><span class="sn-ico" aria-hidden="true">${STREET_ICONS[k] || ""}</span>${esc(street)}</a>` : "").join("")}</nav>
      ${workByStreet(covers)}
      <p class="friends"><span class="mono">Friends we made along the way</span> ${FRIENDS.map((f) => `<span class="fpill">${esc(f)}</span>`).join("")}</p>
    </div>
  </section>

  ${/* r356 (Daniel, 28 Oct): the road band with the walking cup is gone; in its place a half-height invitation into the
     city, on the drive loop (poster first, the loop only on screen, its pause button, never with reduced motion) */ ""}<section class="hero hero-city hc-half hc-tour" aria-labelledby="hct-h">
   <div class="hc-card">
    ${tp.d ? `<picture class="hc-pic">${tp.m ? `<source media="(max-width: 700px)" srcset="${tp.m.src}" width="${tp.m.w}" height="${tp.m.h}">` : ""}<img src="${tp.d.src}" width="${tp.d.w}" height="${tp.d.h}" alt="A vintage Dacia 1300 driving through the Cromatic City, our 3D Bucharest, at sunset" loading="lazy" decoding="async"></picture>` : ""}
    ${heroVideo(true)}
    <i class="hc-shade" aria-hidden="true"></i>
    <a class="hc-hit" href="/" tabindex="-1" aria-hidden="true"></a>
    <div class="wrap hc-in hc-ed">
      <div class="hc-ed-l">
        <p class="hc-kick mono">A tour of the city</p>
        <h2 class="hc-h" id="hct-h">Come for a drive</h2>
      </div>
      <div class="hc-ed-r">
        <p class="hc-ed-p">Our work, as a city you can drive through. Every brand has its street, and there is a coffee stop on the way.</p>
        <div class="hc-ed-a"><a class="btn btn-y dk-host" href="/">${DK()}<span>Drive in the Cromatic City</span></a></div>
      </div>
    </div>
   </div>
  </section>
  <section id="studio" class="sec sec-alt">
    <div class="wrap studio">
      <div class="studio-txt">
        <p class="eyebrow mono">The crew</p>
        <h2 class="ptitle">${pill("Brilliant", "#28C840", -2)} ${pill("humans", "#B098C8", 1.5)}</h2>
        <p class="sec-lead">We discover AI every day, but we are strong believers in the collective power of brilliant humans. <a class="dom-more" href="/team/">Meet the team →</a></p>
      </div>
        <ul class="crew">${CREW.map((n, i) => { const f = A(CREW_FACE_VARS[n]); return `<li style="--cc:${CREW_COLORS[i % CREW_COLORS.length]};--i:${i}"><span class="cr-face">${f ? `<img src="${f.src}" width="${f.w}" height="${f.h}" alt="" loading="lazy" decoding="async">` : ""}</span><span class="cr-name">${esc(n)}</span>${(() => { const ci = CREW_INFO[n] || {}; const links = [["Instagram", ci.instagram], ["Behance", ci.behance]].filter(([, u]) => u).map(([k, u]) => `<a class="cr-link" href="${u}" target="_blank" rel="noopener">${k} \u2197</a>`).join(""); return `${ci.role ? `<span class="cr-role mono">${esc(ci.role)}</span>` : ""}${ci.bio ? `<span class="cr-bio">${esc(ci.bio)}</span>` : ""}${links}`; })()}</li>`; }).join("")}</ul>
      <div class="photos">${CREW_PHOTOS.map((p) => `<figure${p.big ? ' class="ph-big"' : ""}>${img(p.src, p.cap)}<figcaption class="mono">${esc(p.cap)}</figcaption></figure>`).join("")}</div>
    </div>
  </section>

  <section id="faq" class="sec">
    <div class="wrap faq">
      <div>
        <p class="eyebrow mono">Good questions</p>
        <h2 class="ptitle">${pill("Before", "#FED012", -1.5)} ${pill("the coffee", "#F65342", 1)}</h2>
      </div>
      <div class="qa">${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>
    </div>
  </section>

  <section id="contact" class="sec sec-ink">
    <div class="wrap contact">
      <div class="c-txt">
        <p class="eyebrow mono">Final call · Strada Olari 9</p>
        <h2 class="ptitle">${pill("What do you", "#119BFE", -2)} ${pill("dream of?", "#F65342", 1.5)}</h2>
        <p class="sec-lead">Complete your boarding pass and we'll answer within one working day. You get a copy too. Or just come by: the door is open, the coffee is on.</p>
        <p class="c-direct"><a href="mailto:${STUDIO.email}">${STUDIO.email}</a><br><a href="tel:+40728978068">${STUDIO.phone}</a></p>
      </div>
      ${contactForm()}
    </div>
  </section>

  <section class="drive-cta">
    <div class="wrap dc-in">
      <p><b>Prefer the long way round?</b> The same story is also the Cromatic City, a 3D Bucharest you can drive through, with a coffee stop and a few surprises.</p>
      <a class="btn btn-y dk-host" href="/">${DK()}<span>Drive in the Cromatic City</span></a>
    </div>
  </section>
</main>
${footer}`;
  }

  // a screenshot inside a browser window, and one inside a phone
  const browser = (m, eager = false) => `<figure class="bw"><span class="bw-bar" aria-hidden="true"><i></i><i></i><i></i></span>${img(m, "", "", eager)}</figure>`;
  const phone = (m) => `<figure class="ph">${img(m, "")}</figure>`;
  // case pages, v2 (after the Steam case study): chapters with big type, then the images at
  // their natural shape (never cropped): one full width, two side by side, three or more in a
  // horizontal rail you can drag or step through. Every image opens in a lightbox.
  // TASK-015: eager = the page's hero (its mobile LCP): fetched at high priority and preloaded (images.mjs gatePage), never lazy
  const lbImg = (m, alt = "", eager = false) => { const a = A(m); if (!a) return ""; return `<img src="${a.src}"${a.w ? ` width="${a.w}" height="${a.h}"` : ""} alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async" data-lb="${a.src}">`; };
  // r136: the long-form story blocks (Slow Coffee Festival, the whole story from the old site). Any block may add:
  // say (a big statement, with an optional giant word, big), art (stickers: small transparent graphics at their
  // own size, tilted, never in the lightbox), pillars (cards {k, h, p, c}), palette (swatches {n, c, p} + note)
  // and list (a numbered list next to the block's video). p may be an array of paragraphs.
  const paras = (p) => Array.isArray(p) ? `<div class="c2-ps">${p.map((x) => `<p>${x}</p>`).join("")}</div>` : `<p>${p}</p>`;
  const TILT = [-4, 3, -2, 5, -3, 2];
  const art = (list, cls = "", label = "") => list?.length ? `<div class="wrap c2-art c2-reveal${cls ? " " + cls : ""}"${label ? ` role="img" aria-label="${esc(label)}"` : ""}>${list.map((m, k) => { const a = A(m); return a ? `<img class="stk" src="${a.src}"${a.w ? ` width="${a.w}" height="${a.h}"` : ""} alt="" loading="lazy" decoding="async" style="--i:${k};--r:${TILT[k % TILT.length]}deg">` : ""; }).join("")}</div>` : "";
  const storyParts = (b) => (b.say ? `<div class="wrap c2-say c2-reveal"><p>${b.say}</p>${b.big ? `<p class="c2-big"><span class="sr">${esc(b.big)}</span>${[...b.big].map((ch, k) => `<span aria-hidden="true" style="--k:${k}">${esc(ch)}</span>`).join("")}</p>` : ""}</div>` : "")
    + art(b.art, b.artCls, b.artLabel)
    + (b.pillars ? `<div class="wrap c2-pillars">${b.pillars.map((x, k) => `<article class="c2-pc c2-reveal" style="--pc:${x.c};--i:${k}"><span class="mono">${esc(x.k)}</span><h3>${esc(x.h)}</h3><p>${x.p}</p></article>`).join("")}</div>` : "")
    + (b.palette ? `<div class="wrap c2-pal c2-reveal">${b.palette.map((x, k) => `<div class="c2-sw" style="--sc:${x.c};--i:${k}"><button class="sw" data-hex="${x.c}" title="Copy ${x.c}"></button><h3>${esc(x.n)}</h3><p>${esc(x.p)}</p><span class="mono">${x.c}</span></div>`).join("")}</div>${b.note ? `<div class="wrap c2-note c2-reveal"><p>${b.note}</p></div>` : ""}` : "");
  // tm-case: a chapter head with an id on its title (the Two Minutes chapters are labelled by it)
  const caseHead = (b, hn, id) => `<div class="wrap c2-head c2-reveal"><span class="c2-num mono">${String(hn).padStart(2, "0")}</span><h2${id ? ` id="${id}"` : ""}>${esc(b.h)}</h2>${b.p ? paras(b.p) : ""}</div>`;
  const tm = makeTm({ A, lbImg, vid, img, caseHead });
  const lp = makeLp({ A, vid, nightJs: lpc?.night || "" }); // lapterra-case: the Lapterra page's hero and chapters (r503b: + the night scene; r503c: our case-page system)
  function caseBlock(b, i, hn, d) {
    if (b.tm) return tm.block[b.tm]?.(b, hn, d) || "";
    if (b.lp) return lp.block[b.lp]?.(b, hn, d) || "";
    const num = String(hn ?? i + 1).padStart(2, "0");
    const head = b.h || b.p ? `<div class="wrap c2-head c2-reveal">${b.yr ? img(b.yr, b.h, "cb-yr") : ""}${b.h && !b.yr ? `<span class="c2-num mono">${num}</span><h2>${esc(b.h)}</h2>` : ""}${b.p ? paras(b.p) : ""}</div>` : "";
    const extra = storyParts(b);
    if (b.list) return `<section class="c2-ch${b.small ? " small" : ""}">${head}${extra}<div class="wrap c2-apps c2-reveal">${[...(b.vid ? [b.vid] : []), ...(b.vids || [])].map((v) => `<figure class="c2-fig vid">${vid(v)}</figure>`).join("")}<ol class="c2-list">${b.list.map((x, k) => `<li style="--i:${k}"><span class="mono">${String(k + 1).padStart(2, "0")}</span><span>${x}</span></li>`).join("")}</ol></div></section>`;
    if (b.frame) return `<section class="c2-ch"><div class="wrap"><div class="cblock framed${b.tall ? " tall" : ""}${b.phones ? " with-phone" : ""}">
      <div class="cb-txt">${b.h ? `<span class="c2-num mono">${num}</span><h2>${esc(b.h)}</h2>` : ""}${b.p ? `<p>${b.p}</p>` : ""}</div>
      <div class="cb-media fr">${(b.imgs || []).map(browser).join("")}${(b.phones || []).map(phone).join("")}</div>
    </div></div></section>`;
    const imgs = b.imgs || [], vids = [...(b.vid ? [b.vid] : []), ...(b.vids || [])];
    // "tall": a rail of big portrait frames; a landscape photo is cropped to portrait, around b.pos[k] (an object-position)
    const tall = b.layout === "tall";
    const figAttr = (m, k) => { if (!tall) return ""; const a = A(m); return a && a.w > a.h ? ` class="c2-fig crop"${b.pos?.[k] ? ` style="--op:${b.pos[k]}"` : ""}` : ""; };
    const items = [...vids.map((v) => `<figure class="c2-fig vid">${vid(v)}</figure>`), ...imgs.map((m, k) => `<figure${figAttr(m, k) || ' class="c2-fig"'}>${lbImg(m, b.caps?.[k] || b.alts?.[k] || b.h || "")}${b.caps?.[k] ? `<figcaption class="mono">${esc(b.caps[k])}</figcaption>` : ""}</figure>`)];
    const n = items.length;
    const layout = b.layout || (n === 1 ? "full" : n === 2 ? "duo" : "rail");
    let media = "";
    // r130o: "side": a single tall piece on the left, its words on the right (not full width)
    if (layout === "side") return `<section class="c2-ch c2-side${b.small ? " small" : ""}"><div class="wrap c2-side-in c2-reveal"><div class="c2-side-m">${items.join("")}</div><div class="c2-side-t">${b.h ? `<span class="c2-num mono">${num}</span><h2>${esc(b.h)}</h2>` : ""}${b.p ? `<p>${b.p}</p>` : ""}</div></div></section>`;
    if (layout === "full") media = `<div class="wrap-wide c2-full c2-reveal">${items.join("")}</div>`;
    else if (layout === "duo") media = `<div class="wrap-wide c2-duo c2-reveal">${items.join("")}</div>`;
    else if (n) media = `<div class="c2-rail c2-reveal${b.poster ? " posters" : ""}${tall ? " tall" : ""}"><div class="c2-track" tabindex="0" aria-label="${esc(b.h || "Gallery")}, scroll sideways">${items.join("")}</div>
      <div class="wrap c2-rail-ui"><button class="c2-rb prev" aria-label="Previous">←</button><button class="c2-rb next" aria-label="Next">→</button><span class="c2-count mono">${n} images · drag</span></div></div>`;
    return `<section class="c2-ch${b.small ? " small" : ""}${b.say && !b.h ? " c2-ch-say" : ""}">${head}${extra}${media}</section>`;
  }

  function casePage(slug) {
    const d = CASES[slug];
    const p = PROJECTS.find((x) => x.page === slug);
    const others = PROJECTS.filter((x) => x.page && x.page !== slug);
    const cover = A(p?.img || "");
    const ld = { "@context": "https://schema.org", "@graph": [
      { "@type": "CreativeWork", "@id": `${SITE}/work/${slug}/#work`, name: `${d.name} · case study`, headline: strip(d.title), description: strip(d.lead), genre: p?.cat, creator: { "@id": `${SITE}/#studio` }, url: `${SITE}/work/${slug}/`, image: cover ? SITE + cover.src : undefined, inLanguage: "en" },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Cromatic Studios", item: `${SITE}/site/` },
        { "@type": "ListItem", position: 2, name: "Work", item: `${SITE}/site/#work` },
        { "@type": "ListItem", position: 3, name: d.name, item: `${SITE}/work/${slug}/` }
      ] }
    ] };
    const isTm = d.theme === "tm" && tmc; // tm-case: the Two Minutes page, its own hero, stylesheet and script
    const isLp = d.theme === "lp" && lpc; // lapterra-case: the Lapterra page, the same way
    const own = isTm ? tmc : isLp ? lpc : null;
    const top = `${head({ title: `${d.name} · Case study · Cromatic Studios`, desc: strip(d.lead), path: `/work/${slug}/`, image: cover?.src, ld, extra: own ? `${[own.font, ...(own.fonts || [])].filter(Boolean).map((f) => `\n<link rel="preload" href="${f}" as="font" type="font/woff2" crossorigin>`).join("")}\n<link rel="stylesheet" href="${own.css}">\n<script src="${own.js}" defer></script>` : "" })}
${header(false)}`;
    // tm3 (Daniel, 14 Dec): the Two Minutes page is the approved v3, the OMA case template filled with Two Minutes
    // (site/tm-case.mjs page); the build adds the shared ending in its frame, as on every case page
    if (isTm) return `${top}
<main id="main" class="theme-tm tm3" style="--bc:${d.c};--bt:${d.t}">
  ${tm.page(d)}</main>
${footer}`;
    return `${top}
<main id="main" class="case${d.theme ? " theme-" + d.theme : ""}" style="--bc:${d.c};--bt:${d.t}">
  ${isTm ? tm.hero(d) + tm.peek() : isLp ? lp.hero(d) : `<section class="c-hero c2-hero">
    <div class="wrap">
      <p class="eyebrow mono">${esc(d.eyebrow)}</p>
      <h1 class="c2-title">${esc(d.title).split(" ").map((w, k) => `<span class="w" style="--k:${k}">${w}</span>`).join(" ")}</h1>
      <div class="c2-row">
        <div class="c-meta">${d.meta.map((m) => `<span class="mono">${esc(m)}</span>`).join("")}</div>
        ${d.swatches ? `<div class="swatches" aria-label="Palette">${d.swatches.map((c) => `<button class="sw" style="background:${c}" data-hex="${c}" title="Copy ${c}"></button>`).join("")}</div>` : ""}
      </div>
    </div>
    ${d.heroArt ? art(d.heroArt, "strip", d.heroArtLabel) : ""}
    ${d.hero ? (d.heroFrame ? `<div class="wrap-wide c-heroimg wide">${browser(d.hero, true)}</div>` : `<div class="wrap-wide c2-heromedia">${lbImg(d.hero, d.name, true)}</div>`) : ""}
    ${d.youtube ? `<div class="wrap-wide"><div class="yt" data-id="${d.youtube}"${d.youtubeAuto ? " data-auto" : ""}><button class="yt-play" aria-label="Play the Two Minutes film">${img("tmPoster", "Two Minutes film", "", true)}<span class="yt-btn">▶ Play the film</span></button></div></div>` : ""}
  </section>`}
  <section class="wrap c2-lead c2-reveal"><p>${d.lead}</p></section>
  ${(() => { let n = 0; return d.blocks.map((b, i) => caseBlock(b, i, b.h ? ++n : n, d)).join(""); })()}
  <section class="c-end">
    <div class="wrap">
      ${d.link ? `<p><a class="btn" href="${d.link.href}" target="_blank" rel="noopener">${esc(d.link.label)}</a></p>` : ""}
      <h2 class="ptitle">${pill("Your brand", "#FED012", -1.5)} ${pill("next?", "#28C840", 1)}</h2>
      <p><a class="btn btn-y" href="/site/#contact">${STAR}<span>Start a project</span></a></p>
      <p class="eyebrow mono">More work</p>
      <div class="more">${others.map((o) => `<a href="/work/${o.page}/" style="--bc:${o.c};--bt:${o.t}">${esc(o.name)} <i>→</i></a>`).join("")}</div>
    </div>
  </section>
  ${(() => { const all = PROJECTS.filter((x) => x.page); const k = all.findIndex((x) => x.page === slug); const nx = all[(k + 1) % all.length]; const im = A(nx.img || ""); return `<a class="c2-next" href="/work/${nx.page}/" style="--bc:${nx.c};--bt:${nx.t}"><span class="mono">Next case</span><b>${esc(nx.name)}</b>${im ? `<img src="${im.src}" alt="" loading="lazy">` : ""}<i aria-hidden="true">→</i></a>`; })()}
</main>
${footer}`;
  }


  // a brand canvas as a horizontal page: the artboard's elements, each positioned exactly where
  // it sits on the board, revealed as the board slides past
  // r134h: a meta description ends on a whole sentence (or a whole word), never mid-word
  // r136 (N33): the same rule as every other page (build/seo-pages.mjs clip: whole sentences, 155 characters)
  const shortDesc = (t, max = 155) => clip(t, max, null);
  function canvasPage(slug) {
    const d = CANVASES[slug], cv = canvases[slug];
    const p = PROJECTS.find((x) => x.page === slug);
    const others = PROJECTS.filter((x) => x.page && x.page !== slug);
    const { w: W, h: H, base, items, bg } = cv;
    const pos = (b) => `left:${(b[0] / W * 100).toFixed(3)}%;top:${((H - b[3]) / H * 100).toFixed(3)}%;width:${((b[2] - b[0]) / W * 100).toFixed(3)}%`;
    const ld = { "@context": "https://schema.org", "@graph": [
      { "@type": "CreativeWork", "@id": `${SITE}/work/${slug}/#work`, name: `${d.name} · brand canvas`, headline: d.title, description: d.lead, genre: p?.cat, creator: { "@id": `${SITE}/#studio` }, url: `${SITE}/work/${slug}/`, image: `${SITE}${base}/${bg ? bg.file : items[0].file}`, inLanguage: "en" },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Cromatic Studios", item: `${SITE}/site/` },
        { "@type": "ListItem", position: 2, name: "Work", item: `${SITE}/site/#work` },
        { "@type": "ListItem", position: 3, name: d.name, item: `${SITE}/work/${slug}/` }
      ] }
    ] };
    const kindOf = (it) => it.kind === "img" ? "k-img" : it.box[0] < W * 0.145 ? "k-txt" : (it.box[2] - it.box[0]) < 230 && (it.box[3] - it.box[1]) < 260 ? "k-mas" : "k-vec";
    // r139d: a file's smaller copies (cv.variants, made at build) and itself, as a srcset
    // r139d: and its proportions, so a copy (rounded to whole pixels) draws in exactly the same box
    const cvAr = (file) => { const d = cv.dims?.[file]; return d ? `;aspect-ratio:${d[0]}/${d[1]}` : ""; };
    const cvSet = (file) => { const v = cv.variants?.[file], d = cv.dims?.[file]; return v?.length && d ? ` data-srcset="${[...v.map((x) => `${base}/${x.file} ${x.w}w`), `${base}/${file} ${d[0]}w`].join(", ")}"` : ""; };
    return `${head({ title: `${d.name} · Brand canvas · Cromatic Studios`, desc: shortDesc(d.lead), path: `/work/${slug}/`, image: (p?.img && A(p.img)?.src) || `${base}/${bg ? bg.file : items[0].file}`, ld })}
${header(false)}
<main id="main" class="case cv-page" style="--bc:${d.c};--bt:${d.t}">
  <section class="c-hero cv-hero">
    <div class="wrap">
      <p class="eyebrow mono">${esc(d.eyebrow)}</p>
      <h1>${esc(d.title)}</h1>
      <p class="lead">${esc(d.lead)}</p>
      <div class="c-meta">${d.meta.map((m) => `<span class="mono">${esc(m)}</span>`).join("")}</div>
      <div class="swatches" aria-hidden="true">${d.swatches.map((c) => `<span style="background:${c}"></span>`).join("")}</div>
    </div>
  </section>
  <section class="cv" aria-label="${esc(d.name)} brand canvas" style="--ar:${(W / H).toFixed(4)}">
    <div class="cv-sticky" tabindex="0">
      <div class="cv-track">
        <div class="cv-stage">
          ${/* r139d: every element waits in data-src (site.js hands the files out after the background has painted, the
            screen's first) with its 1×, 1.5× and 2× copies in data-srcset (build.mjs, canvasVariants); the background,
            the page's LCP, keeps its src with the same three copies for the stage's height (100vh less the header: 72 px,
            128 px with the bar on a phone); a background of one flat colour (Witanalytica's white) is that colour */ ""}
          ${items.filter((it) => it.under).map((it, k) => `<img class="cv-el cv-under ${kindOf(it)}" data-src="${base}/${it.file}"${cvSet(it.file)} alt="" decoding="async" style="${pos(it.box)}${cvAr(it.file)};--k:${k}">`).join("")}
          ${bg ? (bg.solid ? `<div class="cv-bg" style="background:${bg.solid}"></div>` : `<img class="cv-bg" src="${base}/${bg.file}"${(() => { const s = cvSet(bg.file); if (!s) return ""; const r = (W / H).toFixed(4); return `${s.replace(" data-srcset=", " srcset=")} sizes="(max-width: 760px) calc((100vh - 128px) * ${r}), (pointer: coarse) calc((100vh - 128px) * ${r}), calc((100vh - 72px) * ${r})"`; })()} alt="" fetchpriority="high" decoding="async">`) : ""}
          ${/* r139a: past the first 18, an element waits in data-src: site.js gives it its file as it comes within reach of the
            screen (the browser's own lazy loading fetched the whole board with the title: 40-60 files, ~0.9 MB on a phone) */ ""}
          ${items.filter((it) => !it.under).map((it, k) => `<img class="cv-el ${kindOf(it)}" data-src="${base}/${it.file}"${cvSet(it.file)} alt="" decoding="async" style="${pos(it.box)}${cvAr(it.file)};--k:${k}">`).join("\n          ")}
        </div>
      </div>
      <p class="cv-hint mono" aria-hidden="true"><span class="cv-desk">Scroll to slide the canvas</span><span class="cv-mob">Drag the canvas</span> <i>→</i></p>
      <div class="cv-bar" aria-hidden="true"><i></i></div>
    </div>
  </section>
  <section class="c-end">
    <div class="wrap">
      <h2 class="ptitle">${pill("Your brand", "#FED012", -1.5)} ${pill("next?", "#28C840", 1)}</h2>
      <p><a class="btn btn-y" href="/site/#contact">${STAR}<span>Start a project</span></a></p>
      <p class="eyebrow mono">More work</p>
      <div class="more">${others.map((o) => `<a href="/work/${o.page}/" style="--bc:${o.c};--bt:${o.t}">${esc(o.name)} <i>→</i></a>`).join("")}</div>
    </div>
  </section>
</main>
${footer}`;
  }
  // ---- r131: industry hubs (one per street), service pages, the team ----
  const byPage = (slug) => PROJECTS.find((p) => p.page === slug);
  // TASK-120 (Daniel): no visible breadcrumb under the header (it only repeated the logo); the BreadcrumbList in hubLd stays for search
  const hubLd = (path, title, desc, crumbs, extra = []) => ({ "@context": "https://schema.org", "@graph": [
    { "@type": "WebPage", "@id": `${SITE}${path}`, url: `${SITE}${path}`, name: title, description: desc, isPartOf: { "@id": `${SITE}/#website` }, about: { "@id": `${SITE}/#studio` }, inLanguage: "en" },
    ...extra,
    { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Cromatic Studios", item: `${SITE}/site/` }, ...crumbs.map(([n, u], i) => ({ "@type": "ListItem", position: i + 2, name: n, item: SITE + u }))] }
  ] });
  const faqLd = (path, faq) => ({ "@type": "FAQPage", "@id": `${SITE}${path}#faq`, mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: strip(q), acceptedAnswer: { "@type": "Answer", text: strip(a) } })) });
  const listLd = (path, slugs, name) => ({ "@type": "ItemList", "@id": `${SITE}${path}#work`, name, itemListElement: slugs.map((sl, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/work/${sl}/`, name: byPage(sl)?.name || ZDROVIT_BRANDS.find((b) => b.page === sl)?.name || ({ "rdw-2023": "RDW 2023" })[sl] || sl })) });
  // TASK-074: a Zdrovit brand's case page has no portfolio entry; a service page that names it still shows its card
  const zdProj = (slug) => { const b = ZDROVIT_BRANDS.find((x) => x.page === slug); return b ? { name: b.name, cat: b.cat || "Zdrovit · Beauty & Supplement Park", desc: b.desc || b.line, page: b.page, c: b.c || "#e30613", t: b.t || "#ffffff", poster: b.poster || b.name, img: b.img } : null; };
  const hubCases = (slugs, covers, col) => bentoGrid(slugs.map((sl) => byPage(sl) || zdProj(sl)).filter(Boolean), covers, col ? ` style="--dc:${col}"` : "");
  const hubFaq = (faq) => `<section class="sec" id="faq"><div class="wrap faq"><div><p class="eyebrow mono">Good questions</p><h2 class="ptitle">${pill("Before", "#FED012", -1.5)} ${pill("the coffee", "#F65342", 1)}</h2></div>
      <div class="qa">${faq.map(([q, a], i) => `<details${i === 0 ? " open" : ""}><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></div></section>`;
  const hubEnd = `<section class="c-end"><div class="wrap">
      <h2 class="ptitle">${pill("Your brand", "#FED012", -1.5)} ${pill("next?", "#28C840", 1)}</h2>
      <p><a class="btn btn-y" href="/site/#contact">${STAR}<span>Start a project</span></a></p>
      <p class="c-direct"><a href="mailto:${STUDIO.email}">${STUDIO.email}</a> · <a href="tel:+40728978068">${STUDIO.phone}</a> · Strada Olari 9, Bucharest</p>
    </div></section>`;
  const hubHero = (eyebrow, h1, lead, col, workHref = "#work") => `<section class="c-hero c2-hero hub-hero">
    <div class="wrap">
      <p class="eyebrow mono">${esc(eyebrow)}</p>
      <h1 class="c2-title">${esc(h1).split(" ").map((w, k) => `<span class="w" style="--k:${k}">${w}</span>`).join(" ")}</h1>
      <p class="lead hub-lead">${lead}</p>
      <div class="btns"><a class="btn btn-y" href="/site/#contact">${STAR}<span>Start a project</span></a><a class="btn" href="${workHref}">See the work</a></div>
    </div></section>`;
  const cards = (items, col) => `<div class="hub-cards">${items.map((x, i) => `<article class="hub-card" style="--sc:${col}"><span class="mono">${String(i + 1).padStart(2, "0")}</span><h3>${esc(x.t)}</h3><p>${x.p}</p></article>`).join("")}</div>`;

  // r546 (Daniel 15 Dec, "Da, fă-le"): the coffee and medical street pages had no link from the site (only the sitemap);
  // their industry pages now point to them, and so does the footer
  const STREET_LP = { "coffee-food-drink": ["/coffee-branding/", "Specialty coffee branding: coffee shops, roasters and festivals →"], healthcare: ["/beauty-medical-branding/", "Medical and beauty branding: clinics, skincare and aesthetic medicine →"] };
  function industryPage(slug, covers = {}) {
    const d = INDUSTRIES.find((x) => x.slug === slug);
    const [street, col] = STREETS[d.street];
    const path = `/industries/${slug}/`, title = `${d.title} · Cromatic Studios`;
    const svc = (d.services || []).map((k) => SERVICE_PAGES.find((x) => x.slug === k)).filter(Boolean);
    const others = INDUSTRIES.filter((x) => x.slug !== slug);
    const ld = hubLd(path, title, d.desc, [["Industries", "/site/#work"], [street, path]], [
      { "@type": "Service", "@id": `${SITE}${path}#service`, name: d.title, serviceType: "Branding and design", provider: { "@id": `${SITE}/#studio` }, areaServed: { "@type": "Country", name: "Romania" }, audience: { "@type": "BusinessAudience", name: STREET_INFO[d.street]?.t || street } },
      listLd(path, [...d.cases, ...(d.street === "C" ? zdPages() : [])], `${street}: case studies`), faqLd(path, d.faq)]);
    return `${head({ title, desc: d.desc, path, ld })}
${header(false)}
<main id="main" class="case hub" style="--bc:${col};--bt:#111">
  ${hubHero(d.eyebrow, d.h1, d.lead, col)}
  <section class="wrap c2-lead hub-intro">${d.intro.map((x) => `<p>${x}</p>`).join("")}${STREET_LP[slug] ? `<p><a href="${STREET_LP[slug][0]}">${esc(STREET_LP[slug][1])}</a></p>` : ""}</section>
  <section class="sec"><div class="wrap"><h2 class="eyebrow mono">What we do on ${esc(street)}</h2>${cards(d.offer, col)}</div></section>
  <section class="sec sec-alt" id="work"><div class="wrap"><p class="eyebrow mono">${esc(street)}</p>
    <h2 class="ptitle">${pill("The work", col, -1.5)}</h2>${hubCases(d.cases, covers, col)}
    ${(() => { const more = PROJECTS.filter((p) => p.street === d.street && !p.page); return more.length ? `<p class="friends"><span class="mono">Also on ${esc(street)}</span> ${more.map((p) => `<span class="fpill">${esc(p.name)}</span>`).join("")}</p>` : ""; })()}
    ${d.street === "C" ? zdRow() : "" /* TASK-074: the brands in the Zdrovit park (they were pills above as yard kiosks) */}
  </div></section>
  ${svc.length ? `<section class="sec"><div class="wrap"><p class="eyebrow mono">How we can help</p><div class="hub-links">${svc.map((x) => `<a href="/services/${x.slug}/"><b>${esc(x.name)}</b><span>${esc(x.lead)}</span><i>→</i></a>`).join("")}</div></div></section>` : ""}
  ${hubFaq(d.faq)}
  <section class="sec"><div class="wrap"><p class="eyebrow mono">Other streets</p><div class="more">${others.map((o) => `<a href="/industries/${o.slug}/" style="--bc:${STREETS[o.street][1]};--bt:#111">${esc(o.streetName)} <i>→</i></a>`).join("")}</div></div></section>
  ${hubEnd}
</main>
${footer}`;
  }

  // r480 (Daniel, 10 Nov: "/work/ = hub simplu: cele 4 străzi + pass, fără filtre"): every case, street by street, as on
  // the home page but without the street clips (a light page), then the way to the boarding pass
  function workPage(covers = {}) {
    const path = "/work/", title = "Branding & packaging portfolio · Cromatic Studios";
    const desc = "Every Cromatic Studios case, street by street: specialty coffee and food, banks and fintech, clinics and pharma, print and stickers.";
    const all = [];
    const streets = Object.entries(STREETS).map(([k, [street, col]]) => {
      const list = streetList(k, covers);
      if (!list.length) return "";
      list.filter((p) => p.page).forEach((p) => all.push(p.page));
      const ind = industryOf(k), info = STREET_INFO[k] || { t: "", lead: "" };
      return `<div class="dom dom-street wk-street" id="street-${k.toLowerCase()}" style="--dc:${col};--dt:${STREET_INK[k] || "#fff"}">
      <div class="street-head">
        <div class="sh-main">
          <h2 class="sh-title"><span class="street-sign"><span class="ss-name">${esc(street)}</span></span> <span class="sh-sub">${esc(info.t)}</span></h2>
          <p class="sh-lead">${esc(info.lead)}</p>
          ${ind ? `<a class="sh-more" href="/industries/${ind.slug}/" aria-label="${esc(info.t)}: the whole street"><span>The whole street</span> <i aria-hidden="true">→</i></a>` : ""}
        </div>
      </div>
      ${bentoGrid(list, covers)}
      ${k === "C" ? zdRow() : ""}
    </div>`;
    }).join("");
    const ld = hubLd(path, title, desc, [["Work", path]], [listLd(path, [...all, "rdw-2023"], "Cromatic Studios: case studies")]);
    return `${head({ title, desc, path, ld })}
${header(false)}
<main id="main" class="case hub wk" style="--bc:#FED012;--bt:#111">
  <section class="c-hero c2-hero hub-hero">
    <div class="wrap">
      <p class="eyebrow mono">The work</p>
      <h1 class="c2-title">${esc("Four streets, one city.").split(" ").map((w, k) => `<span class="w" style="--k:${k}">${w}</span>`).join(" ")}</h1>
      <p class="lead hub-lead">Every brand we have built, on the street of its trade. Pick one and walk in.</p>
      <p class="wk-jump mono">${Object.entries(STREETS).map(([k, [street]]) => `<a href="#street-${k.toLowerCase()}">${esc(street)}</a>`).join(" ")}</p>
    </div></section>
  <section class="sec wk-streets" id="work"><div class="wrap">${streets}
    <div class="wk-studio"><h2 class="eyebrow mono">From the studio</h2><p><a href="/work/rdw-2023/">RDW 2023: our AI pop-up at Romanian Design Week <span aria-hidden="true">→</span></a></p></div>
  </div></section>
</main>
${footer}`;
  }

  // r607 (Daniel 18 Dec: "hai sa refacem in acelasi fel si toate paginile astea"): a service page is a sales page, set
  // on the street pages' own renderer (landingPublic) with the street pages' own words (site/landings/_shared.json,
  // read by build/landings.mjs loadShared and handed in as SVX.words). Every word the page had is kept: its head and
  // JSON-LD as they were, the h1 as the first line of the new one, the lead, the three paragraphs (the story, each one
  // whole), what it includes, how we work, the case studies (all of them, in the bento), the industries, the FAQ and
  // the other services. What is new is short and sits in SERVICE_SALE (site/hubs.mjs). "Start a project" became the
  // street pages' "Get on board", which opens the pass in place with the service's own chip ticked
  function servicePage(slug, covers = {}, SVX = {}) {
    const d = SERVICE_PAGES.find((x) => x.slug === slug) || SERVICE_SUB.find((x) => x.slug === slug);
    // r494 (Daniel 5 Dec: "paginile astea oricum vor fi doar pentru seo si indexare, nu le legam nicaieri din site"):
    // a secondary page links out to its parent and the other services; nothing on the site links in (sitemap, hreflang, llms.txt only)
    // r547 (Daniel 15 Dec, "Da, fă-le"): Google left the four secondary pages "discovered, not indexed" with one link each, so every
    // main service page now lists them in its "Other services" row (its own children first), as the street pages got links in r546
    const par = d.parent ? SERVICE_PAGES.find((x) => x.slug === d.parent) : null;
    const col = ({ "The Dream": "#28C840", "The Voice": "#B098C8", "The World": "#119BFE", "The Crowd": "#F65342" })[d.chapter] || "#FED012";
    const path = `/services/${slug}/`, title = `${d.title} · Cromatic Studios`;
    const inds = (d.industries || []).map((k) => INDUSTRIES.find((x) => x.slug === k)).filter(Boolean);
    const ld = hubLd(path, title, d.desc, [["Services", "/site/#services"], ...(par ? [[par.name, `/services/${par.slug}/`]] : []), [d.name, path]], [
      { "@type": "Service", "@id": `${SITE}${path}#service`, name: d.name, serviceType: d.name, description: d.desc, provider: { "@id": `${SITE}/#studio` }, areaServed: [{ "@type": "Country", name: "Romania" }, { "@type": "Place", name: "European Union" }],
        hasOfferCatalog: { "@type": "OfferCatalog", name: d.name, itemListElement: d.includes.map((x) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: x.t, description: strip(x.p) } })) } },
      listLd(path, d.cases, `${d.name}: case studies`), faqLd(path, d.faq)]);
    const X = SERVICE_SALE[slug] || {}, W = SVX.words || {}, WP = W.pub || {};
    const projects = d.cases.map((sl) => byPage(sl) || zdProj(sl)).filter(Boolean);
    // the other services, in the order they had (r494, r547): its own children first, or its parent first
    const others = par ? [par, ...SERVICE_PAGES.filter((x) => x.slug !== slug && x !== par), ...SERVICE_SUB.filter((x) => x.slug !== slug && x.parent === d.parent)] : [...SERVICE_SUB.filter((x) => x.parent === slug), ...SERVICE_PAGES.filter((x) => x.slug !== slug), ...SERVICE_SUB.filter((x) => x.parent !== slug)];
    // the cases a paragraph links to, as small covers beside it
    const linked = (html) => [...String(html).matchAll(/href="\/work\/([a-z0-9-]+)\/"/g)].map((m) => m[1]).filter((sl, n, all) => all.indexOf(sl) === n && byPage(sl));
    // a Core sentence with its voice word marked, as build/landings.mjs sets it for a street page
    const marked = (q, m) => { const h = esc(q), w = esc(m || ""), n = w ? h.indexOf(w) : -1; return n < 0 ? h : `${h.slice(0, n)}<em>${w}</em>${h.slice(n + w.length)}`; };
    const afterBeats = inds.length ? `
      <div class="svx-inds"><p class="eyebrow mono">Industries we know from the inside</p><ul class="svx-ind-l">${inds.map((x) => `<li><a href="/industries/${x.slug}/" data-lp-cta="hub-story"><b>${esc(x.streetName)}</b><span>${esc(x.lead)}</span>${LPX_ARROW}</a></li>`).join("")}</ul></div>` : "";
    const L = {
      ...W,
      slug: `service-${slug}`, path, title, desc: d.desc, assets: SVX.assets,
      // the chip of the pass an ask ticks: "Branding" is lpx.js's own (flags.prefill); the three others are svx.js's
      sv: { slug, dream: X.dream && X.dream !== "Branding" ? X.dream : "" },
      eyebrow: d.eyebrow, headA: d.h1, headB: strip(X.b || ""), headBHtml: X.b || "", h1Long: !!X.long,
      lead: strip(d.lead), leadHtml: d.lead,
      shots: X.shots, cases: d.cases, logos: projects.filter((p) => byPage(p.page)).slice(0, 6).map((p) => p.name),
      casesEyebrow: `${d.name} · ${d.cases.length} case studies`, casesTitle: ["The work"],
      benefitsEyebrow: "What it includes", benefitsTitle: X.getsTitle || [d.name], benefits: d.includes.map((x) => ({ t: x.t, pHtml: x.p })), art: X.art,
      proofTitle: X.proofTitle || ["The work"], proof: (X.proof || []).map((x) => (x.q && x.mark ? { ...x, qHtml: marked(x.q, x.mark) } : x)), toy: X.toy,
      intro: d.intro, beats: d.intro.map((html, n) => ({ k: n ? "row" : "open", html, cases: n ? linked(html) : [] })),
      introEyebrow: "The long version", introTitle: X.storyTitle, story: X.story, hub: null, afterBeats,
      stepsEyebrow: "How we work", steps: d.process.map((x) => ({ t: x.t, pHtml: x.p })),
      servicesEyebrow: "Other services", servicesTitle: null,
      drive: { href: W.drive?.href, cta: W.drive?.cta },
      pub: { ...WP, visit: "card", reassure: "We answer within one working day. Or come straight to Olari 9.", workLine: X.ticket,
        visitPh: [{ img: "m:vibe/window-seat", alt: "The window seat at the studio on Strada Olari 9" }, { img: "m:vibe/balcony", alt: "Lunch on the studio's balcony" }],
        flags: { ...(WP.flags || {}), prefill: X.dream === "Branding" } }
    };
    // the "Other services" links keep the words they had as links (r494/r547: "Naming <i>→</i>", so the Romanian page
    // still says "Identitate vizuală", "Audit de brand", "Design de ambalaj"); the arrow of the row is the drawn one
    return landingPublic(L, covers, { col, projects, svcs: others.map((o) => ({ slug: o.slug, name: o.name, nameHtml: `${esc(o.name)} <i>→</i>`, chapter: o.chapter, includes: [] })), faq: d.faq, ld, TK: { ...W.talk, ...W.talkPublic, title: ["Your brand", "next?"] } });
  }

  function teamPage() {
    const path = "/team/", title = "The people behind the studio, Bucharest · Cromatic Studios";
    const desc = "Meet the people of Cromatic Studios, an independent creative studio in Bucharest founded in 2012 and led by two brothers, Daniel and Cristian Stoicescu."; // r136: under 155 characters, a whole sentence
    const FULL = { Daniel: "Daniel Stoicescu", Cristian: "Cristian Stoicescu" };
    const person = (n) => ({ "@type": "Person", "@id": n === "Daniel" ? `${SITE}/#daniel` : n === "Cristian" ? `${SITE}/#cristian` : `${SITE}/team/#${n.toLowerCase().normalize("NFD").replace(/[^a-z]/g, "")}`, name: FULL[n] || n, ...(CREW_INFO[n]?.role ? { jobTitle: CREW_INFO[n].role } : {}), ...(CREW_INFO[n]?.bio ? { description: CREW_INFO[n].bio } : {}), ...(CREW_INFO[n]?.instagram ? { sameAs: [CREW_INFO[n].instagram] } : {}), worksFor: { "@id": `${SITE}/#studio` } });
    const ld = hubLd(path, title, desc, [["Team", path]], [{ "@type": "AboutPage", "@id": `${SITE}${path}#about`, url: `${SITE}${path}`, name: title, about: { "@id": `${SITE}/#studio` } }, ...CREW.map(person)]);
    return `${head({ title, desc, path, ld })}
${header(false)}
<main id="main" class="case hub" style="--bc:#B098C8;--bt:#111">
  ${hubHero("The crew · Bucharest · since 2012", "Brilliant humans, one coffee at a time", "An independent creative studio in Bucharest. We discover AI every day, and we still believe in the collective power of brilliant humans.", "#B098C8", "/work/")}
  <section class="wrap c2-lead hub-intro">
    <p>Cromatic Studios started in <strong>2012</strong> with two people and a company name written on a napkin. It was founded by <strong>Daniel Stoicescu</strong>, who is still the studio's creative architect. Today the studio is led by two partners, who are also brothers: <strong>Daniel Stoicescu</strong>, the founder, and <strong>Cristian Stoicescu</strong>, the CEO.</p>
    <p>Strategy, identity, digital experiences, film and content are made here, under one roof, for indie founders, startups and established companies.</p>
  </section>
  <section class="sec sec-alt" id="crew"><div class="wrap">
    <h2 class="ptitle">${pill("The", "#28C840", -2)} ${pill("crew", "#B098C8", 1.5)}</h2>
    <ul class="crew team-crew">${CREW.map((n, i) => { const f = A(CREW_FACE_VARS[n]); const ci = CREW_INFO[n] || {}; return `<li id="${n.toLowerCase().normalize("NFD").replace(/[^a-z]/g, "")}" style="--cc:${CREW_COLORS[i % CREW_COLORS.length]}"><span class="cr-face">${f ? `<img src="${f.src}" width="${f.w}" height="${f.h}" alt="${esc(FULL[n] || n)}" loading="lazy" decoding="async">` : ""}</span><span class="cr-name">${esc(FULL[n] || n)}</span>${ci.role ? `<span class="cr-role mono">${esc(ci.role)}</span>` : ""}${ci.bio ? `<span class="cr-bio">${esc(ci.bio)}</span>` : ""}${ci.instagram ? `<a class="cr-link" href="${ci.instagram}" target="_blank" rel="noopener">Instagram ↗</a>` : ""}</li>`; }).join("")}</ul>
  </div></section>
  <section class="sec sec-alt"><div class="wrap"><div class="photos">${CREW_PHOTOS.map((p) => `<figure${p.big ? ' class="ph-big"' : ""}>${img(p.src, p.cap)}<figcaption class="mono">${esc(p.cap)}</figcaption></figure>`).join("")}</div></div></section>
  <section class="sec" id="ai"><div class="wrap c2-lead hub-intro"><!-- r492 (SEO plan, Daniel 5 Dec): the studio's position on AI --><p>We use AI every day. For research, for first sketches, for the hundred small jobs that used to eat an afternoon. It makes us faster. The calls stay with us, at a table on Strada Olari. We believe in the collective power of <strong><em>brilliant</em></strong> humans, their good taste and empathy.</p></div></section>
  ${hubEnd}
</main>
${footer}`;
  }

  // r136 (Daniel): the privacy policy, /privacy/ (and /ro/confidentialitate/ through the dictionary). DRAFT: the wording
  // still has to be checked by a lawyer before it is final (say so here only, never on the page). The company data
  // lives on this page, not in the footer (Daniel).
  const PRIVACY = [
    ["Who we are", [`This website belongs to Cromatic Studios, an independent creative studio in Bucharest. The company responsible for your data (the controller) is <strong>Radio Intelligence SRL</strong>, VAT number RO29014197, Bucharest, Romania.`, `For anything about your data, write to <a href="mailto:${STUDIO.email}">${STUDIO.email}</a>. A person from the studio reads it, not a bot.`]],
    ["What we collect when you write to us", [`The boarding pass is how you tell us about your project. It asks for:`,
      { ul: ["your name", "your email address", "your phone number", "your message", "the choices you tick: what you dream of, your industry, when you want to start"] },
      `The server also notes when the boarding pass was sent and the IP address it came from, so we can stop spam, and the page you sent it from, which version of it you were seeing (Winter mode, for example) and whether you came through a friend's link, so we can count what brings enquiries.`]],
    ["Why we use it", [`For one thing: to answer your enquiry and, if you want one, to prepare an offer. We do not sell your data, we do not add you to a newsletter and we do not use what you write for ads.`,
      `The legal basis is the steps you ask us to take before a possible contract (GDPR, Article 6(1)(b)) and your consent, which you give when you send the boarding pass (Article 6(1)(a)).`]],
    ["Who else handles it", [`A few services help us run the website. They process data only on our behalf:`,
      { ul: ["<strong>Google Workspace</strong> delivers the emails: your message to our inbox, and your copy of the boarding pass to you.", "<strong>Bunnyshell</strong> and <strong>DigitalOcean</strong> host the website and its server, where a backup copy of each message is kept.", "<strong>Cloudflare</strong> sits in front of the website, keeps it safe and fast, and sees technical data such as your IP address."] },
      `Some of these companies may process data outside the European Union. When they do, they rely on the European Commission's standard contractual clauses or adequacy decisions.`]],
    ["How long we keep it", [`Enquiries are kept for up to 24 months, then deleted. If your enquiry turns into a project, we keep what the contract and the law ask us to keep (accounting rules, for example) for as long as they ask.`]],
    ["Cookies, statistics and films", [`Nothing from Google Analytics or Google Tag Manager loads until you say yes on the cookie card. If you do, Google Analytics 4 counts visits and clicks, so we know what works. If you say no, your browser only remembers that answer, so we don't ask again. You can change your mind at any time with the Cookies link at the bottom of the page.`,
      `The same yes also loads the <strong>OpenAI Ads</strong> measurement pixel, so we can see whether our ads in ChatGPT bring visits. When you send a boarding pass, it tells OpenAI only that one was sent, never what you wrote in it. Without your yes, nothing from OpenAI loads.`,
      `Films hosted on YouTube load only when you press play. Until then you see a picture from our own server, and nothing is sent to YouTube.`]],
    ["Your rights", [`You can ask us what data we hold about you and get a copy of it. You can have it corrected or deleted, limit how we use it or object to it, and take it with you. You can withdraw your consent at any time; what we did before stays lawful.`,
      `Write to <a href="mailto:${STUDIO.email}">${STUDIO.email}</a>. We answer within a month, usually much sooner.`]],
    ["If something is wrong", [`Tell us first, we'd like to fix it. You also have the right to complain to the Romanian data protection authority, ANSPDCP (Autoritatea Națională de Supraveghere a Prelucrării Datelor cu Caracter Personal), B-dul G-ral. Gheorghe Magheru 28-30, Sector 1, Bucharest, <a href="https://www.dataprotection.ro/" target="_blank" rel="noopener">dataprotection.ro</a>.`]],
    ["Changes", [`If this page changes, the date at the top changes too.`]]
  ];
  function privacyPage() {
    const path = "/privacy/", title = "Privacy policy · Cromatic Studios";
    const desc = "How Cromatic Studios handles your data: what the boarding pass collects, why, who helps us, how long we keep it, cookies, and your rights.";
    const ld = hubLd(path, title, desc, [["Privacy", path]]);
    return `${head({ title, desc, path, ld })}
${header(false)}
<main id="main" class="case hub legal-page" style="--bc:#FED012;--bt:#111">
  <section class="c-hero c2-hero hub-hero">
    <div class="wrap">
      <p class="eyebrow mono">Privacy policy · updated 23 December 2026</p>
      <h1 class="c2-title">${"Your data, plainly".split(" ").map((w, k) => `<span class="w" style="--k:${k}">${w}</span>`).join(" ")}</h1>
      <p class="lead hub-lead">What happens to what you tell us, in plain words. Short version: we use it to answer you, we count what brings enquiries, and nothing else.</p>
    </div></section>
  <section class="sec"><div class="wrap legal">
    ${PRIVACY.map(([h, body]) => `<h2>${h}</h2>\n    ${body.map((b) => (typeof b === "string" ? `<p>${b}</p>` : `<ul>${b.ul.map((li) => `<li>${li}</li>`).join("")}</ul>`)).join("\n    ")}`).join("\n    ")}
  </div></section>
  ${hubEnd}
</main>
${footer}`;
  }

  // r514 (Daniel 8 Dec: "Da, cele 15"): the old WordPress blog, back as a journal (site/journal/articles.json + one
  // <slug>.html body each). Text only: the Wayback Machine kept almost none of the pictures. Each article lives in the
  // language it was written in: /journal/<slug>/ (EN) or /ro/jurnal/<slug>/ (RO, made from this page by the
  // dictionary, the article itself marked data-i18n="skip" so its Romanian stays as written). The index, /journal/
  // and /ro/jurnal/, lists all of them, each in its own language.
  const JR_MONTHS = { en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], ro: ["ianuarie", "februarie", "martie", "aprilie", "mai", "iunie", "iulie", "august", "septembrie", "octombrie", "noiembrie", "decembrie"] };
  const jrDate = (d, l) => { const [y, m, dd] = d.split("-").map(Number); return `${dd} ${JR_MONTHS[l][m - 1]} ${y}`; };
  const jrHref = (a) => (a.lang === "ro" ? `/ro/jurnal/${a.slug}/` : `/journal/${a.slug}/`);
  // r520m (Daniel: "unele poze se încarcă cam greu"): an article picture says how wide it really shows, so a phone or a
  // laptop fetches the copy it needs. Without it the build's default sizes (100vw / 80vw) made a gallery photo shown 280 px
  // wide on a laptop, or 185 px on a phone, fetch its 1008-1600 px file (Safari ignores sizes="auto"). The column is 720 px
  // (calc(100vw - 40px) on a phone); a gallery of n groups is n columns of min(1180px, 100vw - 40px), 2 columns on a phone
  const jrSizes = (html) => {
    const lazy = (t) => (/loading="lazy"/.test(t) ? "auto, " : "");
    const put = (t, z) => (/\bsizes=/.test(t) ? t : t.replace(/^<img\b/, `<img sizes="${lazy(t)}${z}"`));
    let out = "", i = 0;
    for (;;) {
      const at = html.indexOf('<div class="jr-photos">', i);
      if (at < 0) { out += html.slice(i); break; }
      let d = 0, k = at, n = 0; const re = /<(\/?)div\b[^>]*>/g; re.lastIndex = at;
      for (let m; (m = re.exec(html));) { if (m[1]) { if (--d === 0) { k = re.lastIndex; break; } } else { if (d === 1) n++; d++; } }
      const w = Math.round((1180 - 14 * (n - 1)) / Math.max(1, n));
      const z = `(max-width: 760px) calc(50vw - 25px), (max-width: 1220px) calc((100vw - ${40 + 14 * (n - 1)}px) / ${n}), ${w}px`;
      out += html.slice(i, at) + html.slice(at, k).replace(/<img\b[^>]*>/g, (t) => put(t, z));
      i = k;
    }
    return out.replace(/<img\b[^>]*>/g, (t) => put(t, "(max-width: 760px) calc(100vw - 40px), 720px"));
  };
  // r520o: who wrote a journal note (its "author" in articles.json): a Person in its BlogPosting and a byline to the team page
  // r530 (Daniel 14 Dec: "ultimul articol scris de Lia ... storyteller and creator"; Honest Friday Beatrice Crețu; the Bunnyshell study
  // Daniel Stoicescu; "presa punem numele publicației"): team = has a card on the team page; org = a publication
  const JR_AUTHORS = { daniel: { name: "Daniel Stoicescu", team: true }, lia: { name: "Lia" }, beatrice: { name: "Beatrice Crețu" }, iqads: { name: "IQads", org: true, url: "https://www.iqads.ro/" } };
  // r520o: the journal's RSS feeds (written by build.mjs), announced on every journal page
  const JR_FEEDS = `<link rel="alternate" type="application/rss+xml" title="Cromatic Studios Journal" href="${SITE}/journal/feed.xml">\n<link rel="alternate" type="application/rss+xml" hreflang="ro" title="Jurnalul Cromatic Studios" href="${SITE}/ro/jurnal/feed.xml">\n`;
  const JR_CSS = `<style id="jr-css">.jr-photos{width:min(1180px,calc(100vw - 40px));margin:30px 0 34px calc(50% - min(590px,calc(50vw - 20px)));display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:14px;align-items:start}@media (max-width:760px){.jr-photos{display:block;columns:2;column-gap:10px}.jr-photos>div{display:contents}.jr-photos figure{margin-bottom:10px}}.jr-photos figure{margin:0 0 14px;break-inside:avoid;border:2.5px solid #0d0c09;border-radius:18px;overflow:hidden;background:#fff}.jr-photos img{display:block;width:100%;height:auto}.jr-photos-c{margin:-18px 0 30px!important;font-size:14px!important;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}.jr-call{margin:6px 0 36px;padding:20px 20px 24px;background:#fff;border:2.5px solid #0d0c09;border-radius:26px;max-width:34em}.jr-call.is-end{margin:24px 0 34px}.jr-call-h{display:flex;gap:14px;align-items:center;margin:0 0 18px!important;padding-bottom:16px;border-bottom:2px solid #0d0c09}.jr-call-h strong{display:block;font-size:18px;line-height:1.2}.jr-call-h .mono{display:block;font-size:11px!important;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}.jr-ring{flex:0 0 48px;height:48px;border-radius:50%;background:#28C840;border:2.5px solid #0d0c09;display:grid;place-items:center}.jr-ring svg{width:24px;height:24px}.jr-thread{list-style:none;margin:0!important;padding:0!important;display:flex;flex-direction:column;gap:10px}.jr-body .jr-thread li{max-width:82%;margin:0;padding:10px 16px;border:2.5px solid #0d0c09;border-radius:20px;font-size:clamp(16px,1.25vw,19px)!important;line-height:1.35}.jr-thread .t-them{align-self:flex-start;background:#F2F2F2;border-bottom-left-radius:6px;transform-origin:0 100%}.jr-thread .t-us{align-self:flex-end;background:#FED012;border-bottom-right-radius:6px;transform-origin:100% 100%}.jr-body .jr-thread .t-big{font-weight:800;font-size:clamp(20px,1.9vw,26px)!important;line-height:1.2}.jr-body .jr-thread .t-note{align-self:center;border:0;padding:2px 0;font-size:11px!important;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}.jr-body .jr-thread .t-dots{align-self:flex-end;display:flex;gap:5px;padding:14px 16px;max-height:48px;background:#FED012;border-bottom-right-radius:6px;transform-origin:100% 100%}.t-dots i{width:8px;height:8px;border-radius:50%;background:#0d0c09}.jr-body .vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}.jr-call.c2-reveal,.jr-scene.c2-reveal{transform:none}.jr-call:not(.in) .jr-thread li{opacity:0}.jr-call.in .jr-thread li{animation:jrMsg .42s cubic-bezier(.3,1.5,.5,1) both;animation-delay:calc(var(--i) * .85s + .35s)}.jr-call.in .jr-thread .t-dots{animation:jrMsg .42s cubic-bezier(.3,1.5,.5,1) both,jrGone .3s ease-in forwards;animation-delay:calc(var(--i) * .85s + .35s),calc(var(--i) * .85s + 1.8s)}.jr-call.in .t-dots i{animation:jrDot .5s ease-in-out infinite alternate}.jr-call.in .t-dots i:nth-of-type(2){animation-delay:.17s}.jr-call.in .t-dots i:nth-of-type(3){animation-delay:.34s}.jr-call.in .jr-ring svg{animation:jrRing .9s ease-in-out 2}@keyframes jrMsg{from{opacity:0;transform:translateY(10px) scale(.8)}to{opacity:1;transform:none}}@keyframes jrGone{to{opacity:0;max-height:0;padding-top:0;padding-bottom:0;margin-top:-10px;border-width:0}}@keyframes jrDot{to{transform:translateY(-5px)}}@keyframes jrRing{0%,100%{transform:none}15%,45%,75%{transform:rotate(-14deg)}30%,60%,90%{transform:rotate(14deg)}}.jr-body .jr-big{margin:30px 0;font-size:clamp(34px,5.2vw,72px)!important;line-height:1.02!important;letter-spacing:-.03em;font-weight:800!important;max-width:12em}.jr-big em{font-style:normal;display:inline-block;padding:0 .26em .06em;border:.055em solid #0d0c09;border-radius:999px;background:#119BFE;color:#fff;line-height:1.02;transform:rotate(-3deg)}.jr-game{margin:30px 0}.jr-game>a{position:relative;display:block;border:2.5px solid #0d0c09;border-radius:22px;overflow:hidden;background:#0d0c09}.jr-game img{display:block;width:100%;height:auto;image-rendering:pixelated;transition:transform .5s var(--bounce)}.jr-game>a:hover img{transform:scale(1.03)}.jr-play{position:absolute;right:16px;bottom:16px;padding:8px 18px;border:2.5px solid #0d0c09;border-radius:999px;background:#FED012;color:#0d0c09;font-weight:800;font-size:16px}.jr-game.in .jr-play{animation:jrPress 1s steps(1) 5 .6s}@keyframes jrPress{50%{background:#fff}}.jr-game figcaption{margin-top:12px;font-size:15px!important;line-height:1.45;color:var(--muted)}.jr-scene{margin:22px 0 26px;border:2.5px solid #0d0c09;border-radius:22px;overflow:hidden;background:#F2F2F2}.jr-scene svg,.jr-scene>img{display:block;width:100%;height:auto}.sc *{transform-box:fill-box;transform-origin:center}.sc [transform]{transform-box:view-box;transform-origin:0 0}.jr-scene:not(.in) .sc *{animation-play-state:paused!important}.sc .px{animation:jrPop .32s cubic-bezier(.3,1.6,.5,1) both;animation-delay:calc(var(--d) * 40ms + .3s)}@keyframes jrPop{from{transform:scale(0)}}.sc .route{animation:jrDraw 1.4s .3s ease-in-out both}@keyframes jrDraw{from{stroke-dashoffset:var(--len)}to{stroke-dashoffset:0}}.sc .drop{transform-origin:50% 100%;animation:jrDrop .5s cubic-bezier(.3,1.6,.5,1) both;animation-delay:calc(var(--t) + .2s)}@keyframes jrDrop{from{opacity:0;transform:translateY(-40px) scale(.5)}}.sc .wheel{animation:jrSpin .7s linear infinite}@keyframes jrSpin{to{transform:rotate(360deg)}}.sc .steam{animation:jrSteam 2.4s ease-in-out infinite;animation-delay:var(--t,0s)}@keyframes jrSteam{0%{opacity:0;transform:translateY(6px)}40%{opacity:1}100%{opacity:0;transform:translateY(-14px)}}.sc .spk{animation:jrSpk 7.2s steps(1) infinite}@keyframes jrSpk{0%{transform:none}16.6%{transform:translate(88px,0)}33.3%{transform:translate(176px,78px)}50%{transform:translate(0,78px)}66.6%{transform:translate(176px,0)}83.3%{transform:translate(88px,78px)}}.sc .rec{animation:jrBlink 1.2s steps(1) infinite}@keyframes jrBlink{50%{opacity:0}}.sc .bulb{animation:jrBulb 1.4s steps(1) infinite;animation-delay:var(--t)}@keyframes jrBulb{50%{fill:#fff}}.sc .pump{animation:jrPump .42s ease-in-out infinite alternate}@keyframes jrPump{to{transform:scale(1.14)}}.sc .wave{animation:jrWave 1.1s ease-out infinite;animation-delay:var(--t)}@keyframes jrWave{0%{opacity:0;transform:none}30%{opacity:1}100%{opacity:0;transform:translateX(var(--dx))}}.sc .wag{transform-origin:0 100%;animation:jrWag .3s ease-in-out infinite alternate}@keyframes jrWag{from{transform:rotate(-18deg)}to{transform:rotate(14deg)}}.sc .road{animation:jrRoad .5s linear infinite}@keyframes jrRoad{to{stroke-dashoffset:60}}.sc .bounce{animation:jrBounce .28s ease-in-out infinite alternate}@keyframes jrBounce{to{transform:translateY(-3px)}}.sc .speed{animation:jrSpeed .8s ease-in infinite}@keyframes jrSpeed{0%{opacity:0;transform:translateX(30px)}50%{opacity:1}100%{opacity:0;transform:translateX(-30px)}}@media (prefers-reduced-motion:reduce){.jr-call .jr-thread li,.sc *,.jr-play,.jr-ring svg{animation:none!important;opacity:1!important}.jr-thread .t-dots{display:none}}html[lang="ro"] .jr-grid li[data-pl="en"],html[lang="en"] .jr-grid li[data-pl="ro"]{display:none}.jr-lang{margin:16px 0 0;font-size:14px;letter-spacing:.04em}.jr-lang a{color:inherit;text-underline-offset:3px}.jr-body{max-width:40em}.jr-body h2{font-size:clamp(22px,2.4vw,30px);margin:42px 0 12px}.jr-body h3{font-size:clamp(19px,1.9vw,23px);font-weight:900;margin:30px 0 8px}.jr-body p,.jr-body li{font-size:clamp(17px,1.35vw,20px);line-height:1.5}.jr-body blockquote{margin:28px 0;padding:4px 0 4px 20px;border-left:6px solid #FED012}.jr-body blockquote p{font-weight:800;font-size:clamp(19px,1.7vw,23px);line-height:1.3}.jr-body a{text-decoration:underline;text-underline-offset:3px}.jr-back{margin-top:40px;font-weight:800}.jr-list{list-style:none;margin:0;padding:0;max-width:52em}.jr-list li{border-top:1.5px solid rgba(13,12,9,.14)}.jr-list a{display:block;padding:22px 0;color:inherit;text-decoration:none}.jr-list a:hover strong,.jr-list a:focus-visible strong{text-decoration:underline;text-underline-offset:4px}.jr-list .mono{display:block;font-size:13px;letter-spacing:.06em;text-transform:uppercase;opacity:.7;margin-bottom:6px}.jr-list strong{display:block;font-size:clamp(20px,2vw,26px);line-height:1.2;font-weight:900}.jr-list span:last-child{display:block;margin-top:6px;font-size:17px;line-height:1.4;opacity:.85}.jr-fig{margin:0 0 36px;max-width:40em;border:2.5px solid #0d0c09;border-radius:22px;overflow:hidden;background:#fff}.jr-fig svg,.jr-fig img{display:block;width:100%;height:auto}.jr-arch-h{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px 24px;margin:0 0 22px}.jr-arch-h h2{margin:0;font-size:var(--fs-6);line-height:1.05;letter-spacing:-.02em}.jr-arch-h p{margin:0;max-width:34em;font-size:17px;line-height:1.4;color:var(--muted)}.jr-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}.jr-grid.is-main{grid-template-columns:1fr;gap:36px}.jr-card{height:100%;display:flex;flex-direction:column;background:#fff;border:2.5px solid #0d0c09;border-radius:22px;overflow:hidden;color:inherit;text-decoration:none;transition:transform .4s var(--bounce)}.jr-card:hover,.jr-card:focus-visible{transform:translateY(-5px)}.jr-card:focus-visible{outline:3px solid #0d0c09;outline-offset:4px}.jr-art{display:block;aspect-ratio:9/5;border-bottom:2.5px solid #0d0c09;background:#F2F2F2;overflow:hidden}.jr-art svg,.jr-art img{display:block;width:100%;height:100%;object-fit:cover}.jr-card-t{display:flex;flex-direction:column;gap:6px;padding:13px 15px 16px}.jr-card-t .mono{font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}.jr-card-t strong{font-size:clamp(15px,1.15vw,17px);line-height:1.2;font-weight:800;letter-spacing:-.01em;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.jr-card.is-big .jr-art{aspect-ratio:21/9}.jr-card.is-big .jr-card-t{padding:26px 30px 32px;gap:12px}.jr-card.is-big .mono{font-size:12px}.jr-card.is-big strong{font-size:clamp(30px,4.2vw,60px);line-height:1.08;letter-spacing:-.02em;-webkit-line-clamp:4}.jr-card-d{font-size:clamp(16px,1.25vw,18px);line-height:1.45;color:var(--muted)}@media (min-width:821px){.jr-card.is-big .jr-card-t{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);column-gap:48px;align-items:end}.jr-card.is-big .jr-card-t .mono{grid-column:1/-1}.jr-card.is-big .jr-card-d{padding-bottom:6px}}.jr-main-h{margin:0 0 22px;font-size:var(--fs-6);line-height:1.05;letter-spacing:-.02em}@media (min-width:1500px){.jr-grid{grid-template-columns:repeat(5,minmax(0,1fr))}}@media (max-width:1100px){.jr-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}@media (max-width:760px){.jr-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media (max-width:620px){.jr-card.is-big .jr-art{aspect-ratio:4/3}.jr-card.is-big .jr-card-t{padding:20px 20px 24px}}@media (max-width:400px){.jr-grid{grid-template-columns:1fr}}@media (prefers-reduced-motion:reduce){.jr-card{transition:none}.jr-card:hover{transform:none}}
.jr-a .jr-head+.sec{padding-top:clamp(28px,3.5vw,44px)}
/* r520p (Daniel: "sublinierile cum e la indie nu fac parte din universul cromatic studios, mai degrabă cuvinte în pilluri colorate"): the big line's word sits in a blue pill */
/* r520p: the article's head (breadcrumb, date + reading time beside the lead, author + tools), the bar that follows, topics, the journal's split card and filters */
.jr-crumbs{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 22px;font-size:12px;letter-spacing:.12em;text-transform:uppercase}
.jr-crumbs a{color:#0d0c09;text-decoration:none;padding:6px 14px;border:2px solid #0d0c09;border-radius:999px;background:#fff;transition:background .2s}
.jr-crumbs a:hover,.jr-crumbs a:focus-visible{background:#FED012}
.jr-meta{display:grid;grid-template-columns:minmax(140px,190px) minmax(0,1fr);gap:28px;align-items:start;margin-top:30px;max-width:64em}
.jr-when{display:flex;flex-direction:column;gap:6px;margin:5px 0 0!important;font-size:13px!important;letter-spacing:.08em;text-transform:uppercase}
.jr-meta .hub-lead{margin:0}
.jr-byline{display:flex;align-items:center;justify-content:space-between;gap:14px 24px;flex-wrap:wrap;margin-top:30px;padding:16px 0;border-top:2.5px solid #0d0c09;border-bottom:2.5px solid #0d0c09;max-width:64em}
.jr-who{display:flex;align-items:center;gap:12px;color:inherit;text-decoration:none}
.jr-who strong{display:block;font-size:17px;line-height:1.2}
.jr-who .mono{display:block;margin-top:3px;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
a.jr-who:hover strong{text-decoration:none;color:#0d0c09;background:#FED012;box-shadow:0 0 0 3px #FED012;border-radius:4px}
.jr-face{flex:0 0 46px;width:46px;height:46px;border-radius:50%;border:2.5px solid #0d0c09;object-fit:cover;background:#FED012}
.jr-face.is-mark{display:grid;place-items:center;font-weight:900;font-size:18px}
.jr-tools{display:flex;align-items:center;gap:16px;flex-wrap:wrap}
.jr-tools .jr-lang{margin:0;font-size:13px}
.jr-share{position:relative}
.jr-share>summary{list-style:none;cursor:pointer}
.jr-share>summary::-webkit-details-marker{display:none}
.jr-share-b{display:inline-flex;align-items:center;gap:8px;padding:9px 18px;border:2.5px solid #0d0c09;border-radius:999px;background:#fff;font-weight:800;font-size:15px;line-height:1;transition:background .2s}
.jr-share-b svg{fill:none;stroke:#0d0c09;stroke-width:2.2}
.jr-share-b:hover,.jr-share[open] .jr-share-b,.jr-share>summary:focus-visible{background:#FED012}
.jr-share-m{position:absolute;right:0;top:calc(100% + 8px);z-index:30;min-width:210px;display:flex;flex-direction:column;padding:8px;background:#fff;border:2.5px solid #0d0c09;border-radius:18px}
.jr-share-m a,.jr-share-m button{display:block;padding:10px 12px;border:0;border-radius:10px;background:none;font:inherit;font-size:15px!important;font-weight:700;line-height:1.2;text-align:left;color:#0d0c09;text-decoration:none!important;cursor:pointer}
.jr-share-m a:hover,.jr-share-m button:hover,.jr-share-m a:focus-visible,.jr-share-m button:focus-visible{background:#FED012}
.jr-bar{position:fixed;left:0;right:0;top:0;z-index:300;background:#F2F2F2;border-bottom:2.5px solid #0d0c09;transform:translateY(-110%);transition:transform .3s cubic-bezier(.2,.9,.3,1)}
.jr-bar.on{transform:none}
.jr-bar-in{display:flex;align-items:center;gap:16px;max-width:1220px;margin:0 auto;padding:11px 20px}
.jr-bar-j{flex:0 0 auto;padding:5px 12px;border:2px solid #0d0c09;border-radius:999px;background:#FED012;color:#0d0c09;font-size:11px;letter-spacing:.12em;text-transform:uppercase;text-decoration:none}
.jr-bar-t{flex:1;min-width:0;font-weight:800;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.jr-bar-top{flex:0 0 auto;color:inherit;font-size:11px;letter-spacing:.12em;text-transform:uppercase;text-decoration:none}
.jr-prog{position:absolute;left:0;right:0;bottom:-2.5px;height:5px;overflow:hidden}
.jr-prog i{display:block;height:100%;background:#FED012;border-right:2.5px solid #0d0c09;transform-origin:0 50%;transform:scaleX(0)}
.jr-topics{margin:46px 0 0;padding-top:22px;border-top:2.5px solid #0d0c09}
.jr-topics .mono{margin:0 0 12px!important;font-size:12px!important;letter-spacing:.12em;text-transform:uppercase}
.jr-topics ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:10px}
.jr-topics li{margin:0}
.jr-topics a,.jr-topics span{display:inline-block;padding:8px 16px;border:2.5px solid #0d0c09;border-radius:999px;background:#fff;color:#0d0c09;font-weight:700;font-size:15px;line-height:1.2;text-decoration:none!important}
.jr-topics a{background:#FED012}
.jr-end{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:16px;margin-top:34px}
.jr-end .jr-back{margin:0}
.jr-end .jr-share-m{top:auto;bottom:calc(100% + 8px)}
.jr-more .jr-main-h{margin-bottom:22px}
.jr-a .jr-more{padding-top:clamp(16px,2.5vw,32px)}
.jr-grid.is-three{grid-template-columns:repeat(3,minmax(0,1fr))}
.jr-card-t{flex:1}
.jr-card-by{margin-top:auto;padding-top:6px;font-size:13px;line-height:1.35;color:var(--muted)}
.jr-grid li.is-off{display:none}
.jr-filters{display:flex;flex-wrap:wrap;gap:12px 30px;margin:0 0 24px}
.jr-filters[hidden]{display:none}
.jr-filters>div{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.jr-filters .mono{margin-right:4px;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
.jr-filters button{padding:7px 15px;border:2px solid #0d0c09;border-radius:999px;background:#fff;color:#0d0c09;font:inherit;font-size:14px;font-weight:700;line-height:1.2;cursor:pointer;transition:background .2s}
.jr-filters button:hover{background:#FED012}
.jr-filters button[aria-pressed="true"]{background:#0d0c09;color:#fff}
.jr-none{margin:8px 0 0;font-size:17px;color:var(--muted)}
.jr-top{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:14px}
.jr-top-t{display:flex;flex-direction:column;gap:14px;padding:30px 32px 32px;background:#fff;border:2.5px solid #0d0c09;border-radius:28px;color:inherit;text-decoration:none}
.jr-top-t>.mono{font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
.jr-top-t strong{font-size:clamp(34px,3.8vw,58px);line-height:1.03;letter-spacing:-.03em;font-weight:800}
.jr-top-d{font-size:clamp(16px,1.25vw,18px);line-height:1.45;color:var(--muted)}
.jr-top-by{display:flex;align-items:center;gap:12px;margin-top:auto;padding-top:10px;font-weight:700;font-size:15px;line-height:1.35}
.jr-top-by .mono{font-weight:400;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
.jr-top-go{align-self:flex-start;padding:11px 22px;border:2.5px solid #0d0c09;border-radius:999px;background:#FED012;font-weight:800;transition:transform .35s var(--bounce)}
.jr-top-t:hover .jr-top-go,.jr-top-t:focus-visible .jr-top-go{transform:translateX(6px)}
.jr-top-p{display:block;min-height:440px;border:2.5px solid #0d0c09;border-radius:28px;overflow:hidden;background:#F2F2F2}
.jr-top-p img,.jr-top-p svg{display:block;width:100%;height:100%;object-fit:cover;transition:transform .6s var(--bounce)}
.jr-top:hover .jr-top-p img{transform:scale(1.03)}
html[lang="ro"] .jr-top[data-pl="en"],html[lang="en"] .jr-top[data-pl="ro"]{display:none}
@media (max-width:1100px){.jr-grid.is-three{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media (max-width:820px){.jr-top{grid-template-columns:1fr}.jr-top-p{order:-1;min-height:0;aspect-ratio:4/3}.jr-top-t{padding:24px 22px 26px}.jr-meta{grid-template-columns:1fr;gap:12px}.jr-when{flex-direction:row;gap:16px}.jr-grid.is-three{grid-template-columns:repeat(2,minmax(0,1fr))}.jr-grid.is-three li:nth-child(3){display:none}}
@media (max-width:560px){.jr-bar-top{display:none}.jr-byline .jr-share-m{right:auto;left:0}}
@media (prefers-reduced-motion:reduce){.jr-bar,.jr-top-go,.jr-top-p img{transition:none}}

/* r520r (Daniel: "prea multe variante de lățime a paginii"): two widths only. The page (.wrap) holds the header, the photo galleries with their captions, the reading bar, more notes and the end; the 720px reading column holds everything else, the head included */
.jr-a .jr-head .wrap{max-width:720px}
.jr-a .jr-meta,.jr-a .jr-byline{max-width:none}
.jr-body p,.jr-body ol,.jr-body ul,.jr-body h2,.jr-body h3,.jr-body blockquote,.jr-body .jr-call,.jr-body .jr-fig{max-width:none}
.jr-photos{width:min(var(--wrap),100vw - 2 * var(--gx));margin-left:calc(50% - min(var(--wrap),100vw - 2 * var(--gx)) / 2)}
.jr-photos-c{width:min(var(--wrap),100vw - 2 * var(--gx));margin:-18px 0 30px calc(50% - min(var(--wrap),100vw - 2 * var(--gx)) / 2)!important}
.jr-bar-in{max-width:none;width:min(var(--wrap),100% - 2 * var(--gx));padding:11px 0}
/* r520r (Daniel: "să tăiem marginea de jos ... egale cu cele din stânga"): in an even gallery the column marked .fit takes the height of the other one and its picture is cut to fit */
.jr-photos.is-even{display:grid;columns:auto;align-items:stretch}.jr-photos.is-even>div{display:flex;flex-direction:column}.jr-photos.is-even .fit{flex:1;position:relative;min-height:0}.jr-photos.is-even .fit img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:20% 100%}
@media (max-width:760px){.jr-photos.is-even{gap:10px}}
</style>`;
  // r518 (Daniel 9 Dec: "le facem o ilustratie cromatic studios la fiecare"): each article's picture, its original cover
  // when the Wayback Machine kept one, otherwise its own drawing (site/journal/art/<slug>.svg, inlined)
  const jrPic = (a, eager = false) => {
    const c = a.cover && A(a.cover);
    if (c) return `<img src="${c.src}" width="${a.coverWH[0]}" height="${a.coverWH[1]}" alt="${esc(a.coverAlt || "")}"${eager ? "" : ' loading="lazy"'} decoding="async">`;
    return a.art || "";
  };
  // r520p (Daniel: "ca design pentru paginile astea mi-ar plăcea să ne inspirăm cât mai mult de blog.google: listings, pagina de
  // articol, ierarhie, tools în pagină, ux"): what blog.google does well, in the studio's own language (paper, black outlines,
  // yellow). The article: a breadcrumb, the date and reading time beside the lead, the author and Share under a rule, a thin bar
  // that follows the reader (title, progress in yellow, Share), then the note's topics and three more notes. The journal: the
  // newest note as one split card, topic and language filters, and cards that say who wrote them and how long they take.
  const JR_L = {
    en: { j: "Journal", min: (n) => `${n} min read`, by: "By", share: "Share", copy: "Copy link", copied: "Link copied", posted: "Posted in", more: "More from the journal", read: "Read the note", top: "Back to top", studio: "Cromatic Studios", role: { daniel: "Founder, Cromatic Studios", lia: "Storyteller and creator, Cromatic Studios", beatrice: "Cromatic Studios", iqads: "Press" } },
    ro: { j: "Jurnal", min: (n) => `${n} min de citit`, by: "De", share: "Distribuie", copy: "Copiază linkul", copied: "Link copiat", posted: "Publicat în", more: "Mai multe din jurnal", read: "Citește nota", top: "Înapoi sus", studio: "Cromatic Studios", role: { daniel: "Fondator, Cromatic Studios", lia: "Storyteller și creator, Cromatic Studios", beatrice: "Cromatic Studios", iqads: "Presă" } },
  };
  const JR_FACE = { daniel: "Daniel" };
  const JR_CAT = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const jrFace = (k) => { const f = JR_FACE[k] && A(CREW_FACE_VARS[JR_FACE[k]]); return f ? `<img class="jr-face" src="${f.src}" width="${f.w}" height="${f.h}" alt="" loading="lazy" decoding="async">` : `<span class="jr-face is-mark" aria-hidden="true">${esc(((JR_AUTHORS[k] && JR_AUTHORS[k].name) || "C")[0])}</span>`; };
  const jrBy = (a) => (a.author ? (JR_AUTHORS[a.author] && JR_AUTHORS[a.author].name) || a.author : JR_L[a.lang].studio);
  const jrShare = (a, L) => {
    const u = SITE + jrHref(a), e = encodeURIComponent;
    return `<details class="jr-share"><summary class="jr-share-b"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.8l7.4-4.4M8.3 13.2l7.4 4.4"/></svg><span>${L.share}</span></summary><div class="jr-share-m">
      <button type="button" class="jr-copy" data-url="${u}" data-done="${L.copied}">${L.copy}</button>
      <a href="https://www.linkedin.com/sharing/share-offsite/?url=${e(u)}" target="_blank" rel="noopener">LinkedIn</a>
      <a href="https://wa.me/?text=${e(a.title + " " + u)}" target="_blank" rel="noopener">WhatsApp</a>
      <a href="https://www.facebook.com/sharer/sharer.php?u=${e(u)}" target="_blank" rel="noopener">Facebook</a>
      <a href="mailto:?subject=${e(a.title)}&amp;body=${e(u)}">Email</a></div></details>`;
  };
  // the small card, shared by the journal's grid and an article's "more from the journal"
  const jrCard = (a, cls = "") => { const L = JR_L[a.lang];
    return `<li${cls ? ` class="${cls}"` : ""} lang="${a.lang}" data-c="${JR_CAT(a.series)}" data-lang="${a.lang}"${a.pair ? ` data-pl="${a.lang}"` : ""}><a class="jr-card" href="${jrHref(a)}"><span class="jr-art">${jrPic(a)}</span><span class="jr-card-t"><span class="mono">${esc([a.series, a.archive ? a.date.slice(0, 4) : jrDate(a.date, a.lang)].filter(Boolean).join(" · "))} · ${a.lang.toUpperCase()}</span><strong>${esc(a.title)}</strong><span class="jr-card-by">${L.by} ${esc(jrBy(a))}${a.mins ? ` · ${L.min(a.mins)}` : ""}</span></span></a></li>`; };
  // r520p: the bar that follows the reader, and Share (the phone's own share sheet where there is one, the menu otherwise)
  const JR_JS = `<script>/* r520p-jr */(function(){var d=document,b=d.querySelector(".jr-bar"),h=d.querySelector(".jr-head"),body=d.querySelector(".jr-body"),p=b&&b.querySelector(".jr-prog i");function up(){if(!b||!h||!body)return;var r=h.getBoundingClientRect(),q=body.getBoundingClientRect(),t=Math.min(1,Math.max(0,-q.top/Math.max(1,q.height-innerHeight*.6)));b.classList.toggle("on",r.bottom<0);if(p)p.style.transform="scaleX("+t.toFixed(3)+")"}addEventListener("scroll",up,{passive:true});addEventListener("resize",up);up();[].forEach.call(d.querySelectorAll(".jr-share"),function(s){var sm=s.querySelector("summary");sm.addEventListener("click",function(e){if(navigator.share&&matchMedia("(pointer:coarse)").matches){e.preventDefault();navigator.share({title:d.title.split(" · ")[0],url:location.href.split("#")[0]}).catch(function(){})}});});d.addEventListener("click",function(e){var c=e.target.closest&&e.target.closest(".jr-copy");if(c){var u=c.getAttribute("data-url");(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(function(){var o=c.textContent;c.textContent=c.getAttribute("data-done");setTimeout(function(){c.textContent=o},1600)},function(){prompt("",u)});return}[].forEach.call(d.querySelectorAll(".jr-share[open]"),function(s){if(!s.contains(e.target))s.open=false})});d.addEventListener("keydown",function(e){if(e.key==="Escape")[].forEach.call(d.querySelectorAll(".jr-share[open]"),function(s){s.open=false})})})();</script>`;
  // r520p: the journal's filters (topic, language); without JavaScript every note shows and the filters stay hidden
  const JR_FILTER_JS = `<script>/* r520p-jrf */(function(){var d=document,f=d.querySelector(".jr-filters");if(!f)return;f.hidden=false;var st={c:"",lang:""},g=d.querySelector(".jr-grid.is-all"),none=d.querySelector(".jr-none");var q=new URLSearchParams(location.search);if(q.get("c"))st.c=q.get("c");function paint(){var n=0;[].forEach.call(g.children,function(li){var ok=(!st.c||li.getAttribute("data-c")===st.c)&&(!st.lang||li.getAttribute("data-lang")===st.lang)&&(!li.classList.contains("is-new")||!!(st.c||st.lang));li.classList.toggle("is-off",!ok);if(ok&&getComputedStyle(li).display!=="none")n++});none.hidden=n>0;[].forEach.call(f.querySelectorAll("button"),function(b){b.setAttribute("aria-pressed",String(st[b.getAttribute("data-k")]===b.getAttribute("data-v")))})}f.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;st[b.getAttribute("data-k")]=b.getAttribute("data-v");var u=new URL(location.href);if(st.c)u.searchParams.set("c",st.c);else u.searchParams.delete("c");history.replaceState(null,"",u);paint()});paint()})();</script>`;
  function journalArticle(a, body, all = []) {
    const path = `/journal/${a.slug}/`, l = a.lang, title = `${a.title} · Cromatic Studios`, L = JR_L[l];
    const ld = hubLd(path, title, a.desc, [["Journal", "/journal/"], [a.title, path]], [{ "@type": "BlogPosting", "@id": `${SITE}${path}#article`, headline: a.title, description: a.desc, datePublished: a.date, dateModified: a.updated || a.date, inLanguage: l, ...(a.mins ? { timeRequired: `PT${a.mins}M` } : {}), ...(a.cover && A(a.cover) ? { image: [`${SITE}${A(a.cover).src}`] } : {}), author: ((w) => !w ? { "@id": `${SITE}/#studio` } : w.org ? { "@type": "Organization", name: w.name, url: w.url } : w.team ? { "@type": "Person", "@id": `${SITE}/#${a.author}`, name: w.name, url: `${SITE}/team/#${a.author}` } : { "@type": "Person", name: w.name, worksFor: { "@id": `${SITE}/#studio` } })(a.author && JR_AUTHORS[a.author]), publisher: { "@id": `${SITE}/#studio` }, mainEntityOfPage: `${SITE}${path}`, ...(a.series || a.tags ? { keywords: [a.series, ...(a.tags || [])].filter(Boolean).join(", ") } : {}) }]);
    const y = a.date.slice(0, 4); // r518: the cover is the original where the Wayback Machine kept it, otherwise a new drawing
    const T = l === "ro" ? { arch: `Din arhivă: publicat pe vechiul nostru blog în ${y}. ${a.cover ? "Coperta e cea originală." : "Pozele nu s-au păstrat, textul da. Desenul e nou."}`, back: "← Toate articolele din jurnal" } : { arch: `From the archive: first published on our old blog in ${y}. ${a.cover ? "The cover is the original." : "The pictures did not survive, the words did. The drawing is new."}`, back: "← All journal articles" };
    const alt = a.pair ? ((en, ro) => `<link rel="alternate" hreflang="en" href="${SITE}${en}">\n<link rel="alternate" hreflang="ro" href="${SITE}${ro}">\n<link rel="alternate" hreflang="x-default" href="${SITE}${en}">\n`)(l === "ro" ? `/journal/${a.pair}/` : path, l === "ro" ? `/ro/jurnal/${a.slug}/` : `/ro/jurnal/${a.pair}/`) : ""; // r520d: the same story in both languages
    const home = l === "ro" ? "/ro/jurnal/" : "/journal/", team = l === "ro" ? "/ro/echipa/" : "/team/";
    const other = a.pair ? `<a class="jr-lang mono" href="${l === "ro" ? `/journal/${a.pair}/` : `/ro/jurnal/${a.pair}/`}" hreflang="${l === "ro" ? "en" : "ro"}" lang="${l === "ro" ? "en" : "ro"}">${l === "ro" ? "Read it in English →" : "Citește în română →"}</a>` : "";
    // three more notes: the same language first, the same topic first, then the newest (never this note or its translation)
    const pool = all.filter((x) => x.slug !== a.slug && x.slug !== a.pair);
    const score = (x) => (x.lang === l ? 4 : 0) + (a.series && x.series === a.series ? 2 : 0) + (x.archive ? 0 : 1);
    const more = pool.sort((p, q) => score(q) - score(p) || (q.date > p.date ? 1 : -1)).slice(0, 3);
    const topics = [a.series, ...(a.tags || [])].filter(Boolean);
    return `${head({ title, desc: a.desc, path, ld, extra: alt + JR_FEEDS + JR_CSS })}
${header(false)}
<main id="main" class="case hub legal-page jr jr-a" style="--bc:#FED012;--bt:#111">
  <div data-i18n="skip" lang="${l}">
  <div class="jr-bar" aria-hidden="true"><div class="jr-bar-in"><a class="jr-bar-j mono" href="${home}" tabindex="-1">${L.j}</a><span class="jr-bar-t">${esc(a.title)}</span><a class="jr-bar-top mono" href="#main" tabindex="-1">${L.top} ↑</a></div><span class="jr-prog"><i></i></span></div>
  <section class="c-hero c2-hero hub-hero jr-head">
    <div class="wrap">
      <nav class="jr-crumbs mono" aria-label="${l === "ro" ? "Unde ești" : "Breadcrumb"}"><a href="${home}">${L.j}</a>${a.series ? `<span aria-hidden="true">›</span><a href="${home}?c=${JR_CAT(a.series)}">${esc(a.series)}</a>` : ""}</nav>
      <h1 class="c2-title">${esc(a.title).split(" ").map((w, k) => `<span class="w" style="--k:${k}">${w}</span>`).join(" ")}</h1>
      <div class="jr-meta"><p class="mono jr-when"><time datetime="${a.date}">${jrDate(a.date, l)}</time>${a.mins ? `<span>${L.min(a.mins)}</span>` : ""}</p><p class="lead hub-lead">${esc(a.archive ? T.arch : a.lead || a.desc)}</p></div>
      <div class="jr-byline">${a.author ? ((w, inner) => w && w.team ? `<a class="jr-who" href="${team}#${a.author}" rel="author">${inner}</a>` : w && w.org ? `<a class="jr-who" href="${w.url}" rel="noopener">${inner}</a>` : `<span class="jr-who">${inner}</span>`)(JR_AUTHORS[a.author], `${jrFace(a.author)}<span><strong>${esc(jrBy(a))}</strong><span class="mono">${esc(L.role[a.author] || "")}</span></span>`) : `<span class="jr-who">${jrFace("")}<span><strong>${L.studio}</strong></span></span>`}<span class="jr-tools">${other}${jrShare(a, L)}</span></div>
    </div></section>
  <section class="sec"><div class="wrap legal jr-body">
    ${jrSizes(`${jrPic(a, true) ? `<figure class="jr-fig">${jrPic(a, true)}</figure>` : ""}
    ${body.trim().replace(/src="(m:[^"]+)"/g, (x, k) => { const c = A(k); return c ? `src="${c.src}"` : x; })}`)}
    ${topics.length ? `<div class="jr-topics"><p class="mono">${L.posted}</p><ul>${topics.map((t, k) => `<li>${k === 0 && a.series ? `<a href="${home}?c=${JR_CAT(t)}">${esc(t)}</a>` : `<span>${esc(t)}</span>`}</li>`).join("")}</ul></div>` : ""}
    <div class="jr-end"><a class="jr-back" href="${home}">${T.back}</a>${jrShare(a, L)}</div>
  </div></section>
  ${more.length ? `<section class="sec jr-more" aria-labelledby="jr-more-h"><div class="wrap"><h2 class="jr-main-h" id="jr-more-h">${L.more}</h2><ul class="jr-grid is-three">${more.map((a) => jrCard(a)).join("")}</ul></div></section>` : ""}
  </div>
  ${hubEnd}
</main>
${JR_JS}
${footer}`;
  }
  function journalIndex(list) {
    const path = "/journal/", title = "Journal · Cromatic Studios";
    const desc = list.some((a) => !a.archive) ? "Notes from Cromatic Studios, a branding studio in Bucharest: new stories from the studio, then the archive 2017 to 2020." : "Notes from the studio, 2017 to 2020: Honest Friday, internships, a survival guide for a creative agency in the pandemic and our interviews in IQads.";
    const ld = hubLd(path, title, desc, [["Journal", path]], [{ "@type": "ItemList", "@id": `${SITE}${path}#articles`, itemListElement: list.map((a, i) => ({ "@type": "ListItem", position: i + 1, url: SITE + jrHref(a) })) }]);
    // the newest note (each language its own, data-pl), as one split card: the words on white, the picture beside them
    const top = (a) => { const L = JR_L[a.lang];
      return `<article class="jr-top" lang="${a.lang}"${a.pair ? ` data-pl="${a.lang}"` : ""}><a class="jr-top-t" href="${jrHref(a)}"><span class="mono">${esc([a.series, jrDate(a.date, a.lang)].filter(Boolean).join(" · "))}</span><strong>${esc(a.title)}</strong><span class="jr-top-d">${esc(a.desc)}</span><span class="jr-top-by">${jrFace(a.author)}<span>${L.by} ${esc(jrBy(a))}${a.mins ? `<br><span class="mono">${L.min(a.mins)}</span>` : ""}</span></span><span class="jr-top-go">${L.read} <span aria-hidden="true">→</span></span></a><a class="jr-top-p" href="${jrHref(a)}" tabindex="-1" aria-hidden="true">${jrPic(a, true)}</a></article>`; };
    const main = list.filter((a) => !a.archive), arch = list.filter((a) => a.archive);
    const newest = main.length ? main.filter((a) => a.date === main[0].date) : [];
    const cats = [...new Set(list.map((a) => a.series).filter(Boolean))].map((s) => [JR_CAT(s), s === "Presă" ? "Press" : s]);
    const chip = (k, v, t) => `<button type="button" data-k="${k}" data-v="${v}" aria-pressed="false">${t}</button>`;
    return `${head({ title, desc, path, ld, extra: JR_FEEDS + JR_CSS })}
${header(false)}
<main id="main" class="case hub legal-page jr jr-i" style="--bc:#FED012;--bt:#111">
  <section class="c-hero c2-hero hub-hero">
    <div class="wrap">
      <p class="eyebrow mono">Journal</p>
      <h1 class="c2-title">${"Notes from the studio".split(" ").map((w, k) => `<span class="w" style="--k:${k}">${w}</span>`).join(" ")}</h1>
      <p class="lead hub-lead">${main.length ? "About the studio, the work and the people around it. The new notes first, then the archive: what we wrote between 2017 and 2020." : "About the studio, the work and the people around it. New notes are on their way. Until then, the archive: what we wrote between 2017 and 2020."}</p>
    </div></section>
  ${newest.length ? `<section class="sec jr-new"><div class="wrap" data-i18n="skip">${newest.map(top).join("")}</div></section>` : ""}
  <section class="sec jr-arch" aria-labelledby="jr-arch-h"><div class="wrap">
    <div class="jr-arch-h"><h2 id="jr-arch-h">All notes</h2><p>The new ones and the archive from our old blog, 2017 to 2020. Most of its pictures were lost with the old site, so those notes got new drawings.</p></div>
    <div class="jr-filters" hidden><div><span class="mono">Topic</span>${chip("c", "", "All")}${cats.map(([v, t]) => chip("c", v, t)).join("")}</div><div><span class="mono">Language</span>${chip("lang", "", "Both")}${chip("lang", "en", "English")}${chip("lang", "ro", "Romanian")}</div></div>
    <ul class="jr-grid is-all" data-i18n="skip">${list.map((a) => jrCard(a, newest.includes(a) ? "is-new is-off" : "")).join("")}</ul>
    <p class="jr-none" hidden>No notes here yet. Try another topic or language.</p>
  </div></section>
  ${hubEnd}
</main>
${JR_FILTER_JS}
${footer}`;
  }


  // TASK-122: a landing page for an ads campaign (/lp/<slug>/), from site/landings/<slug>.json through build/landings.mjs.
  // One goal, The Core Lite: every section ends one step closer to it, the hero, the header and the sticky bar open it,
  // the finale sells it; the boarding pass is the quiet alternative. No menu, no way out but the case cards and the
  // drive; noindex, never in the sitemap. `L` holds the page's English words (the Romanian copy is made from it by the
  // dictionary, with the landing's own "ro" fields added); `L.assets` its own CSS and JS (site/landings/lp.css, lp.js),
  // inlined. The website's blocks: the logo cards, the bento case cards, the hub cards, the chapters, the boarding pass.
  const LP_ICONS = [
    '<path d="M3 18h18l-2-10-4 4-3-7-3 7-4-4z"/>', // crown
    '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>', // heart
    '<path d="M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/>', // spark
    '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>', // shield
    '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>', // compass
    '<path d="M12 21c-4 0-6-3-6-6 0-4 4-6 4-10 3 2 4 4 4 6 1-1 1.5-2 1.5-3 2 2 2.5 4 2.5 7 0 3-2 6-6 6z"/>', // flame
    '<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15M5 19l8-8"/>', // leaf
    '<path d="M4 5h7v14H4zM13 5h7v14h-7z"/>', // book
    '<circle cx="12" cy="12" r="9"/><path d="M8 14c2 2.2 6 2.2 8 0M9 9.5h.01M15 9.5h.01"/>', // smile
    '<path d="M4 20c2 0 4-1 4-3l9-9-2-2-9 9c-2 0-3 2-3 4zM15 6l3 3"/>', // brush
    '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>', // sun
    '<path d="M4 11l8-7 8 7v9H4zM10 20v-5h4v5"/>' // house
  ];
  const lpIcon = (i) => `<svg viewBox="0 0 24 24" fill="none" stroke="#0d0c09" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LP_ICONS[i % LP_ICONS.length]}</svg>`;
  const lpCar = (big) => `<svg viewBox="0 0 150 62" aria-hidden="true"><path d="M10 42 14 30q2-4 8-4h22l12-14q2-2 6-2h34q4 0 7 3l13 13 18 2q8 1 9 8l1 8q0 4-4 4H12q-4 0-2-6z" fill="#FED012" stroke="#0d0c09" stroke-width="2.5" stroke-linejoin="round"/><path d="M60 14 50 26h28V14zM82 14v12h28L99 14z" fill="#bfe3f5" stroke="#0d0c09" stroke-width="2" stroke-linejoin="round"/><path d="M12 40h130" stroke="#0d0c09" stroke-width="1.5" opacity=".35"/><rect x="88" y="30" width="8" height="2.5" rx="1" fill="#0d0c09"/><circle cx="139" cy="35" r="3.2" fill="#fff" stroke="#0d0c09" stroke-width="1.5"/><rect x="10" y="32" width="4" height="5" rx="1" fill="#F65342" stroke="#0d0c09" stroke-width="1.2"/>${[38, 116].map((x) => `<g${big ? ' class="wh"' : ""}><circle cx="${x}" cy="48" r="10" fill="#0d0c09"/><circle cx="${x}" cy="48" r="4.2" fill="#cfcdc8"/><path d="M${x} 41v14M${x - 7} 48h14" stroke="#6b6860" stroke-width="1.6"/></g>`).join("")}</svg>`;
  const lpCheck = '<svg viewBox="0 0 24 24" fill="none" stroke="#0d0c09" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  function landingPage(L, covers = {}) {
    const col = L.color || "#FED012";
    const freeHref = `${esc(L.freebieHref)}?src=${esc(L.slug)}`;
    // r493 (Daniel 5 Dec: "nu cred că vreau să punem The Core Lite live... nici tagul din dreapta"): on a public page
    // the CTAs open the boarding pass on the page; no ticket, nudges, lite chip, finale or sticky bar. The Core Lite
    // stays on the ads landings (/lp/), which are noindex.
    const PUBC = !!L.public;
    const toTool = (pos, cls = "btn btn-y", label = L.cta) => PUBC
      ? `<a class="${cls}" href="#contact" data-lp-cta="contact-${pos}">${STAR}<span>${esc(L.ctaPublic || "Get on board")}</span></a>`
      : `<a class="${cls}" href="${freeHref}" data-lp-free="${pos}">${STAR}<span>${esc(label)}</span></a>`;
    const title2 = (t, rv = true) => `<h2 class="ptitle"${rv ? " data-rv" : ""}>${pill(esc(t[0]), col, -1.5)}${t[1] ? ` ${pill(esc(t[1]), "#FED012", 1)}` : ""}</h2>`;
    const words = (t) => esc(t).split(" ").map((w, k) => `<span class="w" style="--k:${k}">${w}</span>`).join(" ");
    const nudge = (k) => { const n = PUBC ? null : L.nudges?.[k]; return n ? `<div class="lp-nudge" data-rv><span class="lp-orb" aria-hidden="true"></span><p>${esc(n.t)}</p><a href="#freebie" data-lp-cta="nudge-${k}"><span>${esc(n.go)}</span> <i aria-hidden="true">→</i></a></div>` : ""; };
    const logoCard = (name, i) => {
      const p = PROJECTS.find((x) => x.name === name);
      const inner = p?.badge && A(p.badge) ? img(p.badge, name) : `<b class="lp-wm">${esc(name)}</b>`;
      return `<span class="logo-card lp-logo" style="--d:${((i * 0.53) % 3).toFixed(2)}s;--r:${[-2.5, 1.8, -1.2, 2.4, -1.8, 1.2][i % 6]}deg">${inner}</span>`;
    };
    const projects = L.cases.map((sl) => byPage(sl)).filter(Boolean);
    const svcs = L.services.map((k) => SERVICE_PAGES.find((x) => x.slug === k)).filter(Boolean);
    const hidden = ["lp", "lp_v", "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"].map((n) => `<input type="hidden" name="${n}" data-lead${n === "lp" ? ` value="${esc(L.slug)}"` : ""}>`).join("");
    const form = contactForm(hidden);
    const fig = (x, i) => { const num = /^\d+$/.test(x.n) ? ` data-count="${x.n}"${x.from ? ` data-from="${esc(x.from)}"` : ""}` : ""; return `<p class="lp-fig" data-rv style="--i:${i}"><b${num}>${esc(x.n)}</b><span>${esc(x.t)}</span></p>`; };
    const proof = (L.proof || []).length ? `<section class="sec sec-alt lp-proof" id="proof"><div class="wrap">
      <p class="eyebrow mono" data-rv>${esc(L.proofEyebrow)}</p>${title2(L.proofTitle)}
      <div class="lp-proof-grid">${L.proof.map((x, i) => x.q
        ? `<figure class="lp-q" data-rv style="--i:${i}"><blockquote><p>${esc(x.q)}</p></blockquote><figcaption class="mono">${esc(x.by)}</figcaption></figure>`
        : fig(x, i)).join("")}</div>
      ${nudge("proof")}
    </div></section>` : "";
    const D = L.drive || {};
    const stills = (D.stills || []).map((n) => `<img src="/onboarding/media/${esc(n)}.webp" width="1280" height="800" alt="" loading="lazy" decoding="async">`).join("");
    const pins = L.logos.slice(0, 3).map((n, k) => `<span class="lpd-pin" style="--k:${k};left:${[14, 46, 70][k]}%;top:${[18, 34, 12][k]}%" aria-hidden="true">${esc(n)}</span>`).join("");
    const drive = D.title ? `<section class="lp-drive" aria-labelledby="lpd-h"><div class="wrap">
    <a class="lpd-card" href="${esc(D.href || "/?map")}" target="_blank" rel="noopener" data-lp-drive="banner" data-rv>
      <div class="lpd-txt">
        <p class="eyebrow mono"><span class="lpd-live" aria-hidden="true"></span><span>${esc(D.eyebrow)}</span></p>
        <h2 class="ptitle" id="lpd-h">${pill(esc(D.title[0]), "#FED012", -1.5)} ${pill(esc(D.title[1]), col, 1)}</h2>
        <p>${esc(D.p)}</p>
        <span class="lpd-btn"><span>${esc(D.cta)}</span><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3h8v8M13 3 3 13"/></svg></span>
        <span class="lpd-keys" aria-hidden="true">${["W", "A", "S", "D"].map((k, i) => `<kbd style="--k:${i}">${k}</kbd>`).join("")}</span>
        <p class="lpd-note">${esc(D.note)}</p>
      </div>
      <div class="lpd-scene" aria-hidden="true">
        <div class="lpd-strip">${stills}${stills.replace(/ loading="lazy"/g, ' loading="lazy" aria-hidden="true"')}</div>
        ${pins}
        <div class="lpd-road"></div>
        <div class="lpd-car"><i class="lpd-puff"></i><i class="lpd-puff"></i><i class="lpd-puff"></i>${lpCar(true)}</div>
      </div>
    </a></div></section>` : "";
    const F = L.finale || {}, TK = PUBC && L.talkPublic ? { ...L.talk, ...L.talkPublic } : L.talk;
    // r492 (Daniel 5 Dec: "landing pages publice cu coffee street si medical street"): a landing with "public" in its
    // config is a page of the site: indexed, its own address in both languages (hreflang, sitemap, llms.txt), a street
    // story and a FAQ for search, JSON-LD, the logo back to the home page and the services linked
    const PUB = !!L.public;
    const robots = PUB ? "" : '<meta name="robots" content="noindex, follow">';
    const faq = PUB ? (L.faq || []).map((x) => [esc(x.q), esc(x.a)]) : [];
    const ld = PUB ? hubLd(L.path, L.title, L.desc, L.city ? [[L.streetName || L.vertical, L.path]] : [["Industries", "/site/#work"], [L.streetName || L.vertical, L.path]], [ // r545d (Daniel 15 Dec: "Da, schimbă breadcrumb-ul"): a city page sits under the studio, not under Industries
      { "@type": "Service", "@id": `${SITE}${L.path}#service`, name: L.title.replace(/ · Cromatic Studios$/, ""), serviceType: "Branding and design", provider: { "@id": `${SITE}/#studio` },
        // r545 (Daniel 15 Dec, "Da, fă-le"): a city page names its city first (Bucharest, Wikidata Q19660), then the country
        areaServed: L.city === "Bucharest" ? [{ "@type": "City", name: "Bucharest", alternateName: "București", sameAs: "https://www.wikidata.org/wiki/Q19660", containedInPlace: { "@type": "Country", name: "Romania" } }, { "@type": "Country", name: "Romania" }] : { "@type": "Country", name: "Romania" } },
      listLd(L.path, L.cases, `${L.streetName || L.vertical}: case studies`), ...(faq.length ? [faqLd(L.path, faq)] : [])]) : null;
    const story = PUB && (L.intro || []).length ? `<section class="sec" id="street"><div class="wrap"><p class="eyebrow mono" data-rv>${esc(L.introEyebrow || L.streetName || "")}</p>${L.introTitle ? title2(L.introTitle) : ""}
    <div class="hub-intro" style="gap:14px;margin-top:28px">${L.intro.map((x) => `<p>${esc(x)}</p>`).join("")}${L.hub ? `<p><a href="${esc(L.hub.href)}">${esc(L.hub.t)}</a></p>` : ""}</div></div></section>` : "";
    // ?v=b swaps the headline before the first paint; lp-js arms the reveal (no script: everything shows)
    const vScript = `<script>(function(){var c=document.documentElement.classList;c.add("lp-js");setTimeout(function(){if(!window.__lpOk)c.remove("lp-js")},3000);try{if(/[?&]v=b\\b/.test(location.search))c.add("lp-b")}catch(e){}})();</script>`;
    if (PUB) return landingPublic(L, covers, { col, title2, words, logoCard, projects, svcs, form, faq, ld, drive, TK, story });
    let h = head({ title: L.title, desc: L.desc, path: L.path, ld, preload: `${vScript}\n<style id="lp-css">${L.assets?.css || ""}</style>` });
    if (!PUB) h = h.replace(/<meta name="robots"[^>]*>/, robots);
    return `${h}
<a class="skip" href="#main">Skip to content</a>
<header class="hdr lp-hdr"><div class="wrap hdr-in">${PUB ? '<a class="brand" href="/">' : '<span class="brand">'}${logo ? `<img src="${logo.src}" alt="Cromatic Studios" width="${logo.w}" height="${logo.h}">` : "Cromatic Studios"}${PUB ? "</a>" : "</span>"}${toTool("header")}</div>
  ${PUB ? "" : `<div class="lp-road" aria-hidden="true"><span class="lp-mini">${lpCar(false)}</span><i class="lp-goal"></i></div>`}</header>
<main id="main" class="case hub lp" style="--bc:${col};--bt:#111" data-lp="${esc(L.slug)}" data-free="${esc(L.freebieHref)}">
  <section class="c-hero c2-hero hub-hero lp-hero${PUB ? " lp-hero-solo" : ""}">
    <div class="wrap">
      <div class="lp-hero-txt">
        <p class="eyebrow mono">${esc(L.eyebrow)}</p>
        <h1 class="c2-title"><span class="lp-va">${words(L.headA)}</span><span class="lp-vb">${words(L.headB)}</span></h1>
        <p class="lead hub-lead">${esc(L.lead)}</p>
        <div class="btns">${toTool("hero")}${PUB ? "" : `<span class="lp-meta">${esc(L.ctaMeta)}</span>`}</div>
      </div>
      ${PUB ? "" : `<a class="lp-ticket" href="#freebie" data-lp-cta="ticket">
        <span class="lpt-head"><span>${esc(L.ticket.label)}</span><i aria-hidden="true">✈</i></span>
        <span class="lpt-rows">${L.ticket.rows.map((r) => `<span class="lpt-row"><small>${esc(r.k)}</small><b>${esc(r.v)}</b></span>`).join("")}</span>
        <span class="lpt-cut" aria-hidden="true"></span>
        <span class="lpt-foot"><i class="lpt-bars" aria-hidden="true"></i><span class="lpt-go">${esc(L.ticket.go)}</span></span>
      </a>`}
      <div class="lp-logos" aria-label="${esc(L.logosLabel)}">${L.logos.map(logoCard).join("")}</div>
    </div></section>
  <section class="sec"><div class="wrap"><p class="eyebrow mono" data-rv>${esc(L.benefitsEyebrow)}</p>${title2(L.benefitsTitle)}
    <div class="hub-cards">${L.benefits.map((x, i) => `<article class="hub-card" data-rv style="--sc:${col};--i:${i}"><span class="mono">${String(i + 1).padStart(2, "0")}</span><h3>${esc(x.t)}</h3><p>${esc(x.p)}</p></article>`).join("")}</div>
    ${nudge("benefits")}</div></section>
  <section class="sec sec-alt" id="work"><div class="wrap"><p class="eyebrow mono" data-rv>${esc(L.casesEyebrow)}</p>${title2(L.casesTitle)}
    ${bentoGrid(projects, covers, ` style="--dc:${col}"`)}
    ${nudge("cases")}</div></section>
  ${story}
  ${drive}
  <section class="sec"><div class="wrap"><p class="eyebrow mono" data-rv>${esc(L.servicesEyebrow)}</p>${title2(L.servicesTitle)}
    <div class="lp-svc">${svcs.map((s, i) => `<article data-rv style="--i:${i}"><h3>${PUB ? `<a href="/services/${s.slug}/">${esc(s.name)}</a>` : esc(s.name)}</h3><ul>${s.includes.slice(0, 4).map((x) => `<li>${esc(x.t)}</li>`).join("")}</ul></article>`).join("")}</div>
    ${nudge("services")}</div></section>
  <section class="sec sec-alt"><div class="wrap"><p class="eyebrow mono" data-rv>${esc(L.stepsEyebrow)}</p>${title2(L.stepsTitle)}
    <div class="chapters">${L.steps.map((x, i) => `<article class="chap" style="--cc:${["#28C840", "#B098C8", "#119BFE", "#F65342"][i % 4]}"><span class="chap-k mono">${String(i + 1).padStart(2, "0")}</span><h3>${esc(x.t)}</h3><p>${esc(x.p)}</p>${x.free && !PUB ? `<a class="lp-free-chip" href="#freebie" data-lp-cta="step">${esc(L.stepsFree)}</a>` : ""}</article>`).join("")}</div>
    ${nudge("steps")}</div></section>
  ${proof}
  ${faq.length ? hubFaq(faq) : ""}
  ${PUB ? "" : `<section class="lp-final" id="freebie" aria-labelledby="lpf-h"><div class="wrap">
    <div class="lpf-box" data-rv>
      <span class="lpf-sticker" aria-hidden="true">${esc(F.sticker)}</span>
      <div class="lp-teller" role="img" aria-label="${esc(F.teller)}">
        <div class="lpb-orbit">${LP_ICONS.map((_, k) => `<span style="--k:${k}">${lpIcon(k)}</span>`).join("")}</div>
        <div class="lpb-stand"></div>
        <div class="lpb-ball"><span class="lpb-glyph"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z"/></svg></span></div>
        <p class="lpb-cap"><b>${esc(F.teller)}</b><small>${esc(F.tellerCap)}</small></p>
      </div>
      <div>
        <p class="eyebrow mono lpf-eyebrow">${esc(F.eyebrow)}</p>
        <h2 class="lpf-h" id="lpf-h">${esc(F.title)}</h2>
        <p class="lpf-sub">${esc(F.sub)}</p>
        <p class="eyebrow mono">${esc(F.itemsTitle)}</p>
        <ul class="lpf-items" data-rv>${(F.items || []).map((x, i) => `<li style="--i:${i}"><i>${lpCheck}</i><b>${esc(x.t)}</b><span>${esc(x.p)}</span></li>`).join("")}</ul>
        <div class="lpf-cta">${toTool("final")}<span class="lp-meta">${esc(L.ctaMeta)}</span></div>
        <p class="lpf-note">${esc(F.note)}</p>
      </div>
    </div>
  </div></section>`}
  <section id="contact" class="sec lp-talk">
    <div class="wrap contact">
      <div class="c-txt">
        <p class="eyebrow mono">${esc(TK.eyebrow)}</p>
        <h2 class="ptitle">${pill(esc(TK.title[0]), "#119BFE", -2)} ${pill(esc(TK.title[1]), "#F65342", 1.5)}</h2>
        <p class="sec-lead">${esc(TK.lead)}</p>
      </div>
      ${PUB ? `<div class="lp-form-open">${form}</div>` : `<details><summary class="btn">${esc(L.talk.open)}</summary>
      ${form}
      </details>`}
    </div>
  </section>
</main>
${PUB ? "" : `<div class="lp-sticky" aria-hidden="true"><span class="lp-orb" aria-hidden="true"></span><span class="lps-t"><b>${esc(F.title)}</b><small>${esc(L.ctaMeta)}</small></span>${toTool("sticky").replace("<a ", '<a tabindex="-1" ')}</div>`}
<footer class="ftr lp-ftr"><div class="cz-foot" data-czf></div></footer>
<script>${L.assets?.js || ""}</script>
</body></html>`;
  }
  // r561 (Daniel 17 Dec: "vreau să fie și niște landing page-uri de vânzare... 10 clase peste astea"): the public street
  // pages (branding in Bucharest, Coffee Street, Medical & Beauty Street) are pages of the website now, not ads
  // landings: the site's own header (megamenu, language, the drive) and footer.
  // r561b (the landing blueprint, cromatic-ops/seo/landing-ux-blueprint.md): the final pass. The order is the one a
  // visitor asks in (right place, good taste, done it for someone like me, what I get, are they real, how do I start):
  // hero (the H1's two lines both in view, painted at once), the work, what you get, proof (one toy per page), the story
  // told in beats (every sentence of the config once, in order), the visit, how we work with the services and the
  // take-off stub, the drive as a band, the FAQ, the pass. Eight asks, each a different form, each a real link to
  // #contact that the page's script (site/landings/lpx.js) opens in place as a sheet; every one tagged data-lp-cta.
  // Every SEO text is the config's, moved, never rewritten. Its styles are site/landings/lpx.css (inlined). Nothing
  // waits for a reveal, and the page is whole without a script.
  const LPX_STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.8 6.1 6.6.7-5 4.5 1.4 6.6L12 17.2l-5.8 3.3 1.4-6.6-5-4.5 6.6-.7z" fill="#FED012" stroke="#0d0c09" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  const LPX_ARROW = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';
  const LPX_OUT = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h7v7M13 3 4 12"/></svg>';
  const LPX_X = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg>';
  const LPX_COPY = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="2"/><path d="M10.5 5.5v-1a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h1"/></svg>';
  const LPX_PHONE = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.3 2.3h2.2l1.1 2.8-1.5 1a7.4 7.4 0 0 0 3.8 3.8l1-1.5 2.8 1.1v2.2a1.3 1.3 0 0 1-1.4 1.3A10.6 10.6 0 0 1 2 3.7a1.3 1.3 0 0 1 1.3-1.4z"/></svg>';
  const LPX_MAIL = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1.8" y="3.2" width="12.4" height="9.6" rx="2"/><path d="M2.3 4.8 8 8.9l5.7-4.1"/></svg>';
  const LPX_PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path class="lpx-i-pause" d="M4.3 3h2.5v10H4.3zM9.2 3h2.5v10H9.2z" fill="currentColor"/><path class="lpx-i-play" d="M5 2.8v10.4L13.2 8z" fill="currentColor"/></svg>';
  // the plane of the boarding pass itself (build/boarding.mjs, .czp-plane), so the dock's route and the pass's are one
  const LPX_PLANE = '<svg class="lpx-plane" viewBox="-20 -20 40 40" aria-hidden="true"><path d="M1-4-7-19h5L10-4zM1 4l-8 15h5L10 4zM-13-4l-5-7h4l6 7zM-13 4l-5 7h4l6-7z" fill="#2840F0" stroke="#0d0c09" stroke-width="1.6" stroke-linejoin="round"/><path d="M-17 0c0-3 3-4 7-4h23c5 0 8 2 9 4-1 2-4 4-9 4h-23c-4 0-7-1-7-4z" fill="#fff" stroke="#0d0c09" stroke-width="1.8"/></svg>';
  const SVC_COL = { "The Dream": "#28C840", "The Voice": "#B098C8", "The World": "#119BFE", "The Crowd": "#F65342" };
  // r561b (blueprint 6.5, the door into each case): what build/tm-next.mjs VT_HAND does for the Two Minutes cover, for
  // every case card of a street page: a plain click on a cover in the hero's stack or the bento names the case in
  // sessionStorage "si-vt", opts this page in (@view-transition) and names the cover "case-hero"; every case page already
  // carries the dormant other half (build/streetindex.mjs). Desktop pointers only (the Street Index skips phones too),
  // never with reduced motion, never in a browser without cross-document View Transitions. It listens on window, after
  // VT_HAND on document, and leaves alone a cover that one has already named.
  const LPX_VT = `<script>/* r561b-vt */(function(){if(!("onpagereveal" in window))return;var D=document,RM=matchMedia("(prefers-reduced-motion: reduce)"),FINE=matchMedia("(hover: hover) and (pointer: fine) and (min-width: 761px)"),C=/^\\/(?:work|ro\\/proiecte)\\/[a-z0-9-]+\\/$/,st=null,
CSS="@view-transition{navigation:auto}::view-transition-group(*),::view-transition-old(*),::view-transition-new(*){animation-duration:.2s}";
function ss(k,v){try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(x){return null}}
function on(){if(!st){st=D.createElement("style");st.textContent=CSS;D.head.appendChild(st)}}
function off(){if(st){st.remove();st=null}[].forEach.call(D.querySelectorAll("[data-vt-on]"),function(i){i.style.viewTransitionName="";i.removeAttribute("data-vt-on")})}
function q(v){v.ready.catch(function(){});v.updateCallbackDone.catch(function(){});v.finished.catch(function(){})}
var nt=(performance.getEntriesByType&&(performance.getEntriesByType("navigation")[0]||{}).type)||"";
if(nt==="back_forward"&&FINE.matches&&!RM.matches&&ss("si-vt-from")===location.pathname&&C.test(ss("si-vt")||""))on();
addEventListener("pageswap",function(e){var v=e.viewTransition,t=null;if(!v)return;q(v);try{t=new URL(e.activation.entry.url).pathname}catch(x){}if(D.querySelector("[data-vt-on]")&&t!==ss("si-vt"))v.skipTransition()});
addEventListener("pagereveal",function(e){var v=e.viewTransition;if(v){q(v);v.finished.then(off,off)}else off()});
addEventListener("click",function(e){if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||RM.matches||!FINE.matches)return;
var a=e.target.closest&&e.target.closest(".lpx a.lpx-card-a,.lpx a.bcard");if(!a||(a.target&&a.target!=="_self"))return;var u;try{u=new URL(a.href,location.href)}catch(x){return}
if(u.origin!==location.origin||!C.test(u.pathname))return;var i=a.querySelector("img");if(!i||!i.getBoundingClientRect().width||i.hasAttribute("data-vt-on"))return;off();
ss("si-vt",u.pathname);ss("si-vt-from",location.pathname);if(ss("si-vt")!==u.pathname)return;on();i.style.viewTransitionName="case-hero";i.setAttribute("data-vt-on","")})})();</script>`;
  function landingPublic(L, covers, { col, projects, svcs, faq, ld, TK }) {
    const P = L.pub || {}, FX = P.facts || {}, FL = P.flags || {}, G = P.google || {}, S = L.story || {}, D = L.drive || {}, OP = P.open || {}, ST = P.stub || {}, NX = P.next || {}, SH = P.sheet || {}, T = L.toy || {};
    const YEL = "#FED012", col2 = col.toUpperCase() === YEL ? "#119BFE" : YEL; // the second pill of a title: yellow, or blue on the yellow page
    const plate = P.plate || col;
    const sent = esc(P.sent);
    const dim = (a) => (a && a.w ? ` width="${a.w}" height="${a.h}"` : "");
    const pic = (name, p) => { const a = name && A(name); if (a) return a; const u = p && coverFor(p, covers); return u ? { src: u } : null; };
    const t2 = (t, tag = "h2") => `<${tag} class="ptitle">${pill(esc(t[0]), col, -1.5)}${t[1] ? ` ${pill(esc(t[1]), col2, 1)}` : ""}</${tag}>`;
    // r607: a service page (L.sv, from servicePage) is set on this same renderer. It keeps the headings its words had
    // ("What it includes" and "How we work" stay the h2, the pills over them are a line of text: own = true), prints
    // its own paragraphs as they are (leadHtml, pHtml: they carry links), and names its story "story". A street page
    // sets none of these, and comes out as before
    const SV = L.sv || null;
    const head2 = (eyebrow, t, own) => own ? `<div class="lpx-head"><h2 class="eyebrow mono">${esc(eyebrow)}</h2>${t2(t, "p")}</div>` : `<div class="lpx-head"><p class="eyebrow mono">${esc(eyebrow)}</p>${t2(t)}</div>`;
    // a picture beside a column of text may take its own frame (r: the ratio) and crop (pos)
    const frame = (x) => (x && (x.r || x.pos) ? ` style="${x.r ? `--svx-r:${esc(x.r)};` : ""}${x.pos ? `--op:${esc(x.pos)}` : ""}"` : "");
    // an ask: a real link to the form (it gets there at once without a script; lpx.js opens the pass in place instead).
    // data-label is the quiet line it turns into for the rest of the session once a pass is sent
    const ask = (pos, label, { cls = "btn btn-y", ctx = "", v = "" } = {}) => `<a class="${cls}" href="#contact" data-lp-cta="${pos}"${ctx ? ` data-ctx="${ctx}"` : ""}${v ? ` data-v="${esc(v)}"` : ""} data-label="${sent}"><span>${esc(label)}</span></a>`;
    const stars = `<i class="lpx-stars" aria-hidden="true">${LPX_STAR.repeat(5)}</i>`;
    // a way into a case from a line of proof ("+ case study"; the case's name for a screen reader). Its parent is a span,
    // so build/projlinks.mjs still links the first mention of the name in the text
    const more = (slug) => { const p = slug && byPage(slug); return p ? `<span class="lpx-more-w"><a class="lpx-more" href="/work/${p.page}/" data-lp-cta="case-proof"><span>${esc(P.caseGo)}</span> <span class="lpx-sr">${esc(p.name)}</span></a></span>` : ""; };

    // ---- 1. hero: the stack (three or four pictures from the work, one pile on a phone, a fan on a desktop), the
    // clients' rail. The first card may carry a film (shots[0].film: { av1, mp4 }, a portrait one: Two Minutes' logo,
    // 434 x 796): its still is the card's picture and the page's first paint, the film itself gets its sources from
    // lpx-more.js after the page has loaded (never with reduced motion, Save-Data or 2g) and has one pause button
    const shots = (L.shots || L.cases.slice(0, 3).map((c) => ({ case: c }))).slice(0, 4).map((s) => ({ s, p: byPage(s.case) })).filter((x) => x.p).map((x) => ({ ...x, a: pic(x.s.img || x.p.img, x.p) })).filter((x) => x.a);
    const film0 = shots[0]?.s.film ? { av1: A(shots[0].s.film.av1), mp4: A(shots[0].s.film.mp4) } : null;
    const filmOn = !!(film0 && (film0.av1 || film0.mp4));
    const stack = shots.map(({ s, p, a }, i) => {
      const f = i === 0 && filmOn;
      // on a phone a card is never asked for wider than 320px (the 960 copy on a dense screen, not the 1600 one), and
      // the pictures behind are only an edge under the first: they load small (150px: the 480 copy on any phone,
      // enough for the half-width they have without a script) and lpx.js asks for the sharp copy when the pile is
      // first touched
      const sizes = f ? "(max-width: 759px) 270px, 300px" : i === 0 ? "(max-width: 380px) calc(100vw - 60px), (max-width: 759px) 320px, (max-width: 1099px) 34vw, 420px" : "(max-width: 759px) 150px, (max-width: 1099px) 24vw, 300px";
      // the film's still is the film's frame on a wider sheet, set by the film's height (lpx-more.css): its size, for
      // the tag and for the card (--fa). The build reads no size from a WebP kept as it is, so the page says it (size)
      const fz = f ? (a.w ? [a.w, a.h] : Array.isArray(s.size) && +s.size[0] > 0 && +s.size[1] > 0 ? [+s.size[0], +s.size[1]] : null) : null;
      const st = `--sc:${s.c || p.c || col};${s.pos ? `--op:${esc(s.pos)};` : ""}${s.zoom ? `--oz:${+s.zoom || 1};` : ""}${s.posD ? `--opd:${esc(s.posD)};` : ""}${s.zoomD ? `--ozd:${+s.zoomD || 1};` : ""}${fz ? `--fa:${fz[0]} / ${fz[1]};` : ""}`; // posD, zoomD: the crop in the desktop fan, when its 4:3 frame needs another one
      const fv = f ? `<video class="lpx-cv" muted loop playsinline preload="none" disablepictureinpicture aria-hidden="true" tabindex="-1"${film0.av1 ? ` data-av1="${film0.av1.src}"` : ""}${film0.mp4 ? ` data-mp4="${film0.mp4.src}"` : ""}></video>` : "";
      const fp = f ? `<button type="button" class="lpx-cpp" aria-pressed="false" hidden>${LPX_PAUSE}<span class="lpx-sr">${esc(P.pause)}</span></button>` : "";
      // the film's still may be one small WebP (the image pass makes no copies of it): no sizes attribute then, which
      // is only valid beside a srcset
      const fd = fz ? ` width="${fz[0]}" height="${fz[1]}"` : dim(a), one = f && /\.(webp|avif)$/i.test(a.src);
      return `<li class="lpx-card${f ? " lpx-card-f" : ""}" data-p="${i}" style="${st}"><div class="lpx-card-in"><a class="lpx-card-a" href="/work/${p.page}/" data-lp-cta="case-hero-${i + 1}"><img src="${a.src}"${fd} alt=""${one ? "" : ` sizes="${sizes}"`}${i === 0 ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">${fv}<span class="lpx-card-n"><span>${esc(p.name)}</span>${LPX_ARROW}</span></a>${fp}</div></li>`;
    }).join("");
    const art = shots.length ? `<div class="lpx-art">
          <ol class="lpx-stack${shots.length === 4 ? " lpx-stack-4" : ""}">${stack}</ol>
          ${shots.length > 1 ? `<button type="button" class="lpx-flip" aria-label="${esc(P.stack?.next)}"><span class="mono" aria-hidden="true">1/${shots.length}</span>${LPX_ARROW}</button>
          <p class="lpx-sr lpx-live" aria-live="polite"></p>` : ""}
        </div>` : "";
    // the clients' rail: their marks when every client of the page has one, their names otherwise (never a mix). A
    // name carries its brand's colour, the one its building has in the Cromatic City
    const logos = L.logos.map((name) => { const p = PROJECTS.find((x) => x.name === name); return { name, p, a: p?.badge && A(p.badge) }; });
    const marks = logos.length > 0 && logos.every((x) => x.a);
    const mark = (x) => marks
      ? `<li><img src="${x.a.src}"${dim(x.a)} alt="${esc(x.name)}" loading="lazy" decoding="async"></li>`
      : `<li${x.p?.c ? ` style="--mc:${x.p.c}"` : ""}><i aria-hidden="true"></i><b>${esc(x.name)}</b></li>`;
    const hf = P.heroFacts || [{ n: FX.since, t: FX.sinceT }, { n: FX.place, t: FX.placeT }, { n: FX.cases, t: FX.casesT }];
    const hero = `<section class="lpx-hero" data-sec="hero">
    <div class="wrap lpx-hero-in">
      <div class="lpx-hero-txt">
        <p class="eyebrow mono lpx-eye">${esc(L.eyebrow)}</p>
        <h1 class="lpx-h1${L.h1Long ? " is-long" : ""}"><span class="lpx-a">${esc(L.headA)}</span> <span class="lpx-b">${L.headBHtml || esc(L.headB)}</span></h1>
        <p class="lpx-lead">${L.leadHtml ?? esc(L.lead)}</p>
        <div class="lpx-asks">${ask("contact-hero", L.ctaPublic)}<a class="btn" href="#work" data-lp-cta="work-hero"><span>${esc(P.work)}</span></a></div>
        <p class="lpx-reassure">${esc(P.reassure || P.sticky)}</p>
        <a class="lpx-rate" href="#proof" data-lp-cta="google-hero"><b>${esc(G.score || "5.0")}</b>${stars}<span>${esc(FX.rating)}</span></a>
        <ul class="lpx-facts">${hf.map((x) => `<li><b>${esc(x.n)}</b><span>${esc(x.t)}</span></li>`).join("")}</ul>
      </div>
      ${art}
      <div class="lpx-brands">
        <p class="eyebrow mono" id="lpx-brands-h">${esc(L.logosLabel)}</p>
        <ul class="lpx-rail lpx-logos ${marks ? "is-marks" : "is-names"}" style="--n:${logos.length};--nc:${Math.ceil(logos.length / 2)}" aria-labelledby="lpx-brands-h">${logos.map(mark).join("")}</ul>
      </div>
    </div>
  </section>`;

    // ---- 2. the work: the site's own bento, closed by a ticket stub with one question. A film cover's still that is
    // a .webp (the image pass leaves those as they are) would be fetched with the first paint, for a card two screens
    // down: it waits for the page to load (the site's own poster swap, r139a in build/images.mjs) and the card's colour
    // shows meanwhile; without a script the still is there as a picture, first in the card's media box so it fills it
    // (data-full: the image pass keeps that one file as it is, so no new copy is made)
    const WL = P.workLine;
    // the cards may take their own order on a page (pub.workOrder, case slugs), when a card's film or picture is made
    // for another slot of the bento (a 4:3 film cut to the whole-row slot loses half of itself). It may also name
    // cases beyond cases[] (any case with a card and a page: build/landings.mjs drops the rest): the page then shows
    // more work than its JSON-LD lists. Cases it does not name follow in the order of cases[]; the list in the page's
    // JSON-LD keeps cases[], in its order. On a phone a long grid shows its first cards (pub.workFirst) and one
    // button for the rest: every card is in the page either way, the step only folds them (lpx-more.css, lpx-more.js)
    const WO = Array.isArray(P.workOrder) ? P.workOrder : [];
    const cards = WO.length ? [...WO.map((sl) => projects.find((p) => p.page === sl) || byPage(sl)).filter(Boolean), ...projects.filter((p) => !WO.includes(p.page))] : projects;
    const WF = L.workMoreHtml && +P.workFirst > 0 && cards.length > +P.workFirst ? +P.workFirst : 0;
    // what only some street pages use has a layer of its own (site/landings/lpx-more.css, lpx-more.js), inlined after
    // lpx.css and lpx.js on a page that uses it: a stack of four, a film on its first card, a folded grid
    const MORE = shots.length === 4 || filmOn || WF > 0;
    const grid0 = bentoGrid(cards, covers, ` style="--dc:${col}"`).replace(/(<video class="lv [^>]*?)\sposter="(\/assets\/[^"]+\.webp)"([^>]*><\/video>)/g, (m, v, src, rest) => `<noscript><img src="${src}" alt="" loading="lazy" decoding="async" data-full></noscript>${v} poster="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" data-poster="${src}"${rest}`);
    let fk = 0; // the cards a phone folds away carry data-fold (they keep their place among the grid's children, so its rhythm by position holds)
    const grid = WF ? grid0.replace(/<(a|article) class="bcard /g, (m, t) => (++fk > WF ? `<${t} data-fold class="bcard ` : m)) : grid0;
    const work = `<section class="lpx-sec lpx-work" id="work"><div class="wrap">
    ${head2(L.casesEyebrow, L.casesTitle)}
    ${grid}${WF ? `\n    <p class="lpx-work-more"><button type="button" class="btn lpx-work-b">${L.workMoreHtml}</button></p>` : ""}
    ${WL ? `<div class="lpx-tk"><p class="lpx-tk-q">${esc(WL.t)}</p><i class="lpx-tk-cut" aria-hidden="true"></i><div class="lpx-tk-go">${ask("contact-cases", WL.go)}</div></div>` : ""}
  </div></section>`;

    // ---- 3. what you get (no ask: the dock is there). A service page shows one real artefact of the service beside the list
    const gArt = L.art && A(L.art.img);
    const gets = `<section class="lpx-sec lpx-gets" id="gets"><div class="wrap lpx-split">
    <div class="lpx-side">${head2(L.benefitsEyebrow, L.benefitsTitle, !!SV)}${gArt ? `<figure class="lpx-story-ph svx-art"${frame(L.art)}><img src="${gArt.src}"${dim(gArt)} alt="${esc(L.art.alt || "")}" sizes="(max-width: 899px) calc(100vw - 32px), 440px" loading="lazy" decoding="async">${L.art.cap ? `<figcaption class="mono">${esc(L.art.cap)}</figcaption>` : ""}</figure>` : ""}</div>
    <ul class="lpx-gets-l">${L.benefits.map((x, i) => {
      const a = x.img && A(x.img);
      return `<li><i class="lpx-shape lpx-shape-${i % 3}" aria-hidden="true"></i><div class="lpx-gets-t"><h3>${esc(x.t)}</h3><p>${x.pHtml ?? esc(x.p)}</p></div>${a ? `<figure class="lpx-gets-ph"${x.pos || x.zoom ? ` style="${x.pos ? `--op:${esc(x.pos)};` : ""}${x.zoom ? `--oz:${+x.zoom || 1}` : ""}"` : ""}><img src="${a.src}"${dim(a)} alt="${esc(x.alt || "")}" sizes="${+x.zoom > 1 ? `(max-width: 759px) calc((100vw - 32px) * ${+x.zoom}), ${Math.round(420 * x.zoom)}px` : "(max-width: 759px) calc(100vw - 32px), 420px"}" loading="lazy" decoding="async"></figure>` : ""}</li>`;
    }).join("")}</ul>
  </div></section>`;

    // ---- 4. proof: the page's own toy (the festival's posters year by year, or the Core sentence of three brands),
    // the figures as slim rows, the Google score with a link to the studio's profile (never its "write a review" box).
    // No AggregateRating or Review markup: Google shows no stars for a business's own reviews
    let figs = L.proof || [], toy = "";
    if (T.kind === "editions") {
      const items = (T.items || []).map((x) => ({ ...x, a: A(x.img) })).filter((x) => x.a), last = items.length - 1;
      if (items.length) {
        toy = `<div class="lpx-toy lpx-ed" data-toy="editions">
        <div class="lpx-ed-chips" role="group" aria-label="${esc(T.label)}">${items.map((x, i) => `<button type="button" class="lpx-chip" aria-pressed="${i === last}" data-i="${i}"><span>${esc(x.y)}</span></button>`).join("")}</div>
        <div class="lpx-ed-stage">${items.map((x, i) => `<figure class="lpx-ed-p${i === last ? " is-on" : ""}${x.wide ? " is-wide" : ""}" data-i="${i}"${x.a.w && x.a.h ? ` style="--r:${(x.a.w / x.a.h).toFixed(3)}"` : ""}><img src="${x.a.src}"${dim(x.a)} alt="${esc(x.alt || "")}" sizes="${x.wide ? "(max-width: 759px) calc(100vw - 32px), 420px" : "200px"}" loading="lazy" decoding="async"><figcaption class="mono">${esc(x.y)}</figcaption></figure>`).join("")}</div>
      </div>`;
        // the festival's own figure sits first, right under its posters
        if (figs[T.proof]) figs = [figs[T.proof], ...figs.filter((_, i) => i !== T.proof)];
      }
    } else if (T.kind === "core") {
      const qs = figs.map((x) => ({ x, p: byPage(x.case) })).filter((o) => o.x.q && o.p);
      if (qs.length) {
        toy = `<div class="lpx-toy lpx-core" data-toy="core">
        <div class="lpx-core-tabs" data-label="${esc(T.label)}">${qs.map((o, k) => `<button type="button" class="lpx-chip${k === 0 ? " is-on" : ""}" id="lpx-ct-${k}" data-i="${k}"><span>${esc(o.p.name)}</span></button>`).join("")}</div>
        <div class="lpx-core-stage">${qs.map((o, k) => {
          const a = o.x.img && A(o.x.img);
          return `<div class="lpx-core-p${k === 0 ? " is-on" : ""}" id="lpx-cp-${k}" data-i="${k}">
          <div class="lpx-core-q"><blockquote><p>${o.x.qHtml || esc(o.x.q)}</p></blockquote><p class="lpx-core-by mono">${esc(o.x.by)}</p>${more(o.x.case)}</div>
          ${a ? `<figure class="lpx-core-ph"><img src="${a.src}"${dim(a)} alt="${esc(o.p.name)}" sizes="(max-width: 759px) calc(100vw - 32px), 520px" loading="lazy" decoding="async"></figure>` : ""}
        </div>`;
        }).join("")}</div>
      </div>`;
        figs = figs.filter((x) => !x.q);
      }
    }
    const fig = (x) => x.q
      ? `<li class="lpx-fig lpx-fig-q"><blockquote><p>${x.qHtml || esc(x.q)}</p></blockquote><p class="mono">${esc(x.by)}</p></li>`
      : `<li class="lpx-fig"><b>${esc(x.n)}</b><p><span>${esc(x.t)}</span> ${more(x.case)}</p></li>`;
    const quotes = (G.quotes || []).length ? `<ul class="lpx-quotes">${G.quotes.map((x) => `<li><blockquote><p>${esc(x.q)}</p></blockquote><p class="mono">${esc(x.by)}</p></li>`).join("")}</ul>` : "";
    const proof = `<section class="lpx-proof${toy ? ` is-${esc(T.kind)}` : ""}" id="proof"><div class="wrap">
    ${head2(L.proofEyebrow, L.proofTitle)}
    <div class="lpx-proof-in${toy ? ` has-toy is-${esc(T.kind)}` : ""}">
      ${toy}
      <div class="lpx-proof-side">
        ${figs.length ? `<ul class="lpx-figs">${figs.map(fig).join("")}</ul>` : ""}
        <a class="lpx-g" href="${esc(G.url)}" target="_blank" rel="noopener" data-lp-cta="google-proof"><span class="lpx-g-s"><b>${esc(G.score || "5.0")}</b>${stars}</span><span class="lpx-g-t">${esc(FX.rating)}</span><span class="lpx-g-go"><span>${esc(P.googleGo)}</span>${LPX_OUT}</span></a>
      </div>
    </div>
    ${quotes}
  </div></section>`;

    // ---- 5. the story, in beats (build/landings.mjs cuts "intro" by sentence; nothing is typed twice): a stop or a
    // row carries the cases' covers as small links, cards face each other, the line that stands out is set in place
    const sid = SV ? "story" : "street";
    const thumbs = (list) => list.map((sl) => byPage(sl)).filter(Boolean).map((p) => { const a = pic(p.img, p); return `<a href="/work/${p.page}/" data-lp-cta="case-${sid}">${a ? `<img src="${a.src}"${dim(a)} alt="${esc(p.name)}" sizes="64px" loading="lazy" decoding="async">` : `<b>${esc(p.name)}</b>`}</a>`; }).join("");
    const beats = (() => {
      if (!L.beats) return (L.intro || []).map((x) => `<p class="lpx-beat lpx-beat-p">${esc(x)}</p>`).join("");
      const out = [];
      let no = 0;
      for (let i = 0; i < L.beats.length; i++) {
        const k = L.beats[i].k;
        if (k === "stop" || k === "row" || k === "card") {
          const run = [];
          while (i < L.beats.length && L.beats[i].k === k) run.push(L.beats[i++]);
          i--;
          if (k === "card") out.push(`<div class="lpx-duo">${run.map((r) => `<p>${r.html}</p>`).join("")}</div>`);
          else {
            const li = run.map((r) => `<li${r.cases.length ? ` class="has-m${r.cases.length > 1 ? " has-mm" : ""}"` : ""}>${k === "stop" ? `<span class="lpx-no" aria-hidden="true">${++no}</span>` : ""}${r.cases.length ? `<span class="lpx-marks">${thumbs(r.cases)}</span>` : ""}<p>${r.html}</p></li>`).join("");
            out.push(k === "stop" ? `<ol class="lpx-stops">${li}</ol>` : `<ul class="lpx-rows">${li}</ul>`);
          }
        } else out.push(`<p class="lpx-beat lpx-beat-${esc(k)}">${L.beats[i].html}</p>`);
      }
      return out.join("\n      ");
    })();
    // ---- 6. the visit: a row at the end of the story, or the full card (Bucharest). The live "open now" line is behind
    // flags.liveOpen; the hours line is always there and always true
    const openLine = FL.liveOpen ? `<p class="lpx-open" hidden><i aria-hidden="true"></i>${["now", "today", "tomorrow"].map((k) => `<span data-k="${k}">${esc(OP[k])}</span>`).join("")}${(OP.day || []).map((t, i) => `<span data-k="d${i + 1}">${esc(t)}</span>`).join("")}</p>` : "";
    const acts = `<div class="lpx-visit-acts">
          ${ask("contact-visit", P.visitGo, { ctx: "visit" })}
          <a class="btn lpx-ib" href="${DIR_URL}" target="_blank" rel="noopener" data-lp-cta="directions-visit">${PIN}<span>${esc(P.visitDir)}</span></a>
          <button type="button" class="btn lpx-ib lpx-copy" data-lp-cta="copy-visit" data-copy="${esc(`${STUDIO.street}, ${STUDIO.city}`)}">${LPX_COPY}<span>${esc(P.visitCopy)}</span></button>
        </div>`;
    const place = `<p class="lpx-visit-a">${PIN}<b>${esc(P.visitEyebrow)}</b></p>
          ${openLine}<div class="lpx-visit-hw"><p class="lpx-visit-h">${esc(P.visitHours)}</p><p class="lpx-visit-s" role="status" data-label="${esc(P.visitCopied)}"></p></div>`;
    const visitRow = P.visit === "row" ? `<div class="lpx-visit lpx-visit-row" id="visit">
        <div class="lpx-visit-t">
          ${place}
        </div>
        ${acts}
      </div>` : "";
    const vph = (P.visitPh || []).map((x) => ({ ...x, a: A(x.img) })).filter((x) => x.a);
    const visitCard = P.visit === "card" ? `<section class="lpx-sec lpx-visit-sec" id="visit"><div class="wrap">
    <div class="lpx-visit lpx-visit-card">
      ${vph.length ? `<div class="lpx-visit-ph">${vph.map((x) => `<figure><img src="${x.a.src}"${dim(x.a)} alt="${esc(x.alt || "")}" sizes="(max-width: 759px) 50vw, 320px" loading="lazy" decoding="async"></figure>`).join("")}</div>` : ""}
      <div class="lpx-visit-txt">
        <h2 class="ptitle">${pill(esc(P.visitTitle[0]), "#28C840", -1.5)} ${pill(esc(P.visitTitle[1]), YEL, 1)}</h2>
        <div class="lpx-visit-t">
          ${place}
        </div>
        <p class="lpx-visit-p">${esc(P.visitP)}</p>
        ${acts}
      </div>
    </div>
  </div></section>` : "";
    const sImg = S.img && A(S.img);
    const story = (L.intro || []).length ? `<section class="lpx-sec lpx-story" id="${sid}"><div class="wrap lpx-split">
    <div class="lpx-side">
      <div class="lpx-head"><p class="eyebrow mono">${esc(L.introEyebrow || L.streetName || "")}</p>${L.introTitle ? t2(L.introTitle) : ""}</div>
      ${sImg ? `<figure class="lpx-story-ph"${frame(SV && S)}><img src="${sImg.src}"${dim(sImg)} alt="${esc(S.alt || "")}" sizes="(max-width: 899px) calc(100vw - 32px), 440px" loading="lazy" decoding="async">${S.cap ? `<figcaption class="mono">${esc(S.cap)}</figcaption>` : ""}</figure>` : ""}
    </div>
    <div class="lpx-beats">
      ${beats}
      ${L.hub ? `<p class="lpx-hub"><a href="${esc(L.hub.href)}" data-lp-cta="hub-street">${esc(L.hub.t)}</a></p>` : ""}${L.afterBeats || ""}
      ${visitRow}
    </div>
  </div></section>` : "";

    // ---- 7. how we work: four steps, the four services as link rows, the take-off stub (the pass's own third question:
    // two chips open the pass with the answer ticked, the third offers the drive and the work)
    const CC = ["#28C840", "#B098C8", "#119BFE", "#F65342"];
    const chips = (ST.chips || []).map((c) => c.later
      ? `<a class="lpx-chip" href="${SV ? "#work" : "#drive"}" data-lp-cta="later-steps" data-v="${esc(c.v)}"><span>${esc(c.t)}</span></a>`
      : `<a class="lpx-chip" href="#contact" data-lp-cta="contact-steps" data-v="${esc(c.v)}" data-ctx="steps"><span>${esc(c.t)}</span></a>`).join("");
    const steps = `<section class="lpx-sec lpx-steps" id="steps"><div class="wrap">
    ${head2(L.stepsEyebrow, L.stepsTitle, !!SV)}
    <ol class="lpx-steps-l">${L.steps.map((x, i) => `<li style="--cc:${CC[i % 4]}"><span class="lpx-step-k mono" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span><div><h3>${esc(x.t)}</h3><p>${x.pHtml ?? esc(x.p)}</p></div></li>`).join("")}</ol>
    <div class="lpx-svcs">
      <div class="lpx-head lpx-head-s"><p class="eyebrow mono">${esc(L.servicesEyebrow)}</p>${L.servicesTitle ? t2(L.servicesTitle, "h3") : ""}</div>
      <ul class="lpx-svc-l">${svcs.map((s) => `<li><a class="lpx-svc" href="/services/${s.slug}/" data-lp-cta="service-steps" style="--sc:${SVC_COL[s.chapter] || YEL}"><b>${s.nameHtml ?? esc(s.name)}</b><span class="lpx-svc-i">${s.includes.slice(0, 4).map((x) => `<span>${esc(x.t)}</span>`).join("")}</span>${LPX_ARROW}</a></li>`).join("")}</ul>
    </div>
    ${(ST.chips || []).length ? `<div class="lpx-tk lpx-stub">
      <div class="lpx-tk-a">${P.stepsLine ? `<p class="lpx-tk-pre">${esc(P.stepsLine.t)}</p>` : ""}<p class="lpx-tk-q" id="lpx-stub-q">${esc(ST.q)}</p></div>
      <i class="lpx-tk-cut" aria-hidden="true"></i>
      <div class="lpx-tk-go">
        <div class="lpx-chips" role="group" aria-labelledby="lpx-stub-q" data-label="${sent}">${chips}</div>
        <p class="lpx-later" id="lpx-later" hidden><span>${esc(ST.later)}</span> <span class="lpx-later-l"><a href="${esc(D.href || "/?map")}" target="_blank" rel="noopener" data-lp-drive="later"><span>${esc(D.cta)}</span></a><a href="/work/" data-lp-cta="hub-later"><span>${esc(ST.laterWork)}</span></a></span></p>
      </div>
    </div>` : ""}
  </div></section>`;

    // ---- 8. the drive: the street in miniature. A street's own diorama loop full width (the files of the hubs'
    // streetBand; lpx.js gives it its sources only after load and half in view, never with reduced motion, Save-Data
    // or 2g, and stops it off screen), or one still of the city. An invitation, never a gate
    const bandV = P.band && P.band !== "still";
    const band = (() => {
      if (!bandV) { const n = P.bandStill || (D.stills || [])[0]; return n ? `<figure class="lpx-band lpx-band-still"><img src="/onboarding/media/${esc(n)}.webp" width="1280" height="800" alt="${esc(P.bandAlt || "")}" loading="lazy" decoding="async"></figure>` : ""; }
      const m = (f) => A(`m:streets/${P.band}/${f}`);
      const pd = m("poster.jpg"), pm = m("poster-m.jpg"), dm = m(`${P.band}.mp4`), dw = m(`${P.band}-d2-av1.webm`) || m(`${P.band}.webm`), mm = m(`${P.band}-m2.mp4`) || m(`${P.band}-m.mp4`), mw = m(`${P.band}-m2-av1.webm`);
      if (!pd) return "";
      return `<div class="lpx-band lpx-band-vid"${P.bandPos ? ` style="--bp:${esc(P.bandPos)}"` : ""}><picture>${pm ? `<source media="(max-width: 700px)" srcset="${pm.src}" width="${pm.w}" height="${pm.h}">` : ""}<img src="${pd.src}"${dim(pd)} alt="" loading="lazy" decoding="async"></picture>${dm || dw ? `<video class="lpx-vid" muted loop playsinline preload="none" disablepictureinpicture aria-hidden="true" tabindex="-1"${dm ? ` data-d="${dm.src}"` : ""}${dw ? ` data-dw="${dw.src}"` : ""}${mm ? ` data-m="${mm.src}"` : ""}${mw ? ` data-mw="${mw.src}"` : ""}></video><button type="button" class="lpx-pp" aria-pressed="false" hidden>${LPX_PAUSE}<span class="lpx-sr">${esc(P.pause)}</span></button>` : ""}</div>`;
    })();
    const drive = D.title ? `<section class="lpx-drive${bandV && band ? " is-bleed" : ""}" id="drive">
    ${bandV ? band : ""}
    <div class="wrap lpx-drive-in">
      ${bandV ? "" : band}
      <div class="lpx-drive-t">
        <div class="lpx-drive-h"><p class="eyebrow mono">${esc(D.eyebrow)}</p>
        <h2 class="ptitle">${pill(esc(D.title[0]), YEL, -1.5)} ${pill(esc(D.title[1]), col2 === YEL ? col : col2, 1)}</h2></div>
        <div class="lpx-drive-b"><p class="lpx-drive-p">${esc(D.p)}</p>
        <div class="lpx-drive-go"><a class="btn btn-y" href="${esc(D.href || "/?map")}" target="_blank" rel="noopener" data-lp-drive="banner"><span>${esc(D.cta)}</span>${LPX_OUT}</a></div>
        <p class="lpx-drive-n">${esc(D.note)}</p></div>
      </div>
    </div>
  </section>` : "";

    // ---- 9. the FAQ: the site's own words for the title, slim rows (answers in <details>, the first open), and two
    // wide rows for those who would rather call or write
    const tel = `tel:${STUDIO.phone.replace(/\s+/g, "")}`;
    const faqSec = faq.length ? `<section class="lpx-sec lpx-faq" id="faq"><div class="wrap lpx-split">
    <div class="lpx-side"><div class="lpx-head"><p class="eyebrow mono">${esc(P.faqEyebrow || "Good questions")}</p><h2 class="ptitle">${pill("Before", YEL, -1.5)} ${pill("the coffee", "#F65342", 1)}</h2></div></div>
    <div class="lpx-qa-w">
      <div class="lpx-qa">${faq.map(([q, a], i) => `<details data-q="${i}"${i === 0 ? " open" : ""}><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>
      <div class="lpx-ask">
        <h3>${esc(P.faqAsk)}</h3>
        <a class="lpx-ask-r" href="${tel}" data-lp-cta="call-faq">${LPX_PHONE}<span>${esc(P.call)}</span><b>${esc(STUDIO.phone)}</b></a>
        <a class="lpx-ask-r" href="mailto:${STUDIO.email}" data-lp-cta="mail-faq">${LPX_MAIL}<span>${esc(P.mail)}</span><b>${STUDIO.email}</b></a>
        <p class="lpx-ask-n">${esc(P.callNote)}</p>
      </div>
    </div>
  </div></section>` : "";

    // ---- 10. the pass: the boarding pass as built (build/boarding.mjs fills the slot), with what happens next. The
    // hidden fields are the ads landings' own (lp, lp_v, utm_*) plus the ask that opened the pass (lp_pos, lp_first_pos;
    // empty, so not sent, when the form was reached by scrolling) and, behind flags.prefill, dreams_prefilled
    const hidden = ["lp", "lp_v", "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "lp_pos", "lp_first_pos", ...(FL.prefill || SV?.dream ? ["dreams_prefilled"] : [])].map((n) => `<input type="hidden" name="${n}" data-lead${n === "lp" ? ` value="${esc(L.slug)}"` : ""}>`).join("");
    const pass = `<section class="lpx-sec lpx-pass" id="contact"><div class="wrap lpx-pass-in">
    <div class="lpx-pass-t">
      <p class="eyebrow mono">${esc(TK.eyebrow)}</p>
      <h2 class="ptitle">${pill(esc(TK.title[0]), "#119BFE", -2)} ${pill(esc(TK.title[1]), "#F65342", 1.5)}</h2>
      <p class="lpx-pass-lead">${esc(TK.lead)}</p>
      <p class="lpx-back" hidden><a href="#main"><span>${esc(P.back)}</span></a></p>
    </div>
    <div class="lpx-pass-home" id="lpx-pass-home">${contactForm(hidden)}</div>
    <div class="lpx-next-home" id="lpx-next-home"><div class="lpx-next"><h3 class="mono">${esc(NX.h)}</h3><ol>${(NX.steps || []).map((t) => `<li><p>${esc(t)}</p></li>`).join("")}</ol></div></div>
    <p class="lpx-phone-n" id="lpx-phone-n" hidden>${esc(P.phoneNote)}</p>
  </div></section>`;

    // outside <main>: the sheet the pass opens in (a native dialog; the one form node moves into it and back), and the
    // dock (a bar on phones whose top edge is the pass's route, a ticket button on a desktop)
    const sheet = `<dialog class="lpx-sheet" id="lpx-sheet" aria-labelledby="lpx-sheet-h">
  <div class="lpx-sheet-in">
    <div class="lpx-sheet-top"><h2 id="lpx-sheet-h" tabindex="-1">${esc(L.ctaPublic)}</h2><button type="button" class="lpx-sheet-x" aria-label="${esc(SH.close)}">${LPX_X}</button></div>
    <div class="lpx-sheet-body">
      <p class="lpx-sheet-ctx" data-ctx="steps" hidden>${esc(SH.ctxSteps)}</p>
      <p class="lpx-sheet-ctx" data-ctx="visit" hidden>${esc(SH.ctxVisit)}</p>
      <div class="lpx-sheet-slot"></div>
    </div>
    <div class="lpx-sheet-foot"><button type="submit" form="czp-form" class="btn btn-y"><span>${esc(L.ctaPublic)}</span></button></div>
  </div>
</dialog>`;
    const dock = `<div class="lpx-dock" id="lpx-dock" style="--lc:${col}">
  ${L.flyHtml ? `<span class="lpx-fly" aria-hidden="true"><span class="lpx-fly-t" data-i18n="block">${L.flyHtml}</span>${LPX_PLANE}</span>` : ""}
  <p class="lpx-dock-t" data-label="${sent}">${L.dockHtml ? `<span data-i18n="block">${L.dockHtml}</span>` : `<span>${esc(P.sticky)}</span>`}</p>
  ${FL.callDock ? `<a class="lpx-dock-call" href="${tel}" data-lp-cta="call-sticky" aria-label="${esc(P.call)}" hidden>${LPX_PHONE}</a>` : ""}
  <a class="btn btn-y lpx-dock-go" href="#contact" data-lp-cta="contact-sticky"><span>${esc(L.ctaPublic)}</span><i class="lpx-dock-pl" aria-hidden="true">${LPX_PLANE}</i></a>
</div>`;
    // lpx-js arms the script-only layouts (the pile, the toys) before the first paint and stands down if the script
    // never ran; lpx-sent keeps the asks quiet on the session's later pages
    const boot = `<script>(function(){var c=document.documentElement.classList;c.add("lpx-js");setTimeout(function(){if(!window.__lpxOk)c.remove("lpx-js")},4000);try{if(sessionStorage.getItem("lpx-sent"))c.add("lpx-sent")}catch(e){}})();</script>`;
    const h = head({ title: L.title, desc: L.desc, path: L.path, ld, preload: `${boot}\n${LPX_VT}\n<style id="lpx-css">${L.assets?.css || ""}${MORE ? L.assets?.more?.css || "" : ""}</style>` });
    const WD = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    return `${h}
${header(false)}
<main id="main" class="lpx" style="--lc:${col};--lp:${plate}" data-lp="${esc(L.slug)}" data-hours="${STUDIO.hours.opens}-${STUDIO.hours.closes}" data-days="${STUDIO.hours.days.map((x) => WD.indexOf(x)).join("")}" data-closed="${esc((OP.closed || []).join(","))}"${FL.prefill ? ' data-prefill="1"' : ""}${FL.liveOpen ? ' data-open="1"' : ""}${SV ? ` data-svc="${esc(SV.slug)}"${SV.dream ? ` data-dream="${esc(SV.dream)}"` : ""}` : ""}>
  ${hero}
  ${work}
  ${gets}
  ${proof}
  ${story}
  ${visitCard}
  ${steps}
  ${drive}
  ${faqSec}
  ${pass}
</main>
${sheet}
${dock}
${footer.replace(/<\/body><\/html>\s*$/, () => `<script>${L.assets?.js || ""}</script>${MORE && L.assets?.more?.js ? `\n<script>${L.assets.more.js}</script>` : ""}\n</body></html>`)}`;
  }
  return { footerBlock: footer.replace(/<\/body><\/html>\s*$/, ""), workStreets, home, casePage, canvasPage, industryPage, workPage, servicePage, teamPage, privacyPage, journalArticle, journalIndex, landingPage, industrySlugs: INDUSTRIES.map((x) => x.slug), serviceSlugs: [...SERVICE_PAGES, ...SERVICE_SUB].map((x) => x.slug), slugs: Object.keys(CASES), canvasSlugs: Object.keys(CANVASES).filter((k) => canvases[k]) };
}
