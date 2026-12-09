// lapterra-case (Daniel, 8 Dec 2026): the Lapterra case page, interactive. Everything here belongs to that page only.
// r503c: our own case-page system (the site's case hero, .bw/.ph frames, cards, two-pill titles), fresh screens of lapterra.ro
// (each story beside the same step on a laptop, a rail of phone screens). r503d: no home page end to end, no map under the
// table, no night fold of its own (the night plays inside the account screen), the shops lead their section. Before r503c:
// the hero (story 1 playing in a phone), the Christmas table from the end of lapterra.ro's home page re-made for our stack
// (the 7160 × 2160 band in four tiles, 13 gold dots that each tell one thing the platform does, the page
// scroll walking you along it), the night the cozonaci are baked (lapterra.ro's own canvas scene), the order flow in three stories, the catalog, the cozonac in seven clips, the system behind the orders, the
// shops and the credits. The markup is complete without script (the table scrolls sideways natively); site/lp-case.js
// brings the walk along the table, the night scene and the system map, site/lp-case.css the look (both loaded on this page only, build/build.mjs
// "lp-case"). Sources: ~/cromatic-ops/refs/lapterra-case (stories, site assets), lapterra-web-kit origin/main 8c3e0e1
// (components/masa: spots, tile sizes), Vadim Corcescu's Iași opening photos.
// Never on this page (Daniel, 8 Dec): the identity's authors, real customer data, the real /admin, internal prices, the
// archived /alt variant. Story 6 is /admin?demo (components/admin/demo.ts: invented names, order 2460 "Gabriela Toma").
import { readFileSync } from "node:fs";
const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// The 13 products on the table: places measured on the strip by the Lapterra team (components/masa/spots.ts, 26-27 Nov), x
// and y as fractions of the strip; lab: where the label opens when neighbours would cover it ("l" to the right of the dot,
// "r" to the left), down: under the dot although the dot sits low. Names and weights from lib/data.ts (product names stay
// Romanian on both pages). No prices, ever (Daniel, 8 Dec). f: one line on what the digital experience does around that kind
// of product (Daniel, 8 Dec: "adding products to your table makes no sense" on our page, so the dots tell how the platform
// works instead; walking the table left to right goes from the home page and the shop to courier, ERP, panel and the email).
export const LP_SPOTS = [
  { id: "cornulete-vegane", x: 0.105, y: 0.40, n: "Cornulețe vegane cu magiun și nucă", w: "500 g", f: "Lives on the Christmas home page, one tap from this table." },
  { id: "cutie-prajituri-asortate", x: 0.143, y: 0.665, lab: "r", n: "Cutie prăjituri asortate", w: "900 g", f: "Sent anywhere in Romania by Fan Courier. The AWB makes itself." },
  { id: "cutie-nuci-artizanale", x: 0.178, y: 0.612, lab: "l", n: "Cutie nuci artizanale", w: "500 g", f: "Paid by card when it travels by courier, in the shop when you pick it up." },
  { id: "cutie-dobos", x: 0.112, y: 0.765, n: "Cutie doboș", w: "cca 300 g, 9 bucăți", f: "Pick a shop first. The price on every card follows it." },
  { id: "cozonac-glazurat", x: 0.292, y: 0.385, n: "Cozonac Glazurat", w: "800 g", f: "Lands in the client's ERP with your name and pickup date." },
  { id: "cozonac", x: 0.285, y: 0.58, down: true, n: "Cozonac Lapterra cu nucă și rahat", w: "1500 g", f: "Preordered by city and pickup day, then baked the night before." },
  { id: "mix-ciocolata", x: 0.392, y: 0.515, n: "Mix ciocolată de casă", w: "350 g", f: "Weight and allergens on its page, in the same place on every product." },
  { id: "tava-mie-de-foi", x: 0.432, y: 0.745, n: "Tavă o mie de foi", w: "500 g", f: "Shows up on the shop's production panel the night before." },
  { id: "cozonac-traditional-nuca", x: 0.515, y: 0.45, n: "Cozonac Lapterra cu nucă", w: "1500 g", f: "Its page shows how it is made, in seven clips from Lapterra's lab." },
  { id: "cutie-amandine", x: 0.628, y: 0.505, n: "Cutie amandine", w: "300 g, 2 prăjituri", f: "Received, in production, ready: the status follows it, in the ERP and in your account." },
  { id: "saratele-artizanale", x: 0.69, y: 0.43, n: "Sărățele artizanale", w: "420 g", f: "Follow the order with a link from your email. No password." },
  { id: "tort-vanilla-meringue", x: 0.795, y: 0.44, n: "Vanilla Meringue", w: "2000 g ±10%", f: "Ordered three days ahead, and the page says so before you pick the day." },
  { id: "biscuiti-pufosi", x: 0.885, y: 0.335, n: "Biscuiți pufoși", w: "550 g", f: "Every night, the day's sales land in the owners' inbox." }
];
export const LP_START = "cozonac-traditional-nuca"; // the strip opens on the cozonac in the middle of the table (phones, no motion)
const RATIO = 7160 / 2160;

const ARROW = (d) => `<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><path d="${d > 0 ? "M7.5 4.5 13 10l-5.5 5.5" : "M12.5 4.5 7 10l5.5 5.5"}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export function makeLp({ A, vid, nightJs = "" }) {
  const url = (m) => { const a = A(m); return a ? a.src : ""; };
  const M = (n) => `m:lapterra-case/${n}`;

  // a picture in AVIF, WebP and JPEG at the given widths (data-full keeps the site's own srcset pass away from it)
  function pic(n, ws, sizes, alt, cls = "", eager = false) {
    const f = (w, e) => A(M(`${n}-${w}.${e}`));
    if (!ws.every((w) => f(w, "jpg") && f(w, "webp") && f(w, "avif"))) return "";
    const set = (e) => ws.map((w) => `${f(w, e).src} ${w}w`).join(", ");
    const a = f(ws[0], "jpg");
    return `<picture${cls ? ` class="${cls}"` : ""}><source type="image/avif" srcset="${set("avif")}" sizes="${sizes}"><source type="image/webp" srcset="${set("webp")}" sizes="${sizes}"><img src="${a.src}" srcset="${set("jpg")}" sizes="${sizes}" width="${a.w}" height="${a.h}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async" data-full></picture>`;
  }

  // a story: a real screen recording of lapterra.ro (cropped to the band the stories keep clear of Instagram's own UI),
  // played only while on screen (site.js, at most 3 at once, never with reduced motion or Save-Data: the poster stays)
  function story(k, cap, label, cls = "") {
    const v = vid(M(`story-${k}.mp4`), M(`story-${k}-poster.webp`), "lt-sv");
    if (!v) return "";
    return `<figure class="lt-story${cls ? " " + cls : ""}"><div class="lt-screen" role="img" aria-label="${esc(label)}">${v}</div>${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`;
  }

  // ---------- r503c (Daniel, 8 Dec): the page in Cromatic's own case-page system. Lapterra's burgundy, gold, star, photos and
  // the table stay as content inside it, not as the page's skin: our hero (eyebrow, the title word by word, the meta labels,
  // the palette), our device frames (site.css .bw and .ph, as on The Aesthetic Court), our cards, and the section titles in
  // the site's own two-pill treatment (.ptitle .pill, as "Your brand next?"). The screens are fresh captures of lapterra.ro
  // (8 Dec, read-only; ~/cromatic-ops/refs/lapterra-case/site-screens), in AVIF and WebP at a few widths, lazy. ----------
  const pad = (n) => String(n).padStart(2, "0");
  const GOLD = "#f3c87c", CREAM = "#fffdf1"; // Lapterra's gold and cream, in our pills (ink type on both)
  const pill = (t, c, r) => `<span class="pill" style="--pc:${c};--rot:${r}deg">${esc(t)}</span>`;
  const pills = (pt) => `${pill(pt[0], GOLD, -1.5)}${pt[1] ? ` ${pill(pt[1], CREAM, 1)}` : ""}`;
  // a chapter head: the number, the title in two pills, the words beside it
  const head = (b, num, id) => `<div class="wrap c2-head lt-head c2-reveal"><span class="c2-num mono">${pad(num)}</span><h2 class="ptitle" id="${id}">${pills(b.pt || [b.h])}</h2>${b.p ? `<p>${b.p}</p>` : ""}</div>`;
  // a screen of lapterra.ro: AVIF and WebP at the given widths (data-full keeps the site's own srcset pass away)
  function scr(n, ws, sizes, alt, eager = false) {
    const f = (w, e) => A(M(`scr/${n}-${w}.${e}`));
    if (!ws.every((w) => f(w, "webp"))) return "";
    const set = (e) => ws.map((w) => `${f(w, e).src} ${w}w`).join(", ");
    const a = f(ws[0], "webp"), big = f(ws[ws.length - 1], "webp");
    const av = ws.every((w) => f(w, "avif")) ? `<source type="image/avif" srcset="${set("avif")}" sizes="${sizes}">` : "";
    return `<picture>${av}<img src="${a.src}" srcset="${set("webp")}" sizes="${sizes}" width="${big.w}" height="${big.h}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async" data-full></picture>`;
  }
  const BAR = `<span class="bw-bar" aria-hidden="true"><i></i><i></i><i></i></span>`;
  // the site's browser frame and phone frame (site.css .bw, .ph), with a caption under them
  const frameD = (n, ws, sizes, alt, cap = "", cls = "", eager = false) => `<figure class="lt-fr${cls ? " " + cls : ""}"><div class="bw">${BAR}${scr(n, ws, sizes, alt, eager)}</div>${cap ? `<figcaption>${esc(cap)}</figcaption>` : ""}</figure>`;
  const frameP = (n, alt, cap = "", cls = "", eager = false) => `<figure class="lt-fr lt-frp${cls ? " " + cls : ""}"><div class="ph">${scr(n, [330, 660], "204px", alt, eager)}</div>${cap ? `<figcaption>${esc(cap)}</figcaption>` : ""}</figure>`;

  // ---------- the hero: the site's case hero (as on Antila, Undé, The Aesthetic Court), lapterra.ro in our frames ----------
  function hero(d) {
    return `<section class="c-hero c2-hero lt-hero">
    <div class="wrap">
      <p class="eyebrow mono">${esc(d.eyebrow)}</p>
      <h1 class="c2-title">${esc(d.title).split(" ").map((w, k) => `<span class="w" style="--k:${k}">${w}</span>`).join(" ")}</h1>
      <div class="c2-row">
        <div class="c-meta">${d.meta.map((m) => `<span class="mono">${esc(m)}</span>`).join("")}</div>
        ${d.swatches ? `<div class="swatches" aria-label="Palette">${d.swatches.map((c) => `<button class="sw" style="background:${c}" data-hex="${c}" title="Copy ${c}"></button>`).join("")}</div>` : ""}
      </div>
    </div>
    <div class="wrap-wide lt-hmedia">
      ${frameD("home-w", [1000, 1600, 2400], "(max-width: 1560px) 90vw, 1400px", "The lapterra.ro home page on a wide screen: Crăciunul are miros de cozonac de Bucovina și gust de prăjituri de casă, with the Christmas dates and a bowl of meringues", "", "lt-hbw", true)}
      ${frameP("home-m", "The same home page on a phone, with Suceava chosen in the header", "", "lt-hph", true)}
    </div>
  </section>`;
  }

  // ---------- 01 The table ----------
  // Three ways through it, by screen (as on lapterra.ro, re-made here without React):
  // - motion allowed: the section stays put while the page scroll walks you along the table (a scroll-driven animation on
  //   the compositor where the browser has one, Chrome and Safari 26; site/lp-case.js moves it otherwise, on laptops only);
  //   on laptops every dot carries its label, pointing at it opens the card; on phones a card under the strip shows the
  //   product in front, with arrows from product to product, and the map of the table under it
  // - no scroll-driven animations on a phone, or reduced motion: the strip scrolls sideways natively, same map, same card
  // The big tiles are asked for only when the section is a screen away (lp-case.js gives them their srcset).
  function table(b, num) {
    const T = [1, 2, 3, 4];
    const tile = (i) => {
      const s = (e) => [1080, 1620, 2160].map((h, k) => { const a = A(M(`masa-${i}-h${h}.${e}`)); return a ? `${a.src} ${[895, 1340, 1790][k]}w` : ""; }).filter(Boolean).join(", ");
      return `<picture class="lt-tile"><source type="image/avif" data-srcset="${s("avif")}" sizes="(max-width: 899px) 40svh, 62svh"><img data-srcset="${s("webp")}" sizes="(max-width: 899px) 40svh, 62svh" width="1790" height="2160" alt="" decoding="async" draggable="false"></picture>`;
    };
    const spot = (p) => {
      const side = p.lab || (p.x < 0.08 ? "l" : p.x > 0.92 ? "r" : "c");
      return `<div class="lt-spot${p.y > 0.56 && !p.down ? " up" : ""}" data-spot="${p.id}" data-x="${p.x}" style="left:${(p.x * 100).toFixed(1)}%;top:${(p.y * 100).toFixed(1)}%">
          <button class="lt-dot" type="button" aria-label="${esc(p.n)}" aria-expanded="false" aria-describedby="lt-f-${p.id}"><i></i></button>
          <div class="lt-card s-${side}"><b class="lt-cn">${esc(p.n)}</b><span class="lt-cf" id="lt-f-${p.id}">${esc(p.f)}</span></div>
        </div>`;
    };
    const first = LP_SPOTS.find((p) => p.id === LP_START);
    const th = (id) => url(M(`th-${id}.webp`));
    const mini = url(M("masa-mic.webp"));
    return `<section class="lt-masa" id="lt-table" aria-labelledby="lt-table-h" data-lt-masa data-thumbs="${LP_SPOTS.map((p) => `${p.id}=${th(p.id)}`).join("|")}" style="--ratio:${RATIO.toFixed(4)};--mini:url(${mini})">
    <div class="lt-walk" data-walk><div class="lt-stage">
      <div class="wrap lt-mhead">
        <span class="c2-num mono">${pad(num)}</span>
        <div><h2 class="ptitle" id="lt-table-h">${pills(b.pt || [b.h])}</h2><p>${b.p}</p>
        <p class="lt-hint mono" data-hint><span class="h-d">Scroll to walk along the table. Point at a dot to see what the platform does with it.</span><span class="h-m">Scroll down and the table moves with you. Tap a gold dot.</span><span class="h-n">Drag the table sideways. Tap a gold dot.</span></p></div>
      </div>
      <div class="lt-view" data-view tabindex="0" aria-label="The Christmas table, from one end to the other. Scroll sideways or use the arrow keys.">
        <div class="lt-track" data-track>
          <div class="lt-strip" data-strip>${T.map(tile).join("")}
          ${LP_SPOTS.map(spot).join("")}</div>
        </div>
      </div>
      <div class="wrap lt-foot">
        <p class="lt-mcredit mono">Photo: Bogdan Botofei · Plan B Studio</p>
        <div class="lt-pcard" data-pcard>
          ${"" /* data-lz="own": the lazy gate in build/images.mjs skips this img, lp-case.js swaps its src as you walk */}
          <img class="lt-th" src="${th(first.id)}" width="108" height="108" alt="" data-th data-lz="own" loading="lazy" decoding="async">
          <div class="lt-pt" aria-live="polite"><b class="lt-cn" data-pn>${esc(first.n)}</b><span class="lt-cf" data-pf>${esc(first.f)}</span></div>
          <div class="lt-pacts">
            <button class="lt-hop" type="button" data-hop="-1" aria-label="The product before, on the table">${ARROW(-1)}</button>
            <span class="lt-pcount mono" data-pc aria-hidden="true">${pad(LP_SPOTS.slice().sort((a, b) => a.x - b.x).findIndex((p) => p.id === LP_START) + 1)} / ${LP_SPOTS.length}</span>
            <button class="lt-hop" type="button" data-hop="1" aria-label="The next product, on the table">${ARROW(1)}</button>
          </div>
        </div>
        ${"" /* laptops with reduced motion only: no walk to scroll, so two arrows along the table */}
        <div class="lt-arrows">
          <button class="lt-hop" type="button" data-step="-1" aria-label="Towards the left end of the table">${ARROW(-1)}</button>
          <button class="lt-hop" type="button" data-step="1" aria-label="Towards the right end of the table">${ARROW(1)}</button>
        </div>
      </div>
    </div></div>
  </section>`;
  }

  // ---------- A shop, a day: each story next to the screen of the same step on a laptop ----------
  function order(b, num) {
    const S = [
      [3, "No shop yet, no price. Pick Suceava and the prices appear.", "Story recorded on lapterra.ro: no shop chosen, a tap on the shop chip, the sheet with Suceava, Iași, București and courier, Suceava, Gata, and the prices appear in place.",
        "city-d", "The same sheet on a laptop: Suceava, Iași, București or the courier, before any price.", "lapterra.ro on a laptop with no shop chosen: the De unde iei comanda sheet over the cozonaci, with Suceava, Iași, București and Prin curier"],
      [4, "Two cozonaci, Saturday the 5th, the cart, the checkout. Order sent.", "Story recorded on lapterra.ro: plus twice on the walnut and Turkish delight cozonac, Saturday 5, add two cozonaci, the cart, the checkout typed in, and the thank you page.",
        "checkout-d", "The checkout on a laptop: the note on the left, then the pickup, your details and the payment, in three steps.", "The lapterra.ro checkout on a laptop: the order note on the left, the pickup at Lapterra Suceava ticked, the empty fields for name, phone and email"],
      [5, "Sign in with a link. The oven lights up as the order moves.", "Story recorded on lapterra.ro in its demo mode: sign in by email link, then the order at Lapterra Iași; the scene goes from dusk to night with the oven lit to morning as the status moves to ready and picked up.",
        "cont-d", "The account on a laptop: an email link, no password. Behind it, the night of the ovens, live: scroll and the evening goes by.", "The lapterra.ro sign in page on a laptop: Intră în cont, one field for the email, over the drawn hills of Bucovina, where the sun sets, the oven lights up and morning comes as you scroll"]
    ];
    const SZ = "(max-width: 860px) 92vw, 60vw";
    const frame = (n, alt, dc) => n === "cont-d" && nightJs ? frameLive(SZ, alt, dc) : frameD(n, [800, 1400, 2000], SZ, alt, dc);
    return `<section class="c2-ch lt-order" aria-labelledby="lt-order-h">${head(b, num, "lt-order-h")}
    <div class="wrap lt-pairs">${S.map(([k, c, l, n, dc, alt], i) => `<div class="lt-pair${i % 2 ? " is-r" : ""} c2-reveal">${frame(n, alt, dc)}${story(k, `<span class="mono">${pad(i + 1)}</span> ${esc(c)}`, l, "lt-pst")}</div>`).join("")}</div>
  </section>`;
  }

  // ---------- One shop window: the cozonac picker with the pickup day, the product page and what is in it ----------
  function catalog(b, num) {
    return `<section class="c2-ch lt-cat" aria-labelledby="lt-cat-h">${head(b, num, "lt-cat-h")}
    <div class="wrap lt-cat-g c2-reveal">
      ${frameD("vitrina-w", [900, 1500, 2200], "(max-width: 860px) 92vw, 64vw", "lapterra.ro on a wide screen: Ce cozonac vrei pe masa de Crăciun, three cozonaci with their weights and a stepper each, then Ziua de ridicare, the days too late greyed out, and Alege cozonacul", "The cozonaci first, then the pickup day: the days that are too late say so.", "lt-cat-a")}
      ${story(1, "From the table to the cart: a dot, a swipe, two cozonaci, Saturday.", "Story recorded on lapterra.ro: tap the gold dot on the amandine box, then on the cookies, swipe to the walnut cozonac, add two, pick Saturday and add it to the cart.", "lt-cat-b")}
    </div>
    <div class="wrap lt-cat-g2 c2-reveal">
      ${frameD("prod-d", [700, 1200, 1800], "(max-width: 860px) 92vw, 44vw", "The product page of Cozonac Lapterra cu nucă on a laptop: the photo, 1500 g, the shop's price, the description and the pickup calendar", "A product page: the weight, the price of your shop, the day.")}
      ${frameD("alergeni-d", [700, 1200, 1800], "(max-width: 860px) 92vw, 44vw", "Further down the same page: Ce conține, with the allergens, the ingredients, the weight and whether it travels by courier", "Further down: allergens and ingredients, in the same place on every product.")}
    </div>
  </section>`;
  }

  // ---------- the account screen with the night live in it (r503d, Daniel, 8 Dec: "the night animation inside the laptop
  // screen of Intră în cont"). The capture of lapterra.ro/cont stays underneath (the still frame: reduced motion, no script,
  // before the scene loads). Over its drawn panel, clipped to the same shape (rounded top left and bottom right, cut top
  // right and bottom left), the client's canvas scene (site/lp-night.js, as lapterra.ro's account: low hills, the sun
  // clear of the top tenth); over that, the card cut out of the same capture. The scroll through the screen drives the
  // evening: dusk as it comes up, the oven lit around the middle, morning as it leaves. Measured on the 2880 × 1800 capture:
  // the panel at 260, 164, 2360 × 1616; the card at 950, 258, 980 wide. ----------
  const LIVE = { l: 260 / 28.8, t: 164 / 18, w: 2360 / 28.8, h: 1616 / 18 }, CARD = { l: 950 / 28.8, t: 258 / 18, w: 980 / 28.8 };
  function frameLive(sizes, alt, cap) {
    const f = (w, e) => A(M(`scr/cont-card-${w}.${e}`)), ok = [490, 980].every((w) => f(w, "webp") && f(w, "avif"));
    const set = (e) => [490, 980].map((w) => `${f(w, e).src} ${w}w`).join(", ");
    const csz = sizes.replace(/(\d+)vw/g, (m, v) => `${Math.round(v * CARD.w / 100)}vw`);
    const card = ok ? `<picture class="lt-lcard" style="left:${CARD.l.toFixed(3)}%;top:${CARD.t.toFixed(3)}%;width:${CARD.w.toFixed(3)}%"><source type="image/avif" srcset="${set("avif")}" sizes="${csz}"><img src="${f(490, "webp").src}" srcset="${set("webp")}" sizes="${csz}" width="980" height="682" alt="" loading="lazy" decoding="async" data-full></picture>` : "";
    return `<figure class="lt-fr lt-livefr"><div class="bw">${BAR}<div class="lt-live" data-lt-live data-src="${esc(nightJs)}">${scr("cont-d", [800, 1400, 2000], sizes, alt)}
      <div class="lt-lsc" style="left:${LIVE.l.toFixed(3)}%;top:${LIVE.t.toFixed(3)}%;width:${LIVE.w.toFixed(3)}%;height:${LIVE.h.toFixed(3)}%" aria-hidden="true"><canvas></canvas><span class="lt-lgrain" data-lgrain></span></div>
      ${card}</div></div>${cap ? `<figcaption>${esc(cap)}</figcaption>` : ""}</figure>`;
  }

  // ---------- 04 Baked the night before: the seven steps (a rail that waits until centred). The clips are Lapterra's own,
  // filmed in their lab (Daniel, 8 Dec: credited "Lab clips: Lapterra"). The balcony film of the broken cozonac was taken out
  // (r503b, Daniel: soft, a 720p phone source). ----------
  function steps(b, num) {
    const ST = [["The dough", "Kneaded in the mixer."], ["Rolled out", "Thin, by hand."], ["Walnut and cocoa", "Spread edge to edge."], ["Turkish delight", "Scattered on top."], ["Rolled up", "Tight, so it keeps its swirl."], ["Out of the oven", "Still in the tins."], ["On the rack", "Cooling before the box."]];
    const items = ST.map(([h, p], i) => { const n = String(i + 1).padStart(2, "0"); const v = vid(M(`step-${n}.mp4`), M(`step-${n}-poster.webp`), "lt-stv"); return v ? `<figure class="c2-fig vid lt-step">${v}<figcaption><span class="mono">${n}</span> <b>${esc(h)}</b> ${esc(p)}</figcaption></figure>` : ""; }).filter(Boolean);
    return `<section class="c2-ch lt-steps" aria-labelledby="lt-steps-h">
    ${head(b, num, "lt-steps-h")}
    <div class="c2-rail lt-rail"><div class="c2-track" tabindex="0" aria-label="How a cozonac is made, seven steps, scroll sideways">${items.join("")}</div>
      <div class="wrap c2-rail-ui"><button class="c2-rb prev" aria-label="Previous">←</button><button class="c2-rb next" aria-label="Next">→</button><span class="c2-count mono">${items.length} steps · drag</span></div></div>
    <div class="wrap"><p class="lt-credit mono">Lab clips: Lapterra</p></div>
  </section>`;
  }

  // ---------- Made for the phone: the site on a phone, screen by screen, in the site's rail ----------
  function phones(b, num) {
    const R = [
      ["home-m", "Home", "The lapterra.ro home page on a phone"],
      ["r-city-sheet", "Pick a shop", "The De unde iei comanda sheet on a phone: Suceava, Iași, București, Prin curier"],
      ["r-vitrina", "The cozonaci", "The cozonac picker on a phone, with the shop and the pickup day under it"],
      ["r-prod", "A product", "The Cozonac Lapterra cu nucă page on a phone"],
      ["zi-m", "The pickup day", "Ziua de ridicare on a phone: a two-week calendar, the free days marked liber"],
      ["r-cos", "The cart", "The cart on a phone: two cozonaci for Saturday 19 December and an amandine box"],
      ["r-checkout-2", "The checkout", "The checkout on a phone: the pickup at Lapterra Suceava and the payment in the shop"],
      ["r-cofetarii", "The shops", "The shops page on a phone: Lapterra Suceava, its address, hours and phone"],
      ["r-laborator", "The lab", "The lab page on a phone: the night of the ovens"],
      ["r-cont", "Your account", "The sign in page on a phone: one field for the email"],
      ["r-404", "The 404", "The lapterra.ro 404 on a phone: Pagina asta nu e în caiet, under a drawn oven"],
      ["r-footer", "The footer", "The lapterra.ro footer on a phone"]
    ];
    const items = R.map(([n, c, alt]) => `<figure class="lt-pf"><div class="ph">${scr(n, [330, 660], "204px", alt)}</div><figcaption class="mono">${esc(c)}</figcaption></figure>`).join("");
    return `<section class="c2-ch lt-phones" aria-labelledby="lt-phones-h">${head(b, num, "lt-phones-h")}
    <div class="c2-rail lt-prail"><div class="c2-track" tabindex="0" aria-label="lapterra.ro on a phone, ${R.length} screens, scroll sideways">${items}</div>
      <div class="wrap c2-rail-ui"><button class="c2-rb prev" aria-label="Previous">←</button><button class="c2-rb next" aria-label="Next">→</button><span class="c2-count mono">${R.length} screens · drag</span></div></div>
  </section>`;
  }

  // r503i (Daniel, 9 Dec: "a more contextual title"): the chapter is now "From the order to the oven"
  // ---------- 05 Under the hood (r503g, Daniel, 8 Dec: "the customer's route should read better"): the way an order goes,
  // drawn as one loop. From the customer through lapterra.ro into the client's ERP, then the production panel, then the shop
  // where it is picked up, or Fan Courier, and back to the customer. The dots ride that loop (orders on the move). Card
  // payments, the customer account and the nightly email hang off it on thin dashed lines, without dots. Laptops: a loop
  // round the map (viewBox 1000 × 640); phones: down the middle and back up both sides (360 × 960). No product name for the
  // ERP on this page (Daniel, 8 Dec): "the client's ERP". ----------
  const HUB = { d: [400, 170], m: [180, 190] };
  // [key, label, desktop x, y, phone x, y, kind]
  const NODES = [
    ["cust", "Customer", 130, 330, 180, 56, "hero"],
    ["erp", "The client's ERP", 760, 170, 180, 330, "route"],
    ["panel", "Production panel", 760, 420, 180, 440, "route"],
    ["cour", "Fan Courier", 910, 510, 270, 610, "route"],
    ["pay", "Card payments (NETOPIA)", 400, 46, 180, 790, "side"],
    ["acct", "Customer account", 400, 330, 180, 850, "side"],
    ["mail", "Nightly email", 560, 420, 180, 910, "side"]
  ];
  const SHOPS = [["Suceava", 380, 520, 90, 560], ["Iași", 490, 520, 90, 610], ["București", 600, 520, 90, 660]];
  // the steps along the loop: [words, desktop x, y, align, phone x, y, align] (c = centred on the point, l = starting at it)
  const STEPS = [
    ["the order", 262, 150, "c", 194, 101, "l"],
    ["lands in the ERP", 580, 150, "c", 194, 290, "l"],
    ["what to bake", 776, 296, "l", 194, 388, "l"],
    ["picked up in the shop", 262, 546, "c", 90, 730, "c"],
    ["or brought by courier", 500, 626, "c", 270, 730, "c"]
  ];
  const ROUTE = {
    d: { a: "M130 330V200Q130 170 160 170H760V420", p: "M760 420V490Q760 520 730 520H200Q170 520 170 490V330", c: "M760 420H880Q910 420 910 450V570Q910 600 880 600H120Q90 600 90 570V330",
      s: ["M400 66V90", "M400 250V310", "M635 420H665"],
      // chevrons that say which way the loop runs (they stay with reduced motion, when no dot moves): [x, y, direction]
      v: [[130, 258, "u"], [650, 170, "r"], [760, 330, "d"], [692, 520, "l"], [170, 440, "u"], [700, 600, "l"], [90, 460, "u"]] },
    m: { a: "M180 56V490", p: "M180 490Q180 510 160 510H110Q90 510 90 530V680Q90 700 70 700H42Q22 700 22 680V76Q22 56 42 56H180", c: "M180 490Q180 510 200 510H250Q270 510 270 530V680Q270 700 290 700H318Q338 700 338 680V76Q338 56 318 56H180",
      s: ["M180 520V910"],
      v: [[180, 410, "d"], [90, 540, "d"], [270, 560, "d"], [22, 400, "u"], [338, 400, "u"]] }
  };
  // the Lapterra star from lapterra.ro (components/Stea.tsx), drawn in bordo on the cream disc
  const STAR = (() => { try { const t = readFileSync(new URL("./lp-night.js", import.meta.url), "utf8"); const a = /STEA_PATH = "([^"]+)"/.exec(t), b = /STEA_DOTS_PATH = "([^"]+)"/.exec(t); return a && b ? `<svg viewBox="0 0 287.36 288.73" aria-hidden="true" focusable="false"><path d="${a[1]}"/><path d="${b[1]}"/></svg>` : ""; } catch { return ""; } })();
  // r503d (Daniel, 8 Dec): the customer is the hero of the map, bigger, with a soft pulse and a small red heart that beats;
  // with reduced motion both stand still and the heart stays
  const HEART = `<span class="lt-heart" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M12 21.2s-7.6-4.7-9.7-9.3C.8 8.5 2.9 4.3 6.9 4.3c2.2 0 3.8 1.2 5.1 3 1.3-1.8 2.9-3 5.1-3 4 0 6.1 4.2 4.6 7.6-2.1 4.6-9.7 9.3-9.7 9.3z"/></svg></span>`;
  function hubSvg(L) {
    const R = ROUTE[L], W = L === "d" ? 1000 : 360, H = L === "d" ? 640 : 960;
    const join = (a, b) => a + b.replace(/^M[\d.]+ [\d.]+/, "");
    const pick = join(R.a, R.p), cour = join(R.a, R.c);
    const dot = (d, dur, k, n, cls = "") => `<circle class="lt-hp${cls}" r="${L === "d" ? 6 : 5}"><animateMotion dur="${dur}s" begin="${(-k * dur / n).toFixed(2)}s" repeatCount="indefinite" path="${d}"/></circle>`;
    const lines = [
      `<path class="lt-hl" d="${R.a}" pathLength="1" style="--i:0"/>`,
      `<path class="lt-hl" d="${R.p}" pathLength="1" style="--i:3"/>`,
      `<path class="lt-hl lt-hl-c" d="${R.c}" pathLength="1" style="--i:5"/>`,
      ...R.s.map((d, i) => `<path class="lt-hs" d="${d}" style="--i:${7 + i}"/>`),
      ...R.v.map(([x, y, w], i) => { const D = { r: [1, 0], l: [-1, 0], d: [0, 1], u: [0, -1] }[w], a = 4.5, e = 6; const [dx, dy] = D; return `<path class="lt-hchev" d="M${x - dx * a - dy * e} ${y - dy * a - dx * e}L${x + dx * a} ${y + dy * a}L${x - dx * a + dy * e} ${y - dy * a + dx * e}" style="--i:${4 + i}"/>`; })
    ];
    const pulses = [0, 1, 2, 3, 4].map((k) => dot(pick, L === "d" ? 11 : 12, k, 5)).concat([0, 1].map((k) => dot(cour, L === "d" ? 13 : 14, k + .5, 2, " lt-hp-c")));
    return `<svg class="lt-hsvg lt-hsvg-${L}" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">${lines.join("")}<g class="lt-hps">${pulses.join("")}</g></svg>`;
  }
  function hubMap() {
    const pos = (x, y, mx, my) => `--x:${(x / 10).toFixed(1)}%;--y:${(y / 6.4).toFixed(2)}%;--mx:${(mx / 3.6).toFixed(2)}%;--my:${(my / 9.6).toFixed(2)}%`;
    const K = { hero: " lt-hn-hero", route: "", side: " lt-hn-side" };
    return `<figure class="lt-hub" data-lt-hub>
      <div class="lt-hub-in" role="img" aria-label="How an order travels: the customer orders on lapterra.ro; the order lands in the client's ERP; the production panel shows the shop what to bake; the customer picks it up in Suceava, Iași or București, or Fan Courier brings it. Card payments come in through NETOPIA, the customer account follows the status, and every night an email goes to the owners.">
        ${hubSvg("d")}${hubSvg("m")}
        <div class="lt-hcore" style="${pos(HUB.d[0], HUB.d[1], HUB.m[0], HUB.m[1])}"><span class="lt-hring"></span>${STAR}<b>lapterra.ro</b></div>
        ${NODES.map((n, i) => `<span class="lt-hn${K[n[6]]}" style="${pos(n[2], n[3], n[4], n[5])};--i:${i}">${esc(n[1])}${n[6] === "hero" ? HEART : ""}</span>`).join("")}
        ${SHOPS.map((s2, j) => `<span class="lt-hn lt-hn-s" style="${pos(s2[1], s2[2], s2[3], s2[4])};--i:${NODES.length + j}">${esc(s2[0])}</span>`).join("")}
        ${STEPS.map(([t, x, y, a, mx, my, ma], k) => `<span class="lt-hstep mono" style="${pos(x, y, mx, my)};--dtx:${a === "l" ? "0" : "-50%"};--mtx:${ma === "l" ? "0" : "-50%"};--i:${k + 2}">${esc(t)}</span>`).join("")}
      </div>
      <figcaption class="lt-hcap">Built for one bakery, no platform underneath. The dots are orders on the move.</figcaption>
    </figure>`;
  }
  function hood(b, num) {
    const SYS = [
      ["The client's ERP", "Two-way. Every order lands in Lapterra's ERP the moment it is placed, with the customer's name and the pickup day. Status changes come back on their own."],
      ["Fan Courier", "The AWB, the label and the pickup request, made without anyone copying an address."],
      ["NETOPIA", "Card payments for courier orders. Orders picked up in a shop are paid there."],
      ["Production panel", "Each shop sees what to bake and for which day, and moves an order from received to ready."],
      ["Nightly email", "Every night, the day's sales land in the owners' inbox."]
    ];
    return `<section class="c2-ch lt-hood" aria-labelledby="lt-hood-h">${head(b, num, "lt-hood-h")}
    <div class="wrap">${hubMap()}</div>
    <div class="wrap lt-hood-g">
      <dl class="lt-sys">${SYS.map(([k, v], i) => `<div class="lt-sc" style="--i:${i}"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
      ${story(6, "The production panel, with demo orders. A new order drops in, gets confirmed, goes into production, is ready.", "Story recorded on the production panel in its demo mode, with invented orders: order 2460 arrives in Received, then Confirm, Put into production and Mark as ready move it across the columns.", "lt-hood-ph")}
    </div>
    <div class="wrap"><p class="lt-what">What mattered most to Lapterra: orders go straight into the client's ERP, with the customer's name, the delivery date and a status that stays in sync.</p></div>
  </section>`;
  }

  // ---------- 06 The shops (r503d, Daniel, 8 Dec: "lead with the shops and the Iași photos"): the lit sign over the Iași door,
  // large, with the Iași shop on lapterra.ro in a small phone in front of it; beside it the three shops and the courier as
  // our cards; under them three more photos from opening day (Vadim Corcescu). Addresses as on lapterra.ro (lib/data.ts). ----------
  // r503g (Daniel, 8 Dec): each card carries lapterra.ro's own drawing for it, the same single line as on the site:
  // components/CityIcon.tsx (Cetatea de Scaun for Suceava, the Palace of Culture for Iași, the Romanian Athenaeum for
  // București) and the van from the shop picker (components/XmasShop.tsx, "Prin curier"), all on viewBox 48 × 44
  const ICO = {
    suceava: '<path d="M6 40V27l4-3 4 3v13M34 40V27l4-3 4 3v13"/><path d="M14 40V31h20v9"/><path d="M14 31v-3h3v2h3v-2h3v2h3v-2h3v2h3v-2h2v3"/><path d="M21 40v-5a3 3 0 0 1 6 0v5"/><path d="M6 27v-3h2v2h4v-2h2v3M34 27v-3h2v2h4v-2h2v3"/><path d="M3 40h42"/>',
    iasi: '<path d="M24 5v4M21 13l3-4 3 4"/><path d="M20 13h8v9h-8z"/><circle cx="24" cy="17.5" r="2.2"/><path d="M17 22h14v18H17z"/><path d="M7 40V28l10-4M41 40V28l-10-4"/><path d="M11 32v4M37 32v4M21 40v-6h6v6"/><path d="M3 40h42"/>',
    bucuresti: '<path d="M24 6v3"/><path d="M11 22a13 13 0 0 1 26 0"/><path d="M9 22h30v3H9z"/><path d="M12 25v12M17 25v12M22 25v12M26 25v12M31 25v12M36 25v12"/><path d="M8 37h32v3H8z"/><path d="M20 12h8"/><path d="M3 40h42"/>',
    curier: '<path d="M5 12h24v20H5zM29 18h8l6 7v7H29"/><circle cx="13" cy="33" r="3.2"/><circle cx="35" cy="33" r="3.2"/>'
  };
  const ico = (k) => `<svg class="lt-sico" viewBox="0 0 48 44" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICO[k]}</svg>`;
  // r503h (Daniel, 8 Dec): the courier note sits under "The rest of Romania", so all four cards read the same way; the
  // section intro no longer says the photos are from opening day
  function shops(b, num) {
    const SH = [
      ["Suceava", "Strada Mitocului 50", "", "", "suceava"],
      ["Iași", "Bd. Ștefan cel Mare și Sfânt 8", "", "is-g", "iasi"],
      ["București", "Piața Amzei 10–22", "", "", "bucuresti"],
      ["Courier", "The rest of Romania", "By Fan Courier, paid by card when you order.", "is-n", "curier"]
    ];
    const P = [
      ["iasi-shelf", "The boxes on the shelf, under the stucco, on opening day in Iași", "a", "(max-width: 760px) 92vw, 600px"],
      ["iasi-vitrina", "The Iași display case: opera slices, chocolate cakes, cheesecakes", "b", "(max-width: 760px) 46vw, 300px"],
      ["iasi-cakes", "Chocolate cakes and cream cups in rows", "c", "(max-width: 760px) 46vw, 300px"]
    ];
    return `<section class="c2-ch lt-shops" aria-labelledby="lt-shops-h">${head(b, num, "lt-shops-h")}
    <div class="wrap lt-shops-top">
      <div class="lt-shops-lead c2-reveal">
        <figure class="lt-ph lt-ph-lead">${pic("iasi-door", [800, 1600], "(max-width: 760px) 92vw, 520px", "The lit Lapterra sign over the Iași door, people at the counter inside, on opening day")}</figure>
        <figure class="lt-fr lt-frp lt-shops-ph"><div class="ph">${scr("r-cof-iasi", [330, 660], "(max-width: 760px) 30vw, 160px", "The shops page of lapterra.ro on a phone: Lapterra Iași, its address, hours and phone")}</div></figure>
      </div>
      <ol class="lt-shopl">${SH.map(([n, a, x, c, k], i) => `<li class="lt-shop${c ? " " + c : ""}"><span class="lt-stop"><span class="mono">${pad(i + 1)}</span>${ico(k)}</span><b>${esc(n)}</b><span class="lt-sa">${esc(a)}</span>${x ? `<span class="lt-sx">${esc(x)}</span>` : ""}</li>`).join("")}</ol>
    </div>
    <div class="wrap lt-shops-g c2-reveal">${P.map(([n, alt, k, sz]) => `<figure class="lt-ph lt-ph-${k}">${pic(n, [800, 1600], sz, alt)}</figure>`).join("")}</div>
    <div class="wrap"><p class="lt-credit mono">Photos: Vadim Corcescu</p></div>
  </section>`;
  }

  // ---------- the credits (Daniel, 8 Dec: these lines, nothing about the identity) ----------
  function credits() {
    // r503b (Daniel, 8 Dec): the seven lab clips are Lapterra's own; "Video" is the rest of the footage (the home page film in story 1)
    const C = [["Digital experience", "Cromatic Studios"], ["Photography", "Bogdan Botofei · Plan B Studio"], ["Video", "Plan B Studio"], ["Lab clips", "Lapterra"], ["Iași opening photos", "Vadim Corcescu"]];
    return `<section class="c2-ch lt-credits" aria-labelledby="lt-credits-h">
    <div class="wrap lt-credits-in"><h2 id="lt-credits-h" class="mono">Credits</h2><dl>${C.map(([k, v]) => `<div><dt class="mono">${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></div>
  </section>`;
  }

  return { hero, block: { table, order, catalog, steps, phones, hood, shops, credits } };
}
