// hero-gl (round 4, Luca, 3 Dec 2026; Daniel: "Lentilă peste tot"): the first fold drawn by one WebGL2 canvas with our
// own lens, on desktop and on phones. Clean room: every line and shader here is written from the technique as described
// in refs/hero-cards/motion-spec.md (section 1.2), in our own words; nothing is taken from premotio's code or assets.
//
// The cards stay the links they were (site/render.mjs, site/hero-cards.css). The canvas sits under them, behind the
// title, and draws what they show; the links stay in place, invisible, carrying the drawn pose as their own 3D
// transform, so a click, a tap, the focus ring and a screen reader meet the card where it is seen. The title blends
// over the drawn cards (difference / multiply), as it did over the DOM ones.
//   - Cards: one instanced draw. Each is a sheet of paper (a gentle sag across its width) with a key light from the
//     upper left that darkens it as it turns away and never brightens it, a thin darker rim so a white print keeps its
//     edge on the paper, and paper haze with depth instead of transparency.
//   - The lens: one full-screen pass over the cards. Around the burst centre, a ring where the cards smear along the
//     radius, split into a spectrum (the side away from the centre parts toward blue, the side toward it toward red);
//     sharp between the ring and the edge; a weaker smear toward the frame's edge; in the hole at the centre the cards
//     dissolve into the paper. It depends on where a card is, not how fast it goes, so a card thrown out of the centre
//     reads as blurred by its own speed. It fades out as the gather starts: the heart forms sharp.
//   - Motion (motion-spec.md 3c): air instead of private loops (three slow travelling waves cross the stage, so a gust
//     moves neighbours together), mass by size, the scroll felt as inertia (its acceleration, not its speed), the gather
//     on arcs with rotation leading and size lagging on a C3-smooth blend, a heart with a shallow bowl, the beat. The
//     endings (the heart on a desktop, the fanned hand on a phone) and the section's length are Ilinca's
//     (site/hero-cards.js hands them over as sec.hk).
//   - Our cards are links, so they never dodge the pointer: the card under it holds still (its centre stays where it
//     was found), faces you and lifts a touch; its neighbours make a little room, slowly.
// Fallbacks: no WebGL2, a software renderer, a lost context (iOS backgrounding) or ?gl=0 give Ilinca's DOM fold with
// the same composition (the links already stand where the drawn cards were); a restored context takes over again.
// Reduced motion: one still frame, lens on. Off screen, in a hidden tab, or with the ending formed and still: no frames.
(function () {
  var sec = document.getElementById("hk");
  if (!sec) return;
  // the DOM fold (?gl=0, no WebGL2, a software renderer, a lost context): the seven waiting cards stay out of the tab
  // order while they are outside the frame, and come into it once the heart has them
  var domMode = true;
  function domWait() {
    var f = function () {
      if (!domMode) return;
      var h = sec.hk, a = h && h.at(), inn = !!a && (window.scrollY - a.secTop) / Math.max(1, a.yF) > 0.9;
      [].forEach.call(sec.querySelectorAll(".hk-w"), function (el) { if (inn) el.removeAttribute("tabindex"); else el.setAttribute("tabindex", "-1"); });
    };
    f();
    if (!domWait.on) { domWait.on = 1; window.addEventListener("scroll", f, { passive: true }); }
  }
  // a script that lands after the pre-paint safety net gave the pictures back (.hk-gll, Tudor's QA 2, N4) still takes
  // over: the DOM fold stays on screen until every picture is in the canvas, then the two swap on one frame (toGL)
  var late = !sec.classList.contains("hk-gl") && sec.classList.contains("hk-gll");
  if ((!sec.classList.contains("hk-gl") && !late) || !window.requestAnimationFrame) { domWait(); return; }
  sec.hkg = 1; // the script runs (the pre-paint safety net in the section stands down)
  var T0 = Math.round(performance.now());
  var W = window, Q = location.search, R2D = Math.PI / 180;
  var back = sec.querySelector(".hk-back"), live = sec.classList.contains("hk-live");
  var phoneQ = matchMedia("(max-width: 700px)"), coarse = matchMedia("(pointer: coarse)").matches;
  var ENTRY = (/[?&]gl-in=(drift|burst)\b/.exec(Q) || [])[1] || "burst";
  var HK = function () { return sec.hk; }; // Ilinca's loop: its cards, the endings, the section's length
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var mix = function (a, b, k) { return a + (b - a) * k; };
  // C3-smooth: zero velocity, acceleration and jerk at both ends (the scroll-mapped blends)
  var S = function (u) { u = clamp(u, 0, 1); return u * u * u * u * (35 - 84 * u + 70 * u * u - 20 * u * u * u); };
  var seed = 11, rnd = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  var num = function (cs, k) { return parseFloat(cs.getPropertyValue(k)) || 0; };

  // ---- the stage and the cards as the links lay them out ----------------------------------------------------------
  var WB = [], Dst = 0, K = [], ORD = [[], []], byEl = new Map(), sw = 0, shh = 0, P = 1200, ox = 0, oy = 0, lcx = 0, lcy = 0, gapT = 0, gapB = 0, holeR = 200, eyeHole = false, phone = false, setKey = "";
  function readCards() {
    phone = phoneQ.matches;
    sw = back.clientWidth; shh = back.clientHeight;
    var bcs = getComputedStyle(back), po = bcs.perspectiveOrigin.split(" ");
    P = parseFloat(bcs.perspective) || 1200; ox = parseFloat(po[0]); oy = parseFloat(po[1]);
    if (!(ox >= 0)) ox = sw / 2;
    if (!(oy >= 0)) oy = shh * 0.46;
    // the lens's centre (the burst's): the middle of the room between the title's second line and the key word, as
    // site/hero-gl-layout.mjs composes around it
    // (only the ink lines above the key word count: in Romanian "de brand" sits under it)
    var st = back.getBoundingClientRect(), lk = sec.querySelector(".hk-k");
    gapT = shh * 0.2; gapB = shh * 0.6;
    if (lk) {
      var rk = lk.getBoundingClientRect(), top = -1;
      [].forEach.call(sec.querySelectorAll(".hk-a, .hk-b"), function (l) { var r = l.getBoundingClientRect(); if (r.top < rk.top) top = Math.max(top, r.bottom); });
      if (top > 0) { gapT = top - st.top; gapB = rk.top + 0.15 * rk.height - st.top; }
    }
    lcx = sw / 2; lcy = (gapT + gapB) / 2;
    var hk0 = HK(); WB = hk0 && hk0.words ? hk0.words() : []; Dst = Math.max(0, sec.offsetHeight - shh);
    var els = [].slice.call(sec.querySelectorAll(".hk-c")), keys = [];
    K = [];
    els.forEach(function (el, i) {
      if (!el.offsetWidth) return; // a desktop-only card on a phone, or a waiting card without the motion
      var k = byEl.get(el), cs = getComputedStyle(el);
      if (!k) {
        k = { el: el, img: el.querySelector("img"), x: 0, y: 0, z: 0, rz: 0, ry: 0, rx: 0, s: 1, vx: 0, vy: 0, vz: 0, vrz: 0, vry: 0, vrx: 0, vs: 0,
          a: 0, ready: false, born: -1, h: 0, ht: 0, held: false, lt: "", zi: "", jit: rnd(), side: 1, gx: 0, gy: 0, gz: 0, gr: 0, gry: 0, grx: 0, gs: 1, gd: 0.3, ord: null };
        k.fu = k.jit < 0.5 ? -1 : 1; k.fv = (k.jit * 7) % 1 < 0.5 ? -1 : 1; // (round 7: which way it flutters in the gather)
        byEl.set(el, k);
        k.fresh = true;
      }
      k.front = !!el.closest(".hk-front"); k.dom = i; k.czi = parseInt(cs.zIndex, 10) || 0;
      k.w0 = el.offsetWidth; k.h0 = el.offsetHeight; k.hx = el.offsetLeft + k.w0 / 2; k.hy = el.offsetTop + k.h0 / 2;
      k.z0 = num(cs, phone ? "--mz" : "--pz"); k.r0 = num(cs, phone ? "--mr" : "--pr");
      k.wait = el.classList.contains("hk-w"); k.eye = el.classList.contains("hk-e") && !phone; k.fw = el.classList.contains("hk-fw") ? 1 : 0;
      if (k.fresh) { k.fresh = false; k.z = k.z0; k.rz = k.r0; }
      var d = P / Math.max(80, P - k.z0);
      k.sx0 = ox + (k.hx - ox) * d; k.sy0 = oy + (k.hy - oy) * d; k.d0 = d; // where it is seen at rest
      k.mass = Math.sqrt(Math.max(0.35, k.w0 * d / 200)); // heavier when bigger on the screen (200 px weighs 1)
      if (k.sx == null) { k.sx = k.sx0; k.sy = k.sy0; k.sd = d; }
      k.near = clamp((k.z0 + 1100) / 1300, 0, 1);
      K.push(k); keys.push(i);
    });
    // at rest each card keeps clear of the words (the title's ink lines, the offer, its buttons): a nudge out of the box in
    // its own depth (Tudor's QA, B2: on tablets and small laptops the composition put cards under "We're here"); and
    // (round 6 fixes, Tudor's B1) the same rest as the DOM fold, hero-cards.js rest(): no card's middle under a nearer
    // card, a gap round the eye; the waiting cards only clear the words
    var hk = HK(), RL = [], RK = [];
    K.forEach(function (k) {
      var d = k.d0, q = [0, 0];
      if (k.wait || !(hk && hk.rest)) { if (hk && hk.clear) q = hk.clear(k.sx0, k.sy0, k.w0 * d / 2, k.h0 * d / 2, WB, 22); k.wx = q[0] / d; k.wy = q[1] / d; k.sx0 += q[0]; k.sy0 += q[1]; }
      else { RL.push({ x: k.sx0, y: k.sy0, hw: k.w0 * d / 2, hh: k.h0 * d / 2, a: k.r0, r: (k.front ? 1000 : 0) + k.dom, e: k.eye }); RK.push(k); }
    });
    if (RL.length) hk.rest(RL, WB, sw, shh).forEach(function (q, i) { var k = RK[i], d = k.d0; k.wx = q[0] / d; k.wy = q[1] / d; k.sx0 += q[0]; k.sy0 += q[1]; });
    // at rest each card turns a little toward the centre (B4), so the key light shades the outer ones a touch more
    K.forEach(function (k) { k.ry0 = -14 * clamp((k.sx0 - lcx) / (sw / 2), -1.2, 1.2); k.rx0 = 9 * clamp((k.sy0 - lcy) / (shh / 2), -1.2, 1.2); });
    hole();
    // paint order per stage, as the stylesheet stacks them (z-index, then the document's order)
    ORD = [K.filter(function (k) { return !k.front; }), K.filter(function (k) { return k.front; })].map(function (l) { return l.sort(function (a, b) { return a.czi - b.czi || a.dom - b.dom; }); });
    var key = keys.join(",");
    var changed = key !== setKey; setKey = key;
    return changed;
  }

  // the hole: the largest empty disc in the room between the title's lines (the cards as they rest), so the lens's centre
  // is where no card is and nothing at rest dissolves; the ring's strongest smear sits just outside it, on the inner
  // edges of the nearest cards, the way a card coming out of the centre is caught by it
  function hole() {
    var best = -1e9, bx = lcx, by = lcy, mid = (gapT + gapB) / 2, free = 0, e = null;
    // round 6: with an eye, the lens is on its axis (its centre is the eye's), and the hole is the room around the eye up to
    // the nearest card (the cards now sit close around it, so the largest empty disc could be elsewhere)
    for (var j = 0; j < K.length; j++) if (K[j].eye && !K[j].wait) e = K[j];
    if (e) {
      free = 1e9;
      for (var q = 0; q < K.length; q++) {
        var c = K[q]; if (c.wait || c.eye) continue;
        var cw = c.w0 * c.d0 / 2, ch = c.h0 * c.d0 / 2;
        free = Math.min(free, Math.hypot(Math.max(0, Math.abs(e.sx0 - c.sx0) - cw), Math.max(0, Math.abs(e.sy0 - c.sy0) - ch)));
      }
      lcx = e.sx0; lcy = e.sy0; holeR = free; eyeHole = true; return;
    }
    eyeHole = false;
    for (var gy = 0; gy <= 12; gy++) for (var gx = 0; gx <= 16; gx++) {
      var px = sw * (0.25 + 0.5 * gx / 16), py = gapT + (gapB - gapT) * (0.15 + 0.7 * gy / 12), dmin = 1e9;
      for (var i = 0; i < K.length; i++) {
        var k = K[i];
        if (k.wait || k.eye) continue; // (the eye sits in the hole: the hole is the room around it)
        var hw = k.w0 * k.d0 / 2, hh = k.h0 * k.d0 / 2, ex = Math.max(0, Math.abs(px - k.sx0) - hw), ey = Math.max(0, Math.abs(py - k.sy0) - hh);
        dmin = Math.min(dmin, Math.hypot(ex, ey));
      }
      var sc = dmin - 0.12 * Math.hypot((px - sw / 2) * 0.6, py - mid);
      if (sc > best) { best = sc; bx = px; by = py; free = dmin; }
    }
    lcx = bx; lcy = by; holeR = free;
  }
  // the endings from Ilinca's measure: the heart's cells (re-dealt here so no two flights cross: a least-total-distance
  // assignment), the hand's places and order as she lays them
  var mode = "heart", bcx = 0, bcy = 0, bby = 0, bmx = 0, bmy = 0, bhw = 1, bhh = 1, yF = 1, secTop = 0, clr = 0, ride = 0, hm = null, FRg = null;
  function readEndings() {
    var h = HK();
    if (!h || !live) return;
    var at = h.at(), C = h.C(), cs = [];
    mode = at.mode; bcx = at.bcx; bcy = at.bcy; bby = at.bby != null ? at.bby : at.bcy; yF = Math.max(1, at.yF); secTop = at.secTop; clr = at.clr || 0; hm = at.mask || null;
    K.forEach(function (k) { var c = null; for (var i = 0; i < C.length; i++) if (C[i].el === k.el) { c = C[i]; break; } k.c = c; if (c) cs.push(c); });
    if (!K.length || cs.length !== K.length) return;
    var cw = cs[0].cw;
    if (mode === "heart") {
      var cells = cs.map(function (c) { return { x: c.cx, y: c.cy, r: c.cr }; }), n = K.length;
      var y0 = Math.min.apply(null, cells.map(function (c) { return c.y; })), y1 = Math.max.apply(null, cells.map(function (c) { return c.y; }));
      var x0 = Math.min.apply(null, cells.map(function (c) { return c.x; })), x1 = Math.max.apply(null, cells.map(function (c) { return c.x; }));
      var hw = Math.max(1, (x1 - x0) / 2), hh = Math.max(1, (y1 - y0) / 2), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      var cost = K.map(function (k) { return cells.map(function (c) { return Math.hypot(c.x - k.sx0, c.y - k.sy0); }); });
      var pick = hungarian(cost), dmax = 1;
      K.forEach(function (k, i) { var c = cells[pick[i]]; k.cell = c; k.dist = cost[i][pick[i]]; dmax = Math.max(dmax, k.dist); });
      K.forEach(function (k) {
        var c = k.cell, dx = (c.x - mx) / hw, dy = (c.y - my) / hh, up = (y1 - c.y) / Math.max(1, y1 - y0);
        k.gx = c.x; k.gy = c.y; k.gr = c.r == null ? 0 : c.r; k.gs = cw / k.w0; k.ord = null;
        // the heart has volume: a shallow bowl that the key light reads
        k.gz = 40 * (1 - dx * dx); k.gry = -6 * dx; k.grx = 4 * dy;
        // arrivals by row from the tip up, a little by distance, never row-locked; the waiting cards come first
        k.gd = k.wait ? 0.05 + 0.2 * k.jit : 0.3 * up + 0.1 * (k.dist / dmax) + 0.04 * k.jit;
        // the arc bulges away from the heart's middle line, so the two halves sweep in from their own sides
        var px = -(c.y - k.sy0), py = c.x - k.sx0, pl = Math.hypot(px, py) || 1, midx = (c.x + k.sx0) / 2 - mx, midy = (c.y + k.sy0) / 2 - my;
        k.side = px * midx + py * midy >= 0 ? 1 : -1; k.apx = px / pl; k.apy = py / pl;
      });
    } else {
      K.forEach(function (k) {
        var c = k.c;
        k.gx = c.cx; k.gy = c.cy; k.gr = c.cr == null ? 0 : c.cr; k.gs = c.cw / k.w0; k.gz = 0; k.gry = 0; k.grx = 0;
        k.ord = c.ord; k.gd = c.delay; k.dist = Math.hypot(k.gx - k.sx0, k.gy - k.sy0);
        var px = -(k.gy - k.sy0), py = k.gx - k.sx0, pl = Math.hypot(px, py) || 1;
        k.side = (k.sx0 < sw / 2 ? -1 : 1) * (py >= 0 ? 1 : -1); k.apx = px / pl; k.apy = py / pl;
      });
    }
    // the ending's own extent (round 6: the beat's dome, its middle comes forward most)
    var ex0 = 1e9, ex1 = -1e9, ey0 = 1e9, ey1 = -1e9;
    K.forEach(function (k) { if (k.gx == null) return; ex0 = Math.min(ex0, k.gx); ex1 = Math.max(ex1, k.gx); ey0 = Math.min(ey0, k.gy); ey1 = Math.max(ey1, k.gy); });
    if (ex1 > ex0) { bmx = (ex0 + ex1) / 2; bmy = (ey0 + ey1) / 2; bhw = Math.max(1, (ex1 - ex0) / 2); bhh = Math.max(1, (ey1 - ey0) / 2); }
  }
  // least total distance assignment (Kuhn-Munkres with potentials), n up to 20
  function hungarian(a) {
    var n = a.length, INF = 1e18, u = [], v = [], p = [], way = [], i, j;
    for (i = 0; i <= n; i++) { u[i] = 0; v[i] = 0; p[i] = 0; way[i] = 0; }
    for (i = 1; i <= n; i++) {
      p[0] = i; var j0 = 0, minv = [], used = [];
      for (j = 0; j <= n; j++) { minv[j] = INF; used[j] = false; }
      do {
        used[j0] = true; var i0 = p[j0], delta = INF, j1 = 0;
        for (j = 1; j <= n; j++) if (!used[j]) {
          var cur = a[i0 - 1][j - 1] - u[i0] - v[j];
          if (cur < minv[j]) { minv[j] = cur; way[j] = j0; }
          if (minv[j] < delta) { delta = minv[j]; j1 = j; }
        }
        for (j = 0; j <= n; j++) if (used[j]) { u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta;
        j0 = j1;
      } while (p[j0] !== 0);
      do { var jj = way[j0]; p[j0] = p[jj]; j0 = jj; } while (j0);
    }
    var res = [];
    for (j = 1; j <= n; j++) res[p[j] - 1] = j - 1;
    return res;
  }

  // ---- WebGL2 ------------------------------------------------------------------------------------------------------
  var NAV = navigator, apple = /Apple/.test(NAV.vendor || "");
  var touchCap = (apple || (NAV.hardwareConcurrency || 4) >= 6) && !(NAV.deviceMemory < 4) ? 2 : 1.5, slowT = [];
  var canvas = null, gl = null, lost = false, losses = 0, progC = null, progL = null, vaoC = null, vaoL = null, ibuf = null, idata = null, nIdx = 0;
  var tex = null, texW = 0, texH = 0, texN = 0, film = null, fbo = null, fboTex = null, bw = 0, bh = 0, dpr = 1, paper = [0.984, 0.98, 0.961];
  var U = {}, gpuQ = null, gpuMs = [];
  var VS_C = "#version 300 es\n" +
    "layout(location=0) in vec2 a_uv;layout(location=1) in vec4 a_p;layout(location=2) in vec4 a_r;layout(location=3) in vec4 a_m;layout(location=4) in vec4 a_e;\n" +
    "uniform vec4 u_view;uniform vec2 u_o;\n" +
    "out vec2 v_uv;out vec2 v_q;out vec2 v_h;out vec3 v_n;out float v_l;out float v_a;out float v_z;out float v_f;out float v_w;out float v_s;out float v_m;\n" +
    // a card: its own pixels (y down, as the stylesheet), a sag across its width, then the stylesheet's own order
    // (scale, rotateX, rotateY, rotate), then the stage's perspective; w carries the depth so the picture is mapped
    // in perspective
    "void main(){vec2 hs=a_m.xy*.5;vec2 q=(a_uv-.5)*a_m.xy;float bx=a_uv.x*2.-1.;\n" +
    "vec3 l=vec3(q,a_r.w*hs.x*(1.-bx*bx))*a_p.w;vec3 n=normalize(vec3(2.*a_r.w*bx,0.,1.));\n" +
    "float cz=cos(a_r.x),sz=sin(a_r.x),cy=cos(a_r.y),sy=sin(a_r.y),cx=cos(a_r.z),sx=sin(a_r.z);\n" +
    "mat3 rx=mat3(1.,0.,0.,0.,cx,sx,0.,-sx,cx);mat3 ry=mat3(cy,0.,-sy,0.,1.,0.,sy,0.,cy);mat3 rz=mat3(cz,sz,0.,-sz,cz,0.,0.,0.,1.);\n" +
    "mat3 m=rz*ry*rx;l=m*l;v_n=m*n;vec3 w=a_p.xyz+l;float wc=(u_view.z-w.z)/u_view.z;vec2 s=u_o+(w.xy-u_o)/wc;\n" +
    "gl_Position=vec4((s.x/u_view.x*2.-1.)*wc,(1.-s.y/u_view.y*2.)*wc,0.,wc);\n" +
    "v_uv=a_uv;v_q=q;v_h=hs;v_l=a_m.z;v_a=a_m.w;v_z=a_p.z;v_f=a_e.x;v_w=a_e.y;v_s=a_e.z;v_m=a_e.w;}";
  var FS_C = "#version 300 es\nprecision highp float;precision highp sampler2DArray;\n" +
    "in vec2 v_uv;in vec2 v_q;in vec2 v_h;in vec3 v_n;in float v_l;in float v_a;in float v_z;in float v_f;in float v_w;in float v_s;in float v_m;\n" +
    "uniform sampler2DArray u_tex;uniform sampler2D u_film;uniform vec4 u_film4;uniform vec3 u_paper;uniform vec3 u_light;uniform vec4 u_look;uniform float u_ia;uniform vec4 u_hm;\n" +
    "out vec4 o;\n" +
    "float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}\n" +
    // round 7, the phone's one heart: its outline as a distance (two circles on a square turned 45 degrees, the tip at the
    // origin, y up; the same shape as hero-cards.js outline())
    "float dot2(vec2 v){return dot(v,v);}\n" +
    "float heart(vec2 p){p.x=abs(p.x);if(p.y+p.x>1.)return sqrt(dot2(p-vec2(.25,.75)))-.35355339;return sqrt(min(dot2(p-vec2(0.,1.)),dot2(p-.5*max(p.x+p.y,0.))))*sign(p.x-p.y);}\n" +
    // e: how far out of the card this pixel is, in device pixels (the card's rounded box; on a heart's tile, also the
    // heart's outline, u_hm: its tip and a unit in device pixels; v_m - 1: how far the outline is let out for this tile,
    // in device pixels, 0 once it has landed), so the outline's edge is as soft and as rimmed as a card's.
    // Round 8 (Daniel: "fără linie între ele"): as a tile lands (L, over its last 24 device pixels) its corners go square
    // and its rim follows the heart's outline only (er), so the pieces meet as one picture; the tiles overlap by 2 px,
    // so a tile's soft edge always lies on its neighbour, never on the paper
    "void main(){float L=v_m>0.?1.-clamp((v_m-1.)/24.,0.,1.):0.;float d=box(v_q,v_h,u_look.x*(1.-L));float fw=max(fwidth(d),1e-3);float e=d/fw;float er=e;\n" +
    "if(v_m>0.){float eh=heart((gl_FragCoord.xy-u_hm.xy)/u_hm.z)*u_hm.z-(v_m-1.);e=max(e,eh);er=mix(e,eh,L);}\n" +
    "float cov=clamp(.5-e,0.,1.)*v_a;if(cov<=0.)discard;\n" +
    // the picture (the playing film for its own card, cut to the card like object-fit: cover)
    // (round 5: the card is 4:3, the cover wider: cut at the sides, or fitted to the width with its edge rows repeated
    // above and below for a cover whose words run to its sides, v_w)
    "float ra=u_ia*v_h.y/v_h.x;vec2 tu=v_w>.5?vec2(v_uv.x,.5+(v_uv.y-.5)*ra):vec2(.5+(v_uv.x-.5)/ra,v_uv.y);\n" +
    "vec3 c=abs(v_l-u_film4.x)<.5?texture(u_film,.5+(v_uv-.5)*u_film4.zy).rgb:texture(u_tex,vec3(tu,v_l)).rgb;\n" +
    // key light: darker as the face turns from the upper left (at most 18%), never brighter; the rim: 14% darker over
    // the last pixel and a third; haze: far cards go toward the paper, never see-through
    "float lit=dot(normalize(v_n),u_light)/u_light.z;c*=1.-.18*(1.-v_s)*(1.-smoothstep(.35,1.,lit));\n" +
    "c*=1.-.14*(1.-smoothstep(0.,u_look.w,-er));\n" +
    "c=mix(c,u_paper,u_look.y*(1.-v_s)*smoothstep(200.,1100.,-v_z));\n" +
    // under the words, in flight, the whole card goes pale (Tudor's QA, M1/M2: never a card cut in two by a light)
    "c=mix(c,u_paper,.86*v_f);\n" +
    "o=vec4(c*cov,cov);}";
  var VS_L = "#version 300 es\nvoid main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);}";
  var FS_L = "#version 300 es\nprecision highp float;\n" +
    "uniform sampler2D u_cards;uniform vec2 u_res;uniform vec2 u_c;uniform vec4 u_ring;uniform vec4 u_edge;uniform vec2 u_hole;uniform vec3 u_paper;uniform vec4 u_occ[24];uniform int u_n;uniform vec4 u_eye;uniform vec2 u_eyr;\n" +
    "out vec4 o;\n" +
    // a spectrum along the smear: red at its inner end, green in the middle, blue at its outer end, a little greyed
    "vec3 spec(float f){vec3 e=vec3(f-.08,f-.5,f-.92);vec3 w=exp(-e*e*10.);return mix(w,vec3((w.r+w.g+w.b)/3.),.15);}\n" +
    "float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}\n" +
    // does any card come near this smear? (each card as a circle; most pixels of the ring have none and stay paper)
    "bool near(vec2 a,vec2 b){vec2 ab=b-a;float l2=max(dot(ab,ab),1e-3);for(int i=0;i<24;i++){if(i>=u_n)break;vec2 pc=u_occ[i].xy-a;vec2 dv=pc-ab*clamp(dot(pc,ab)/l2,0.,1.);if(dot(dv,dv)<u_occ[i].z*u_occ[i].z)return true;}return false;}\n" +
    "vec3 over(vec4 s){return s.rgb+u_paper*(1.-s.a);}\n" +
    // inside the eye's rectangle (as seen, turned)? soft over a pixel and a half
    "float eyeIn(vec2 p){if(u_eye.z<=0.)return 0.;vec2 e=p-u_eye.xy;e=vec2(u_eyr.x*e.x-u_eyr.y*e.y,u_eyr.y*e.x+u_eyr.x*e.y);vec2 qe=abs(e)-u_eye.zw;return clamp(.5-max(qe.x,qe.y)/1.5,0.,1.);}\n" +

    "void main(){vec2 p=gl_FragCoord.xy;vec2 d=p-u_c;float r=length(d);vec2 dir=r>.5?d/r:vec2(0.,1.);\n" +
    "float k=(r-u_ring.x)/u_ring.y;float L=u_ring.z*exp(-k*k);\n" +
    "L+=u_edge.x*smoothstep(u_edge.y,u_edge.z,length(d/(.5*u_res)));\n" +
    "vec3 col=over(texture(u_cards,p/u_res));\n" +
    "if(L>.75&&near(p-dir*L*.5,p+dir*L*.5)){int N=int(clamp(L/1.7,5.,20.));float j=ign(p)-.5;vec3 acc=vec3(0.),ws=vec3(0.);\n" +
    "for(int i=0;i<20;i++){if(i>=N)break;float f=(float(i)+.5+j)/float(N);vec3 w=spec(f);vec2 ps=p+dir*L*(f-.5);acc+=mix(over(texture(u_cards,ps/u_res)),u_paper,eyeIn(ps))*w;ws+=w;}\n" +
    "col=acc/ws+(ign(p.yx+19.)-.5)/255.;}\n" +
    // the hole: cards dissolve into the paper toward the centre
    "col=mix(col,u_paper,u_ring.w*(1.-smoothstep(u_hole.x,u_hole.y,r)));\n" +
    // the eye (round 5): the card in the hole is on the lens's axis, where a lens is sharpest: neither the ring nor the
    // hole touch it (its own rectangle as seen, turned, with a pixel and a half of soft edge)
    // (and the smear around it takes none of its colour: the eye is not part of the lensed field)
    "float me=eyeIn(p);if(me>0.)col=mix(col,over(texture(u_cards,p/u_res)),me);\n" +

    "o=vec4(col,1.);}";

  function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  function prog(vs, fs) {
    var p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, vs), b = sh(gl.FRAGMENT_SHADER, fs);
    gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p);
    p.sh = [a, b];
    return p;
  }
  function linked(p) {
    if (gl.getProgramParameter(p, gl.LINK_STATUS)) return true;
    try { console.warn("[hero-gl]", gl.getProgramInfoLog(p), gl.getShaderInfoLog(p.sh[0]), gl.getShaderInfoLog(p.sh[1])); } catch (e) {}
    return false;
  }
  function soft() { // a software renderer draws, but slowly: the DOM fold is the better picture there
    try { var e = gl.getExtension("WEBGL_debug_renderer_info"), r = String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(r); } catch (x) { return false; }
  }
  function initGL() {
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.className = "hk-glc"; canvas.setAttribute("aria-hidden", "true");
      back.insertBefore(canvas, back.firstChild);
      canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); lost = true; losses++; tex = null; texN = 0; K.forEach(function (k) { k.ready = false; }); toDOM("lost"); }, false);
      canvas.addEventListener("webglcontextrestored", function () { lost = false; if (losses > 3 || !setup()) return; readCards(); size(); draw(0); uploadAll(toGL); }, false);
    }
    gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: false, failIfMajorPerformanceCaveat: true, powerPreference: "default" });
    if (!gl || soft()) return false;
    return setup();
  }
  function setup() {
    progC = prog(VS_C, FS_C); progL = prog(VS_L, FS_L);
    if (!linked(progC) || !linked(progL)) return false;
    ["u_view", "u_o", "u_tex", "u_film", "u_film4", "u_paper", "u_light", "u_look", "u_ia", "u_hm"].forEach(function (n) { U["c" + n] = gl.getUniformLocation(progC, n); });
    ["u_cards", "u_res", "u_c", "u_ring", "u_edge", "u_hole", "u_paper", "u_occ", "u_n", "u_eye", "u_eyr"].forEach(function (n) { U["l" + n] = gl.getUniformLocation(progL, n); });
    // the sheet: a strip across the width (the sag bends it along x only)
    var GX = 12, v = [], ix = [], i;
    for (i = 0; i <= GX; i++) v.push(i / GX, 0, i / GX, 1);
    for (i = 0; i < GX; i++) { var a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    nIdx = ix.length;
    vaoC = gl.createVertexArray(); gl.bindVertexArray(vaoC);
    var vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);
    var eb = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    idata = new Float32Array(32 * 16);
    ibuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ibuf); gl.bufferData(gl.ARRAY_BUFFER, idata.byteLength, gl.DYNAMIC_DRAW);
    for (i = 1; i <= 4; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 64, (i - 1) * 16); gl.vertexAttribDivisor(i, 1); }
    gl.bindVertexArray(null);
    vaoL = gl.createVertexArray();
    film = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, film); texParams(gl.TEXTURE_2D, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    if (/[?&]glt=1\b/.test(Q)) gpuQ = gl.getExtension("EXT_disjoint_timer_query_webgl2");
    tex = null; texN = 0; fbo = null; fboTex = null; bw = bh = 0; // (after a restore these belonged to the lost context)
    return true;
  }
  function texParams(t, mip) {
    gl.texParameteri(t, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(t, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(t, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(t, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  function size() {
    // the buffer: the stage at the screen's density, capped (1.5 on a touch screen, 2 with a mouse, about 3.2 Mpx)
    dpr = Math.min(W.devicePixelRatio || 1, coarse ? touchCap : 2);
    if (sw * shh * dpr * dpr > 3.2e6) dpr = Math.sqrt(3.2e6 / (sw * shh));
    var w = Math.max(1, Math.round(sw * dpr)), h = Math.max(1, Math.round(shh * dpr));
    if (w === bw && h === bh && fbo) return;
    bw = w; bh = h; canvas.width = w; canvas.height = h;
    if (fboTex) gl.deleteTexture(fboTex);
    if (fbo) gl.deleteFramebuffer(fbo);
    fboTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, fboTex); texParams(gl.TEXTURE_2D, false);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
    fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fboTex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  // the pictures: each card's own responsive image (the size the browser chose for this screen), decoded off the main
  // thread where the browser can, into one texture array (one layer per card, mipmapped)
  var scratch = null;
  function storage(w, h) {
    if (tex && texW === w && texH === h && texN === K.length) return;
    if (tex) gl.deleteTexture(tex);
    texW = w; texH = h; texN = K.length;
    tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex); texParams(gl.TEXTURE_2D_ARRAY, true);
    var an = gl.getExtension("EXT_texture_filter_anisotropic");
    if (an) gl.texParameterf(gl.TEXTURE_2D_ARRAY, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(Math.max(w, h))) + 1, gl.RGBA8, w, h, texN);
    K.forEach(function (k) { k.ready = false; });
  }
  function upload(k, src) {
    if (!gl || lost) return;
    var w = src.naturalWidth || src.width, h = src.naturalHeight || src.height;
    if (!tex) storage(w, h);
    if (w !== texW || h !== texH) { // a different size than the others: drawn to the layer's size first
      scratch = scratch || document.createElement("canvas"); scratch.width = texW; scratch.height = texH;
      scratch.getContext("2d").drawImage(src, 0, 0, texW, texH); src = scratch;
    }
    var layer = K.indexOf(k);
    if (layer < 0) return;
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, layer, texW, texH, 1, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    if (src.close) src.close();
    k.ready = true; k.layer = layer;
    if (stats.t && !stats.t.tex) stats.t.tex = Math.round(performance.now());
    if (k.born < 0) k.born = -2; // ready; the opening gives it its turn (frame)
    arrived();
    wake();
  }
  function picture(k) {
    var im = k.img;
    if (!im) { arrived(); return; }
    var go = function () {
      if (!im.naturalWidth || !gl || lost) { arrived(); return; }
      var put = function (b) { if (K.indexOf(k) >= 0 && gl && !lost) upload(k, b); else arrived(); };
      if (W.createImageBitmap) createImageBitmap(im).then(put, function () { put(im); }); else put(im);
    };
    if (im.complete && im.naturalWidth) go(); else { im.addEventListener("load", go, { once: true }); im.addEventListener("error", arrived, { once: true }); }
  }
  // every picture asked for; then (after a restored context) the drawn fold takes over again once they are all in
  var pending = 0, whenAll = null;
  function uploadAll(then) { whenAll = then || null; pending = K.length; K.forEach(function (k) { k.ready = false; picture(k); }); }
  function arrived() { if (--pending <= 0 && whenAll) { var f = whenAll; whenAll = null; f(); } }

  // ---- motion ------------------------------------------------------------------------------------------------------
  // the air: three transverse waves across the stage (directions about 20, 140 and 260 degrees, wavelengths 1300, 1870
  // and 2450 px at 1440 wide, 110 to 130 px/s, weights 1, 0.7, 0.5) under a slow gust (23 s)
  var WAVE = [], gustP = rnd() * 6.28;
  function air() {
    var f = Math.max(0.45, sw / 1440);
    WAVE = [[20, 1300, 110, 1], [140, 1870, 120, 0.7], [260, 2450, 130, 0.5]].map(function (a, i) {
      var th = (a[0] + (rnd() - 0.5) * 20) * R2D, lam = a[1] * f, kk = 2 * Math.PI / lam;
      return { kx: Math.cos(th) * kk, ky: Math.sin(th) * kk, w: 2 * Math.PI * a[2] / lam, nx: -Math.sin(th), ny: Math.cos(th), a: a[3] / 2.2, p: rnd() * 6.28 + i };
    });
  }
  var t = 0, last = 0, raf = 0, on = false, vis = true, SY = W.scrollY, lastSY = SY, vS = 0, vSp = 0, dip = 0, vdip = 0, hov = null, gh = 0, held = null;
  var beaten = false, calm = false, reoP = false, lastIn = 0, lastSync = 0, odd = false, formedAt = -1, still = false, entryT0 = -1;
  var AIR = 9, PMAX = 0, ptx = 0, pty = 0, pxs = 0, pys = 0, launched = false, firstT = -1;
  function launch() {
    var i, k;
    if (!launched) {
      var any = false, all = true;
      for (i = 0; i < K.length; i++) { k = K[i]; if (k.born === -2) any = true; else if (!k.wait && k.img && k.born < 0) all = false; }
      if (!any) return;
      if (firstT < 0) firstT = t;
      if (!(all || t - firstT > (coarse ? 0.35 : 0.6) || !live)) return;
      launched = true;
    }
    for (i = 0; i < K.length; i++) {
      k = K[i];
      if (k.born !== -2) continue;
      if (entryT0 >= 0 && t - entryT0 > slot(k) + 0.3) k.late = true;
      k.born = t + entryDelay(k);
    }
  }
  function slot(k) { var rank = 0, dk = Math.hypot(k.sx0 - lcx, k.sy0 - lcy); K.forEach(function (o) { if (Math.hypot(o.sx0 - lcx, o.sy0 - lcy) < dk) rank++; }); return 0.06 + rank * (live ? 0.075 : 0.03); }
  function entryDelay(k) {
    // the cards come out of the light from the centre outward, about a fifth of a second apart (a reduced-motion page
    // only fades them in)
    if (entryT0 < 0) entryT0 = t;
    var rank = 0, dk = Math.hypot(k.sx0 - lcx, k.sy0 - lcy);
    K.forEach(function (o) { if (Math.hypot(o.sx0 - lcx, o.sy0 - lcy) < dk) rank++; });
    return Math.max(0, entryT0 + 0.06 + rank * (live ? 0.075 : 0.03) - t);
  }

  function step(k, dt, sp) {
    if (k.held) return;
    var u = clamp((sp - k.gd) / 0.56, 0, 1), gp = live ? S(u) : 0, gr = S(Math.min(1, 1.6 * u)), gs = S((u - 0.15) / 0.85);
    k.u = u; k.gp = gp;
    // round 7: landing while the page is scrolled down, it is pressed into its place, harder the faster the scroll, and
    // rocks once on its own axis (the springs give it back: one small settle, so it lands, it does not just stop)
    if (live && gp >= 0.999 && !k.landed) { k.landed = 1; if (vS > 30) { var kick = clamp(120 + 0.3 * vS, 0, 480); k.vz -= kick; k.vrx += kick * 0.12 * k.fv; } }
    else if (gp < 0.9) k.landed = 0;
    // the air at the card's place, in screen pixels, then into the card's own depth
    var amp = AIR * (0.5 + 0.5 * k.near) * (0.75 + 0.25 * Math.sin(2 * Math.PI * t / 23 + gustP)) * (live ? 1 : 0);
    var dx = 0, dy = 0, dz = 0, ty = 0, tx = 0, roll = 0;
    for (var i = 0; i < 3; i++) {
      var w = WAVE[i], ph = w.kx * k.sx0 + w.ky * k.sy0 - w.w * t + w.p, s = Math.sin(ph), c = Math.cos(ph);
      dx += w.a * s * w.nx; dy += w.a * s * w.ny; dz += w.a * Math.sin(ph + 2.1);
      tx += w.a * c * w.nx; ty += w.a * c * w.ny; roll += w.a * Math.sin(ph * 0.7 + 1.3);
    }
    var dep = (P - k.z) / P, h = k.h, free = (1 - h) * (1 - gh * 0.5 * (k === hov ? 0 : 1));
    var par = (2 + 6 * k.near) * (1 - h) * (1 - gp);
    var txw = (k.wx || 0) + dx * amp * dep * free - pxs * par, tyw = (k.wy || 0) + dy * amp * dep * free + dip * (1 - gp) * (1 - h) - pys * par * 0.6, tzw = k.z0 + dz * 22 * free;
    var trz = k.r0 + roll * 0.9 * free, try_ = k.ry0 * (1 - h) + tx * 3 * free, trx = k.rx0 * (1 - h) - ty * 3 * free, ts = 1;
    // its neighbours make room around the card under the pointer, slowly (at most 10 px)
    if (hov && hov !== k && gp < 0.6) {
      var ex = k.sx - hov.lsx, ey = k.sy - hov.lsy, ed = Math.hypot(ex, ey), Rn = hov.w0 * hov.ld * 1.4;
      if (ed > 1 && ed < Rn) { var pu = 10 * (1 - ed / Rn) * gh * dep; txw += ex / ed * pu; tyw += ey / ed * pu; }
    }
    // the card under the pointer (or the keyboard) holds still: its centre stays on the spot where it was found (or the
    // spot it was brought to, for a waiting card), it faces you, comes forward and grows 3%. Round 5 (Daniel: "să se facă
    // crisp și frumoase când la hover, ca să le vezi exact ce scrie pe ele și eventual să și îndrepte"): it comes at least
    // 60 px forward, and a far card comes to at least 86% of the size it has at depth 0, so its words can be read; it
    // straightens to within 1.5 degrees of level; the canvas hands it to its own crisp picture (see draw)
    // (the spot itself eases off the words with the hold: lqx, lqy)
    var spx = k.lsx + (k.lqx || 0) * h, spy = k.lsy + (k.lqy || 0) * h;
    if (h > 0.001 && k.lsx != null) {
      tzw = mix(tzw, Math.max(k.zl + 60, P * (1 - 1 / 0.86)), h);
      txw = mix(txw, (spx - ox) * (P - k.z) / P + ox - k.hx, h);
      tyw = mix(tyw, (spy - oy) * (P - k.z) / P + oy - k.hy, h);
      trz = mix(trz, clamp(k.r0 * 0.12, -1.5, 1.5), h); ts = 1 + 0.03 * h;
    }
    // the entrance: thrown out of the light at the centre along its ray
    // the gather: carried on an arc and laid into its place in the ending (rotation leads, size lags)
    // Round 7 (Daniel, 18 Dec: "mai multă mișcare când se adună"): round 4's arc to one side gives way to the vortex
    // (hero-cards.js swirl: carried clockwise round the ending's middle, turning with it, unwinding into its place); the
    // toss is higher (a card comes up to 190 px toward you mid-flight, the near ones 110, and lands back on the table:
    // 10 to 16% bigger at the top of its flight); it flutters as paper does (up to 22 degrees about its upright, 12 about
    // its width, each card its own way); and it banks harder while it flies (below)
    var fly = 0;
    if (gp > 0) {
      var ax = k.gx - k.hx, ay = k.gy - k.hy, hk = HK(), sw = [0, 0, 0];
      fly = Math.sin(Math.PI * gp);
      txw = mix(txw, ax, gp); tyw = mix(tyw, ay + ride, gp);
      if (hk && hk.swirl) { sw = hk.swirl(k.hx + txw, k.hy + tyw, gp, bmx, bmy); txw += sw[0]; tyw += sw[1]; }
      tzw = mix(tzw, k.gz + 26 * h, gp) + fly * (k.front ? 110 : 190);
      trz = mix(trz, mix(k.gr, k.gr * 0.15, h), gr) + sw[2]; try_ = mix(try_, k.gry * (1 - h), gr) + k.fu * 22 * fly * (1 - h); trx = mix(trx, k.grx * (1 - h), gr) + k.fv * 12 * fly * (1 - h); ts = mix(ts, k.gs * (1 + 0.18 * h), gs);
    }
    // banking: a card leans into its own velocity (not the one under the pointer); round 7: up to twice as far in flight
    var bank = 1 - h, bf = 1 + 1.2 * fly;
    trz += clamp(k.vx * 0.008 * bf, -5 * bf, 5 * bf) * bank; try_ += clamp(k.vx * 0.018 * bf, -9 * bf, 9 * bf) * bank; trx += clamp(-k.vy * 0.018 * bf, -9 * bf, 9 * bf) * bank;
    // springs: period 1.5 s x sqrt(size) and damping 0.72 in the air; stiffer as it lands (k 165, 0.56); critically damped
    // at 0.42 s under the pointer
    var om = 2 * Math.PI / (1.5 * k.mass), kk = om * om, ze = 0.72;
    if (k.entry) { var ok = 2 * Math.PI / 1.4; kk = mix(kk, ok * ok, k.entry); ze = mix(ze, 1, k.entry); }
    kk = mix(kk, 165, gp * gp); ze = mix(ze, 0.56, gp);
    if (h > 0.01) { kk = mix(kk, 224, h * (1 - gp)); ze = mix(ze, 1, h * (1 - gp)); }
    // (round 5: under the pointer the turn settles with a whisper of give, damping 0.8: paper laid flat by a hand)
    var cd = 2 * ze * Math.sqrt(kk), kr = kk * 1.6, cr = 2 * mix(Math.min(1, ze + 0.05), 0.8, h * (1 - gp)) * Math.sqrt(kr);
    var n = Math.ceil(dt * 120), h1 = dt / n;
    for (var j = 0; j < n; j++) {
      k.vx += (kk * (txw - k.x) - cd * k.vx) * h1; k.x += k.vx * h1;
      k.vy += (kk * (tyw - k.y) - cd * k.vy) * h1; k.y += k.vy * h1;
      k.vz += (kk * (tzw - k.z) - cd * k.vz) * h1; k.z += k.vz * h1;
      k.vs += (kk * (ts - k.s) - cd * k.vs) * h1; k.s += k.vs * h1;
      k.vrz += (kr * (trz - k.rz) - cr * k.vrz) * h1; k.rz += k.vrz * h1;
      k.vry += (kr * (try_ - k.ry) - cr * k.vry) * h1; k.ry += k.vry * h1;
      k.vrx += (kr * (trx - k.rx) - cr * k.vrx) * h1; k.rx += k.vrx * h1;
    }
    // the hard cap (as the DOM fold): a hovered card's centre stays within 4 px of where the pointer came onto it
    if (h > 0.05 && k.lsx != null && gp < 0.5) {
      var dq = P / Math.max(80, P - k.z), qx = ox + (k.hx + k.x - ox) * dq - spx, qy = oy + (k.hy + k.y - oy) * dq - spy, qd = Math.hypot(qx, qy);
      if (qd > 4) { var f2 = (1 - 4 / qd) / dq; k.x -= qx * f2; k.y -= qy * f2; k.vx *= 0.5; k.vy *= 0.5; }
    }
  }
  // round 7: a landed card is drawn in the heart's frame (raised and grown inside the stage, hero-cards.js frameAt):
  // fx, fy, fs are where it is drawn and how big; the canvas, the links and every test of where a card is use them
  function fpos(k) {
    var X = k.hx + k.x, Y = k.hy + k.y, S0 = k.s, w = k.gp || 0, F = FRg;
    if (F && w > 0 && (F.G !== 1 || F.r)) { var G = 1 + (F.G - 1) * w; X = F.cx + (X - F.cx) * G; Y = F.cy + (Y - F.cy) * G - F.r * w; S0 *= G; }
    k.fx = X; k.fy = Y; k.fs = S0;
  }
  function proj(k) { fpos(k); var d = P / Math.max(80, P - k.z); k.sx = ox + (k.fx - ox) * d; k.sy = oy + (k.fy - oy) * d; k.sd = d; }

  // the order the sheets are drawn in (and the links stacked in), per stage: a pair that overlaps never swaps (no pop);
  // a pair that does not takes the depth order, so a card lifted in its flight draws over the ones it passes. The hand's
  // own order wins once its cards are a third of the way there (the one swap, mid-flight, as the DOM fold does it)
  function reorder() {
    var changed = false;
    ORD.forEach(function (l) {
      for (var pass = 0; pass < 2; pass++) for (var i = 0; i < l.length - 1; i++) {
        var a = l[i], b = l[i + 1], fa = a.ord != null && a.gp > 0.35, fb = b.ord != null && b.gp > 0.35;
        var ka = fa ? 1e4 + a.ord : a.z, kb = fb ? 1e4 + b.ord : b.z;
        if (ka <= kb + (fa || fb ? 0 : 40)) continue; // 40 px of depth before two cards trade places (each trade restacks the links)
        if (!(fa && fb) && overlap(a, b)) continue;
        l[i] = b; l[i + 1] = a; changed = true;
      }
    });
    return changed;
  }
  function radius(k) { return 0.5 * Math.hypot(k.w0, k.h0) * k.sd * (k.fs || k.s); }
  function overlap(a, b) { var r = radius(a) + radius(b); return Math.abs(a.sx - b.sx) < r && Math.abs(a.sy - b.sy) < r && Math.hypot(a.sx - b.sx, a.sy - b.sy) < r; }

  // ---- drawing ----------------------------------------------------------------------------------------------------
  var LIGHT = (function () { var x = -0.42, y = -0.58, z = 0.7, l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; })();
  var occ = new Float32Array(24 * 4);
  // lens strength per device: [smear length, ring width, ring depth past the hole (in ring widths), edge smear]
  var LENS_D = [1, 1, 0.3, 1], LENS_M = [1.75, 1.45, 0.55, 1.6];
  function draw(sp) {
    if (!gl || lost || !fbo) return;
    var n = 0, m = 0, filmL = -1, filmY = 1, fx, fy, eyeK = null, nowB = performance.now(), hb = HK(), bon = beaten && hb && hb.beat;
    // (round 7: the heart hangs from its notch as it is now, raised and grown in the stage)
    var Bx = bcx, By = FRg ? FRg.cy + (bby + ride - FRg.cy) * FRg.G - FRg.r : bby + ride;
    ORD[0].concat(ORD[1]).forEach(function (k) {
      if (!k.ready || k.a <= 0.002 || n >= 32) return;
      if (k.eye) eyeK = k;
      // a held card shows its own picture, crisp at the screen's pixels (the link's image, .hk-sharp): once that is in,
      // the canvas leaves it out (no ghost of the lens around it)
      if (k.sharp && nowB - k.sharp > 260) return;
      // the beat (round 5): out along its own radius and a little bigger, on top of the springs; the links are not moved
      // by it (a swell this short does not change what is under the pointer). Round 6: out from the heart's base (bby,
      // where it hangs), not its middle, so the middle moves too; and the heart's middle comes forward on each beat, a
      // dome (26 px at its middle at the lub's peak, 8 px at its rim), as a swelling volume would. The card under the
      // pointer stays still; the heart around it beats.
      var bb = bon && k.gp > 0.99 ? hb.beat.at(nowB, hb.beat.wave * Math.hypot(k.gx - bcx, k.gy - bby)) * k.gp * (1 - clamp(k.h * 2, 0, 1)) : 0, bdm = 0;
      // (round 7: the dome at 40% too, 10 px at the middle at the lub's peak, 3 px at the rim)
      if (bb && mode === "heart") { var qx = (k.gx - bmx) / bhw, qy = (k.gy - bmy) / bhh; bdm = bb / (hb.beat.amp || 0.022) * 0.4 * (8 + 18 * (1 - Math.min(1, qx * qx + qy * qy))); }
      var o = n * 16;
      if (k.fx == null) fpos(k);
      idata[o] = k.fx + (k.fx - Bx) * bb; idata[o + 1] = k.fy + (k.fy - By) * bb; idata[o + 2] = k.z + bdm; idata[o + 3] = k.fs * (1 + bb);
      idata[o + 4] = k.rz * R2D; idata[o + 5] = k.ry * R2D; idata[o + 6] = k.rx * R2D; idata[o + 7] = k.bend || 0;
      idata[o + 8] = k.w0; idata[o + 9] = k.h0; idata[o + 10] = k.layer; idata[o + 11] = k.a; idata[o + 12] = k.fd || 0; idata[o + 13] = k.fw; idata[o + 14] = clamp(k.h, 0, 1);
      // (round 7: the heart's outline closes on a tile over the last quarter of its flight; until it has landed it is let
      // out by the tile's own distance from its place too, so a tile still on its way is never cut where it is)
      var hmk = hm ? S(((k.gp || 0) - 0.75) / 0.25) : 0;
      idata[o + 15] = hmk > 0 ? 1 + ((1 - hmk) * 0.6 * hm.h + Math.hypot(k.fx - k.gx, k.fy - k.gy - ride)) * dpr : 0;
      n++;
      if (k.vid) { filmL = k.layer; filmY = k.vid.ar; }
      if (m < 24) { var r = radius(k) * 1.04 + 2; occ[m * 4] = k.sx * dpr; occ[m * 4 + 1] = (shh - k.sy) * dpr; occ[m * 4 + 2] = r * dpr; m++; }
    });
    if (gpuQ && !gpuQ.busy) { gpuQ.q = gl.createQuery(); gl.beginQuery(gpuQ.TIME_ELAPSED_EXT, gpuQ.q); gpuQ.busy = 1; }
    // the cards, into their own picture
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, bw, bh);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (n && tex) {
      gl.useProgram(progC);
      gl.uniform4f(U.cu_view, sw, shh, P, 0); gl.uniform2f(U.cu_o, ox, oy);
      gl.uniform3f(U.cu_paper, paper[0], paper[1], paper[2]); gl.uniform3f(U.cu_light, LIGHT[0], LIGHT[1], LIGHT[2]);
      gl.uniform4f(U.cu_look, phone ? 8 : 10, phone ? 0.3 : 0.38, 0, 1.35 * dpr); gl.uniform1f(U.cu_ia, texW / Math.max(1, texH));
      fx = filmY > 1 ? 1 / filmY : 1; fy = filmY < 1 ? filmY : 1;
      gl.uniform4f(U.cu_film4, filmL, fy, fx, 0);
      // round 7: the phone's heart outline (hero-cards.js one()): its tip and a unit, in device pixels; it swells with the
      // beat, from the notch
      if (hm) {
        var b0 = bon ? hb.beat.at(nowB, 0) : 0, tipY = By + (hm.top + 1.1036 * hm.u + ride - By) * (1 + b0);
        gl.uniform4f(U.cu_hm, Bx * dpr, (shh - tipY) * dpr, hm.u * (1 + b0) * dpr, 0);
      } else gl.uniform4f(U.cu_hm, 0, 0, 1, 0);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex); gl.uniform1i(U.cu_tex, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, film); gl.uniform1i(U.cu_film, 1);
      gl.bindBuffer(gl.ARRAY_BUFFER, ibuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, idata, 0, n * 16);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindVertexArray(vaoC); gl.drawElementsInstanced(gl.TRIANGLES, nIdx, gl.UNSIGNED_SHORT, 0, n);
      gl.bindVertexArray(null); gl.disable(gl.BLEND);
    }
    // the lens, onto the screen
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, bw, bh);
    gl.useProgram(progL);
    var sh0 = Math.min(sw, shh), lens = 1 - S(sp / 0.3), hole = 1 - S(sp / 0.16);
    // the ring (a: 0.11 of the short side): its strongest smear a third of a ring-width outside the hole, as wide as 0.62
    // of a ring-width, up to 0.46 of one long; the hole fades cards into the paper inside 95% of the free radius
    var A = clamp(0.11 * sh0, 39, 125), LK = phone ? LENS_M : LENS_D, peak = Math.min(holeR + LK[2] * A, clamp(0.312 * sh0, 110, 350) - A * 0.7);
    // round 6: around the eye the nearest cards sit close (Daniel: no moat), so the ring rides their inner edges, softer
    // (a tenth of a ring-width out, 70% as wide and 40% of the smear): they read, and the light still bends toward the middle
    var eyeL = eyeHole && !phone ? 0.4 : 1, eyeW = eyeHole && !phone ? 0.7 : 1;
    if (eyeHole && !phone) peak = Math.min(peak, holeR + 0.1 * A);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, fboTex); gl.uniform1i(U.lu_cards, 0);
    gl.uniform2f(U.lu_res, bw, bh); gl.uniform2f(U.lu_c, lcx * dpr, (shh - lcy) * dpr);
    gl.uniform4f(U.lu_ring, peak * dpr, 0.62 * A * LK[1] * eyeW * dpr, 0.46 * A * LK[0] * dpr * lens * eyeL, 0.94 * hole);
    gl.uniform2f(U.lu_hole, holeR * 0.55 * dpr, holeR * 0.95 * dpr);
    gl.uniform4f(U.lu_edge, 0.034 * sh0 * LK[3] * dpr * mix(0.4, 1, lens), 0.9, 1.45, 0);

    gl.uniform3f(U.lu_paper, paper[0], paper[1], paper[2]);
    gl.uniform4fv(U.lu_occ, occ); gl.uniform1i(U.lu_n, m);
    if (eyeK) { var es = eyeK.sd * eyeK.s * dpr; gl.uniform4f(U.lu_eye, eyeK.sx * dpr, (shh - eyeK.sy) * dpr, (eyeK.w0 * es / 2 + dpr) * Math.cos(eyeK.ry * R2D), (eyeK.h0 * es / 2 + dpr) * Math.cos(eyeK.rx * R2D)); gl.uniform2f(U.lu_eyr, Math.cos(eyeK.rz * R2D), Math.sin(eyeK.rz * R2D)); }
    else gl.uniform4f(U.lu_eye, 0, 0, 0, 0);
    gl.bindVertexArray(vaoL); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null);
    if (gpuQ && gpuQ.busy === 1) { gl.endQuery(gpuQ.TIME_ELAPSED_EXT); gpuQ.busy = 2; }
    if (gpuQ && gpuQ.busy === 2 && gl.getQueryParameter(gpuQ.q, gl.QUERY_RESULT_AVAILABLE)) {
      if (!gl.getParameter(gpuQ.GPU_DISJOINT_EXT)) gpuMs.push(gl.getQueryParameter(gpuQ.q, gl.QUERY_RESULT) / 1e6);
      gl.deleteQuery(gpuQ.q); gpuQ.busy = 0;
      if (gpuMs.length > 600) gpuMs.shift();
    }
    stats.frames++;
  }
  // the film of a card (Steam's pour after load, Routine's bottle on hover, as site/hero-cards.js chooses): its frames
  // go into the film texture while it plays
  var filmScan = -9;
  function films() {
    var any = null, scan = t - filmScan > 0.5;
    if (scan) filmScan = t;
    K.forEach(function (k) {
      if (scan && !k.v && k.el.hasAttribute("data-v")) k.v = k.el.querySelector("video");
      var v = k.v;
      k.vid = null;
      if (v && !v.paused && v.readyState >= 2 && v.videoWidth) { any = k; k.vid = { el: v, ar: (v.videoWidth / v.videoHeight) / (k.w0 / k.h0) }; }
    });
    if (!any) return false;
    var v = any.vid.el;
    films.fresh = v.currentTime !== films.t;
    if (films.fresh) {
      films.t = v.currentTime;
      gl.bindTexture(gl.TEXTURE_2D, film);
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v); } catch (e) { any.vid = null; }
    }
    return true;
  }

  // ---- the links follow the drawn cards ----------------------------------------------------------------------------
  function sync(k, force) {
    fpos(k);
    var s = "translate3d(" + (k.fx - k.hx).toFixed(1) + "px," + (k.fy - k.hy).toFixed(1) + "px," + k.z.toFixed(1) + "px) rotate(" + k.rz.toFixed(2) + "deg) rotateY(" + k.ry.toFixed(2) + "deg) rotateX(" + k.rx.toFixed(2) + "deg) scale(" + k.fs.toFixed(4) + ")";
    if (s !== k.lt || force) { k.lt = s; k.el.style.transform = s; stats.writes++; }
  }
  function stack() {
    ORD.forEach(function (l) { l.forEach(function (k, i) { var z = k.sharp ? "60" : String(i + 1); if (k.zi !== z) { k.zi = z; k.el.style.zIndex = z; } }); });
  }

  // ---- the loop ----------------------------------------------------------------------------------------------------
  var stats = { frames: 0, writes: 0, ticks: 0, mode: "", why: "" };
  function frame(now) {
    raf = 0;
    if (!on || !vis || lost) return;
    stats.ticks++;
    var idle = live && !hov && !held && now - lastIn > 2500 && entryT0 >= 0 && t - entryT0 > 4;
    // at rest, with nobody touching the page, the air moves under a third of a pixel a frame: every other frame is
    // enough on a 60 Hz screen (the springs integrate the time that passed either way)
    odd = !odd;
    if (idle && odd && sp0 <= 0) { raf = requestAnimationFrame(frame); return; }
    var dt = clamp((now - last) / 1000, 0.001, 0.05); last = now; t += dt;
    launch();
    // on a touch screen at 2x, the density guard: from 1 s after the opening (past the page's own loading work), every
    // 40 frames drawn at the full rate are looked at; a median over 24 ms (slow from the start, or a phone that heats up
    // later) drops the canvas to 1.5x for good
    if (dpr > 1.5 && coarse && entryT0 >= 0 && slowT && t - entryT0 > 1 && !idle) {
      slowT.push(dt);
      if (slowT.length >= 40) { slowT.sort(); if (slowT[20] > 0.024) { touchCap = 1.5; size(); slowT = null; } else slowT = []; }
    }
    var sp = live ? clamp((SY - secTop) / yF, 0, 1) : 0; sp0 = sp;
    // landed cards wait just under the words until the words reach their place (Ilinca's ride, Tudor's QA 2, N1)
    ride = live ? Math.max(0, (1 - sp) * yF - clr) : 0;
    // the scroll as inertia: its velocity low-passed (90 ms), its acceleration pushes the cards (they lag when it starts,
    // ride while it is steady, swing back when it stops), through a spring of 0.9 s, damping 0.6
    var vr = (SY - lastSY) / dt; lastSY = SY;
    vS += (vr - vS) * (1 - Math.exp(-dt / 0.09));
    var acc = (vS - vSp) / dt; vSp = vS;
    var din = clamp(0.0009 * acc, -22, 22), om = 2 * Math.PI / 0.9;
    for (var j = 0, nn = Math.ceil(dt * 120), hh = dt / nn; j < nn; j++) { vdip += (om * om * (din - dip) - 2 * 0.6 * om * vdip) * hh; dip += vdip * hh; }
    gh += ((hov ? 1 : 0) - gh) * Math.min(1, dt * 3);
    var pl = 1 - Math.exp(-dt / 0.35); pxs += (ptx - pxs) * pl; pys += (pty - pys) * pl;
    // round 5: the beat goes on while the ending is formed and on the screen (sec.hk.beat, one clock with the DOM fold).
    // Formed, beating, nobody touching the page and nothing settling: only the beat moves, so the frame is the beat and
    // the draw (the springs are at rest; the links stay where they are)
    var hb = HK(), hv = beaten && hb && hb.heartVis && hb.heartVis();
    FRg = hb && hb.frame ? hb.frame() : null; // (round 7)
    if (hv && calm && !hov && !held && !playing && now - lastIn > 400) { last = now; if (hb.beat) hb.beat.tick(now); draw(sp0); stats.beatF = (stats.beatF || 0) + 1; raf = requestAnimationFrame(frame); return; }
    var formed = live && K.length > 0, moving = false, stirring = false;
    for (var i = 0; i < K.length; i++) {
      var k = K[i];
      k.h += (k.ht - k.h) * Math.min(1, dt * 8);
      // the entrance: thrown out of the light (burst) or faded in where it lies (drift); a reduced-motion page fades
      if (k.ready && k.born >= 0 && t >= k.born && k.a < 1) {
        if (k.a === 0 && live && ENTRY === "burst" && !k.wait && !k.late) {
          // born 40% of the way in toward the centre and 260 px deeper, moving outward
          // born 62% of the way in toward the lens's centre (in its hole, where the light hides the birth), 300 px deeper,
          // launched outward at the one speed that makes a critically damped spring decay without overshoot: fast out of
          // the centre, settling into its place (x(t) = x0 e^-wt)
          var zb = k.z0 - 300, sx = k.sx0 + (lcx - k.sx0) * 0.62, sy = k.sy0 + (lcy - k.sy0) * 0.62, dz = (P - zb) / P;
          k.x = ox + (sx - ox) * dz - k.hx; k.y = oy + (sy - oy) * dz - k.hy; k.z = zb; k.s = 0.9;
          var wo = 2 * Math.PI / 1.4;
          k.vx = -k.x * wo; k.vy = -k.y * wo; k.vz = 300 * wo; k.vs = 0.1 * wo; k.entry = 1;
        }
        if (!stats.first) stats.first = Math.round(performance.now());
        k.a = Math.min(1, k.a + dt / (live ? (ENTRY === "burst" && !k.late ? 0.16 : k.late ? 0.35 : 0.7) : 0.45));
        if (k.a >= 1 && !stats.all && K.every(function (o) { return o.wait || o.a >= 1; })) stats.all = Math.round(performance.now());
      }
      if (k.entry) k.entry = Math.max(0, k.entry - dt / 2.2);
      step(k, dt, sp);
      k.bend = clamp(0.025 - k.vz * 0.00045 + Math.hypot(k.vx, k.vy) * 0.00004, -0.07, 0.08) * (1 - clamp(k.h, 0, 1)); // held: flat, as its own picture
      proj(k);
      // under the words (they move up with the scroll inside the section), the whole card goes pale; the card under the
      // pointer or the keyboard never does
      // (Tudor's QA 2, N1: judged on the card's own turned footprint (a grid of points), not a bigger box, and with hysteresis, so a card
      // that has landed clear of the words is solid and one passing under two lines goes pale once, not twice)
      var hk1 = HK(), ft = 0;
      if (k.h > 0.5 || !hk1 || !hk1.pale) k.pOn = false;
      else {
        var lo = hk1.lift ? hk1.lift() : 0, ky = k.sy - lo; // (the stages' lift, round 5)
        var hw2 = k.w0 * k.sd * k.s / 2, hh2 = k.h0 * k.sd * k.s / 2, fl2 = Math.min(1, Math.min(k.gp || 0, 1 - (k.gp || 0)) * 6 + (k.entry || 0)), sh2 = live ? SY - secTop : 0;
        var ahead = function () { var m = 0; for (var T = 0.2; T < 0.5; T += 0.2) m = Math.max(m, hk1.under(k.sx + k.vx * k.sd * T, ky + k.vy * k.sd * T, hw2, hh2, k.rz, WB, clamp(sh2 + vS * T, 0, Dst), fl2)); return m; };
        ft = hk1.pale(k, hk1.under(k.sx, ky, hw2, hh2, k.rz, WB, clamp(sh2, 0, Dst), fl2), t, ahead);
      }
      var fd0 = k.fd || 0; k.fd = fd0 + (ft - fd0) * (1 - Math.exp(-dt / (ft > fd0 ? 0.04 : 0.07))); // pale fast, back a little slower (round 7: 0.07 s, was 0.12)
      if (Math.abs(k.fd - ft) > 0.01 || k.pP) stirring = true;
      if (!(k.u >= 0.999)) formed = false;
      var spd = Math.abs(k.vx) + Math.abs(k.vy) + Math.abs(k.vz) * 0.5 + Math.abs(k.vs) * 100;
      if (spd > 0.6 || (k.a > 0 && k.a < 1)) stirring = true;
      if (spd > 24 || (k.a > 0 && k.a < 1) || k.entry > 0 || Math.abs(k.h - k.ht) > 0.01 || (k.u > 0 && k.u < 1)) moving = true;
    }
    if (formed && !beaten) { beaten = true; if (hb && hb.beat) hb.beat.start(now); sec.classList.add("hk-formed"); }
    if (sp < 0.9 && beaten) { beaten = false; if (hb && hb.beat) hb.beat.stop(); sec.classList.remove("hk-formed"); }
    if (hb && hb.beat) hb.beat.tick(now);
    calm = formed && !moving && !stirring && !reoP;
    playing = films();
    var reo = reorder(); reoP = reo;
    // only the film changes (the cards still): a frame is drawn when the film has a new one, not at the screen's rate
    if (moving || stirring || reo || !playing || films.fresh || hov) draw(sp);
    // the links: every frame while anything travels, five times a second at rest (the air moves them a pixel at most)
    if (moving || hov || now - lastSync > 200 || reo) {
      lastSync = now;
      for (i = 0; i < K.length; i++) if (!K[i].held) sync(K[i]);
      if (reo) stack();
    }
    // done: a reduced-motion still once every card is in; the ending formed, beaten and still; nothing to draw at all
    if (!live && K.every(function (k) { return k.a >= 1 || !k.ready; }) && K.some(function (k) { return k.ready; })) { if (K.every(function (k) { return k.ready; })) return; }
    if (formed && !hv && !stirring && !hov && !held && !playing) return;
    raf = requestAnimationFrame(frame);
  }
  var sp0 = 0, playing = false, modOff = false;
  function wake() { if (!raf && on && vis && !lost) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function poke() { lastIn = performance.now(); wake(); }

  // ---- handing over --------------------------------------------------------------------------------------------------
  function copy(a, b) { ["x", "y", "z", "rz", "ry", "rx", "s", "vx", "vy", "vz", "vrz", "vry", "vrx", "vs"].forEach(function (f) { if (typeof a[f] === "number") b[f] = a[f]; }); }
  function toDOM(why) {
    // the drawn fold steps aside: the links (already at the drawn poses) show their own pictures, Ilinca's loop goes on
    // from where the drawn cards were
    on = false; stats.why = why; stats.mode = "dom";
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    var h = HK();
    if (h) { var C = h.C(); K.forEach(function (k) { for (var i = 0; i < C.length; i++) if (C[i].el === k.el) { copy(k, C[i]); C[i].zi = ""; } }); }
    K.forEach(function (k) { k.el.style.zIndex = ""; k.zi = ""; });
    sec.classList.add("hk-glx"); sec.classList.remove("hk-gl");
    if (canvas) canvas.style.visibility = "hidden";
    waiting(true);
    if (h) h.poke();
  }
  function toGL() {
    if (lost || !gl) return;
    var h = HK();
    if (h) { var C = h.C(); K.forEach(function (k) { for (var i = 0; i < C.length; i++) if (C[i].el === k.el) copy(C[i], k); }); }
    readCards(); readEndings(); size();
    launched = true;
    K.forEach(function (k) { if (k.ready) { k.a = 1; k.born = 0; k.entry = 0; } });
    on = true; stats.mode = "gl";
    // the first frame is drawn before the links hide their pictures: the same rAF, so the two never show apart
    requestAnimationFrame(function (now) {
      last = now;
      if (canvas) canvas.style.visibility = "";
      frame(now);
      sec.classList.add("hk-gl"); sec.classList.remove("hk-glx");
      waiting(false);
      K.forEach(function (k) { sync(k, true); });
      stack();
    });
  }
  // the waiting cards (desktop): in the DOM fold they stay out of the tab order until the heart has them; the drawn fold
  // brings a focused one in along its ray, so there they are always in it
  function waiting(dom) {
    domMode = dom;
    if (dom) domWait(); else [].forEach.call(sec.querySelectorAll(".hk-w"), function (el) { el.removeAttribute("tabindex"); });
  }

  // ---- start -------------------------------------------------------------------------------------------------------
  var bg = getComputedStyle(sec).backgroundColor, m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(bg);
  var ok = false;
  try { ok = !!m && (m[4] == null || +m[4] > 0.99) && !document.documentElement.classList.contains("m-sky") && initGL(); } catch (e) { ok = false; }
  if (!ok) { toDOM(gl ? "software or shader" : "no webgl2"); return; }
  paper = [m[1] / 255, m[2] / 255, m[3] / 255];
  stats.t = { script: T0, gl: Math.round(performance.now()) };
  readCards(); readEndings(); air(); size();
  if (late) {
    // the DOM fold keeps the screen (Ilinca's loop moves it) while the pictures go into the canvas, hidden till then
    stats.mode = "dom"; stats.late = true; canvas.style.visibility = "hidden"; waiting(true);
    uploadAll(toGL);
  } else {
    on = true; stats.mode = "gl"; domMode = false;
    draw(0);
    K.forEach(function (k) { sync(k, true); });
    stack();
    uploadAll();
  }
  sec.hkgl = { lens: function () { return { lcx: lcx, lcy: lcy, holeR: holeR, gapT: gapT, gapB: gapB, sw: sw, shh: shh, dpr: dpr }; }, stats: stats, gpu: function () { return gpuMs.slice(); }, K: function () { return K; }, lose: function () { var e = gl && gl.getExtension("WEBGL_lose_context"); return e; } };

  // ---- events --------------------------------------------------------------------------------------------------------
  // a mod chosen without a reload (beta's MODS: the sky turns the page see-through): the opaque canvas steps aside for the
  // DOM fold, and takes over again when the mod is off (Tudor's QA, M4)
  if (W.MutationObserver) new MutationObserver(function () {
    var sky = document.documentElement.classList.contains("m-sky");
    if (sky && on) { modOff = true; toDOM("mod"); }
    else if (!sky && modOff && !on && gl && !lost) { modOff = false; toGL(); }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  W.addEventListener("scroll", function () { SY = W.scrollY; poke(); }, { passive: true });
  var rq = 0;
  W.addEventListener("resize", function () {
    cancelAnimationFrame(rq);
    rq = requestAnimationFrame(function () {
      if (!on) return;
      var h = HK(); if (h) h.measure();
      var changed = readCards();
      air(); readEndings();
      if (changed && gl) { if (tex) gl.deleteTexture(tex); tex = null; texN = 0; uploadAll(); }
      size(); K.forEach(function (k) { sync(k, true); }); stack(); poke();
    });
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!on) return; var h = HK(); if (h) h.measure(); readCards(); readEndings(); poke(); });
  var hush = function () { var h = HK(); if (!vis && h && h.beat) h.beat.sleep(); };
  if (W.IntersectionObserver) new IntersectionObserver(function (es) { vis = es[es.length - 1].isIntersecting && !document.hidden; hush(); wake(); }).observe(sec);
  document.addEventListener("visibilitychange", function () { vis = !document.hidden && sec.getBoundingClientRect().bottom > 0; hush(); wake(); });
  // the pointer and the keyboard: the card under it holds still (see step); pressed, it does not move a hair until the
  // button is up, so the click lands on what was pressed
  [].forEach.call(sec.querySelectorAll(".hk-c"), function (el) {
    var enter = function (e) {
      var k = byEl.get(el);
      if (!on || !k || K.indexOf(k) < 0) return;
      if (!live) { el.classList.add("hk-sharp"); return; } // reduced motion: the crisp picture only, nothing moves (round 5)
      proj(k); k.lsx = k.sx; k.lsy = k.sy; k.ld = k.sd; k.zl = k.z;
      if (e && e.type === "focus" && !k.wait) {
        // its name hangs under it: a focused card low on the stage comes up until the card and its name clear the key word
        var kw = sec.querySelector(".hk-k"), kt = kw ? kw.getBoundingClientRect().top - back.getBoundingClientRect().top : 1e9, hh = k.h0 * k.ld / 2;
        if (k.lsy + hh + 40 > kt) k.lsy = Math.max(hh + 12, kt - hh - 40);
      }
      if (k.wait && !(k.u > 0.5)) { // a waiting card brought in along its ray to the frame's edge, facing you
        var dx = k.sx0 - lcx, dy = k.sy0 - lcy, hw = k.w0 * 0.55 + 24, hh = k.h0 * 0.55 + 24;
        var f = Math.min(dx ? ((dx > 0 ? sw - hw : hw) - lcx) / dx : 1e9, dy ? ((dy > 0 ? shh - hh - 80 : hh) - lcy) / dy : 1e9);
        k.lsx = lcx + dx * f; k.lsy = lcy + dy * f; k.zl = 0; k.ld = 1;
      }
      if (!k.wait && sp0 < 0.05 && HK() && HK().heldSpot) { // at rest: it rises off the words as it grows (round 5)
        var zt = Math.max(k.z + 60, P * (1 - 1 / 0.86)), dT = P / Math.max(80, P - zt), br = back.getBoundingClientRect();
        var q = HK().heldSpot(k.lsx, k.lsy, k.w0 * dT * 0.515, k.h0 * dT * 0.515, e && e.clientX != null ? e.clientX - br.left : null, e && e.clientY != null ? e.clientY - br.top : null, clamp(SY - secTop, 0, Dst), k.w0 * k.ld / 2, k.h0 * k.ld / 2);
        k.lqx = q[0]; k.lqy = q[1];
      } else { k.lqx = k.lqy = 0; }
      k.ht = 1; hov = k;
      // round 5: its own picture comes up over the canvas, crisp at the screen's pixels, and it is stacked over its
      // neighbours (it grows; the pointer stays on it)
      if (!k.sharp) { k.sharp = performance.now(); el.classList.add("hk-sharp"); }
      k.zi = "60"; el.style.zIndex = "60";
      poke();
    };
    var leave = function () { var k = byEl.get(el); if (!k) return; k.ht = 0; if (hov === k) hov = null; k.sharp = 0; el.classList.remove("hk-sharp"); k.zi = ""; stack(); poke(); };
    el.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") enter(e); });
    el.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") leave(); });
    el.addEventListener("focus", enter); el.addEventListener("blur", leave);
    el.addEventListener("pointerdown", function (e) { var k = byEl.get(el); if (e.pointerType !== "mouse" || e.button !== 0 || !on || !k) return; k.held = true; held = k; });
  });
  var release = function () { if (held) { held.held = false; held.vx = held.vy = held.vz = held.vs = held.vrz = held.vry = held.vrx = 0; held = null; poke(); } };
  W.addEventListener("pointerup", release); W.addEventListener("pointercancel", release); W.addEventListener("blur", release);
  sec.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    lastIn = performance.now();
    if (live) { ptx = clamp((e.clientX / W.innerWidth) * 2 - 1, -1, 1); pty = clamp((e.clientY / W.innerHeight) * 2 - 1, -1, 1); wake(); }
  }, { passive: true });
  sec.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") { ptx = pty = 0; poke(); } });
  wake();
})();
