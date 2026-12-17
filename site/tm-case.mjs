// tm-case (Daniel, 5 Dec 2026): the Two Minutes case page, interactive. Everything here belongs to that page only:
// the hero (a shelf of the 12 Two Min boxes, after Anne's CSS 3D animation, ~/Downloads/two-min-boxes (2).html), the
// product (the box pictures, at different sizes), craft, the chocolate box folding out of its real dieline, the Lab
// in its own red, ten years, and the film from ten years ago last (r493g: no credits chapter; "See how it all started"
// docked on the right). The markup is complete without script (a static shelf with one box open, a flat dieline); site/tm-case.js brings the motion, site/tm-case.css the look (both loaded on
// this page only, see build/build.mjs "tm-case").
const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// The 12 boxes: [key, box colour, print colour, name, context, kind]. Names and context lines: Daniel, 5 Dec (the names stay
// in English on /ro/, they are product names; the context line is translated). Box and print colours are Anne's, sampled from the box
// photos; they paint the boxes exactly. When a box opens, the hero takes its colour and the type takes the print
// colour, corrected where it fails WCAG AA on that ground (checked 5 Dec, ratios against the box colour):
//   fg  = large type (the title, the box name; 3:1), fgs = small type (eyebrow, counters; 4.5:1)
//   Blush (print 1.62:1) and Blueprint (1.22:1): ink #0d0c09 (Daniel, 5 Dec: dark ink on the light boxes; 11.1 and 10.4:1). Blue (2.26:1): a lighter pink for the title,
//   near-black for small type. Orange and Pink pass 3:1 with their own print, small type goes near-black (cream on
//   them stays under 4.5:1 at any lightness). Red: a lighter pink for small type. The rest pass as printed.
// tm3 (Daniel, 14 Dec): Anna's shelf prints the Blueprint box in butter-white #f3ebd3, no longer ochre #d9a050.
export const TM_BOXES = [
  { k: "navy", c: "#242d4a", t: "#efe6cf", n: "Altitude", ctx: "the night sky over high-grown farms", fg: "#efe6cf", fgs: "#efe6cf" },
  { k: "blush", c: "#e8b9aa", t: "#d9861c", n: "Cascara", ctx: "the dried coffee cherry skin", fg: "#0d0c09", fgs: "#0d0c09" },
  { k: "forest", c: "#235633", t: "#efe6cf", n: "Shade Grown", ctx: "coffee grown under the canopy", fg: "#efe6cf", fgs: "#efe6cf" },
  { k: "orange", c: "#d44b12", t: "#f6dcc3", n: "First Crack", ctx: "the moment the roast pops", fg: "#f6dcc3", fgs: "#080401" },
  { k: "mosto", c: "#553d50", t: "#e3a6ec", n: "Mosto", ctx: "grape must, like the coffee inside", fg: "#e3a6ec", fgs: "#e3a6ec", kind: "win", card: "m:tm-case/card-mosto", label: "m:tm-case/label-mosto", cardName: "Mosto" },
  { k: "blueprint", c: "#9fc0e3", t: "#f3ebd3", n: "Blueprint", ctx: "where it all began", fg: "#0d0c09", fgs: "#0d0c09", kind: "win", card: "m:tm3/card-blueprint-genesis", label: "m:tm-case/label-blueprint", cardName: "The Blueprint" },
  { k: "red", c: "#b2191a", t: "#f2b8c6", n: "Ripe Cherry", ctx: "picked only when red", fg: "#f2b8c6", fgs: "#f5c8d3" },
  { k: "lime", c: "#d2cd52", t: "#262626", n: "Yellow Bourbon", ctx: "the variety that ripens yellow", fg: "#262626", fgs: "#262626" },
  { k: "burgundy", c: "#901b36", t: "#f1e6c8", n: "Carbonic", ctx: "the winey fermentation", fg: "#f1e6c8", fgs: "#f1e6c8" },
  { k: "blue", c: "#347ad9", t: "#f0a6d6", n: "Washed", ctx: "the clean, water-led process", fg: "#fad6ec", fgs: "#180411" },
  { k: "pink", c: "#e43987", t: "#f6e9d4", n: "Pink Bourbon", ctx: "the rare Colombian variety", fg: "#f6e9d4", fgs: "#1b1206" },
  { k: "special", c: "#4a2232", t: "#d8d4cf", n: "Special Edition", ctx: "holographic foil, one of a kind", fg: "#d8d4cf", fgs: "#d8d4cf", kind: "foil" }
];
const START = 6; // the box open on arrival (Red, the brand's own red), as in Anne's file (the middle of the shelf)
// tm-genesis (Daniel, 15 Dec, the logo genesis header, v7): the shelf's own order. Blueprint takes the red box's place,
// right under the header's card, and red takes Blueprint's old slot. TM_BOXES keeps its order (the domino, the gallery).
const SHELF = ["navy", "blush", "forest", "orange", "mosto", "red", "blueprint", "lime", "burgundy", "blue", "pink", "special"].map((k) => TM_BOXES.find((b) => b.k === k));
// fb3: the shelf's one ground (site/tm-case.js reads it back from the hero), and the box colour or ink at AA on it
export const SHELF_BG = "#f3ebd3";
const lum = (h) => { const n = parseInt(h.slice(1), 16), f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(n >> 16) + .7152 * f((n >> 8) & 255) + .0722 * f(n & 255); };
const aa = (c) => { const x = lum(c), y = lum(SHELF_BG); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05) >= 4.5 ? c : "#0d0c09"; };
const OPEN = "red"; // still the box open on arrival when the header does not run (reduced motion, no script)
// every box carries a sticker: Blueprint and Mosto their own, the rest the Silent Punch one (no origin line: it states none)
const SILENT_LABEL = "m:tm3/label-silent-punch";
// r549 (Daniel, 15 Dec): every Silent Punch box turns, opens and gives its card too, as The Blueprint does. The card is
// laid out like the Blueprint card from the label's own inks (build/tm-sp-card.py -> site/media/tm3/card-silent-punch)
const SILENT_CARD = "m:tm3/card-silent-punch", SILENT_NAME = "Silent Punch";

// "The product" (Daniel, 5 Dec): one gallery, by product line. A line shows only once it has pictures, so a line
// with none leaves no trace on the page (no heading, no tab). Coffee pictures are grouped by box (TM_BOXES keys).
// Pictures: a flat ground of the box's own colour, 4:5, 1856 × 2304 masters in ~/Clienti/Two Min/05_Foto-Video/
// nanobanana-out/ (never its de-reparat/ folder), shipped as site/media/tm-shots/<f>-{800,1600}.{avif,webp,jpg}.
// These are AI images (Daniel, 5 Dec): never in award entries, never credited.
// r493f (Daniel, 5 Dec: "pozele cu produsul le facem de dimensiuni diferite"): an editorial rhythm, not a uniform grid.
// Layout hints, on a 12-column grid: a group (TM_PG) takes s columns (sm on phones) from column o (or the next free
// one), a = "end" sits it on the row's bottom edge; a picture takes s / sm columns of its group, r is its frame (the grounds are flat, so a 4:5 master
// crops to any frame), z / op zoom it onto a detail (scale, and the point it scales from).
// r493g (Daniel, 5 Dec: "cea din poza din dreapta tăiată, mai degrabă o faci și mai mare lângă prima"): Yellow Bourbon is
// two big pictures in one row, the three-quarter shot whole (no zoomed detail any more). A group with just: true lays its
// pictures out as a justified row: each one as wide as its frame's ratio asks, so both stand exactly as tall.
// The stack (three boxes and a fourth) moved to Craft, full width (TM_STACK).
// r493h (Daniel, 5 Dec): every picture swapped for its 2x master (upscale-2x/, 3712 × 4608, sharper, cleaned; lime-culcata
// now with the real SILENT PUNCH label), shipped under new names (-v2: files already on main never change in place) and
// with a 2400 px step for wide screens. Mosto and Blueprint each gain the box lying flat with its real label: the two lines
// read as one group, a justified row each (as Yellow Bourbon), Blueprint a size smaller, set to the right, so the two flat
// boxes sit one above the other.
export const TM_SHOTS = {
  mosto: [
    { f: "mosto-cotor-34-v2", alt: "The plum Mosto box at three quarters, spine and front, on a plum ground" },
    { f: "mosto-culcata", alt: "The plum Mosto box lying flat, its label on top", r: "4 / 3" }
  ],
  blueprint: [
    { f: "blueprint-culcata", alt: "The pale blue Blueprint box lying flat, its label on top", r: "4 / 3" },
    { f: "blueprint-fata-34-v2", alt: "The pale blue Blueprint box at three quarters, on a pale blue ground" }
  ],
  lime: [
    { f: "lime-culcata-v2", alt: "The lime Silent Punch box lying flat, its label on top", r: "4 / 3" },
    { f: "lime-fata-34-v2", alt: "The lime Silent Punch box standing, at three quarters, on a lime ground" }
  ]
};
export const TM_PG = { mosto: { s: 12, sm: 12, just: true }, blueprint: { s: 9, o: 4, sm: 12, just: true }, lime: { s: 12, sm: 12, just: true } };
// r493h: the line opens on the twelve boxes seen from above (upscale-2x/grila-12-de-sus_2x.jpg, 4000 × 3140, cropped round
// the grid: screens a 3:2 cut with air above and below, grid-12-top-wide-{1600,2400}, 3120 × 2080; phones a tighter 5:4,
// grid-12-top-{800,1600}, 2393 × 1914), the full width of the chapter.
export const TM_GRID = { f: "grid-12-top-wide", w: [1600, 2400], r: 3120 / 2080, m: "grid-12-top", mw: [800, 1600], mr: 2393 / 1914, alt: "The twelve Two Min boxes, seen from above" };
export const TM_LINES = [
  { k: "coffee", n: "Coffee", open: TM_GRID, groups: () => TM_BOXES.filter((x) => (TM_SHOTS[x.k] || []).length).map((x) => ({ box: x, shots: TM_SHOTS[x.k] })) },
  { k: "chocolate", n: "Chocolate", groups: () => [] }, // its packshots, when they arrive: [{ box: { k, n, ctx, c, fg, fgs }, shots: [...] }]
  { k: "drinks", n: "Drinks", groups: () => [] } // stays empty until its launch: nothing of it renders before then
];
export const SHOT_W = [800, 1600, 2400], SHOT_RATIO = 2304 / 1856;
const ratio = (r) => { if (!r) return 1 / SHOT_RATIO; const [a, b] = String(r).split("/").map(Number); return b ? a / b : a; };

// r493g (Daniel, 5 Dec: "pe cea cu mai multe boxuri ... pui jos mare cât pe toată lățimea, unde avem die cut-ul"): the stack,
// full width in Craft where the dieline was. Screens get a 16:9 cut (the same master, its flat lime ground carried out to
// the sides: lime-stack-wide-{1600,2400}, 2826 × 1590), phones the 4:5 picture as it was.
// r493h: both cut again from the 2x master (lime-stack-wide-v2, 5652 × 3180, the same way).
export const TM_STACK = { f: "lime-stack-wide-v2", w: [1600, 2400], h: 900, m: "lime-stack-3-plus-1-v2", alt: "Three lime boxes on their sides, as tall as the fourth standing next to them" };

// The chocolate box: Hermanita only (r493f, Daniel, 5 Dec: "ciocolata e doar hermanita"; the dark 70% and its switch
// are gone). The flat print of its dieline (print + foil layers, the nutrition table, ingredients, weight and lot
// covered: Daniel, no nutrition table) and the copper foil layer alone (the stamp), at 190 dpi. Hermanita, milk
// chocolate with specialty coffee, 70 g, from 04_Livrabile-finale/BxCCRI_1X_Ciocolata_1TWOII_BTFS13122025A.pdf
export const TM_CHOC = { n: "Hermanita", atlas: "m:tm-case/choc-atlas", stamp: "m:tm-case/choc-stamp",
  // r549c (Daniel, 15 Dec): once it has folded, a second, identical box comes out from behind it, in the blue of the Two Min
  // box (#347ad9) with the pink print of that box (#f0a6d6) for the TWO MIN and the type; the copper stamp stays.
  // The same print, unmixed and mixed again in those two colours (build/tm-choc-recolour.py); the board's grain kept
  atlas2: "m:tm-case/choc-atlas-blue" };

// The TWO MIN wordmark and the II' spine mark: vector paths from the print file (cutii_two_min.pdf, via Anne's file)
const WORDMARK = `<path d="M 20.324 29.687 L 19.808 29.687 L 19.808 28.777 L 21.792 28.777 L 21.792 29.687 L 21.257 29.687 L 21.257 34.714 L 20.324 34.714 Z"/><path d="M 22.851 28.777 L 23.074 33.738 L 23.156 33.738 L 23.25 28.777 L 24.796 28.777 L 24.886 33.738 L 24.972 33.738 L 25.191 28.777 L 26.101 28.777 L 25.769 34.714 L 24.183 34.714 L 24.066 29.718 L 23.980 29.718 L 23.863 34.714 L 22.277 34.714 L 21.945 28.777 Z"/><path d="M 27.187 33.800 L 27.390 33.800 L 27.390 29.695 L 27.187 29.695 Z M 26.253 29.753 C 26.253 29.101 26.718 28.718 27.289 28.718 C 27.867 28.718 28.324 29.101 28.324 29.753 L 28.324 33.742 C 28.324 34.394 27.867 34.773 27.289 34.773 C 26.718 34.773 26.253 34.394 26.253 33.742 Z"/><path d="M 26.246 34.929 L 27.179 34.929 L 27.179 40.867 L 26.246 40.867 Z"/><path d="M 27.378 34.929 L 29.109 34.929 L 29.375 39.925 L 29.457 39.925 L 29.457 34.929 L 30.347 34.929 L 30.347 40.867 L 28.628 40.867 L 28.355 35.902 L 28.269 35.902 L 28.269 40.867 L 27.378 40.867 Z"/><path d="M 25.136 40.898 L 24.917 35.937 L 24.832 35.937 L 24.738 40.898 L 23.195 40.898 L 23.101 35.937 L 23.019 35.937 L 22.796 40.898 L 21.890 40.898 L 22.222 34.960 L 23.808 34.960 L 23.925 39.957 L 24.011 39.957 L 24.128 34.960 L 25.714 34.960 L 26.046 40.898 Z"/>`;
const MARK = `<path d="M 49.878 37.597 L 49.109 37.597 L 49.109 32.453 L 49.878 32.453 Z"/><path d="M 50.910 37.578 L 50.140 37.578 L 50.140 32.433 L 50.910 32.433 Z"/><path d="M 51.914 33.195 L 51.144 33.195 L 51.144 32.433 L 51.914 32.433 Z"/>`;
const WM_VB = "19.7 28.6 10.75 12.4", MK_VB = "49 32.35 3 5.35";
// (the symbols carry the print file's own viewBox; an instance is drawn from 0 0)
const wordmark = (cls = "") => `<svg${cls ? ` class="${cls}"` : ""} viewBox="0 0 10.75 12.4" aria-hidden="true" focusable="false"><use href="#tm-wm"/></svg>`;
const mark = () => `<svg viewBox="0 0 3 5.35" aria-hidden="true" focusable="false"><use href="#tm-mk"/></svg>`;

// the shared defs: the two marks (used by every box) and the special edition's
// holographic foil (Anne's two gradients; site/tm-case.js slides them as the box turns)
const HOLO = (id, x1, y1, x2, y2, stops) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`;
const DEFS = `<svg class="tm-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>
<symbol id="tm-wm" viewBox="${WM_VB}">${WORDMARK}</symbol><symbol id="tm-mk" viewBox="${MK_VB}">${MARK}</symbol>
${HOLO("tm-holoF", 19.7, 28.6, 30.45, 41, [[0, "#e3e7ea"], [.07, "#9fe0d5"], [.14, "#b9d0f4"], [.18, "#b3bec6"], [.23, "#f0c9e3"], [.28, "#fff"], [.33, "#f2ebbf"], [.38, "#aab6be"], [.44, "#9fe0d5"], [.49, "#eef0f2"], [.55, "#b9d0f4"], [.6, "#b3bec6"], [.66, "#9fe0d5"], [.72, "#f0c9e3"], [.77, "#fff"], [.82, "#aab6be"], [.87, "#f2ebbf"], [.91, "#fff"], [.96, "#9fe0d5"], [1, "#eef0f2"]])}
${HOLO("tm-holoS", 49, 32.35, 52, 37.7, [[0, "#e3e7ea"], [.14, "#9fe0d5"], [.24, "#b9d0f4"], [.33, "#b3bec6"], [.42, "#f0c9e3"], [.5, "#fff"], [.58, "#f2ebbf"], [.67, "#aab6be"], [.8, "#9fe0d5"], [1, "#eef0f2"]])}
</defs></svg>`;

const FF = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M3 5.5v13l9-6.5zM12.5 5.5v13l9-6.5z" fill="currentColor"/></svg>`;
const PAUSE = `<svg class="i-pause" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z" fill="currentColor"/></svg><svg class="i-play" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>`;

export function makeTm({ A, lbImg, vid, img, caseHead }) {
  const url = (m) => { const a = A(m); return a ? a.src : ""; };
  // Daniel, 14 Dec: the hero reversed. The ground takes the colour of the print on the box (t), every word of the hero
  // takes the box's own colour (c). fg / fgs stay for the product chapter, which still tints the old way.
  // fb3 (Daniel, 15 Dec: "sa nu mai schimbam fundalul, cand se schimba cutia"): one ground for all twelve, the butter-white
  // the Blueprint is printed in (SHELF_BG). The words keep the open box's colour where it holds 4.5 : 1 on it, ink where not
  const vars = (b) => { const f = aa(b.c); return `--hb:${SHELF_BG};--hf:${f};--hfs:${f};--hl:${f}`; };

  // one box of the shelf: a real button; the faces are spans (a button holds phrasing content only)
  function slot(b, i) {
    // r549: every box is a window box with its card (Blueprint and Mosto their own, the rest Silent Punch)
    const foil = b.kind === "foil", card = b.card || SILENT_CARD, win = !!A(card);
    const tex = `<i class="tex"></i>`;
    const lab = b.label || SILENT_LABEL, label = `<span class="label"></span>`;
    const name = win ? `${b.n} box, with ${b.cardName || SILENT_NAME} card` : `${b.n} box`;
    const tx = Math.round(Math.sin(i * 12.9) * 110), ty = Math.round(Math.cos(i * 7.3) * 110); // Anne: no two boxes alike
    const open = b.k === OPEN;
    return `<button class="slot${win ? " reverse" : ""}${foil ? " foil" : ""}${open ? " open" : ""}" type="button" style="--c:${b.c};--t:${b.t};--tx:${tx}px;--ty:${ty}px" data-i="${i}" data-k="${b.k}" data-c="${b.c}" data-t="${b.t}" data-label="${esc(b.n)}" data-title="${esc(b.ctx)}"${win ? ` data-card="${url(card)}"` : ""} data-lab="${url(lab)}" aria-pressed="${open}" aria-label="${esc(name)}" tabindex="${open ? 0 : -1}"><span class="box"><span class="shd"></span>`
      // fb3: the inside of the side walls and of the floor. Seen through the window or the open top at an angle, the
      // walls' outer faces are turned away (backface hidden), so without these the shelf showed through the box
      + (win ? `<span class="face inner"></span><span class="face inl"></span><span class="face inr"></span><span class="face inb"></span><span class="bag"></span><span class="card">${tex}</span>` : "")
      + `<span class="face front"><span class="crease"></span><span class="logo">${wordmark()}</span>${label}${tex}</span>`
      + `<span class="face back${win ? " window" : ""}">${tex}</span>`
      + `<span class="face left"><span class="mark">${mark()}</span>${tex}</span>`
      + `<span class="face right"></span>`
      + (win ? `<span class="dust l">${tex}</span><span class="dust r">${tex}</span><span class="lid">${tex}<span class="tuck"></span></span>` : `<span class="face top">${tex}</span>`)
      + `<span class="face bottom">${label}</span></span></button>`;
  }

  // the hero: the shelf, the page in the open box's colours. tm-genesis (Daniel, 15 Dec): no eyebrow, no title here (the
  // page's H1 is "Two Minutes" in the genesis header above); the old title is the line under the boxes
  function hero(d, defs = true) {
    const b0 = TM_BOXES[START];
    return `${defs ? DEFS : ""}<section class="tm-hero" style="${vars(b0)}" aria-label="The Two Min shelf">
    <div class="wrap tm-hero-in">
    </div>
    <div class="tm-stage" data-tm-shelf>
      <div class="tm-row" role="group" aria-label="The twelve Two Min boxes" aria-describedby="tm-keys">${SHELF.map(slot).join("")}</div>
    </div>
    <p class="sr" id="tm-keys">Use the arrow keys to move along the shelf.</p>
    <div class="wrap tm-bar">
      <p class="tm-line" data-i18n="block"><span class="tm-l">Two minutes to fall for it.</span> <span class="tm-l">A lifetime as a regular.</span></p>
      <p class="sr" aria-live="polite" data-tm-live></p>
      <div class="tm-ctl">
        <button class="tm-btn tm-pause" type="button" data-tm-pause aria-pressed="false" data-label="Pause the shelf" data-title="Play the shelf" hidden>${PAUSE}<span data-tm-pl>Pause the shelf</span></button>
      </div>
    </div>
  </section>`;
  }

  // a box picture: 800 / 1600 / 2400 px in AVIF, WebP and JPEG, lazy (data-full keeps the site's own srcset pass away from it)
  function shotPic(sh, sizes, style = "") {
    const f = (w, e) => A(`m:tm-shots/${sh.f}-${w}.${e}`);
    if (!SHOT_W.every((w) => f(w, "jpg") && f(w, "webp") && f(w, "avif"))) return "";
    const set = (e) => SHOT_W.map((w) => `${f(w, e).src} ${w}w`).join(", ");
    return `<figure class="tm-gi"${style ? ` style="${style}"` : ""}><picture><source type="image/avif" srcset="${set("avif")}" sizes="${sizes}"><source type="image/webp" srcset="${set("webp")}" sizes="${sizes}"><img src="${f(800, "jpg").src}" srcset="${set("jpg")}" sizes="${sizes}" width="800" height="${Math.round(800 * SHOT_RATIO)}" alt="${esc(sh.alt)}" loading="lazy" decoding="async" data-full></picture></figure>`;
  }


  // a line's opener (the grid from above): its own cut on phones, both in AVIF, WebP and JPEG, the full width of the wrap
  function openPic(G) {
    const f = (n, w, e) => A(`m:tm-shots/${n}-${w}.${e}`), E = ["avif", "webp", "jpg"], T = { avif: "image/avif", webp: "image/webp", jpg: "image/jpeg" };
    if (!G || !E.every((e) => G.w.every((w) => f(G.f, w, e)) && G.mw.every((w) => f(G.m, w, e)))) return "";
    const set = (n, ws, e) => ws.map((w) => `${f(n, w, e).src} ${w}w`).join(", ");
    const phone = E.map((e) => `<source media="(max-width: 700px)" type="${T[e]}" srcset="${set(G.m, G.mw, e)}" sizes="92vw">`).join("");
    const wide = ["avif", "webp"].map((e) => `<source type="${T[e]}" srcset="${set(G.f, G.w, e)}" sizes="(max-width: 1100px) 92vw, 1280px">`).join("");
    return `<figure class="tm-gi tm-grid" style="--r:${G.r.toFixed(4)};--rm:${G.mr.toFixed(4)}"><picture>${phone}${wide}<img src="${f(G.f, G.w[0], "jpg").src}" srcset="${set(G.f, G.w, "jpg")}" sizes="(max-width: 1100px) 92vw, 1280px" width="${G.w[0]}" height="${Math.round(G.w[0] / G.r)}" alt="${esc(G.alt)}" loading="lazy" decoding="async" data-full></picture></figure>`;
  }

  // The product: the pictures, line by line, box by box. Pointing at a box (or pressing its name) tints the chapter
  // with that box's colour, as the shelf does; the type follows the same fg / fgs pairs.
  function product(b, num) {
    const lines = TM_LINES.map((l) => ({ l, g: l.groups() })).filter((x) => x.g.length);
    if (!lines.length) return "";
    // sizes from the spans: the wrap is 1280 px at most; a zoomed detail asks for z times its width
    const group = ({ box, shots }) => {
      const L = TM_PG[box.k] || {}, gs = L.s || 12, gsm = L.sm || 12;
      const sum = shots.reduce((t, sh) => t + ratio(sh.r), 0);
      const pics = L.just ? shots.map((sh) => {
        // a justified row: as wide as its ratio's share of the row (phones: one under the other, the second a little narrower)
        const ar = ratio(sh.r), k = ar / sum, g = (gs / 12);
        const sizes = `(max-width: 700px) 92vw, (max-width: 1100px) ${Math.round(k * g * 92)}vw, ${Math.round(k * g * 1280)}px`;
        return shotPic(sh, sizes, [`--ar:${ar.toFixed(4)}`, sh.r ? `--r:${sh.r}` : ""].filter(Boolean).join(";"));
      }).filter(Boolean) : shots.map((sh) => {
        const s = sh.s || 12, sm = sh.sm || 12, z = sh.z || 1, f = (a, b) => (a * b) / 144;
        const sizes = `(max-width: 700px) ${Math.round(f(gsm, sm) * 92 * z)}vw, (max-width: 1100px) ${Math.round(f(gs, s) * 92 * z)}vw, ${Math.round(f(gs, s) * 1280 * z)}px`;
        const st = [`--s:${s}`, `--sm:${sm}`, sh.r ? `--r:${sh.r}` : "", sh.z ? `--z:${sh.z}` : "", sh.op ? `--op:${sh.op}` : ""].filter(Boolean).join(";");
        return shotPic(sh, sizes, st);
      }).filter(Boolean);
      if (!pics.length) return "";
      return `<div class="tm-pg${L.a === "end" ? " end" : ""}" data-pg data-c="${box.c}" data-fg="${box.fg}" data-fgs="${box.fgs}" style="--gs:${gs};--gsm:${gsm}${L.o ? `;--go:${L.o}` : ""}">
        <button class="tm-pg-h" type="button" aria-pressed="false"><b class="mono">${esc(box.n)}</b><span>${esc(box.ctx)}</span></button>
        <div class="tm-pg-row${L.just ? " just" : ""}">${pics.join("")}</div>
      </div>`;
    };
    return `<section class="c2-ch tm-prod" aria-labelledby="tm-prod-h" data-tm-prod>${caseHead(b, num, "tm-prod-h")}
    <div class="wrap tm-prod-in c2-reveal">${lines.map(({ l, g }) => `
      <div class="tm-pl"><h3 class="tm-pl-h mono">${esc(l.n)}</h3>${openPic(l.open)}<div class="tm-pgs">${g.map(group).join("")}</div></div>`).join("")}
    </div>
  </section>`;
  }

  // Craft: what the box is made of and the boxes' film, then the stack across the whole width (r493g, Daniel, 5 Dec:
  // "nu aș vrea să publicăm die cut-ul ... dar îmi place cu boxul și cu detaliile cutiei": no dieline on the page)
  function stackPic() {
    const S = TM_STACK, f = (n, w, e) => A(`m:tm-shots/${n}-${w}.${e}`);
    const E = ["avif", "webp", "jpg"], T = { avif: "image/avif", webp: "image/webp", jpg: "image/jpeg" };
    if (!E.every((e) => S.w.every((w) => f(S.f, w, e)) && SHOT_W.every((w) => f(S.m, w, e)))) return "";
    const set = (n, ws, e) => ws.map((w) => `${f(n, w, e).src} ${w}w`).join(", ");
    const phone = E.map((e) => `<source media="(max-width: 700px)" type="${T[e]}" srcset="${set(S.m, SHOT_W, e)}" sizes="92vw">`).join("");
    const wide = ["avif", "webp"].map((e) => `<source type="${T[e]}" srcset="${set(S.f, S.w, e)}" sizes="(max-width: 1100px) 92vw, 1280px">`).join("");
    return `<figure class="tm-gi tm-stack"><picture>${phone}${wide}<img src="${f(S.f, S.w[0], "jpg").src}" srcset="${set(S.f, S.w, "jpg")}" sizes="(max-width: 1100px) 92vw, 1280px" width="${S.w[0]}" height="${S.h}" alt="${esc(S.alt)}" loading="lazy" decoding="async" data-full></picture></figure>`;
  }
  function craft(b, num) {
    return `<section class="c2-ch tm-craft" aria-labelledby="tm-craft-h">${caseHead(b, num, "tm-craft-h")}
    <div class="wrap tm-craft-in c2-reveal">
      <figure class="c2-fig vid tm-film-boxes">${vid("boxesvideo_default").replace("<video ", `<video data-mp4="${url("m:tm3/boxes-film-560.mp4")}" `)}</figure>
    </div>
    <div class="wrap tm-stack-w c2-reveal">${stackPic()}</div>
  </section>`;
  }

  // The chocolate box: the real dieline in CSS 3D (one atlas image, every panel a window onto it), flat first,
  // folding into the box when it comes into view. Sizes in mm from the die (front 76 × 162, depth 15).
  function choc(b, num) {
    if (!chocFrame()) return "";
    return `<section class="c2-ch tm-choc" aria-labelledby="tm-choc-h">${caseHead(b, num, "tm-choc-h")}
    <div class="wrap tm-choc-in c2-reveal">
      ${chocFrame()}
      <div class="tm-cside">
        <dl class="tm-spec">${[["Maker", "Tradiții din Natură, Reghin"], ["Foil", "Copper, for Răzvan Idicel's stamp"], ["Printing", "The green TWO MIN on orange board"]].map(([k, x]) => `<div><dt class="mono">${esc(k)}</dt><dd>${esc(x)}</dd></div>`).join("")}</dl>
      </div>
    </div>
  </section>`;
  }
  // the folding box itself, in its frame (the old chapter above and the v3 chocolate chapter both hold it)
  function chocFrame() {
    const v = TM_CHOC;
    if (!A(v.atlas) || !A(v.stamp)) return "";
    // [class, x, y, w, h] in mm on the sheet (216 × 237), nested as they hinge
    // the inside before the print: where a browser flattens the panel (WebKit here) it paints in this order, so the print
    // stays on top; where it sorts in 3D the order does not matter (r549e)
    const P = (cls, x, y, w, h, kids = "") => `<span class="cp ${cls}" style="--x:${x};--y:${y};--w:${w};--h:${h}"><i class="cp-b"></i><i class="cp-f"></i>${kids}</span>`;
    const box = P("c-front", 47, 37.5, 76, 162,
      P("c-top", 47, 22, 76, 15.5, P("c-tuck t", 47, 2, 76, 20))
      + P("c-bot", 47, 199.5, 76, 15.5, P("c-tuck b", 47, 215, 76, 20))
      + P("c-spl", 32, 37.5, 15, 162, P("c-glue", 2, 37.5, 30, 162) + P("c-dust tl", 32, 23.6, 15, 13.9) + P("c-dust bl", 32, 199.5, 15, 13.9))
      + P("c-spr", 123, 37.5, 15, 162, P("c-back", 138, 37.5, 76, 162) + P("c-dust tr", 123, 23.6, 15, 13.9) + P("c-dust br", 123, 199.5, 15, 13.9))
      + `<i class="c-foil"></i>`);
    // the second box stands behind the first (earlier in the markup: the two roots are painted in this order), always folded
    // it never opens, so it is only the six outer panels, printed side only (half the layers of the folding one)
    const Q = (cls, x, y, w, h, kids = "") => `<span class="cp ${cls}" style="--x:${x};--y:${y};--w:${w};--h:${h}"><i class="cp-f"></i>${kids}</span>`;
    const shut = Q("c-front", 47, 37.5, 76, 162, Q("c-top", 47, 22, 76, 15.5) + Q("c-bot", 47, 199.5, 76, 15.5) + Q("c-spl", 32, 37.5, 15, 162)
      + Q("c-spr", 123, 37.5, 15, 162, Q("c-back", 138, 37.5, 76, 162)) + `<i class="c-foil"></i>`);
    const two = A(v.atlas2) ? `<div class="cb-root cb-two" aria-hidden="true" style="--atlas:url(${url(v.atlas2)})">${shut}</div>` : "";
    const al = two ? "The Two Min chocolate box in 3D: the flat dieline folds into the orange box with the green TWO MIN wordmark and Răzvan Idicel's copper foil stamp, then a second one, blue with a pink TWO MIN, comes out from behind it. Drag or use the arrow keys to turn them."
      : "The Two Min chocolate box in 3D: the flat dieline folds into the orange box with the green TWO MIN wordmark and Răzvan Idicel's copper foil stamp. Drag or use the arrow keys to turn it.";
    return `<div class="tm-cframe">
      <div class="tm-cstage" data-tm-choc tabindex="0" role="img" aria-label="${esc(al)}" style="--atlas:url(${url(v.atlas)});--stamp:url(${url(v.stamp)})">
        ${two}<div class="cb-root cb-one">${box}</div>
      </div>
      <div class="tm-cui"><button class="tm-btn" type="button" data-tm-fold aria-pressed="false" data-label="Fold the box" data-title="Unfold the box" hidden><span data-tm-fl>Fold the box</span></button><p class="mono tm-chint">Drag to turn it.</p></div>
      </div>`;
  }

  // Two Min Lab: its own chapter in its own red (#C6402E), with its mark. r493g (Daniel, 5 Dec: "nu mai începem cu cutia care
  // se folduiește ... lăsăm doar foaia de hârtie de la Ion, Tumin Lab și ultima poza din mașină"): no box film, no rail. Three
  // pictures read as one story: Ion's sheet (large, left), the mark it became, the signs on the back seat.
  // b.imgs = [sketch, mark, signs], b.caps their captions.
  function lab(b, num) {
    const mk = A("labMarkWhite");
    const fig = (k, cls) => { const m = b.imgs[k]; return A(m) ? `<figure class="c2-fig ${cls}">${lbImg(m, b.alts?.[k] || b.h)}${b.caps?.[k] ? `<figcaption class="mono">${esc(b.caps[k])}</figcaption>` : ""}</figure>` : ""; };
    return `<section class="c2-ch tm-lab" aria-labelledby="tm-lab-h">
    ${mk ? `<div class="wrap tm-lab-top c2-reveal"><img class="tm-lab-mk" src="${mk.src}" width="${mk.w}" height="${mk.h}" alt="The Two Min Lab mark" loading="lazy" decoding="async"></div>` : ""}
    ${caseHead(b, num, "tm-lab-h")}
    <div class="wrap tm-lab-g c2-reveal">${fig(0, "tm-lab-a")}<div class="tm-lab-r">${fig(1, "tm-lab-b")}${fig(2, "tm-lab-c")}</div></div>
  </section>`;
  }

  // Ten years: no rail any more (r493g, Daniel, 5 Dec: "să nu mai fie așa ca și carusel"). The 10 YRS artwork large, the
  // red 10 ANI and the green 10 YRS stacked beside it, exactly as tall (two squares and a gap = one square of 8 columns)
  function ten(b, num) {
    const f = b.imgs.map((m, k) => A(m) ? `<figure class="c2-fig tm-ten-${k}">${lbImg(m, b.alts?.[k] || b.h)}</figure>` : "").join("");
    return `<section class="c2-ch tm-ten" aria-labelledby="tm-ten-h">${caseHead(b, num, "tm-ten-h")}
    <div class="wrap tm-ten-g c2-reveal">${f}</div>
  </section>`;
  }

  // The film from ten years ago: the last chapter, #film (a direct link works too); muted, looping, started when it
  // comes into view (build/film.mjs turns the .yt into its chromeless player with a sound button)
  function film(b, num, d) {
    return `<section class="c2-ch tm-film" id="film" aria-labelledby="tm-film-h">${caseHead(b, num, "tm-film-h")}
    <div class="wrap-wide"><div class="tm-film-box" tabindex="-1" data-tm-film aria-label="The Two Minutes film"><div class="yt" data-id="${d.youtube}"${d.youtubeAuto ? " data-auto" : ""}><button class="yt-play" aria-label="Play the Two Minutes film">${img("tmPoster", "Two Minutes film")}<span class="yt-btn">▶ Play the Two Minutes film</span></button></div></div></div>
  </section>`;
  }

  // "See how it all started", docked on the right edge of the screen the whole way down (r493g, Daniel, 5 Dec: "să fie tot
  // timpul atașat în dreapta și cu un preview din video"). A link to #film (it works without script); site/tm-case.js
  // fast-forwards to the film instead, the year counting back in the tab, and hides the tab once the film is on screen.
  // The preview: the film's poster, drifting slowly, with a bar that runs like playback. Nothing is asked of YouTube
  // before a click (build/film.mjs, r136), so no thumbnail from it: if a short clip of the film is ever exported to
  // site/media/tm-case/film-peek.mp4, it plays here instead, muted, while on screen.
  function peek() {
    const clip = A("m:tm-case/film-peek");
    const v = clip ? vid("m:tm-case/film-peek", "tmPoster", "tm-pk-clip") : img("tmPoster", "");
    if (!v) return "";
    return `<a class="tm-peek" href="#film" data-tm-ff><span class="tm-pk-v" aria-hidden="true">${v}<i class="tm-pk-ff">${FF}</i><i class="tm-pk-bar"></i></span><span class="tm-pk-t"><b>See how it all started</b><span class="mono tm-pk-y"><span>The film</span> <span data-tm-year>2016</span></span></span></a>`;
  }


  // ---- tm3 (Daniel, 14 Dec 2026, after four review rounds): the approved test page v3, ~/Clienti/Two Min/05_Foto-Video/
  // pagina-test-v3 (generated by its _sursa/build.py). The OMA case template (cards, chapter side + media, the result card,
  // the street rail; site/tm3/case.css + case.js, from site/cases' gen.mjs family) filled with Two Minutes, plus the
  // moments that are only this brand's: the shelf, the three labels, Luca's tower and domino line (site/tm3/tm-tower.*,
  // tm-domino.*), the chocolate box. Kept as approved: same markup, same words, same order (hero, problem, tower, the
  // boxes, the labels, the domino line, chocolate, tees, lab and ten, the film), only the paths are the site's. r547 (Daniel,
  // 15 Dec): "Inside the boxes" is gone; the Lab and the ten years are one chapter.
  // The new pictures are site/media/tm3 (m:tm3/<name>, each with its 1000 px copy as on the test page); they carry
  // data-full, so the site's WebP/AVIF pass and the lazy gate leave them as approved (the scenes swap their files).
  // The signs on the back seat keep their one file too: wrapped in a <picture>, tm-case.css's rule for the old Lab
  // chapter (.tm-lab-c picture, 220 px) would size it, not v3's frame.
  const imgOf = (m, alt, extra = "") => { const a = A(m); return a ? `<img src="${a.src}" width="${a.w}" height="${a.h}" alt="${esc(alt)}" loading="lazy" decoding="async"${extra}>` : ""; };
  const nb = (name, w, h, alt, { sizes = "(max-width: 760px) 100vw, 60vw", cls = "", extra = "" } = {}) => {
    // r561 (Daniel, 17 Dec, the audit's next level: AVIF): the full-size master only, no hand-made srcset and no data-full,
    // so the build's picture pipeline (build/images.mjs) gives it what every case picture has: AVIF and WebP at 480, 960
    // and 1600 px in a <picture class="av">, this JPEG as the fallback; the sizes stay ours. AVIF at q64 (data-avq): at the
    // site's q55 the plum and green grounds showed blocks and the card paper lost its grain
    // r568 (the audit §8, the soft pictures): five of them now start from their nanobanana masters (tm3/*-nb3.jpg, the
    // nb3 files as delivered, 1790 × 2240 and 2688 × 1512), not from the 2000 px JPEGs saved again from them, so the
    // 1600 px step is cut from the first file; forest-hero-v3 stays (Daniel's retouch, no master without the halo)
    const big = A(`m:tm3/${name}`);
    if (!big) return "";
    return `<img${cls ? ` class="${cls}"` : ""} src="${big.src}" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}" loading="lazy" decoding="async" data-avq="64"${extra}>`;
  };
  const pillTitle = (id, a, b, kind = "product") => `<h2 id="${id}" class="pill-title"><span class="pill pill--${kind}">${esc(a)}</span> <span class="pill pill--accent">${esc(b)}</span></h2>`;
  const spec = (rows) => rows.map(([k, v]) => `<div><dt class="mono">${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");
  const rail = (label, figs) => {
    const items = figs.map(([m, alt]) => { const a = A(m); return a ? `<figure style="--r:${(a.w / a.h).toFixed(4)}"><div class="frame">${imgOf(m, alt)}</div></figure>` : ""; }).filter(Boolean);
    return `<div class="tm-rail" data-rail><div class="rail-head"><p class="mono tm-rc">${items.length} pictures · drag</p><div class="rail-btns"><button type="button" data-prev aria-label="Previous">←</button><button type="button" data-next aria-label="Next">→</button></div></div><div class="track" tabindex="0" role="group" aria-label="${esc(label)}">${items.join("")}</div></div>`;
  };
  const GH = "Two Minutes × Ghica Popa T-shirt drop, shot in the Cromatic studio";
  // (the HUD's name is data-i18n="skip": its two .tmd-w spans would read as a word-by-word title to build/i18n.mjs and be
  // rebuilt into one; the names are product names and the script writes them from the list anyway)
  // the twelve boxes for the domino line's list (read out, and on /ro/ the words its label shows: data-label / data-title)
  const dominoList = TM_BOXES.map((b) => `<li data-label="${esc(b.n)}" data-title="${esc(b.ctx)}">${esc(b.n)}, ${esc(b.ctx)}</li>`).join("\n    ");

  // tm-genesis (Daniel, 15 Dec): the page's header, the Two Min mark drawn on a squared notebook page, 2016 to now; its
  // card drops into the Blueprint box on the shelf below (site/tm3/tm-genesis.js). The first child of .page, outside
  // the hero card (.page > .card clips, which would break the sticky stage)
  const genesis = () => `<section class="tg" data-tg aria-labelledby="tg-h1">
  <div class="tg-stage">
    <h1 class="tg-title" id="tg-h1">Two Minutes</h1>
    <canvas class="tg-cv" aria-hidden="true"></canvas>
    <p class="tg-sr">The Two Min mark drawn on a squared notebook page: the first lockup of 2016, the three marks of 2020, the wordmark of 2025, which turns into the title of the Blueprint card.</p>
  </div>
</section>`;

  function page(d) {
    return `${DEFS}
<div class="page">
  ${genesis()}
  <div class="tm-shpin" data-tm-shelf-pin>
  <header class="card hero hero--full tm-hcard">
  ${hero(d, false)}
  </header>
  </div>

  <section class="card problem problem--raw" id="problem">
    <div class="inner oma-intro">
      <div class="oma-cols">
        <div>
          <h2 class="oma-lede">Two Minutes has been our client, friends and our neighbours for a <strong>decade</strong>.</h2>
          <p class="oma-brief">Identity, packaging, editorial and film for a specialty coffee brand made to be loved fast and remembered for long. Poured daily at Aricescu 50A.</p>
        </div>
        <dl class="oma-facts">
          <div><dt>Client</dt><dd>Two Minutes specialty coffee, Aricescu 50A</dd></div>
          <div><dt>Services</dt><dd>Identity, packaging, editorial and film</dd></div>
          <div><dt>Together</dt><dd>Ten years</dd></div>
        </dl>
      </div>
    </div>
  </section>
</div>

<section class="tm-tower" id="tower" aria-labelledby="tm-tower-h">
  <div class="tm-tower-pin">
    <div class="tm-tower-txt">
      <h2 class="tm-stair" id="tm-tower-h" data-i18n="block"><span style="--s:4">Made to</span> <span style="--s:3">be loved</span> <span style="--s:2">fast and</span> <span style="--s:1">remembered</span> <span style="--s:0">for long.</span></h2>
    </div>
    <section class="tm-tower-scene" id="tm-tower-scene" aria-label="Six Two Min boxes stacked in a leaning tower">
<div class="tmt" data-tmt>
  ${nb("tower-nb3", 1790, 2240, "Six Two Min boxes stacked in a leaning tower on a navy ground: navy, burgundy, plum, red, orange and lime, each with its label printed", { sizes: "(max-width: 760px) 100vw, 50vw", cls: "tm-tower-fb tmt-still" })}
  <div class="tmt-cam" aria-hidden="true"></div>
</div>
</section>
  </div>
</section>

<div class="page">
  <section class="card chapter chapter--product" id="the-boxes" aria-labelledby="tm-boxes-h">
    <div class="chapter-side"><div>
      ${pillTitle("tm-boxes-h", "The", "boxes")}
      <p class="chapter-text">Hot foil, a window cut with rounded corners and a strip that says pull tab to open. Every detail is there for the moment you pick the box up. Next, three of the labels up close.</p>
    </div></div>
    <div class="chapter-media">
      <div class="tm-vs">
        <figure class="c2-fig vid tm-film-boxes tm-vs-vid">${vid("boxesvideo_default").replace("<video ", `<video data-mp4="${url("m:tm3/boxes-film-560.mp4")}" `)}</figure>
        <figure class="tm-mixt">${nb("stack-wide-nb3", 2688, 1512, "The Two Min boxes stacked in small towers, every colour of the line", { sizes: "(max-width: 760px) 100vw, 700px", extra: " data-px" })}</figure>
      </div>
    </div>
  </section>

  <div class="tm-bento" aria-label="The three labels">
    <section class="card tm-lc tm-lc--mosto" style="--lc:#3d2a33;--lf:#e3a6ec;--lt:#f1e3ec" aria-labelledby="tm-mosto-h">
      ${nb("hero-mosto-wide-nb3", 2688, 1512, "The plum Mosto box standing on a plum ground, its label at the foot of the front", { sizes: "(max-width: 760px) 100vw, 66vw", cls: "tm-lc-bg", extra: " data-px" })}
      <div class="tm-lc-t">
        <h2 class="tm-lc-h" id="tm-mosto-h">Mosto</h2>
        <p class="tm-lc-lead">The finest luxuries never need to announce themselves.</p>
        <div class="tm-lc-b">
          <p>A silk shirt, an elegantly crafted car, a very good espresso... None last forever, yet each leaves behind the same feeling that for a moment, life has fallen perfectly into place.</p>
          <p>Expect grape must and chestnut honey balanced by a tartaric acidity. You want another one to hit it again.</p>
          <p>Slow down.</p>
        </div>
        <p class="tm-lc-src">Guatemala, Anacafé 14, Bourbon, Catuai, Pache, San Ramon<br>Natural/Dry Processed</p>
      </div>
    </section>
    <figure class="card tm-lc tm-lc--open" style="--lc:#4a3742">
      ${nb("mosto-open-nb3", 1790, 2240, "The Mosto box open, the card and the rice paper pouch inside", { sizes: "(max-width: 760px) 70vw, 33vw", cls: "tm-lc-bg", extra: " data-px" })}
    </figure>
    <section class="card tm-lc tm-lc--blue" style="--lc:#a2c0d7;--lf:#0d0c09;--lt:#0d0c09" aria-labelledby="tm-bp-h">
      ${nb("blueprint-card-nb3", 1790, 2240, "The Blueprint box open, its story card pulled up, the pouch seen through the window on the back", { sizes: "(max-width: 760px) 100vw, 45vw", cls: "tm-lc-bg tm-lc-side", extra: " data-px" })}
      <div class="tm-lc-t">
        <h2 class="tm-lc-h" id="tm-bp-h" aria-label="The Blueprint">The<br>Blueprint</h2>
        <p class="tm-lc-lead">The exact intersection where coffee's history and human origin began.</p>
        <div class="tm-lc-b">
          <p>Ethiopia is the absolute biological blueprint from which all coffee on Earth descended.</p>
          <p>While global agriculture spent centuries cross-breeding and changing coffee, these Ethiopian heirloom trees remained exactly as nature intended.</p>
          <p>You are drinking a Yirgacheffe from Ethiopia, a living fossil in a cup, the blueprint of the original flavor.</p>
        </div>
        <p class="tm-lc-src">Ethiopia Heirloom<br>Natural/Dry Processed</p>
      </div>
    </section>
    <section class="card tm-lc tm-lc--green" style="--lc:#2f472f;--lf:#efe6cf;--lt:#efe6cf" aria-labelledby="tm-sp-h">
      ${nb("forest-hero-v3", 1500, 2000, "The green box standing, Silent Punch label on the front", { sizes: "(max-width: 760px) 100vw, 40vw", cls: "tm-lc-bg", extra: " data-px" })}
      <div class="tm-lc-t">
        <h2 class="tm-lc-h" id="tm-sp-h">Silent Punch</h2>
        <div class="tm-lc-b">
          <p>Starts off calm, smooth and balanced, then halfway through the sip, it clocks you right in the flavour zone. No fuss, no flash. Then boom, smooth chaos. Layered acidity and subtle sweetness unfold into a delicate, Negroni-like finish.</p>
        </div>
        <dl class="tm-lc-n">
          <div><dt class="tm-lc-tag">Cherry</dt><dd>the sweet start that keeps you curious.</dd></div>
          <div><dt class="tm-lc-tag">Citrus</dt><dd>lively brightness that cuts through the calm.</dd></div>
          <div><dt class="tm-lc-tag">Botanical</dt><dd>aromatic hum that lingers long after the cup's gone.</dd></div>
        </dl>
        <p class="tm-lc-prep">Prepare it as a: <span class="tm-lc-tag">Espresso</span> <span class="tm-lc-tag">Filter</span> <span class="tm-lc-tag">Cold Brew</span></p>
      </div>
    </section>
  </div>
</div>

<section class="tm-domino-scene" id="tm-domino-scene" aria-labelledby="tmd-title">
<div class="tmd" data-tmd>
  <div class="tmd-stage">
    <div class="tmd-frame">
      <img class="tmd-plate" src="${url("m:tm3/domino-plate")}" width="1754" height="3056" alt="" decoding="async" loading="lazy" data-full>
      <h2 class="tmd-title" id="tmd-title" data-i18n="block"><span class="tmd-ln tmd-ln-a">Twelve</span> <span class="tmd-ln tmd-ln-b">ways to</span> <span class="tmd-ln tmd-ln-c">fal<span class="tmd-tip">l</span> <span class="tmd-stop">f</span>or it.</span></h2>
      <img class="tmd-line" src="${url("m:tm3/domino-line-v2")}" width="2656" height="1078" alt="The twelve Two Min coffee boxes standing in a line like dominoes, the navy box leaning on the rest" decoding="async" loading="lazy" data-full>
    </div>
    <div class="tmd-hud" aria-hidden="true">
      <div class="tmd-slab">
        <span class="tmd-n"><b>01</b> / 12</span>
        <span class="tmd-name" data-i18n="skip"><span class="tmd-w">${esc(TM_BOXES[0].n)}</span><span class="tmd-w"></span></span>
        <span class="tmd-desc">${esc(TM_BOXES[0].ctx)}</span>
      </div>
    </div>
  </div>
  <ol class="tmd-sr">
    ${dominoList}
  </ol>
</div>
</section>

<div class="page">
  <section class="card chapter chapter--product tm-choc" id="chocolate" aria-labelledby="tm-choc-h">
    <div class="chapter-side"><div>
      ${pillTitle("tm-choc-h", "Two Min", "chocolate")}
      <p class="chapter-text">An orange box, the green TWO MIN and Răzvan Idicel's stamp in copper foil. Made by Tradiții din Natură in Reghin. Watch the dieline fold itself into the box.</p>
      <dl class="tm-spec">${spec([["Maker", "Tradiții din Natură, Reghin"], ["Foil", "Copper, for Răzvan Idicel's stamp"], ["Printing", "The green TWO MIN on orange board"]])}</dl>
    </div></div>
    <div class="chapter-media">
      ${chocFrame()}
    </div>
  </section>

  <section class="card chapter chapter--marketing" id="tees" aria-labelledby="tm-tees-h">
    <div class="chapter-side"><div>
      ${pillTitle("tm-tees-h", "Two Minutes", "× Ghica Popa", "marketing")}
      <p class="chapter-text">A T-shirt drop with Ghica Popa, shot in the studio with friends, a guitar and a pile of tees.</p>
    </div></div>
    <div class="chapter-media">
      ${rail("Two Minutes × Ghica Popa, scroll sideways", ["033", "081", "014", "045", "022", "041", "071"].map((n) => [`m:tm/tee-${n}`, GH]))}
      <figure><div class="frame" style="--r:1600/1066">${imgOf("m:tm/tee-048", "Friends, a guitar and the tees, in the studio.")}</div><figcaption>Friends, a guitar and the tees, in the studio.</figcaption></figure>
    </div>
  </section>

  <section class="card chapter tm-lab3 tm-labten" id="lab" aria-labelledby="tm-lab-h">
    <div class="chapter-side"><div>
      <h2 class="tm-lab3-h" id="tm-lab-h">${imgOf("labMarkWhite", "Two Min Lab")}</h2>
      <p class="chapter-text">Two Minutes' flavour laboratory, micro-roastery and kitchen got an identity of its own: from the first sketches on grid paper to the acrylic signs, fresh from the maker.</p>
      <p class="chapter-text">Two Minutes turned ten, in the brand's red and green.</p>
    </div></div>
    <div class="chapter-media">
      <div class="tm-lt-g">
        <figure class="tm-lt-mk"><div class="frame" style="--r:1600/529">${imgOf("m:tm/cubes-lab", "The Two Min Lab wordmark, in red")}</div><figcaption>The mark they became.</figcaption></figure>
        <figure class="tm-lt-sg"><div class="frame">${imgOf("labSigns", "The Two Min Lab acrylic signs, fresh from the maker", " data-full")}</div><figcaption>The signs, fresh from the maker, on the back seat.</figcaption></figure>
        <figure class="tm-lt-10" id="ten"><div class="frame" style="--r:1">${imgOf("m:tm/ten-years", "Two Minutes 10 YRS anniversary artwork in red")}</div></figure>
        <figure class="tm-lt-10 tm-lt-sk"><div class="frame" style="--r:1">${imgOf("labSketch", "Ion's first Two Min Lab logo sketches on grid paper")}</div><figcaption>Ion's first sketches, on grid paper.</figcaption></figure>
        <figure class="tm-lt-10"><div class="frame" style="--r:1">${imgOf("m:tm/ten-green", "Two Minutes ten years artwork in green")}</div></figure>
      </div>
    </div>
  </section>

  <section class="card result tm-result" id="film" aria-labelledby="tm-film-h">
    <div class="inner">
      <div class="tm-res-head">
        <h2 class="tm-res-h" id="tm-film-h">Where it all started</h2>
        <p class="tm-res-p">The film we made with Two Minutes ten years ago. It plays on mute. The sound is one click away.</p>
      </div>
      <div class="result-media">
        <div class="tm-film-box" tabindex="-1" data-tm-film aria-label="The Two Minutes film"><div class="yt" data-id="${d.youtube}"${d.youtubeAuto ? " data-auto" : ""}><button class="yt-play" aria-label="Play the Two Minutes film">${img("tmPoster", "Two Minutes film")}<span class="yt-btn">▶ Play the Two Minutes film</span></button></div></div>
      </div>
      <div class="tm-outro">
        <p class="result-text">Two Minutes specialty coffee, Aricescu 50A.</p>
      </div>
    </div>
  </section>
</div>
  ${peek()}
`;
  }

  return { hero, block: { product, craft, choc, lab, ten, film }, peek, page };
}
