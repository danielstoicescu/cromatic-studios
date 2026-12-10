// r512 (Daniel 9 Dec: "am primit de la Anne un update major. preia tot ce este acolo. Păstrăm de la ea tot contentul,
// noi doar îl punem puțin mai bine în universul Cromatic Studios, carduri, typography"; "textul in store și ce e sub el să
// nu mai apară ... sau înlocuim cu how the shop looks right now"). Anne designed the identity; her page
// (~/Downloads/oma-page.zip, index.html + oma-page.md) is the content now: every word and picture below is hers, set in
// our chapters and cards. Her moving pieces live in oma-anne.css and oma-anne.js; her pictures in site/media/oma2 (her
// SVG drawings rendered to WebP, her brand fonts beside them).
// r515 (Daniel 10 Dec: "mult mai fidelă cu ceea ce a venit de la Anne ca structură"): her first fold (the wordmark and
// the forest folk on parchment, the whole card, no title of ours), her opening text and facts as she set them with the
// #înjurultău ring sticker over the seam, her wordmark section in its two columns (our pills in place of her kicker);
// the explorers we had added (r508) are gone.
// Before (r506-r511): the page built from the final brand canvas PDF and the strategy deck.
import { readFileSync } from "node:fs";
const m = (p) => "m:oma2/" + p;
const own = (f) => readFileSync(new URL(f, import.meta.url), "utf8");

const hero = `<div class="oma-hero oma-hero--full">
  <div class="oma-stage">
    <h1 class="oma-mark"><span class="oma-logo" role="img" aria-label="OMA Coffee"></span></h1>
    <div class="ch bath"><img src="${m("mascot-cup-bath")}" alt="" fetchpriority="high"><i class="star s1"><svg viewBox="0 0 40 40"><path d="M20 3c1.6 4.4 3 8.3 5.2 11.4 3.8-.4 7.7-1.6 11.6-1.4-2.7 3-5.9 5.2-8.5 8.1 1.3 3.9 3.5 7.6 4.6 11.6-3.8-1.6-7.1-3.9-10.8-5.6-3.6 2-6.9 4.6-10.7 6.3 1-4 3-7.9 3.9-11.9-2.9-2.7-6.4-4.7-9.4-7.4 4-.5 8.1.1 12.1-.4C17.6 11 18.5 7 20 3z" fill="#fcfad4" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/></svg></i><i class="star s2"><svg viewBox="0 0 40 40"><path d="M20 3c1.6 4.4 3 8.3 5.2 11.4 3.8-.4 7.7-1.6 11.6-1.4-2.7 3-5.9 5.2-8.5 8.1 1.3 3.9 3.5 7.6 4.6 11.6-3.8-1.6-7.1-3.9-10.8-5.6-3.6 2-6.9 4.6-10.7 6.3 1-4 3-7.9 3.9-11.9-2.9-2.7-6.4-4.7-9.4-7.4 4-.5 8.1.1 12.1-.4C17.6 11 18.5 7 20 3z" fill="#fcfad4" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/></svg></i><i class="star s3"><svg viewBox="0 0 40 40"><path d="M20 3c1.6 4.4 3 8.3 5.2 11.4 3.8-.4 7.7-1.6 11.6-1.4-2.7 3-5.9 5.2-8.5 8.1 1.3 3.9 3.5 7.6 4.6 11.6-3.8-1.6-7.1-3.9-10.8-5.6-3.6 2-6.9 4.6-10.7 6.3 1-4 3-7.9 3.9-11.9-2.9-2.7-6.4-4.7-9.4-7.4 4-.5 8.1.1 12.1-.4C17.6 11 18.5 7 20 3z" fill="#fcfad4" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/></svg></i></div>
    <img class="ch ski" src="${m("mascot-ski")}" alt="">
    <img class="ch bike" src="${m("mascot-cycling")}" alt="">
    <img class="ch fish" src="${m("mascot-fishing")}" alt="">
    <img class="ch flower" src="${m("mascot-flower")}" alt="">
  </div>
</div>`;

const tiles = `<div class="oma-tiles">
  <figure class="oma-tile" style="background:#fcfad4;color:#5b3535"><span class="oma-logo" role="img" aria-label="oma logo, roast on parchment"></span></figure>
  <figure class="oma-tile" style="background:#437743;color:#fcfad4"><span class="oma-logo" role="img" aria-label="oma logo, parchment on forest"></span></figure>
  <figure class="oma-tile" style="background:#5b3535;color:#fcfad4"><span class="oma-logo" role="img" aria-label="oma logo, parchment on roast"></span></figure>
  <figure class="oma-tile" style="background:#afd8e8;color:#5b3535"><span class="oma-logo" role="img" aria-label="oma logo, roast on summit blue"></span></figure>
</div>`;

// r515: her opening text and facts, as in her header, with the #înjurultău ring sticker over the seam to the next card
const intro = `    <div class="inner oma-intro">
      <div class="oma-cols">
        <div>
          <h2 class="oma-lede">A coffee shop that wanted to be part of the landscape, not a newcomer to it.</h2>
          <p class="oma-brief">The founders had already run a coffee shop in Bucharest. Moving to Brașov, they wanted to join the community with respect, as neighbours rather than newcomers. They love the mountains around the city and the people in it, and asked for a brand that feels like part of the landscape: friendly, local and built around <strong>#înjurultău</strong>, the world around you.</p>
          <p class="oma-brief">So the identity is drawn from the place itself. Forest green and summit blue come from the hills, roast and parchment from the craft, the wordmark rolls like a horizon, and a small cast of characters is built on curiosity and exploration, always wandering off to see what is around them.</p>
        </div>
        <dl class="oma-facts">
          <div><dt>Client</dt><dd>Oma specialty coffee, Brașov</dd></div>
          <div><dt>Services</dt><dd>Branding</dd></div>
        </dl>
      </div>
      <img class="oma-ringstk" src="${m("st-ring-1")}" width="600" height="600" alt="#înjurultău ring sticker in summit blue" loading="lazy">
    </div>`;

// r515: her wordmark section: the words on the left (our pills where her kicker was), the four tiles on the right
const concept = `    <div class="oma-concept">
      <div class="oma-concept-text">
        %PILLS%
        <h2 class="oma-h2">A wordmark with no sharp edges</h2>
        <p class="oma-quote">This logo doesn’t intimidate, it invites.</p>
        <p>The warmth comes from the roundness. There are no sharp angles anywhere in this mark. Every edge is soft, every corner full. That’s the welcoming quality: this logo doesn’t intimidate, it invites. Which is exactly what the manifesto asks for: an invitation.</p>
        <p><strong>Creator.</strong> The letters are merged, crafted, worked. The thick connections between letters, the deliberate counterforms, the way the a’s inner curve feels almost hand-carved, all of that communicates making, craft, intention.</p>
        <p><strong>Explorer.</strong> The overall shape reads like a landscape: the o rises on the left like a hill, the m creates two peaks in the centre, and the a closes on the right like a slope. The wordmark has a horizon quality, a sense of terrain.</p>
      </div>
${tiles}
    </div>`;

const spec = (lab, name, cls, text) => `<div class="oma-card oma-spec">
  <div class="lab">${lab}</div>
  <div class="name ${cls}">${name}</div>
  <div class="glyphs ${cls}">Aa Bb Cc 0123 &amp;?!</div>
  <p>${text}</p>
</div>`;

const chip = (cls, role, name, hex, rgb, text) => `  <div class="oma-chip ${cls}"><div class="sw"><span class="role">${role}</span><h3>${name}</h3><dl><div><dt>HEX</dt><dd>${hex}</dd></div><div><dt>RGB</dt><dd>${rgb}</dd></div></dl></div><p>${text}</p></div>`;
const palette = `<div class="oma-chips">
${chip("parch", "Base", "Parchment", "#FCFAD4", "252 · 250 · 212", "Background, paper, neutral. The map, the page, where exploration begins.")}
${chip("roast", "Primary", "Roast", "#5B3535", "91 · 53 · 53", "Primary dark, depth, craft. Creator: the roast, the making.")}
${chip("forest", "Accent", "Forest", "#437743", "67 · 119 · 67", "Accent, nature, grounding. Explorer: the treeline, the trail, the wild.")}
${chip("summit", "Accent", "Summit", "#AFD8E8", "175 · 216 · 232", "Accent, sky, openness. Explorer: mountain air, altitude, a long view.")}
</div>`;
const ratio = `<div class="oma-ratio" role="img" aria-label="Colour proportions: parchment half, roast a quarter, forest and summit the rest"><i class="parch" style="flex:50"></i><i class="roast" style="flex:25"></i><i class="forest" style="flex:15"></i><i class="summit" style="flex:10"></i></div>`;

const meadow = `<div class="oma-meadow" role="group" aria-label="The forest folk out on grassy hills">
    <img class="hills" src="${m("hills-photo")}" alt="" loading="lazy">
    <svg class="marks" viewBox="0 0 1344 756" preserveAspectRatio="none" aria-hidden="true"><path d="M747.0 270.0 C747.0 268.0 749.6 264.6 754.0 263.0 C758.4 261.4 767.0 261.5 773.4 260.3 C779.9 259.1 786.4 256.7 792.9 255.8 C799.3 254.9 805.8 255.0 812.3 255.0 C818.8 255.0 825.2 255.2 831.7 255.8 C838.2 256.3 844.7 257.1 851.1 258.2 C857.6 259.3 864.1 260.9 870.6 262.5 C877.0 264.1 885.6 265.6 890.0 267.7 C894.4 269.7 897.0 272.7 897.0 274.7 C897.0 276.7 894.4 278.8 890.0 279.7 C885.6 280.5 877.0 280.4 870.6 279.7 C864.1 279.0 857.6 275.7 851.1 275.7 C844.7 275.7 838.2 279.8 831.7 279.5 C825.2 279.2 818.8 274.2 812.3 273.8 C805.8 273.4 799.3 276.9 792.9 277.2 C786.4 277.4 779.9 275.7 773.4 275.4 C767.0 275.0 758.4 275.9 754.0 275.0 C749.6 274.1 747.0 272.0 747.0 270.0 Z" fill="#fcfad4" stroke="#231a1a" stroke-width="0.6" stroke-linejoin="round"/><ellipse cx="291.82611176470584" cy="646" rx="58.61241176470588" ry="12.699355882352942" fill="#fcfad4" stroke="#231a1a" stroke-width="0.6"/><defs><clipPath id="pondclip"><ellipse cx="291.83" cy="646" rx="57.41" ry="11.7"/></clipPath></defs><g clip-path="url(#pondclip)" fill="none" stroke="#231a1a" stroke-width="0.6" stroke-linecap="round"><path d="M257.83 641.8 q2.75 -1.0 5.5 0 t5.5 0 q2.75 -1.0 5.5 0 t5.5 0"><animateTransform attributeName="transform" type="translate" values="-3 0;3 0;-3 0" keyTimes="0;.5;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" dur="3.4s" repeatCount="indefinite"/></path><path d="M285.83 646.6 q3.0 -1.1 6.0 0 t6.0 0 q3.0 -1.1 6.0 0 t6.0 0 q3.0 -1.1 6.0 0 t6.0 0"><animateTransform attributeName="transform" type="translate" values="4 0;-4 0;4 0" keyTimes="0;.5;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" dur="4.2s" repeatCount="indefinite"/></path><path d="M265.83 651.2 q2.5 -0.9 5.0 0 t5.0 0 q2.5 -0.9 5.0 0 t5.0 0"><animateTransform attributeName="transform" type="translate" values="-2.5 0;3 0;-2.5 0" keyTimes="0;.5;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" dur="3s" repeatCount="indefinite"/></path></g></svg>
    <img class="folk" style="left:5.92%;top:34.04%;width:7.50%;--d:-0.0s" loading="lazy" src="m:oma2/folk-c7" alt="Mascot waving hello">
    <img class="folk" style="left:56.60%;top:21.18%;width:8.07%;--d:-0.7s" loading="lazy" data-sw=".82" data-sx=".05" data-sy="-.08" data-sa="6" src="m:oma2/folk-n3" alt="Mascot skiing in a knitted hat and scarf">
    <img class="folk" style="left:35.67%;top:20.92%;width:8.27%;--d:-1.4s" loading="lazy" src="m:oma2/folk-c6" alt="Mascot walking under a big hat">
    <img class="folk" style="left:21.52%;top:40.86%;width:9.79%;--d:-2.1s;rotate:-10deg" loading="lazy" src="m:oma2/folk-o12" alt="Mascot riding a bicycle in a cap">
    <img class="folk" style="left:85.07%;top:34.26%;width:6.21%;--d:-2.8s" loading="lazy" data-sw=".72" data-sx="0" data-sy="-.05" data-sa="3" src="m:oma2/folk-c2" alt="Blue mascot with a tiny hat, striding">
    <img class="folk" style="left:42.55%;top:38.05%;width:11.62%;--d:-3.5s" loading="lazy" src="m:oma2/folk-o14" alt="Mascot carrying a coffee cup full of stars">
    <img class="folk" style="left:7.61%;top:58.52%;width:16.23%;--d:-4.2s" loading="lazy" data-sw=".52" data-sx="-.11" data-sy="-.08" data-sa="3.2" src="m:oma2/folk-o3" alt="Mascot fishing, a sardine on the line">
    <img class="folk" style="left:28.02%;top:67.44%;width:9.43%;--d:-4.9s" loading="lazy" data-sw=".72" data-sx="-.1" data-sy="-.09" data-sa="3" src="m:oma2/folk-c4" alt="Mascot shaped like a coffee cup, out for a walk">
    <img class="folk" style="left:42.86%;top:69.37%;width:13.23%;--d:-5.6s" loading="lazy" src="m:oma2/folk-n5" alt="Mascot holding a giant flower">
    <img class="folk" style="left:57.76%;top:65.12%;width:9.49%;--d:-6.3s" loading="lazy" src="m:oma2/folk-o15" alt="Mascot bathing in a coffee cup full of stars">
    <img class="folk" style="left:68.20%;top:69.75%;width:13.91%;--d:-7.0s" loading="lazy" src="m:oma2/folk-o2" alt="Mascot carrying a giant cocktail glass">
</div>`;

const shopImg = (n, alt, pos) => `  <figure><div class="frame"><img src="${m(n)}" alt="${alt}" loading="lazy" decoding="async"${pos ? ` style="object-position:${pos}"` : ""}></div></figure>`;
const shop = `<div class="oma-shop">
${shopImg("store-drawing", "Drawing the forest folk on the café window by hand")}
${shopImg("store-interior", "Café interior with the blue grid ceiling, wooden walls and cloud-shaped menu boards")}
${shopImg("store-latte", "Two lattes served on a stone tray in front of a striped oma tee", "85% 50%")}
${shopImg("store-night", "The lit oma sign between the arched windows at night, guests sitting outside")}
${shopImg("store-story", "Instagram story of the storefront with the skier sticker in the snow", "50% 78%")}
</div>`;

const pair = (on, b, bAlt, r, rAlt, w) => `    <div class="pair${on ? " on" : ""}"><div class="stx b"><img src="${m("st-badge-" + b)}" alt="${bAlt}" loading="lazy"></div><div class="stx r"><img src="${m("st-ring-" + r)}" alt="${rAlt}" loading="lazy"></div><div class="stx w"><img src="${m("st-word-" + w)}" alt="oma wordmark sticker" loading="lazy"></div></div>`;
const shelf = `<div class="oma-shelf">
  <figure><canvas class="mug3d" role="img" aria-label="Steel mug turning slowly: oma specialty coffee logo on one side, a mascot on the other"></canvas><figcaption>Steel mug</figcaption></figure>
  <figure class="tap" tabindex="0" role="button" aria-label="Striped tee, tap to change colour"><div class="oma-tees"><img class="on" src="${m("tee-brown")}" alt="Roast striped tee with oma logo" loading="lazy"><img src="${m("tee-blue")}" alt="Summit striped tee with oma logo" loading="lazy"></div><figcaption>Striped tee <span class="oma-dots"><i class="on" style="background:#5b3535"></i><i style="background:#afd8e8"></i></span></figcaption></figure>
  <figure><canvas class="kc3d" role="img" aria-label="Wooden keychain swinging and turning: engraved oma logo on one side, a mascot on the other"></canvas><figcaption>Wooden keychain</figcaption></figure>
  <figure><div class="cupanim" role="img" aria-label="Takeaway cup with oma logo and a mascot peeking out from behind it"><img class="c" src="${m("cup-only")}" alt="" loading="lazy"><div class="clip"><div class="m"><img src="${m("cup-body")}" alt="" loading="lazy"><img class="fl" src="${m("cup-flower")}" alt="" loading="lazy"></div></div><div class="armw"><img class="arm" src="${m("cup-hand")}" alt="" loading="lazy"></div></div><figcaption>Takeaway cup</figcaption></figure>
  <figure><img src="${m("cap")}" alt="Parchment cap with oma specialty coffee logo" loading="lazy" style="transform:scale(.8)"><figcaption>Cap</figcaption></figure>
  <figure class="tap" tabindex="0" role="button" aria-label="Stickers, tap to see the next pair"><div class="oma-tees">
${pair(1, 3, "The uncommon cup badge in roast", 3, "#înjurultău ring sticker in forest", "summit")}
${pair(0, 1, "The uncommon cup badge in summit blue", 4, "#înjurultău ring sticker in roast", "forest")}
${pair(0, 2, "The uncommon cup badge in parchment and blue", 1, "#înjurultău ring sticker in summit blue", "roast")}
${pair(0, 4, "The uncommon cup badge with text only, in summit blue", 2, "#înjurultău ring sticker in parchment", "forest")}
  </div><figcaption>Stickers <span class="oma-dots"><i class="on" style="background:#5b3535"></i><i style="background:#afd8e8"></i><i style="background:#e9e4a6"></i><i style="background:#8fc3d8"></i></span></figcaption></figure>
  <figure><canvas class="tote3d" role="img" aria-label="Canvas tote turning slowly: mascot printed on the front, oma logo on the back"></canvas><figcaption>Canvas tote</figcaption></figure>
  <figure class="oma-phonefig" tabindex="0" role="button" aria-label="Instagram grid, click to see the feed bigger"><div class="ostage">
    <div class="oma-phone"><div class="oscr">
      <div class="obar"><span class="oav"><span class="oma-logo"></span></span><span class="owho"><b>oma.coffee.bv</b><span>Oma Coffee Shop</span></span></div>
      <div class="ostats"><span><b>15</b>posts</span><span><b>2,158</b>followers</span><span><b>5</b>following</span></div>
      <p class="obio"><span class="cat">Coffee shop</span>coffee, cocktails &amp; sardines<br>mon-thu 9-19 · fri-sat 9-21 · sun 9-19<br>📍Mureșenilor 3, Brașov</p>
      <div class="ogrid" id="oma-ig"></div>
    </div></div>
  </div><figcaption>Instagram grid <span class="look">click to look closer</span></figcaption></figure>
  <figure class="span2"><img src="${m("menu-boards")}" alt="Three menu boards on a cloud-shaped walnut panel: Special coffee selection, Drinks, and Fresh bakery and bites" loading="lazy"><figcaption>Menu</figcaption></figure>
</div>`;

// r516 (Daniel 10 Dec: "încă un rând în partea de jos cu Instagram grid-ul detailed, una după alta, așa ca un carusel, și
// eventual să se și scrolleze orizontal când scrollezi normal"): her twelve posts in the order of the feed, one after
// another in a row under the closing picture; the row slides sideways as the page scrolls down (and can be swiped)
const igrow = `<div class="oma-igrow">
      <span class="pill-title"><span class="pill pill--product">Instagram</span> <span class="pill pill--accent">posts</span></span>
      <div class="oma-igtrack" tabindex="0" role="group" aria-label="Instagram posts">
        <img src="${m("poster-02")}" width="631" height="800" alt="Exhibition in large green Block W1G on pale yellow, an arts workshop on 8 July at Strada Mureșenilor 3" loading="lazy">
        <img src="${m("poster-05")}" width="631" height="800" alt="Coffee tasting in Block W1G above a tin of A.M.O.C coffee among white flowers" loading="lazy">
        <img src="${m("poster-06")}" width="631" height="800" alt="OMA Social Club in cream Block W1G on a pale blue photo of the shop, save the date" loading="lazy">
        <img src="${m("poster-08")}" width="631" height="800" alt="The shop inside: a long counter under an arch, people at the tables" loading="lazy">
        <img src="${m("poster-09")}" width="631" height="800" alt="A bag of La Cabra on a mossy branch, its roast profile above, a sticker reading The uncommon cup of the week" loading="lazy">
        <img src="${m("poster-12")}" width="631" height="800" alt="A pour-over in the sun, Coffee tasting in Block W1G on a Roast band, 23 July" loading="lazy">
        <img src="${m("poster-01")}" width="631" height="800" alt="A bag of La Cabra coffee in dry grass, with its roast profile in Necto Mono and THE UNCOMMON CUP in a ring" loading="lazy">
        <img src="${m("poster-03")}" width="631" height="800" alt="A pour-over on a table in a forest, a small explorer lying next to it" loading="lazy">
        <img src="${m("poster-11")}" width="631" height="800" alt="A street in Brașov with the Council House tower, framed by a border of #înjurultău" loading="lazy">
        <img src="${m("poster-04")}" width="631" height="800" alt="People at a table under the lit menu boards, an explorer and the oma wordmark in the foreground" loading="lazy">
        <img src="${m("poster-07")}" width="631" height="800" alt="Listen Look Feel in cream on Forest, a mountain view in an oval, a short text on slowing down" loading="lazy">
        <img src="${m("poster-10")}" width="631" height="800" alt="Program special: the opening hours in Necto Mono on Parchment, next to a photo of hikers in the grass" loading="lazy">
      </div>
    </div>`;

export const OMA = {
  slug: "oma-coffee",
  name: "OMA Coffee",
  tagline: "A specialty coffee shop in Brașov that wanted to be part of the landscape: a wordmark with no sharp edges, four colours from the hills and the craft, and a cast of forest folk.",
  desc: "OMA Coffee: a brand identity for a specialty coffee shop in Brașov. A wordmark with no sharp edges, Block W1G and Necto Mono, four colours, the forest folk, the shop, merch and Instagram. By Cromatic Studios.",
  title: "The uncommon cup.",
  accent: { bg: "#437743", fg: "#fcfad4", ink: "#5b3535" },
  info: ["Specialty coffee · Brașov", "Branding"],
  cover: { img: "m:oma2/card" }, // r528 (Daniel: "cardul proiectului să fie cel de la început, cu logo și personaje"): her first fold, still
  og: "m:oma2/card",
  heroFull: hero,
  problem: { raw: intro },
  solution: { h: "", p: "", stat: "" },
  chapters: [
    {
      pillar: "brand",
      pills: ["The", "wordmark"],
      raw: concept,
      media: []
    },
    {
      pillar: "brand",
      pills: ["Typo", "graphy"],
      media: [
        { raw: spec("Headline font", "Block W1G", "d", "Block W1G is a bold, rounded slab with almost inflated letterforms. It carries the weight of the Creator archetype without feeling corporate or sharp. The rounded terminals read as handmade, approachable, confident.") },
        { raw: spec("Body font", "Necto Mono", "m", "The monospaced structure gives it a quiet utility: it reads like a field journal, a specimen label, a technical log. That references the Explorer archetype directly: the person who documents, catalogues, records. Mono fonts also have an inherent honesty to them, which suits a specialty coffee brand that wants to communicate process and provenance. At body size it’s very readable without being ordinary.") }
      ]
    },
    {
      pillar: "brand",
      pills: ["Colour", "palette"],
      text: "Rough proportions in use: parchment carries the page, roast does the talking, forest and summit bring the outdoors in.",
      media: [{ raw: palette }, { raw: ratio }]
    },
    {
      pillar: "brand",
      pills: ["The forest", "folk"],
      text: "A cast of small characters in pointed hats, drawn in a loose single line and filled in parchment and summit blue. They ski, fish, cycle and bathe in coffee, and turn up on cups, mugs, tees and menus and on the weekly “uncommon cup” badge.",
      media: [{ raw: meadow }]
    },
    {
      pillar: "product",
      pills: ["How the shop", "looks right now"],
      media: [{ raw: shop }]
    },
    {
      pillar: "product",
      pills: ["Oma’s", "universe"],
      text: "Răzvan wore a striped tee every day in his first Oma shop in Bucharest, so we made it the uniform: a habit of the owner that becomes part of the shop. The steel mug is for the mountains around Brașov: coffee to take on a hike, in a mug you bring back and fill again, with a little care for the places they love.",
      media: [{ raw: shelf }]
    }
  ],
  result: {
    text: "Oma specialty coffee, Brașov.",
    media: [{ raw: `<div class="oma-outro"><img src="${m("picnic")}" width="2200" height="849" alt="Two people resting in tall grass with an Oma cap and steel mug" loading="lazy"></div>` }, { raw: igrow }]
  },
  related: ["artisan-coffee-gear", "craft-coffee", "pain-plaisir"],
  css: own("./oma-anne.css"),
  js: own("./oma-anne.js")
};
