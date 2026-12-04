// hero-gl (round 4, Luca): build-time pieces of the WebGL fold, kept out of site/render.mjs so the merge with
// Ilinca's round 3 stays small.
//
// HK_GL_PRE: before the first paint, inside the section. Where WebGL2 exists (and ?gl=0 is not asked for, and the
// device is not one of the weakest; Safari may report a low core count on any iPhone, so Apple's browsers are not judged
// by it), the section takes .hk-gl: the cards' own pictures stay invisible and the canvas
// will draw them (site/hero-gl.css, site/hero-gl.js). If the script never arrives, the pictures come back once the page
// has loaded (the DOM fold, the same composition), or 3 s after the fold was parsed if it is still on its way. Then
// (Tudor's QA 2, N4) the still cards are nudged clear of the words as the moving fold keeps them (the same clear() as
// site/hero-cards.js, here in short, written as --nx/--ny), and .hk-gll tells a script that lands later that it may
// still take over with the drawn fold.
export const HK_GL_PRE = `<script>${/* hero-gl: the drawn fold, decided before the first paint */ ""}(function(){try{var s=document.currentScript.parentNode,n=navigator;if(!window.WebGL2RenderingContext||/[?&]gl=0(&|$)/.test(location.search)||n.deviceMemory<=1||(n.hardwareConcurrency<=2&&!/Apple/.test(n.vendor)))return;s.classList.add("hk-gl");var f=function(){if(s.hk)return;var B=[],sr=s.getBoundingClientRect(),k=getComputedStyle(s.querySelector(".hk-back")),P=parseFloat(k.perspective)||1200,o=k.perspectiveOrigin.split(" "),ox=parseFloat(o[0]),oy=parseFloat(o[1]),m=matchMedia("(max-width: 700px)").matches;[].forEach.call(s.querySelectorAll(".hk-a,.hk-b,.hk-o,.hk-cta>*"),function(e){var r=e.getBoundingClientRect();if(r.width&&r.height)B.push([r.left-sr.left-22,r.top-sr.top-22,r.right-sr.left+22,r.bottom-sr.top+22])});[].forEach.call(s.querySelectorAll(".hk-c"),function(e){var w=e.offsetWidth;if(!w)return;var h=e.offsetHeight,z=parseFloat(getComputedStyle(e).getPropertyValue(m?"--mz":"--pz"))||0,d=P/Math.max(80,P-z),x=ox+(e.offsetLeft+w/2-ox)*d,y=oy+(e.offsetTop+h/2-oy)*d,hw=w*d/2,hh=h*d/2,dx=0,dy=0;for(var i=0,v=1;i<6&&v;i++){v=0;B.forEach(function(b){var cx=x+dx,cy=y+dy,px=Math.min(cx+hw-b[0],b[2]-cx+hw),py=Math.min(cy+hh-b[1],b[3]-cy+hh);if(px<=0||py<=0)return;if(py<px)dy+=cy<(b[1]+b[3])/2?-py:py;else dx+=cx<(b[0]+b[2])/2?-px:px;v=1})}e.style.setProperty("--nx",(dx/d).toFixed(1)+"px");e.style.setProperty("--ny",(dy/d).toFixed(1)+"px")})};var b=function(){if(s.hkg||!s.classList.contains("hk-gl"))return;s.classList.remove("hk-gl");s.classList.add("hk-gll");f();addEventListener("resize",f)};setTimeout(b,3000);addEventListener("load",function(){setTimeout(b,500)})}catch(e){}})()</script>`;

// glLayout(HK): the composition at rest (motion-spec.md 3b), computed here once and written into the same columns
// render.mjs already uses, so the drawn fold, the DOM fold, a page without script and reduced motion share it.
//   - Desktop: thirteen cards on a golden-angle (Vogel) spiral around a clear centre (the room between "for the brand"
//     and "experiences", where the lens has its hole), sizes from a fixed ladder (round 4 review: the biggest size goes
//     to the place furthest out where it fits, so there are always two or three big cards, a few middling ones and
//     small ones near the hole), the lean from the place (left leans left, right leans right), then relaxed against the
//     title's lines (near cards keep clear of the ink, far ones may pass behind it), the offer, the frame and each other.
//     English and Romanian each get their own composition (desktop()), the card of the same size rank in both. The
//     other seven wait outside the frame on the same spiral, continued, and only fly in for the heart (class hk-w, the
//     last in the tab order).
//   - Phone: six, B6: two near cards bleeding off the left and right edges, four far ones around the clear centre, on
//     golden angles between them.
//   - Projects are dealt to the places so that neighbours differ (colour and lightness), the lead projects nearest.
// Reference frames: the title's boxes measured on the stage at 1440x900 and 390x844 (3 Dec, round 3 type); the stage
// scales them with its own units, and the composition is in % of the stage.
const LAB = { "two-minutes": [24, 11, 12], steam: [55, -55, 45], "oma-coffee": [38, -25, 20], "clinica-sante": [55, 3, 26], "casa-berero": [64, -23, 38], "pain-plaisir": [45, 18, 28], venevo: [17, 2, -2], antila: [56, 24, 18], "slow-coffee-festival": [48, 1, 0], "sip-coffee-wine": [39, 0, -3], "techventures-bank": [61, 1, -8], "the-aesthetic-court": [8, 16, -1], bepco: [26, -16, 17], "arca-resort": [50, 8, 20], patiline: [87, 10, 6], "routine-paris": [58, 3, 0], kompus: [41, 0, 2], assetto: [5, -6, 7], "infinity-capital": [41, 0, -11], "yoshi-izakaya": [33, 9, 17] };
const LEAD = ["steam", "pain-plaisir", "two-minutes", "casa-berero", "arca-resort", "clinica-sante", "routine-paris", "oma-coffee", "yoshi-izakaya", "venevo", "slow-coffee-festival", "sip-coffee-wine", "techventures-bank"];
// Round 5 (Daniel, 4 Dec: "pe mijlocul ecranului ar mai merge încă un card"): the eye, one card in the middle of the
// room between the title's lines, where the lens has its hole. A real lens is sharpest on its axis, so the card there
// is drawn sharp (site/hero-gl.js keeps the hole and the ring off it) and the others are thrown out from around it.
// Yoshi Izakaya: the newest full case (menu, content, photography), warm and alive, a different light from its
// neighbours, and its people read at the small size the middle allows. Unchain is out of the fold (Daniel, round 5);
// ARCA's sunset takes its place on the spiral.
// Round 6 (Daniel, 4 Dec: "aș prefera mai degrabă să fie în centru Antila, dar cu alt preview"): Antila is the eye, with
// its own picture for the middle (the Moldavian sausages in their tray, the coral label and its character; warm, and it
// reads at 190 px: site/onboarding/media/covers/antila-hero.webp, render.mjs HK_IMG). Yoshi goes back into the field.
export const EYE = "antila";
const FRAMES = {
  d: { W: 1440, H: 900, vis: 827, P: 1200, w0: 216, ar: 3 / 4, eyeW: 190, C: [720, 386], R: 281, A: 99, rx: 0.41, ry: 0.42, N: 13, nearZ: -400, target: 0.24, ladder: [290, 255, 225, 200, 180, 165, 155, 146, 138, 130, 124, 118, 112], tuck: 0, tuckK: 0.08, farK: 0.3, farInk: 0.06, holeNear: 1.4, roScale: 0.9,
    // farInk (round 6): a far card under an ink line by 6% at most (it was 40%, but the page nudges every resting card off
    // the ink lines, Tudor's QA: the nudge sent some of them up under the header)
    // round 6 (Daniel: the eye "prea singur", "să mai apropiem lucrurile de el"): the spiral starts closer (rIn) and the
    // cards keep a gap from the eye's own box (eyeGap near, eyeGapF far) instead of a wide disc around the centre
    rIn: 118, eyeGap: 30, eyeGapF: 22,
    // English and Romanian (the Romanian title is shaped differently: "Suntem aici pentru" wide, "experiențele" higher,
    // "de brand" bottom right): near cards keep clear of both, far cards may pass behind the Romanian lines too
    boxes: { a: [40, 45, 559, 106], b: [721, 151, 679, 106], k: [40, 480, 1285, 236], o: [40, 739, 532, 56], c: [937, 748, 463, 48],
      ra: [40, 45, 793, 86], rb: [1023, 631, 377, 86], rk: [40, 392, 1186, 213] } },
  m: { W: 390, H: 844, vis: 779, P: 820, w0: 156, ar: 3 / 4, C: [195, 304], R: 122, A: 43 },
};
let rs = 7;
const rnd = () => { rs = (rs * 16807) % 2147483647; return (rs - 1) / 2147483646; };
const GA = 137.508 * Math.PI / 180;
const ov = (a, b) => Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));
const grow = (b, g) => [b[0] - g, b[1] - g, b[2] + 2 * g, b[3] + 2 * g];

// Round 4 review (Ilinca): one composition per language. The two titles are shaped differently ("We're here / for the
// brand / experiences" against "Suntem aici pentru / experiențele / de brand"), so clearing both at once left room for
// only two near cards and a light right side. Now English is solved on its own title; Romanian keeps every card's depth
// (so its size, its stage and its order) and is re-placed around its own title, starting from the English places
// (--xr/--yr/--rr, read by the stylesheet on html[lang="ro"]). Near cards may tuck a little under the ink lines (they are
// drawn under the type, which blends over them), never under the offer or the buttons. Depth is spread wider (a few big
// cards at the edges, small ones near the hole), so the field has a size hierarchy instead of thirteen thumbnails.
// (round 6) kb: the key word's letters without the empty top and bottom of its line ("experiences" has no ascender, only
// the dot of the i, and one descender): 29% to 86% of the line box. A far card is judged against the letters (kb), a near
// one against the whole line (k). "experiențele" has ascenders (ț, l) and the comma: its letters take the whole line.
const body = (k) => [k[0], k[1] + 0.29 * k[3], k[2], 0.57 * k[3]];
const LANG_BOXES = (B, ro) => ro ? { a: B.ra, b: B.rb, k: B.rk, kb: B.rk, o: B.o, c: B.c } : { a: B.a, b: B.b, k: B.k, kb: body(B.k), o: B.o, c: B.c };
function centreOf(F, B) {
  // the middle of the room between the ink lines above the key word and the key word itself (Romanian: "de brand" is
  // under the key, so only the lead-in counts)
  const above = [B.a, B.b].filter((b) => b[1] < B.k[1]), top = Math.max(...above.map((b) => b[1] + b[3]));
  return [F.W / 2, (top + B.k[1] + 0.15 * B.k[3]) / 2];
}
function desktop(ro = false, base = null) {
  const F = FRAMES.d, B = LANG_BOXES(F.boxes, ro), [cx, cy] = centreOf(F, B), RX = F.rx * F.W, RY = F.ry * F.H, rin = F.R - F.A;
    const sizeOf = (z) => F.w0 * F.P / (F.P - z);
  const near = (z) => z > F.nearZ;
  // how much of a card may sit under each box: near cards a little under the ink lines, far ones more; nobody under the
  // offer or the buttons
  // round 6 (Daniel: the cards under "experiences" "sunt greu de accesat, nu se văd"): a far card may sit under the key
  // word only by a corner (farK of its area, the box grown 10 px), so each is mostly seen and its middle can be clicked
  const allow = (key, z) => key === "o" || key === "c" ? 0 : key === "k" ? (near(z) ? F.tuckK : 1) : key === "kb" ? (near(z) ? 1 : F.farK) : (near(z) ? F.tuck : F.farInk);
  // where the key word sits right on the offer (English: 23 px between them at 1440x900), nobody rests in that slit under
  // the word: those cards were the ones "prin spate"; they rise toward the middle instead (Romanian has room there)
  const slit = B.o[1] - (B.k[1] + B.k[3]) < 60;
  // the gap between a card's box and the eye's box (0 inside)
  const eyeGapOf = (s, e) => Math.max(Math.abs(s.x - e.x) - (s.w + e.w) / 2, Math.abs(s.y - e.y) - (s.h + e.h) / 2);
  const run = (a0, sd) => {
    rs = 1000 + sd * 7919 + a0;
    const S = [];
    for (let i = 0; i < F.N; i++) {
      const th = a0 * Math.PI / 180 + i * GA, rho = Math.sqrt((i + 0.5) / F.N), h = rnd() * 2 - 1, j = (rnd() * 2 - 1) * 90;
      const ex = Math.hypot(RX * Math.cos(th), RY * Math.sin(th)), r = F.rIn + (ex * (1 + 0.12 * h) - F.rIn) * rho;
      const b0 = base && base[i];
      S.push(b0 ? { ...b0, x: b0.x, y: b0.y } : { i, th, x: cx + Math.cos(th) * r, y: cy + Math.sin(th) * r, j, lean: (rnd() * 2 - 1) * 2.5 });
    }
    // the eye (round 5): fixed in the middle of the room, a middling card at the depth that gives it eyeW on the stage;
    // the spiral relaxes around it as around any neighbour
    const eyeZ = F.P - F.w0 * F.P / F.eyeW;
    S.push({ i: F.N, eye: true, th: 0, rn: 0, x: cx, y: cy, z: eyeZ, j: 0, lean: -1.2 });
    for (let it = 0; it < 200; it++) {
      for (const s of S) {
        const dx = s.x - cx, dy = s.y - cy, th = Math.atan2(dy, dx), ex = Math.hypot(RX * Math.cos(th), RY * Math.sin(th));
        s.rn = Math.hypot(dx, dy) / ex; s.th = th;
      }
      // sizes from a ladder by distance to the hole (the furthest out the biggest), settled over the first iterations,
      // so the field always has two or three big cards, a few middling ones and small ones near the hole
      if (!base && it < 120 && it % 10 === 0) {
        // the biggest size first, to the place furthest out where it fits (under the tuck allowances, inside the frame's
        // bleed); then the next size, and so on
        const free = new Set(S.filter((s) => !s.eye));
        (ro ? F.ladder.map((v) => Math.round(v * F.roScale)) : F.ladder).forEach((sz) => {
          const z = F.P - F.w0 * F.P / sz, w = sz, hh = sz * F.ar;
          const fit = (s) => { const b = [s.x - w / 2, s.y - hh / 2, w, hh]; let o = 0, ink = 0; for (const [k, b0] of Object.entries(B)) { const f = ov(b, grow(b0, 10)) / (w * hh); if (k === "a" || k === "b") ink += f; else o += Math.max(0, f - allow(k, z)); } o += Math.max(0, ink - allow("a", z)); return o + (s.y - hh / 2 < 18 ? 0.2 : 0) + (s.y + hh / 2 > F.vis ? 0.2 : 0) + (near(z) && s.y > B.k[1] + B.k[3] * 0.5 ? 1 : 0) + (slit && s.y > B.k[1] + B.k[3] * 0.45 ? 1 : 0); }; // no big card down by the offer and the buttons
          let pick = null, pv = 1e9;
          for (const s of free) { const v = fit(s) * 4 - s.rn; if (v < pv) { pv = v; pick = s; } }
          free.delete(pick); pick.z = Math.round(z + pick.j * 0.25);
        });
      }
      for (const s of S) { s.w = sizeOf(s.z); s.h = s.w * F.ar; s.box = [s.x - s.w / 2, s.y - s.h / 2, s.w, s.h]; }
      for (const s of S) {
        if (s.eye) continue;
        let fx = 0, fy = 0;
        const dx = s.x - cx, dy = s.y - cy, d = Math.hypot(dx, dy) || 1, E = S[S.length - 1], gn = near(s.z) ? F.eyeGap : F.eyeGapF, eg = eyeGapOf(s, E);
        if (eg < gn) { fx += dx / d * (gn - eg) * 0.5; fy += dy / d * (gn - eg) * 0.5; }
        // and a gentle pull in toward the eye, so the nearest cards close the ring around it (no moat of paper)
        else if (eg > gn + 6 && s.rn < 0.55) { fx -= dx / d * Math.min(6, (eg - gn - 6) * 0.08); fy -= dy / d * Math.min(6, (eg - gn - 6) * 0.08); }
        for (const [key, b0] of Object.entries(B)) {
          const al = allow(key, s.z);
          if (al >= 1) continue;
          const b = grow(b0, 16), o = ov(s.box, b) / (s.w * s.h);
          if (o <= al) continue;
          const bx = b[0] + b[2] / 2, by = b[1] + b[3] / 2;
          const px = Math.min(s.box[0] + s.w - b[0], b[0] + b[2] - s.box[0]), py = Math.min(s.box[1] + s.h - b[1], b[1] + b[3] - s.box[1]);
          const k2 = 0.35 * (al > 0 ? (o - al) / o : 1);
          // (round 6: where the word sits on the offer, a card under it only ever goes up, toward the middle)
          if (slit && (key === "k" || key === "kb")) fy -= (s.box[1] + s.h - b[1]) * k2;
          else if (py < px) {
            // (round 6: out the shorter way, unless that way leaves the frame: a card above the lead-in has no room there)
            let up = s.y < by;
            if (up && s.box[1] - (s.box[1] + s.h - b[1]) < 18) up = false;
            fy += up ? -(s.box[1] + s.h - b[1]) * k2 : (b[1] + b[3] - s.box[1]) * k2;
          } else fx += (s.x < bx ? -1 : 1) * px * k2;
        }
        if (slit && s.y > B.k[1] + B.k[3] * 0.45) fy -= (s.y - B.k[1] - B.k[3] * 0.45) * 0.3;
        const bleed = near(s.z) ? 0.3 : 0;
        const lo = -s.w * bleed + s.w / 2 + 6, hi = F.W + s.w * bleed - s.w / 2 - 6, tp = s.h / 2 + 26, bt = F.vis - s.h / 2 - 8;
        if (s.x < lo) fx += (lo - s.x) * 0.4; if (s.x > hi) fx += (hi - s.x) * 0.4; if (s.y < tp) fy += (tp - s.y) * 0.4; if (s.y > bt) fy += (bt - s.y) * 0.4;
        for (const t of S) {
          if (t === s) continue;
          const same = near(s.z) === near(t.z), md = (same ? (near(s.z) ? 1.04 : 0.9) : 0.5) * (s.w + t.w) / 2, ex = s.x - t.x, ey = (s.y - t.y) * 1.3, dd = Math.hypot(ex, ey) || 1;
          if (t.eye) continue; // (the eye keeps its own gap, above)
          // round 6: a card behind another keeps its middle out from under it (so the middle takes a click and reads)
          if (t.z > s.z) { const qx = t.w / 2 + 12 - Math.abs(s.x - t.x), qy = t.h / 2 + 12 - Math.abs(s.y - t.y); if (qx > 0 && qy > 0) { if (qx < qy * 1.3) fx += (s.x < t.x ? -1 : 1) * qx * 0.3; else fy += (s.y < t.y ? -1 : 1) * qy * 0.3; } }
          if (dd < md) { fx += ex / dd * (md - dd) * 0.25; fy += ey / dd * (md - dd) * 0.25; }
        }
        s.x += fx; s.y += fy;
      }
    }
    for (const s of S) s.box = [s.x - s.w / 2, s.y - s.h / 2, s.w, s.h];
    // score: what is still broken, and how far the paper share is from the target
    let bad = 0;
    for (const s of S) {
      if (s.eye) { for (const t of S) if (t !== s) { const o = ov(s.box, t.box) / Math.min(s.w * s.h, t.w * t.h); if (o > 0.03) bad += (o - 0.03) * 8; } continue; }
      const dx = s.x - cx, dy = s.y - cy, d = Math.hypot(dx, dy);
      const eg = eyeGapOf(s, S[S.length - 1]), gn = near(s.z) ? F.eyeGap : F.eyeGapF; if (eg < gn - 2) bad += (gn - 2 - eg) / 10;
      for (const [key, b0] of Object.entries(B)) { const o = ov(s.box, grow(b0, 12)) / (s.w * s.h), al = allow(key, s.z); if (o > al) bad += (o - al) * 6; }
      // a near card that only just clears an ink line reads as a kiss (and touches it at other screen sizes, where the
      // frame scales a little unevenly with the header): the solutions with a clear gap win
      if (near(s.z)) for (const key of ["a", "b", "k"]) bad += ov(s.box, grow(B[key], 34)) / (s.w * s.h) * 4;
      if (s.y - s.h / 2 < 18 || s.y + s.h / 2 > F.vis) bad += 1;
      if (slit && s.y > B.k[1] + B.k[3] * 0.45) bad += 1;
      for (const t of S) if (t !== s && t.z > s.z && Math.abs(s.x - t.x) < t.w / 2 + 8 && Math.abs(s.y - t.y) < t.h / 2 + 8) bad += 1.5; // a middle under a nearer card
      for (const t of S) if (t.i > s.i && !t.eye) { const o = ov(s.box, t.box) / Math.min(s.w * s.h, t.w * t.h), lim = near(s.z) && near(t.z) ? 0.03 : 0.1; if (o > lim) bad += (o - lim) * 8; }
    }
    let cov = 0, tot = 0;
    for (let y = 8; y < F.vis; y += 10) for (let x = 0; x < F.W; x += 10) {
      tot++;
      if (!S.some((s) => x > s.box[0] && x < s.box[0] + s.w && y > s.box[1] && y < s.box[1] + s.h)) continue;
      const inT = Object.values(B).some((b) => x > b[0] && x < b[0] + b[2] && y > b[1] && y < b[1] + b[3]);
      cov += inT ? 0.45 : 1;
    }
    cov /= tot;
    const an = S.filter((s) => !s.eye).map((s) => Math.atan2(s.y - cy, s.x - cx)).sort((a, b) => a - b), gaps = an.map((a, i) => (i ? a - an[i - 1] : a + 2 * Math.PI - an[an.length - 1]));
    // balance: the cards' weight (area) centred on the clear centre, left against right, top against bottom; and the
    // big ones shared between the two sides (one big card on each side, not both on one)
    let aw = 0, ax = 0, ay = 0, bigL = 0, bigR = 0;
    for (const s of S) { const a = s.w * s.h; aw += a; ax += a * (s.x - cx); ay += a * (s.y - cy); if (s.w > F.w0 * 1.15) { if (s.x < cx) bigL++; else bigR++; } }
    // round 6: no moat. The four cards nearest the eye sit at about their gap from it (the mean of their gaps, past 16 px
    // more than the gap asked, costs)
    const E = S[S.length - 1], gaps4 = S.filter((s) => !s.eye).map((s) => eyeGapOf(s, E)).sort((p, q) => p - q).slice(0, 4), moat = gaps4.reduce((p, q) => p + q, 0) / 4;
    // round 6: and not a row of cards along the key word (the field stays a spiral): more than four cards touching its
    // line cost
    const onKey = S.filter((s) => !s.eye && ov(s.box, B.k) > 0).length;
    const score = bad + Math.max(0, onKey - 4) * 1.2 + Math.max(0, moat - F.eyeGap - 16) / 12 + Math.abs(cov - F.target) * 30 + Math.max(...gaps) * 0.4 + Math.abs(ax / aw) / F.W * 10 + Math.abs(ay / aw) / F.H * 3 + (Math.min(bigL, bigR) ? 0 : 2) + Math.abs(bigL - bigR) * 0.4;
    return { score, a0, sd, cov, bad, moat, S };
  };
  let best = null;
  if (base) best = run(0, 1);
  else for (let a0 = 0; a0 < 360; a0 += 4) for (let sd = 1; sd <= 3; sd++) { const r = run(a0, sd); if (!best || r.score < best.score) best = { ...r, S: r.S.map((s) => ({ ...s })) }; }
  // the seven that wait: the same spiral, continued, outside the frame, near
  const waits = [];
  for (let i = F.N; i < F.N + 7; i++) {
    const th = best.a0 * Math.PI / 180 + i * GA, z = 120 + 15 * (i - F.N), w = sizeOf(z), h = w * F.ar, c = Math.cos(th), sn = Math.sin(th);
    // where the ray leaves the frame, plus the card's own half size and a margin: never a corner peeking in
    const tx = c > 0 ? (F.W + w / 2 + 40 - cx) / c : c < 0 ? (-w / 2 - 40 - cx) / c : 1e9, ty = sn > 0 ? (F.H + h / 2 + 40 - cy) / sn : sn < 0 ? (-h / 2 - 40 - cy) / sn : 1e9;
    const r = Math.min(tx, ty) + 30;
    waits.push({ th, x: cx + c * r, y: cy + sn * r, z, lean: 0, rn: 1.4 });
  }
  return { best, waits, F, C: [cx, cy], B };
}

function phone() {
  // B6 by hand on the golden angle: the two near cards opposite each other off the edges, the four far ones on golden
  // angles around the clear centre between them
  const F = FRAMES.m, [cx, cy] = F.C, s = (z) => F.w0 * F.P / (F.P - z);
  const zN = 40, zF = -420, ar = F.ar;
  const nearL = { x: 0.11 * F.W, y: cy - 0.125 * F.H, z: zN, lean: -5, near: true }, nearR = { x: 0.89 * F.W, y: cy + 0.115 * F.H, z: zN - 12, lean: 5, near: true };
  const boxes = { a: [16, 25, 233, 44], b: [91, 70, 283, 44], k: [16, 485, 359, 66], o: [16, 573, 358, 78] };
  const bx = (o) => { const w = s(o.z); return [o.x - w / 2, o.y - w * ar / 2, w, w * ar]; };
  let best = null;
  for (let a = 0; a < 360; a += 3) for (const rr of [112, 122, 132, 142, 152]) for (const ey of [1.05, 1.2, 1.35]) {
    const far = [];
    for (let i = 0; i < 4; i++) { const th = (a * Math.PI / 180) + i * GA; far.push({ x: cx + Math.cos(th) * rr * 0.92, y: cy + Math.sin(th) * rr * ey, z: zF + i * 18, lean: (Math.cos(th) < 0 ? -1 : 1) * (3 + i * 0.6), near: false }); }
    const all = [nearL, nearR, ...far];
    let bad = 0, minD = 1e9;
    all.forEach((o, i) => {
      const b = bx(o), area = b[2] * b[3];
      if (!o.near) { if (b[0] < 6 || b[0] + b[2] > F.W - 6) bad += 3; }
      for (const [k, t] of Object.entries(boxes)) { const f = ov(b, grow(t, 10)) / area; const allow = o.near ? 0 : k === "k" ? 0.35 : k === "o" ? 0 : 0.12; if (f > allow) bad += (f - allow) * 8; }
      all.forEach((q, j) => { if (j <= i) return; const f = ov(b, bx(q)) / Math.min(area, bx(q)[2] * bx(q)[3]); if (f > 0.06) bad += (f - 0.06) * 10; minD = Math.min(minD, Math.hypot(o.x - q.x, o.y - q.y)); });
    });
    const sc = bad - minD * 0.01 + Math.abs(rr - 132) * 0.004;
    if (!best || sc < best.sc) best = { sc, all, a, rr, bad };
  }
  const out = best.all;
  out.forEach((o) => { o.w = s(o.z); o.h = o.w * F.ar; });
  return { out, F, info: { a: best.a, rr: best.rr, bad: best.bad } };
}

const dE = (a, b) => Math.hypot(a[0] - b[0], (a[1] - b[1]) * 0.8, (a[2] - b[2]) * 0.8);
// deal the projects to the places: the lead ones to the biggest places, then swaps while neighbours become more different
function deal(slots, pages, lead, ring) {
  const n = slots.length, order = [...slots.keys()].sort((a, b) => slots[b].w - slots[a].w);
  const asg = new Array(n), byLead = [...pages].sort((a, b) => (lead.indexOf(a) + 1 || 99) - (lead.indexOf(b) + 1 || 99));
  order.forEach((si, k) => { asg[si] = byLead[k]; });
  const fixed = new Set(order.slice(0, Math.min(ring ? 2 : 3, n)).filter((si) => !(ring && ring[si])));
  const nb = slots.map((s, i) => slots.map((t, j) => [j, Math.hypot(s.x - t.x, s.y - t.y)]).filter(([j]) => j !== i).sort((a, b) => a[1] - b[1]).slice(0, 3).map(([j]) => j));
  const cost = () => {
    let c = 0;
    for (let i = 0; i < n; i++) for (const j of nb[i]) { const e = dE(LAB[asg[i]] || [50, 0, 0], LAB[asg[j]] || [50, 0, 0]); c += Math.max(0, 40 - e); }
    // the lead projects take the biggest places (each lead is pushed toward its own rank in the size order)
    order.forEach((si, k) => { const li = lead.indexOf(asg[si]); if (li >= 0 && li < 6) c += Math.max(0, k - li) * 6; });
    // the first six lead projects stay out of the lens's ring (it smears what sits in it)
    if (ring) for (let i = 0; i < n; i++) { const li = lead.indexOf(asg[i]); if (li >= 0 && li < 6 && ring[i]) c += 12; }
    return c;
  };
  let cur = cost();
  for (let pass = 0; pass < 6; pass++) for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    if (fixed.has(i) || fixed.has(j)) continue;
    [asg[i], asg[j]] = [asg[j], asg[i]];
    const c = cost();
    if (c < cur - 1e-6) cur = c; else [asg[i], asg[j]] = [asg[j], asg[i]];
  }
  return asg;
}

const PHONE = false;
let memo = null;
export function glLayout(HK) {
  if (memo && memo.key === HK.map((r) => r[0]).join()) return memo.rows;
  const pages = HK.map((r) => r[0]), rows = new Map(HK.map((r) => [r[0], r.slice()]));
  const { best, waits, F, C, B } = desktop();
  // Romanian: its own search on a slightly smaller ladder (its title takes more of the frame); each card takes the
  // Romanian place of the same rank, so the biggest card is the biggest in both and the hierarchy holds
  const spiral = (S) => S.filter((s) => !s.eye), eyeOf = (S) => S.find((s) => s.eye);
  const ro = desktop(true), RB = ro.B, enR = spiral(best.S).sort((p, q) => q.z - p.z), roR = spiral(ro.best.S).sort((p, q) => q.z - p.z);
  const roOf = new Map(enR.map((s, r) => [s, roR[r]]));
  roOf.set(eyeOf(best.S), eyeOf(ro.best.S));
  ro.best.S = best.S.map((s) => roOf.get(s));
  const eye = rows.has(EYE) ? EYE : null;
  const vis = LEAD.filter((p) => rows.has(p) && p !== eye).slice(0, F.N), rest = pages.filter((p) => !vis.includes(p) && p !== eye);
  const SP = spiral(best.S), roSP = SP.map((s) => roOf.get(s));
  const asgS = deal(SP, vis, LEAD, SP.map((s, i) => Math.hypot(s.x - C[0], s.y - C[1]) < F.R + 30 || Math.hypot(roSP[i].x - ro.C[0], roSP[i].y - ro.C[1]) < F.R + 30));
  const asg = best.S.map((s) => (s.eye ? eye : asgS[SP.indexOf(s)]));
  const out = [];
  const pct = (v, d) => +(v / d * 100).toFixed(1);
  const onInk = (s, BX) => ["a", "b", "k"].some((k) => ov(s.box, BX[k]) > 0), top = enR[0];
  best.S.forEach((s, i) => {
    if (!asg[i]) return;
    const r = rows.get(asg[i]), lean = 11 * Math.cos(s.th) * Math.min(1, s.rn) + s.lean, q = ro.best.S[i], lq = 11 * Math.cos(q.th) * Math.min(1, q.rn) + s.lean;
    // the front stage holds the lead card only (the biggest), and only where it touches no ink line in either language:
    // the DOM fold draws that stage over the title, and its card tops the phone's hand and deck (as in round 3)
    // round 5: the lead card keeps the front stage even where it touches an ink line (since Tudor's QA a card at rest
    // is nudged clear of the words and one in flight goes pale, so the front stage cannot cover a word): it tops the
    // phone's hand, as in rounds 3 and 4; never over the offer or its buttons
    const offer = (t, BX) => ov(t.box, BX.o) > 0 || ov(t.box, BX.c) > 0;
    r[1] = pct(s.x, F.W); r[2] = pct(s.y, F.H); r[3] = Math.round(s.z); r[4] = +lean.toFixed(1); r[5] = s === top && !offer(s, B) && !offer(q, RB) ? "f" : "b"; r[11] = 0;
    r[12] = pct(q.x, F.W); r[13] = pct(q.y, F.H); r[14] = +lq.toFixed(1); r[15] = Math.round(q.z); r[16] = s.eye ? 1 : 0;
    if (s.eye) { r[4] = s.lean; r[14] = s.lean; }
    out.push(r);
  });
  rest.forEach((p, i) => {
    const r = rows.get(p), w = waits[i % waits.length];
    r[1] = pct(w.x, F.W); r[2] = pct(w.y, F.H); r[3] = Math.round(w.z); r[4] = +(6 * Math.cos(w.th)).toFixed(1); r[5] = "f"; r[11] = 1;
    out.push(r);
  });
  // the phone's six keep Ilinca's places (round 3: by distance from the middle of the room between the lines, B6);
  // PHONE = true deals them to this file's B6 places instead (the d015e41d stylesheet's absolute --my)
  const ph = PHONE ? phone() : null;
  if (ph) {
    const phPages = HK.filter((r) => r[6] != null).map((r) => r[0]), pa = deal(ph.out, phPages, LEAD);
    ph.out.forEach((o, i) => { const r = rows.get(pa[i]); if (!r) return; r[6] = pct(o.x, ph.F.W); r[7] = pct(o.y, ph.F.H); r[8] = Math.round(o.z); r[9] = o.lean; r[10] = 0; });
  }
  // the document's order: per stage, far to near (so the stacking is the depth), the waiting ones last
  out.sort((a, b) => (a[11] - b[11]) || (a[3] - b[3]));
  memo = { key: HK.map((r) => r[0]).join(), rows: out, info: { a0: best.a0, cov: best.cov, bad: best.bad, roCov: ro.best.cov, roBad: ro.best.bad, C, roC: ro.C, phone: ph && ph.info } };
  return out;
}
export const glLayoutInfo = () => memo && memo.info;
export const glFrames = FRAMES;
