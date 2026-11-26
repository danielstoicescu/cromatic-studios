// r487 (Daniel, 26 Nov: "încercăm niște animații cu zoom-ul pe logo, floating objects, acolo unde avem genul de obiecte
// deconstruite, și mai mari, dacă au cât de cât rezoluție. kettle-ul să apară după ce se încarcă prima poză, din lateral,
// dreapta, cu un slide movement"). Three pieces of motion for the Artisan Coffee Gear page, all transform-only:
//  - KETTLE_HERO: the flat lay (slide 21) as the fallback picture; over it, once both have decoded, the same flat lay without
//    the kettle (hero-plate) and the kettle on its own layer with its soft shadow (hero-kettle). Both layers come from the
//    deck's own picture, whose mask already separates every object from the ground (refs/artisan-2026-11/work/motion).
//  - LOGO_ZOOM: the wordmark (Drive) and a lens that grows out of its T into the close-up of the angled cut (slide 6).
//  - GEAR_FLOAT: the ten objects of slide 9 as their own cut-outs (the deck's masks, plus the white ground knocked out);
//    the ones shown taken apart are split into their parts, and every part drifts on its own slow phase.
// Without the script, or with reduced motion, every block shows its final, still state.
const m = (p) => "m:artisan-coffee-gear/" + p;
const f3 = (n) => +n.toFixed(3);

// ---- the hero: the kettle slides in from the right
const K = { x: 1070, y: 26, w: 697, h: 777, W: 1818, H: 897 }; // the kettle's box in the flat lay (kettle-rect.json)
// r487b: decided before the first paint (an inline script right after the layers, like html.js): with scripting and
// motion on, the hero's own picture becomes the flat lay WITHOUT the kettle (the plate's files and placeholder copied
// onto it, the plate layer dropped) and the kettle waits off the frame, so it is never seen before it arrives. With
// reduced motion or no script the full flat lay stays.
const KT_SWAP = "(function(){try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;var f=document.currentScript.parentNode,bi=f.querySelector(':scope>picture>img,:scope>img'),pi=f.querySelector('.kt-plate');if(!bi||!pi)return;" +
  "var bs=bi.parentNode.tagName==='PICTURE'?bi.parentNode.querySelectorAll('source'):[],ps=pi.parentNode.tagName==='PICTURE'?pi.parentNode.querySelectorAll('source'):[];" +
  "for(var i=0;i<bs.length;i++){var p=ps[i];if(!p){bs[i].remove();continue}['data-lz-srcset','srcset'].forEach(function(a){if(p.hasAttribute(a))bs[i].setAttribute(a,p.getAttribute(a));else bs[i].removeAttribute(a)})}" +
  "['data-lz-src','data-lz-srcset','srcset','src'].forEach(function(a){if(pi.hasAttribute(a))bi.setAttribute(a,pi.getAttribute(a));else if(a!=='src')bi.removeAttribute(a)});" +
  "(pi.parentNode.tagName==='PICTURE'?pi.parentNode:pi).remove();f.classList.add('kt-sw','kt-pre','kt-on')}catch(e){}})()";
export const KETTLE_HERO = `<figure class="kt-fig" style="--r:${f3(K.W / K.H)}">
  <div class="frame kt-frame"><img src="${m("flatlay")}" alt="A green beans pack, an invitation, an envelope, a copper kettle and a scoop, all in Artisan’s olive" width="${K.W}" height="${K.H}" fetchpriority="high" decoding="async"><div class="kt" aria-hidden="true"><img class="kt-plate" src="${m("hero-plate")}" alt="" width="${K.W}" height="${K.H}" loading="lazy" decoding="async"><img class="kt-kettle" data-full src="${m("hero-kettle")}" alt="" width="${K.w}" height="${K.h}" loading="lazy" decoding="async" style="left:${f3(K.x / K.W * 100)}%;top:${f3(K.y / K.H * 100)}%;width:${f3(K.w / K.W * 100)}%;--off:${f3((K.W - K.x) / K.w * 100 + 22)}%"></div><script>${KT_SWAP}</script></div>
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

export const MOTION_CSS = `/* r487: the kettle, the logo zoom and the floating gear */
.kt-frame{max-height:none!important;background:#fff}
.kt-frame img{scale:1!important;translate:none!important;animation:none!important;filter:none!important}
.kt{position:absolute;inset:0;opacity:0;pointer-events:none}
.kt-on .kt{opacity:1}
.kt img{position:absolute}
.kt .kt-plate{inset:0;width:100%;height:100%}
.kt .kt-kettle{height:auto;transform:translate3d(0,0,0);will-change:transform}
.kt-pre .kt-kettle{transform:translate3d(var(--off),2%,0) rotate(7deg);transition:none}
.kt-go .kt-kettle{transition:transform .85s cubic-bezier(.16,.84,.3,1)}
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
@media (prefers-reduced-motion:reduce){.gf img.gf-p{animation:none}.gf-asm,.gf-asm img.gf-p{transition:none!important}.kt-go .kt-kettle,.lz-go .lz-lens,.lz-go .lz-lens img{transition:none}.lz-go .lz-ring{animation:none}}`;

export const MOTION_JS = `// r487: the kettle, the logo zoom and the floating gear (transform only; the still page is the fallback)
(function(){
  var d=document,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function real(i){return i&&i.complete&&i.naturalWidth>40&&!/^data:/.test(i.currentSrc||i.src)}
  function ready(imgs,cb){var n=0;function chk(){if(imgs.every(real)){if(n++)return;Promise.all(imgs.map(function(i){return i.decode?i.decode().catch(function(){}):0})).then(cb)}}imgs.forEach(function(i){i.addEventListener('load',chk)});chk()}
  // the kettle (r487b): the swap script in the hero has already made the first picture the flat lay without the kettle and
  // parked the kettle off the frame (kt-sw); it slides in once both have loaded and a third of the hero is in view
  var fr=d.querySelector('.kt-frame.kt-sw');
  if(fr){
    var base=fr.querySelector(':scope>img,:scope>picture>img'),kt=fr.querySelector('.kt-kettle'),gone=0;
    function vis(el){var r=el.getBoundingClientRect();return r.height?Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(r.top,0))/r.height:0}
    function go(){if(gone++)return;requestAnimationFrame(function(){fr.classList.add('kt-go');fr.classList.remove('kt-pre')})}
    if(still){fr.classList.remove('kt-pre')}else{
      setTimeout(function(){if(!gone){gone=1;fr.classList.remove('kt-pre')}},8000); // a kettle that never loads: it simply sits there when it does
      ready([base,kt],function(){
        if(vis(base)>.3||!('IntersectionObserver' in window)){setTimeout(go,Math.max(0,700-performance.now()));return}
        var o=new IntersectionObserver(function(es){if(es[0].isIntersecting){o.disconnect();go()}},{threshold:.3});o.observe(base);
      });
    }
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
