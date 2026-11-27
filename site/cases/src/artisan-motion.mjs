// r487 (Daniel, 26 Nov: "încercăm niște animații cu zoom-ul pe logo, floating objects, acolo unde avem genul de obiecte
// deconstruite, și mai mari, dacă au cât de cât rezoluție. kettle-ul să apară după ce se încarcă prima poză, din lateral,
// dreapta, cu un slide movement"). The motion of the Artisan Coffee Gear page, all transform and opacity:
//  - FLATLAY_HERO (r489, Daniel 27 Nov: "toate obiectele din prima poză să fie floating, să se încarce pe rând, ultimul
//    kettle-ul"): the flat lay (slide 21) as five layers over a white plate: pack, invitation, envelope, scoop, kettle,
//    each with its own soft shadow (the deck's picture carries its own mask; every pixel went to one object, so the five
//    together are the picture exactly). They arrive one by one, the kettle last from the right, then float.
//  - LOGO_ZOOM: the wordmark (Drive) and a lens that grows out of its T into the close-up of the angled cut (slide 6).
//  - PATTERN_FIG (r489): slide 8 rebuilt from its own masked pieces: the A of Artisan turns into the chevron step by step,
//    the four patterns print one after another, the botanical drawings settle and drift.
//  - GEAR_FLOAT: the ten objects of slide 9 as their own cut-outs (the deck's masks, plus the white ground knocked out);
//    the ones shown taken apart are split into their parts, and every part drifts on its own slow phase.
//  - TAPE_ROW (r489): the cream tape roll (slide 11, its own mask) lowered on its strip, swinging to rest.
// Without the script, or with reduced motion, every block shows its final, still state (the same picture as before).
const m = (p) => "m:artisan-coffee-gear/" + p;
const f3 = (n) => +n.toFixed(3);
const pc = (v, of) => f3(v / of * 100) + "%";
// r489: a cut-out of ours as AVIF (q65 4:4:4, a third of the WebP's weight for the same picture) with its WebP as the
// fallback, one file each (data-full: the build leaves it alone), loaded by the browser as it comes near (work/motion4/avif.mjs)
const pic = (f, w, h) => `<picture><source type="image/avif" srcset="${m(f + ".avif")}"><img src="${m(f + ".webp")}" data-full alt="" width="${w}" height="${h}" loading="lazy" decoding="async"></picture>`;

// ---- the hero (r489): five objects, one by one, the kettle last; then each floats on its own slow phase
// Boxes in flat-lay px (1818 x 897, the page's picture; refs/artisan-2026-11/work/motion4/hero_layers.py: each shadow
// pixel goes to the object that casts it, the light coming from the upper right, so the kettle takes its long shadow
// with it and nothing is left on the plate before it arrives). A layer runs up to 48 px past the frame where its object
// is cut by it (the pack's shadow on the left, the scoop's handle at the bottom), so no entrance or float ever shows a
// layer's edge. Entrances: the pack is set down (from a touch above: a
// little larger), the invitation is dealt from the top, the envelope slides up into place, the scoop comes up from under
// the bottom edge that cuts it, the kettle slides in from the right (r487), last. Calm: ease-out, no overshoot.
const HL = { W: 1818, H: 897 };
const HERO_OBJ = [
  // [name, x, y, w, h, the object's centre in its layer (it turns and lifts about it), entrance start, delay (s),
  //  float: [period (s), x, y (% of its own box), turn (deg), lift (scale)]: 4 to 9 px of the picture at most, so no two
  //  objects ever touch (the closest, envelope and scoop, are 27 px apart) and the scoop never shows its cut]
  ["pack", -48, 294, 880, 651, "43% 45.5%", "translate3d(-1.5%,-1%,0) rotate(-2.5deg) scale(1.06)", 0, [8.2, .3, -1.4, -.4, 1.008]],
  ["card", 627, 123, 479, 313, "50.4% 49.5%", "translate3d(-2%,-16%,0) rotate(-3deg)", .28, [6.6, -.5, -1.9, .55, 1.01]],
  ["envelope", 600, 422, 557, 409, "50.4% 50%", "translate3d(1%,10%,0) rotate(2.5deg) scale(1.02)", .56, [7.4, .4, -1.5, -.45, 1.008]],
  ["scoop", 599, 781, 456, 164, "55.6% 40.5%", "translate3d(4%,94%,0) rotate(5deg)", .84, [5.9, -.6, -2.4, .7, 1]], // (starts wholly below the frame)
  ["kettle", 1072, 28, 693, 773, "51.6% 43.3%", `translate3d(${f3((1818 - 1072) / 693 * 100 + 22)}%,2%,0) rotate(7deg)`, 1.15, [9, -.3, -1.1, .35, 1.006]] // (well beyond the right edge)
];
// Decided before the first paint, by an inline script ahead of the layers (they are hidden before they are even parsed):
// with scripting and motion on, every object starts hidden (the scoop below the frame, the kettle beyond it), so nothing
// is seen in its place before it arrives and the plate is white. With reduced motion or no script the five layers
// simply sit together: the full flat lay, still.
const KT_PRE = "(function(){try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.currentScript.parentNode.classList.add('kt-pre')}catch(e){}})()";
const hobj = ([n, x, y, w, h, ko, k0, kd, [fp, fx, fy, fr, fz]]) => {
  const dur = n === "kettle" ? .85 : .9;
  return `<div class="kt-o kt-${n}" style="left:${pc(x, HL.W)};top:${pc(y, HL.H)};width:${pc(w, HL.W)};aspect-ratio:${w}/${h};--ko:${ko};--k0:${k0};--kd:${kd}s;--fp:${fp}s;--fs:${f3(kd + dur + .05)}s;--fx:${fx}%;--fy:${fy}%;--fr:${fr}deg;--fz:${fz}"><div class="kt-f"><picture><source type="image/avif" media="(max-width: 760px)" srcset="${m(`hl-${n}-s.avif`)}"><source type="image/avif" srcset="${m(`hl-${n}.avif`)}"><source media="(max-width: 760px)" srcset="${m(`hl-${n}-s.webp`)}"><img src="${m(`hl-${n}.webp`)}" data-full alt="" width="${w}" height="${h}" decoding="async"></picture></div></div>`;
};
export const FLATLAY_HERO = `<figure class="kt-fig" style="--r:${f3(HL.W / HL.H)}">
  <div class="frame kt-frame" role="img" aria-label="A green beans pack, an invitation, an envelope, a copper kettle and a scoop, all in Artisan’s olive"><script>${KT_PRE}</script><div class="kt-st">${HERO_OBJ.map(hobj).join("")}</div></div>
</figure>`;

// ---- the logo: a lens grows out of the T of the wordmark into the close-up of its angled cut
// Stage units (desktop 1750 x 1000, phone 1000 x 1100). The wordmark picture is 735 x 280 at 1 unit per pixel; its T's
// crossbar ends at (299, 31) in it and is 13 px thick; in the close-up (509 px across the circle) the same bar is 112 px
// thick, so the lens starts at the scale where its detail matches the wordmark and grows to its full size.
const WD = { w: 735, h: 280, cx: 291.7, cy: 40.7 }; // cx/cy: the wordmark point under the centre of the close-up's circle
const lz = (S, wx, wy, D, lx, ly) => {
  const k = 1 / (D / 509 * 1.03 * 112 / 13); // (the lens picture is drawn at 103%)
  return `--lz-ar:${S[0]}/${S[1]};--lz-wx:${f3(wx / S[0] * 100)}%;--lz-wy:${f3(wy / S[1] * 100)}%;--lz-ww:${f3(WD.w / S[0] * 100)}%;` +
    `--lz-lx:${f3((lx - D / 2) / S[0] * 100)}%;--lz-ly:${f3((ly - D / 2) / S[1] * 100)}%;--lz-d:${f3(D / S[0] * 100)}%;` +
    `--lz-rx:${f3((wx + WD.cx) / S[0] * 100)}%;--lz-ry:${f3((wy + WD.cy) / S[1] * 100)}%;--lz-rd:${f3(D * k / S[0] * 100)}%`;
};
const LZ_DESK = lz([1750, 1000], 90, 360, 760, 1300, 500);
const LZ_PHONE = lz([1000, 1100], 132, 120, 640, 500, 720);
export const LOGO_ZOOM = `<figure class="lz-fig">
  <div class="frame lz" role="img" aria-label="The Artisan wordmark next to its T, with the angled end of the crossbar drawn large inside a circle"><img class="lz-word" src="${m("logo-word")}" alt="" width="735" height="280" loading="lazy" decoding="async"><i class="lz-ring" aria-hidden="true"></i><div class="lz-lens"><img src="${m("logo-lens")}" alt="" width="1018" height="1018" loading="lazy" decoding="async"></div></div>
  <figcaption>The wordmark, and the angled cut of its T up close</figcaption>
</figure>`;

// ---- the range: every object its own cut-out, the taken-apart ones in parts that drift on their own
// [file, x, y, w, h] of each part inside its object (the object's trimmed cut-out is W x H, at 2x shown at most W/2 x H/2)
const G = {"1":{"W":464,"H":768,"pcs":[["gear-01-a",0,0,216,156],["gear-01-b",0,153,216,615],["gear-01-c",256,365,208,363]]},"2":{"W":306,"H":296,"pcs":[["gear-02",0,0,306,296]]},"3":{"W":369,"H":692,"pcs":[["gear-03-a",39,0,275,364],["gear-03-b",96,363,169,41],["gear-03-c",14,411,347,176],["gear-03-d",0,585,369,107]]},"4":{"W":328,"H":1516,"pcs":[["gear-04-a",0,0,328,236],["gear-04-b",0,190,328,157],["gear-04-c",60,346,195,140],["gear-04-d",41,496,250,312],["gear-04-e",84,835,165,127],["gear-04-f",0,889,328,370],["gear-04-g",0,1240,328,276]]},"5":{"W":273,"H":545,"pcs":[["gear-05-a",38,0,104,65],["gear-05-b",0,80,157,385],["gear-05-c",150,200,123,225],["gear-05-d",166,432,104,25],["gear-05-e",24,480,129,65]]},"6":{"W":180,"H":447,"pcs":[["gear-06",0,0,180,447]]},"7":{"W":256,"H":589,"pcs":[["gear-07",0,0,256,589]]},"8":{"W":488,"H":549,"pcs":[["gear-08-a",0,0,488,543],["gear-08-b",274,256,204,293]]},"9":{"W":176,"H":418,"pcs":[["gear-09",0,0,176,418]]},"10":{"W":239,"H":530,"pcs":[["gear-10-a",65,0,174,45],["gear-10-b",67,50,170,136],["gear-10-c",0,190,230,340]]}};
// shown heights on a wide screen, in CSS px (never more than half the source's height, so a 2x screen gets 1:1 at most)
const ROWS = [[["01", 360], ["03", 330], ["08", 270], ["02", 148]], [["04", 430], ["05", 272], ["07", 294], ["10", 265], ["09", 208], ["06", 223]]];
// r488 (Daniel: "produsele desfăcute să facem animații cu ele"): the products that close believably from their parts.
// For each part: its closed shift along the axis (object units, from the parts' opaque cores, each part seated a few
// units into the next) and its stacking (parts that go inside another sit behind it). The biggest part stays put.
// Nanopresso: the lid seats onto the body, the piston, grinder ring and adapter ring go inside the body, the cup
// slides over its foot and the second cup nests in the first: closed it reads lid, body, cup, as the real one.
// Tamper: handle, collar, flared body and chrome base stack. Grinder: lid on the hopper, the hopper's silver collar
// into the body. Every product closes onto its own foot, so closed it stands on the row like the others. Left out
// (they cannot close believably from their cut-outs): the Aeropress (the plunger has to go
// inside the chamber), the urn (its grates are fused with it in the cut-out), the Nanopresso with its capsule
// adapter (the coffee basket is tilted out in the picture), the cold drips, the French press and the scale (one picture each).
const ASM = {
  "03": { name: "The tamper", dy: [63, 43, 22, 0], z: [1, 2, 3, 4] },
  "04": { name: "The Nanopresso portable espresso maker", dy: [733, 783.5, 631.5, 401, 167, 251, -26], z: [2, 1, 1, 3, 1, 4, 1], hide: [0, 1, 1, 0, 1, 0, 1] }, // (the parts that go inside fade as they reach their place)
  "10": { name: "The coffee grinder", dy: [56, 46, 0], z: [2, 1, 3] }
};
let seed = 7;
const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
const obj = ([k, h]) => {
  const g = G[+k], hh = Math.min(h, g.H / 2), w = Math.round(hh * g.W / g.H), n = g.pcs.length, A = ASM[k];
  const parts = g.pcs.map(([f, x, y, pw, ph], i) => {
    const lift = n > 1 ? 3 + 6 * (n - 1 - i) / (n - 1) : 5; // the top parts of a taken-apart object drift the most
    const st = `left:${f3(x / g.W * 100)}%;top:${f3(y / g.H * 100)}%;width:${f3(pw / g.W * 100)}%;--gd:${(5.8 + rnd() * 3.4).toFixed(2)}s;--gl:-${(rnd() * 8).toFixed(2)}s;--gx:${((rnd() - .5) * 3).toFixed(1)}px;--gy:-${lift.toFixed(1)}px;--gr:${((rnd() - .5) * 1.4).toFixed(2)}deg${A ? `;--cy:${f3(A.dy[i] / ph * 100)}%;z-index:${A.z[i]}${A.hide && A.hide[i] ? ";--co:0" : ""}` : ""}`;
    return `<img class="gf-p" src="${m(f)}" alt="" width="${pw}" height="${ph}" loading="lazy" decoding="async" style="${st}">`;
  });
  return A ? `<button type="button" class="gf-o gf-asm" aria-label="${A.name}" aria-pressed="false" style="--wn:${w};--ar:${g.W}/${g.H}">${parts.join("")}</button>`
    : `<div class="gf-o" style="--wn:${w};--ar:${g.W}/${g.H}">${parts.join("")}</div>`;
};
export const GEAR_FLOAT = `<div class="stack gf-fig">
<div class="frame gf" role="group" aria-label="Ten pieces of coffee gear on white: brewers, a scale, a tamper, grinders and a portable espresso maker, some taken apart">
${ROWS.map((r) => `  <div class="gf-row">${r.map(obj).join("")}</div>`).join("\n")}
</div>
<figcaption>The range on white, whole or taken apart</figcaption>
</div>`;

// ---- the pattern (r489): slide 8 from its own masked pieces, placed as in the page's picture (Drive, 2000 x 1117;
// work/motion4/fit_pattern.py: the Drive shot is the slide at 3.26 px per point). The A of Artisan becomes the chevron
// in the order the slide reads: the wordmark, an arrow drawn out, the six letters that come from the A one by one, a
// second arrow, then the chevron prints from left to right; the four patterns below print after it; the three
// botanical drawings settle last and drift. Rows: one picture each, shown through windows cut at the gaps.
const PW = 2000, PH = 1117;
const PROWS = [
  // [picture, x, y, w, h in the frame, picture w x h, windows: [from, to (picture px), kind, delay s]]
  ["pat-row1", 69.08, 160.27, 1820.16, 136.27, 1844, 138, [[0, 484, "in", 0], [484, 614, "draw", .34], [614, 700, "in", .56], [700, 765, "in", .62], [765, 850, "in", .68], [850, 943, "in", .74], [943, 1026, "in", .8], [1026, 1107, "in", .86], [1107, 1230, "draw", 1.02], [1230, 1844, "wipe", 1.24]]],
  ["pat-row2", 59.52, 446.5, 1829.59, 96.64, 1913, 101, [[0, 379, "wipe", 1.62], [379, 953, "wipe", 1.74], [953, 1454, "wipe", 1.86], [1454, 1913, "wipe", 1.98]]]
];
const PBOT = [["pat-flower", 89.63, 694.69, 344.94, 315.56, 345, 316, 2.06], ["pat-fruit", 510.43, 716.91, 234.44, 315.85, 234, 315, 2.2], ["pat-branch", 812.44, 673.81, 231.27, 358.7, 231, 358, 2.34]];
let seed2 = 11;
const rnd2 = () => (seed2 = (seed2 * 9301 + 49297) % 233280) / 233280;
const pwin = ([f, x, y, w, h, pw, ph, wins]) => wins.map(([a, b, kind, d]) => {
  const sx = w / pw;
  return `<div class="pt-w pt-${kind}" style="left:${pc(x + a * sx, PW)};top:${pc(y, PH)};width:${pc((b - a) * sx, PW)};height:${pc(h, PH)};--d:${d}s"><img src="${m(f)}" alt="" width="${pw}" height="${ph}" loading="lazy" decoding="async" style="left:${f3(-a / (b - a) * 100)}%;width:${f3(pw / (b - a) * 100)}%">${kind === "wipe" ? '<i class="pt-cv"></i>' : ""}</div>`;
}).join("");
const pbot = ([f, x, y, w, h, pw, ph, d]) => `<div class="pt-b" style="left:${pc(x, PW)};top:${pc(y, PH)};width:${pc(w, PW)};aspect-ratio:${pw}/${ph};--d:${d}s"><div class="pt-bf" style="--gd:${(6.4 + rnd2() * 2.6).toFixed(2)}s;--gl:-${(rnd2() * 6).toFixed(2)}s;--gx:${((rnd2() - .5) * 3).toFixed(1)}px;--gy:-${(3 + rnd2() * 3).toFixed(1)}px;--gr:${((rnd2() - .5) * 1.2).toFixed(2)}deg">${pic(f, pw, ph)}</div></div>`;
export const PATTERN_FIG = `<figure class="pt-fig" style="--r:1.791">
  <div class="frame pt" role="img" aria-label="The A of Artisan turning into a chevron pattern, with botanical drawings"><div class="pt-st">${PROWS.map(pwin).join("")}${PBOT.map(pbot).join("")}</div></div>
  <figcaption>From letter to pattern, with the botanical drawings that go with it</figcaption>
</figure>`;

// ---- the tape (r489): the cream roll of slide 11 (its own mask), placed as in the page's picture (Drive, 846 x 1328;
// work/motion4/fit_tape.py). The layer keeps 240 px of the real strip above the frame, so the roll can be lowered and
// swing from the strip's top (where it would be held) without the strip's cut end ever showing. Below the fold it is
// lowered into place and swings to rest, three dying swings like a strip of tape about 40 cm long; then, while on
// screen, a slow sway of a third of a degree. The polo beside it is the row's still picture, as before.
export const TAPE_ROW = `<div class="stack">
<div class="row">
<figure class="full-sm tp-fig" style="--r:0.637">
  <div class="frame tp" role="img" aria-label="A roll of cream packing tape printed with the wordmark and the chevron pattern"><div class="tp-st"><div class="tp-o" style="left:${pc(122, 846)};top:${pc(-240.99, 1328)};width:${pc(585.91, 846)};aspect-ratio:459/1120"><div class="tp-s">${pic("tape-roll", 459, 1120)}</div></div></div></div>
</figure>
<figure class="full-sm" style="--r:1.018">
  <div class="frame"><img src="${m("polo")}" alt="Olive polo shirt with the Artisan mark" width="1150" height="1130" loading="lazy" decoding="async"></div>
</figure>
</div>
<figcaption>Packing tape and a polo shirt, both carrying the chevron</figcaption>
</div>`;

export const MOTION_CSS = `/* r487 + r489: the flat lay, the logo zoom, the pattern, the floating gear, the tape */
/* r489: the flat lay, five layers over a white plate. The stage keeps the picture's own proportions (a box drawn on the
   frame itself would be squeezed by its border) and the frame clips it. */
.kt-frame{max-height:none!important;background:#fff}
.kt-st{position:absolute;left:0;top:50%;width:100%;aspect-ratio:1818/897;transform:translateY(-50%)}
.kt-o{position:absolute;transform-origin:var(--ko)}
.kt-f,.kt-st picture{display:block;width:100%;height:100%}
.kt-f{transform-origin:var(--ko)}
.kt-frame .kt-st img{display:block;width:100%;height:100%;object-fit:fill}
.kt-pre .kt-o{opacity:0;transform:var(--k0);transition:none;will-change:transform,opacity}
.kt-pre .kt-scoop,.kt-pre .kt-kettle{opacity:1} /* (they wait beyond the frame's edge: hidden by it, not by a fade) */
.kt-pre:not(.kt-js) .kt-o{animation:kt-show .01s 6s both} /* (a safety net: if the page's script never runs, the flat lay still shows) */
@keyframes kt-show{to{opacity:1;transform:none}}
.kt-go .kt-o{will-change:transform,opacity;transition:transform .9s cubic-bezier(.16,.84,.3,1) var(--kd),opacity .55s cubic-bezier(.33,0,.2,1) var(--kd)}
.kt-go .kt-kettle{transition:transform .85s cubic-bezier(.16,.84,.3,1) var(--kd)}
.kt-go .kt-f{will-change:transform;animation:kt-float var(--fp) ease-in-out var(--fs) infinite alternate both;animation-play-state:paused}
.kt-go.kt-run .kt-f{animation-play-state:running}
@keyframes kt-float{to{transform:translate3d(var(--fx),var(--fy),0) rotate(var(--fr)) scale(var(--fz))}}
/* r489: the pattern. Windows onto the two rows; the wipes are white covers sliding off (the frame is white) */
.pt{background:#fff}
.pt-st{position:absolute;left:0;top:50%;width:100%;aspect-ratio:2000/1117;transform:translateY(-50%)}
.pt-w{position:absolute;overflow:hidden}
.pt .pt-w img{position:absolute;top:0;height:100%;max-width:none;object-fit:fill}
.pt-cv{position:absolute;inset:-2px;background:#fff;transform:translate3d(102%,0,0)}
.pt-b{position:absolute}
.pt-bf{width:100%;height:100%;animation:gf-drift var(--gd) ease-in-out var(--gl) infinite alternate;animation-play-state:paused}
.pt.pt-run .pt-bf{animation-play-state:running}
.pt-b picture,.tp-s picture{display:block;width:100%;height:100%}
.pt .pt-b img{display:block;width:100%;height:100%;object-fit:fill}
.pt-pre .pt-in,.pt-pre .pt-b{opacity:0}
.pt-pre .pt-in{transform:translate3d(-1vw,0,0)}
.pt-pre .pt-draw img{transform:translate3d(-101%,0,0)}
.pt-pre .pt-cv{transform:none}
.pt-pre .pt-b{transform:translate3d(0,6%,0)}
.pt-go .pt-in{transition:opacity .55s ease-out var(--d),transform .7s cubic-bezier(.16,.84,.3,1) var(--d)}
.pt-go .pt-b{transition:opacity .8s ease-out var(--d),transform .9s cubic-bezier(.16,.84,.3,1) var(--d)}
.pt-go .pt-draw img{transition:transform .38s cubic-bezier(.3,.6,.25,1) var(--d)}
.pt-go .pt-cv{transition:transform .62s cubic-bezier(.55,0,.25,1) var(--d)}
/* r489: the tape. It hangs from the strip's top (above the frame), so it swings about that point */
.tp{background:#fff}
.tp-st{position:absolute;left:0;top:50%;width:100%;aspect-ratio:846/1328;transform:translateY(-50%)}
.tp-o{position:absolute}
.tp-s{width:100%;height:100%;transform-origin:49.7% 0;animation:tp-idle 7.2s ease-in-out -2.4s infinite alternate;animation-play-state:paused}
.tp.tp-run .tp-s{animation-play-state:running}
.tp .tp-s img{display:block;width:100%;height:100%;object-fit:fill}
.tp-pre .tp-o{transform:translate3d(0,-8.4%,0)}
.tp-pre .tp-s{animation:none;transform:rotate(-1.6deg)}
.tp-go .tp-o{transition:transform 1.15s cubic-bezier(.2,.75,.25,1)}
.tp-go .tp-s{animation:tp-settle 2.7s ease-in-out both,tp-idle 7.2s ease-in-out 2.7s infinite alternate both;animation-play-state:paused}
.tp-go.tp-run .tp-s{animation-play-state:running}
@keyframes tp-idle{from{transform:rotate(-.35deg)}to{transform:rotate(.35deg)}}
@keyframes tp-settle{0%{transform:rotate(-1.6deg)}27%{transform:rotate(1.05deg)}52%{transform:rotate(-.6deg)}76%{transform:rotate(.28deg)}100%{transform:rotate(-.35deg)}}
.lz{aspect-ratio:var(--lz-ar)!important;max-height:none!important;background:#fff;${LZ_DESK}}
.lz img.lz-word{position:absolute;left:var(--lz-wx);top:var(--lz-wy);width:var(--lz-ww);height:auto;object-fit:fill}
.lz-lens{position:absolute;left:var(--lz-lx);top:var(--lz-ly);width:var(--lz-d);aspect-ratio:1;border-radius:50%;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(13,12,9,.28);transform:none;transform-origin:50% 50%}
.lz-lens img{position:absolute;left:-1.5%;top:-1.5%;width:103%;height:103%;max-width:none;object-fit:fill} /* (a touch larger: the source circle has a rough edge) */
.lz-ring{position:absolute;left:var(--lz-rx);top:var(--lz-ry);width:var(--lz-rd);aspect-ratio:1;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(13,12,9,.5);opacity:0;transform:translate(-50%,-50%);pointer-events:none}
/* r487b: the lens never travels over the letters: a ring marks the T, then the lens opens where it rests and the detail grows inside it */
.lz-pre .lz-lens{transform:scale(.16);opacity:0;transition:none}
.lz-pre .lz-lens img{transform:scale(.55);transition:none}
.lz-go .lz-lens{transition:transform .9s cubic-bezier(.65,0,.2,1),opacity .3s ease .12s}
.lz-go .lz-lens img{transition:transform .9s cubic-bezier(.65,0,.2,1)}
.lz-go .lz-ring{animation:lz-ring .9s ease-out both}
@keyframes lz-ring{0%{opacity:0;transform:translate(-50%,-50%) scale(.7)}22%{opacity:1;transform:translate(-50%,-50%) scale(1)}55%,100%{opacity:0;transform:translate(-50%,-50%) scale(1.5)}}
.gf{aspect-ratio:auto!important;max-height:none!important;background:#fff;padding:clamp(28px,5vw,72px) clamp(12px,3vw,48px);display:grid;gap:clamp(28px,4vw,64px)}
.gf-row{display:flex;justify-content:center;align-items:flex-end;gap:4cqw;container-type:inline-size}
.gf-o{position:relative;flex:none;width:min(calc(var(--wn) * 1px),calc(var(--wn) * 100cqw / 900));aspect-ratio:var(--ar)} /* (a row is drawn for 900 px and scales down with its box, never up) */
.gf img.gf-p{position:absolute;height:auto;object-fit:fill;animation:gf-drift var(--gd) ease-in-out var(--gl) infinite alternate;animation-play-state:paused}
.gf.gf-run img.gf-p{animation-play-state:running}
@property --gk{syntax:"<number>";inherits:true;initial-value:1}
@keyframes gf-drift{from{transform:translate3d(0,0,0) rotate(0deg)}to{transform:translate3d(calc(var(--gx) * var(--gk)),calc(var(--gy) * var(--gk)),0) rotate(calc(var(--gr) * var(--gk)))}}
/* r488: the products that come apart. Closed: every part shifted along the axis to its seat (translate), the drift
   faded to nothing (--gk); apart: the deck's exploded arrangement, the drift back. Transform only. */
button.gf-asm{display:block;margin:0;padding:0;border:0;background:none;font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;border-radius:12px}
.gf-asm{--gk:1;transition:--gk .8s ease var(--gs,0s)}
.gf-asm img.gf-p{translate:0 0;transition:translate .8s cubic-bezier(.16,.84,.3,1) var(--gs,0s),opacity .5s ease var(--gs,0s)}
.gf-asm.gf-closed{--gk:0}
.gf-asm.gf-closed img.gf-p{translate:0 var(--cy);opacity:var(--co,1)}
.gf-asm.gf-quick,.gf-asm.gf-quick img.gf-p{transition-duration:.55s;transition-delay:0s}
.gf-asm.gf-quick.gf-closed,.gf-asm.gf-quick.gf-closed img.gf-p{transition-duration:.35s}
@media (max-width:640px){.lz{${LZ_PHONE}}.gf-row{flex-wrap:wrap;gap:22px 18px}.gf-o{width:calc(var(--wn) * .56px)}}
@media (prefers-reduced-motion:reduce){.gf img.gf-p{animation:none}.gf-asm,.gf-asm img.gf-p{transition:none!important}.lz-go .lz-lens,.lz-go .lz-lens img{transition:none}.lz-go .lz-ring{animation:none}.kt-f,.pt-bf,.tp-s{animation:none!important}.kt-o,.pt-w,.pt-w img,.pt-cv,.pt-b,.tp-o{transition:none!important}}`;

export const MOTION_JS = `// r487 + r489: the flat lay, the logo zoom, the pattern, the floating gear, the tape (transform and opacity only; the still page is the fallback)
(function(){
  var d=document,still=matchMedia('(prefers-reduced-motion: reduce)').matches,IO='IntersectionObserver' in window;
  function real(i){return i&&i.complete&&i.naturalWidth>40&&!/^data:/.test(i.currentSrc||i.src)}
  function ready(imgs,cb){var n=0;function chk(){if(imgs.every(real)){if(n++)return;Promise.all(imgs.map(function(i){return i.decode?i.decode().catch(function(){}):0})).then(cb)}}imgs.forEach(function(i){i.addEventListener('load',chk)});chk()}
  // r489: a class while a block is on screen and the tab is visible (what floats or sways runs only then)
  function seen(els,cls){if(!IO)return;var on=new Set();function sync(){els.forEach(function(g){g.classList.toggle(cls,on.has(g)&&!d.hidden)})}var o=new IntersectionObserver(function(es){es.forEach(function(e){e.isIntersecting?on.add(e.target):on.delete(e.target)});sync()},{rootMargin:'80px 0px'});els.forEach(function(g){o.observe(g)});d.addEventListener('visibilitychange',sync)}
  // r489: a block that starts below the fold is set to its start (pre) and plays once (go) when enough of it is in view
  // and its pictures have loaded; pictures that never come: it simply shows its still state
  function once(els,pre,goc,th){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;io.unobserve(e.target);var t=e.target,done=0;function play(){if(done++)return;requestAnimationFrame(function(){t.classList.add(goc);t.classList.remove(pre)})}ready([].slice.call(t.querySelectorAll('img')),play);setTimeout(function(){if(!done){done=1;t.classList.remove(pre)}},4000)})},{threshold:th});els.forEach(function(t){if(t.getBoundingClientRect().top>innerHeight*.6){t.classList.add(pre);io.observe(t)}})}
  // r489: the flat lay. The inline script in the hero has already hidden its five objects (kt-pre: nothing in its place
  // before it arrives, the plate white). Once all five have loaded and a third of the hero is in view (never before
  // 700 ms, the frame's own reveal) they arrive one by one, the kettle last, then float
  var fr=d.querySelector('.kt-frame.kt-pre');
  if(fr){
    fr.classList.add('kt-js'); // (the script runs: the CSS safety net stands down)
    var kims=[].slice.call(fr.querySelectorAll('img')),kgone=0;
    function kvis(el){var r=el.getBoundingClientRect();return r.height?Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(r.top,0))/r.height:0}
    function kgo(){if(kgone++)return;requestAnimationFrame(function(){fr.classList.add('kt-go');fr.classList.remove('kt-pre')})}
    if(still){fr.classList.remove('kt-pre')}else{
      var kslow=setTimeout(function(){if(!kgone){kgone=1;fr.classList.remove('kt-pre')}},6000); // pictures that never come: each simply appears in its place when it does
      ready(kims,function(){clearTimeout(kslow); // (loaded: it waits for the hero to come into view, however long that takes)
        if(kvis(fr)>.3||!IO){setTimeout(kgo,Math.max(0,700-performance.now()));return}
        var o=new IntersectionObserver(function(es){if(es[0].isIntersecting){o.disconnect();kgo()}},{threshold:.3});o.observe(fr);
      });
      seen([fr],'kt-run');
    }
  }
  // r489: the pattern (the A becomes the chevron, the patterns print, the botanicals settle and drift) and the tape
  // (lowered, swinging to rest, then a slow sway)
  var pts=[].slice.call(d.querySelectorAll('.pt')),tps=[].slice.call(d.querySelectorAll('.tp'));
  if(!still&&IO){
    if(pts.length){once(pts,'pt-pre','pt-go',.5);seen(pts,'pt-run')}
    if(tps.length){once(tps,'tp-pre','tp-go',.45);seen(tps,'tp-run')}
  }
  // the logo: a block that starts below the fold is set to the start of its zoom and plays it once when it comes in
  var lz=[].slice.call(d.querySelectorAll('.lz'));
  if(lz.length&&!still&&'IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;io.unobserve(e.target);var t=e.target;requestAnimationFrame(function(){t.classList.add('lz-go');t.classList.remove('lz-pre')})})},{threshold:.55});
    lz.forEach(function(t){if(t.getBoundingClientRect().top>innerHeight*.6){t.classList.add('lz-pre');io.observe(t)}});
  }
  // the gear drifts only while it is on screen and the tab is visible
  var gf=[].slice.call(d.querySelectorAll('.gf')),on=new Set();
  if(gf.length&&!still&&'IntersectionObserver' in window){
    function sync(){gf.forEach(function(g){g.classList.toggle('gf-run',on.has(g)&&!d.hidden)})}
    var go=new IntersectionObserver(function(es){es.forEach(function(e){e.isIntersecting?on.add(e.target):on.delete(e.target)});sync()},{rootMargin:'80px 0px'});
    gf.forEach(function(g){go.observe(g)});d.addEventListener('visibilitychange',sync);
  }
  // r488: the taken-apart products start closed (only those still below the fold, so nothing already seen changes) and
  // come apart one after another, 150 ms apart, once 60% of each is in view; hover, tap or keyboard focus closes one
  var asm=[].slice.call(d.querySelectorAll('.gf-asm'));
  function setC(b,c,quick){b.classList.toggle('gf-quick',!!quick);b.classList.toggle('gf-closed',c);b.setAttribute('aria-pressed',c?'true':'false')}
  if(asm.length&&!still&&'IntersectionObserver' in window){
    var next=0;
    var ao=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;ao.unobserve(e.target);var b=e.target,now=performance.now(),at=Math.max(now,next);next=at+150;
      setTimeout(function(){if(!b._held)setC(b,false)},at-now)})},{threshold:.6});
    asm.forEach(function(b){if(b.getBoundingClientRect().top>innerHeight*.9){b.classList.add('gf-closed');b.setAttribute('aria-pressed','true');ao.observe(b)}});
  }
  asm.forEach(function(b){
    var lastType='';
    b.addEventListener('pointerdown',function(e){lastType=e.pointerType});
    b.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'){b._held=1;setC(b,true,1)}});
    b.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'){b._held=0;setC(b,false,1)}});
    b.addEventListener('click',function(e){if(e.detail===0||lastType==='touch'||lastType==='pen'){var c=!b.classList.contains('gf-closed');b._held=c;setC(b,c,1)}});
    b.addEventListener('focus',function(){if(b.matches(':focus-visible')){b._held=1;setC(b,true,1)}});
    b.addEventListener('blur',function(){if(b._held&&!b.matches(':hover')){b._held=0;setC(b,false,1)}});
  });
})();`;
