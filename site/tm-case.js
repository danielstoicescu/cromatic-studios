// tm-case (Daniel, 5 Dec 2026): the Two Minutes case page only. The shelf (Anne's two-min-boxes.html, ported: real
// buttons, keyboard, a pause, no autoplay under reduced motion), the hero taking the open box's colours, the product
// tint, the chocolate box folding out of its dieline, and the fast-forward down to the film from ten years ago.
(function () {
  "use strict";
  var D = document, H = D.documentElement;
  var RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 200); };

  // ---------- textures (Anne): the board's grain and specks, the rice-paper bag; drawn once, on idle ----------
  // r549e: a blob: URL, not the data: URL itself. The textures go into inherited custom properties (--paper, --specks,
  // --bag; the beans alone are ~1 MB as text), and every element that uses one re-reads the whole string at each style
  // recalc: with twelve window boxes, the hero's colour change cost ~110 ms a frame. A blob URL is ~60 characters
  function makeTexture(size, draw) {
    var c = D.createElement("canvas"); c.width = c.height = size; draw(c.getContext("2d"), size);
    var u = c.toDataURL("image/png");
    try { var bin = atob(u.slice(u.indexOf(",") + 1)), n = bin.length, a = new Uint8Array(n); for (var i = 0; i < n; i++) a[i] = bin.charCodeAt(i); return URL.createObjectURL(new Blob([a], { type: "image/png" })); } catch (e) { return u; }
  }
  function rand(seed) { return function () { return (seed = (seed * 16807) % 2147483647) / 2147483647; }; }
  function paperTex() {
    return makeTexture(220, function (g, n) {
      var r = rand(7), img = g.createImageData(n, n), T = Math.PI * 2 / n;
      for (var i = 0; i < n * n; i++) {
        var x = i % n, y = (i / n) | 0;
        var mott = Math.sin(x * T * 2 + Math.sin(y * T) * 2) * 6 + Math.cos(y * T * 3 + x * T) * 6;
        var v = 128 + (r() - .5) * 38 + mott * .7;
        img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255;
      }
      g.putImageData(img, 0, 0);
      for (var k = 0; k < 340; k++) {
        var x0 = r() * n, y0 = r() * n, a = r() * Math.PI, l = 2 + r() * 6;
        g.strokeStyle = r() < .55 ? "rgba(255,255,255," + (.18 + r() * .25) + ")" : "rgba(0,0,0," + (.12 + r() * .2) + ")";
        g.lineWidth = .3 + r() * .4; g.beginPath(); g.moveTo(x0, y0);
        g.quadraticCurveTo(x0 + Math.cos(a) * l / 2 + (r() - .5) * 3, y0 + Math.sin(a) * l / 2 + (r() - .5) * 3, x0 + Math.cos(a) * l, y0 + Math.sin(a) * l);
        g.stroke();
      }
    });
  }
  function speckTex() {
    return makeTexture(300, function (g, n) {
      var r = rand(42);
      for (var k = 0; k < 170; k++) {
        var x = r() * n, y = r() * n, s = .3 + r() * .7;
        g.fillStyle = "rgba(" + (40 + r() * 40) + "," + (30 + r() * 30) + "," + (30 + r() * 30) + "," + (.15 + r() * .3) + ")";
        g.beginPath(); g.ellipse(x, y, s, s * (.5 + r() * .8), r() * 3, 0, 7); g.fill();
      }
    });
  }
  function bagTex() {
    return makeTexture(600, function (g, n) {
      var r = rand(311), k, x, y;
      var beans = D.createElement("canvas"); beans.width = beans.height = n;
      var b = beans.getContext("2d"), fillTop = n * .22;
      for (k = 0; k < 300; k++) {
        x = r() * n; y = fillTop + Math.pow(r(), .8) * (n - fillTop) + 10;
        var rx = 17 + r() * 6, ry = rx * (.7 + r() * .1), a = r() * Math.PI;
        b.save(); b.translate(x, y); b.rotate(a);
        var grd = b.createRadialGradient(-rx * .3, -ry * .3, 2, 0, 0, rx), tone = r() * 25;
        grd.addColorStop(0, "rgb(" + (150 + tone) + "," + (92 + tone) + "," + (52 + tone) + ")");
        grd.addColorStop(.6, "rgb(" + (105 + tone) + "," + (60 + tone) + "," + (32 + tone) + ")");
        grd.addColorStop(1, "rgb(" + (62 + tone) + "," + (34 + tone) + "," + (18 + tone) + ")");
        b.fillStyle = grd; b.beginPath(); b.ellipse(0, 0, rx, ry, 0, 0, 7); b.fill();
        b.strokeStyle = "rgba(35,18,8,.85)"; b.lineWidth = 2.6; b.beginPath();
        b.moveTo(-rx * .8, 0); b.bezierCurveTo(-rx * .3, -ry * .35, rx * .3, ry * .35, rx * .8, 0); b.stroke();
        b.restore();
      }
      g.filter = "blur(4px)"; g.globalAlpha = .1; g.drawImage(beans, 0, 0);
      g.filter = "none"; g.globalAlpha = 1;
      g.globalCompositeOperation = "destination-over"; g.fillStyle = "#ece2cf"; g.fillRect(0, 0, n, n);
      g.globalCompositeOperation = "source-over"; g.fillStyle = "rgba(246,240,228,.5)"; g.fillRect(0, 0, n, n);
      for (k = 0; k < 140; k++) {
        x = r() * n; y = r() * n; var rad = 10 + r() * 45, light = r() < .55;
        var cg = g.createRadialGradient(x, y, 0, x, y, rad);
        cg.addColorStop(0, light ? "rgba(255,252,244," + (.25 + r() * .25) + ")" : "rgba(160,135,100," + (.05 + r() * .07) + ")");
        cg.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = cg; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
      var grain = g.getImageData(0, 0, n, n);
      for (var i = 0; i < grain.data.length; i += 4) { var v = (r() - .5) * 16; grain.data[i] += v; grain.data[i + 1] += v; grain.data[i + 2] += v; }
      g.putImageData(grain, 0, 0);
      for (k = 0; k < 120; k++) {
        g.fillStyle = "rgba(" + (110 + r() * 50) + "," + (85 + r() * 40) + "," + (55 + r() * 30) + "," + (.25 + r() * .35) + ")";
        g.beginPath(); g.ellipse(r() * n, r() * n, .6 + r() * 1.4, .4 + r() * .8, r() * 3, 0, 7); g.fill();
      }
      for (k = 0; k < 1500; k++) {
        x = r() * n; y = r() * n; var a2 = r() * Math.PI, l = 6 + r() * 26;
        g.strokeStyle = r() < .7 ? "rgba(255,252,245," + (.25 + r() * .35) + ")" : "rgba(120,100,70," + (.08 + r() * .1) + ")";
        g.lineWidth = .4 + r() * .8; g.beginPath(); g.moveTo(x, y);
        g.quadraticCurveTo(x + Math.cos(a2) * l / 2 + (r() - .5) * 6, y + Math.sin(a2) * l / 2 + (r() - .5) * 6, x + Math.cos(a2) * l, y + Math.sin(a2) * l);
        g.stroke();
      }
      for (k = 0; k < 9; k++) {
        x = r() * n; y = n * .15 + r() * n * .8; var a3 = (r() - .5) * 1.2 + Math.PI / 2, l2 = 80 + r() * 160, gx = Math.cos(a3) * l2, gy = Math.sin(a3) * l2;
        g.strokeStyle = "rgba(255,255,255,.2)"; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + gx, y + gy); g.stroke();
        g.strokeStyle = "rgba(90,70,45,.12)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 3, y + 1); g.lineTo(x + gx + 3, y + gy + 1); g.stroke();
      }
      var band = n * .085;
      g.fillStyle = "rgba(236,226,208,.95)"; g.fillRect(0, 0, n, band);
      for (x = 0; x < n; x += 5) { g.fillStyle = "rgba(150,125,90,.18)"; g.fillRect(x, band * .2, 2, band * .6); }
      g.fillStyle = "rgba(120,95,60,.22)"; g.fillRect(0, band, n, 2);
      var side = g.createLinearGradient(0, 0, n, 0);
      side.addColorStop(0, "rgba(70,50,30,.22)"); side.addColorStop(.15, "rgba(70,50,30,0)");
      side.addColorStop(.85, "rgba(70,50,30,0)"); side.addColorStop(1, "rgba(70,50,30,.22)");
      g.fillStyle = side; g.fillRect(0, 0, n, n);
    });
  }

  // ---------- the shelf ----------
  var hero = D.querySelector(".tm-hero"), stage = D.querySelector("[data-tm-shelf]");
  // r547h (Daniel, 15 Dec): the shelf card is held in the middle of the screen while it plays (tm3.css, .tm-shpin). The
  // card's real height is handed to the CSS so the middle is the middle at every width; no scroll is taken over.
  var shPin = D.querySelector("[data-tm-shelf-pin]"), shCard = shPin && shPin.firstElementChild;
  if (shCard && "ResizeObserver" in window) new ResizeObserver(function () { shPin.style.setProperty("--shH", shCard.offsetHeight + "px"); }).observe(shCard);
  // the edge of the shelf drawn under the genesis stage (tm3.css) goes once the stage is let go: the real card is there then
  var tgRoot = D.querySelector(".tg"), tgStage = tgRoot && tgRoot.querySelector(".tg-stage"), pkRaf = 0;
  function peek() { pkRaf = 0; tgRoot.classList.toggle("tm-peek-off", tgStage.getBoundingClientRect().top < (parseFloat(getComputedStyle(tgStage).top) || 0) - .5); }
  if (tgStage && shPin) { addEventListener("scroll", function () { if (!pkRaf) pkRaf = requestAnimationFrame(peek); }, { passive: true }); peek(); }
  var meta = D.querySelector('meta[name="theme-color"]');
  if (stage) (function () {
    var row = stage.querySelector(".tm-row"), slots = [].slice.call(row.querySelectorAll(".slot"));
    var ctxEl = D.querySelector("[data-tm-ctx]"), metaPaper = meta && meta.getAttribute("content");
    // fb3 (Daniel, 15 Dec): one ground for the whole shelf (SHELF_BG in tm-case.mjs, on the hero as --hb); the browser bar
    // takes it while the shelf is on screen, whatever the box
    var BG = (getComputedStyle(hero).getPropertyValue("--hb") || "").trim() || "#f3ebd3";
    var nameEl = D.querySelector("[data-tm-name]"), countEl = D.querySelector("[data-tm-count]"), live = D.querySelector("[data-tm-live]");
    var pauseBtn = D.querySelector("[data-tm-pause]"), pauseLbl = pauseBtn && pauseBtn.querySelector("[data-tm-pl]");
    var N = slots.length, active = Math.max(0, slots.findIndex(function (s) { return s.classList.contains("open"); }));
    // r549: every box is a window box now (Silent Punch has its card too), so each one turns, opens and gives its card;
    // the beat is tighter than before (10.2 s a box), the card still out for about two seconds
    var STEP = 2600, CARD_HOLD = 9000, USER_HOLD = 6000;
    var AT_FLIP = 2050, AT_FLAPS = 3200, AT_CARD = 3900, IN_CARD = 2300, IN_FLAPS = 1150;
    var waiting = false, alignX = null, timer = 0, cardTimers = [], paused = false, hover = false, focusIn = false, inView = true, bagDone = false;
    var pad2 = function (n) { return (n < 10 ? "0" : "") + n; };

    function layout() {
      var sw = stage.clientWidth, W = slots[0].querySelector(".box").offsetWidth, Dp = W / 3, gap = 4, openExtra = W * .24;
      var total = N * (Dp + gap) + (W - Dp) + openExtra, x;
      if (total <= sw - 32) x = (sw - total) / 2;
      else { x = sw / 2 - (active * (Dp + gap) + openExtra / 2 + W / 2 + gap / 2); x = Math.min(16, Math.max(sw - total - 16, x)); }
      // v7 GENESIS PATCH: while the shelf waits for the header's card, the waiting box sits under the stage card
      if (waiting && alignX != null) {
        var rr = row.getBoundingClientRect(), br = slots[active].querySelector(".box").getBoundingClientRect();
        x = alignX - stage.getBoundingClientRect().left - (br.left + br.width / 2 - rr.left);
      }
      row.style.transform = "translateX(" + x + "px)";
    }
    function colours(i) {
      // fb3 (Daniel, 15 Dec): the ground stays; the words (the line, the pause) take the box's colour where it holds
      // 4.5 : 1 on the ground, the ink where it does not (blush, orange, blueprint, lime, blue, pink)
      var s = slots[i], c = s.getAttribute("data-c"), f = contrast(c, BG) >= 4.5 ? c : "#0d0c09";
      hero.style.setProperty("--hf", f); hero.style.setProperty("--hfs", f); hero.style.setProperty("--hl", f);
      if (nameEl) nameEl.textContent = s.getAttribute("data-label");
      if (ctxEl) ctxEl.textContent = s.getAttribute("data-title") || "";
      if (countEl) countEl.textContent = pad2(i + 1) + " / " + N;
    }
    function lum(h) { var n = parseInt(h.slice(1), 16), f = function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(n >> 16) + .7152 * f((n >> 8) & 255) + .0722 * f(n & 255); }
    function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
    // ---- r549 (Daniel, 15 Dec: "a bit more dynamic"): the boxes have weight. Every box is a body. Its turn (rotateY) and
    // its depth are springs: into view it overshoots by ~4 deg and settles, back to the side it comes to rest against
    // the row, the half turn to the window is a slower, heavier gesture. It slides along the board as a hand carries it
    // (minimum jerk, re-planned from its current speed if it is sent elsewhere mid-way). It rocks on its base when the
    // board's acceleration beats static friction (g x width / height: the narrow boxes standing on their side rock, the
    // open box, three times as wide, never does): a damped rocking mode of the cardboard (3 Hz, damping .27) driven by
    // the inertial force, pivoting on the edge it leans to. A box leaning far enough touches its neighbour, 4 px away,
    // and passes the push on (an impulse at the top corners, restitution .3), so the row answers down its length.
    // Fixed 240 Hz steps; the loop runs only while something moves. G_K: gravity slowed so the boxes read as heavy.
    var HS = 1 / 240, G_K = .32, ROCK_W = 2 * Math.PI * 3, ROCK_Z = .27, E_HIT = .3;
    var SP = { open: [1.05, .68], close: [1.5, .92], flip: [.8, .8], hover: [2.4, .62] };
    var geo = {}, simT = 0, accT = 0, lastT = 0, mraf = 0, queue = [];
    var LOG = /[?&]tmlog\b/.test(location.search) ? (window.__tmShelfLog = []) : null;
    function sp(x, p) { return { x: x, v: 0, t: x, w: 2 * Math.PI * p[0], z: p[1] }; }
    function aim(s, t, p) { s.t = t; s.w = 2 * Math.PI * p[0]; s.z = p[1]; }
    function stepSp(s, h) { s.v += (-s.w * s.w * (s.x - s.t) - 2 * s.z * s.w * s.v) * h; s.x += s.v * h; }
    function restSp(s) { return Math.abs(s.x - s.t) < .02 && Math.abs(s.v) < .05; }
    // the slide: a quintic from where the box is (position, speed, acceleration) to rest at x1, in a time that grows with the distance
    function slideTo(m, x1) {
      var d = Math.abs(x1 - m.x); if (d < .5 && !m.plan) { m.x = m.t = x1; return; }
      var T = Math.max(.34, Math.min(.68, .36 + d / geo.w * .27)), V = -m.v * T - m.a * T * T, A = -m.a * T * T, Dd = x1 - m.x - m.v * T - m.a * T * T / 2;
      m.t = x1; m.plan = { t0: simT, T: T, x0: m.x, v0: m.v, a0: m.a, c3: 10 * Dd - 4 * V + A / 2, c4: -15 * Dd + 7 * V - A, c5: 6 * Dd - 3 * V + A / 2 };
    }
    function stepSlide(m) {
      var P = m.plan; if (!P) { m.v = m.a = 0; return; }
      var T = P.T, u = (simT - P.t0) / T;
      if (u >= 1) { m.x = m.t; m.v = m.a = 0; m.plan = null; return; }
      var u2 = u * u, u3 = u2 * u;
      m.x = P.x0 + P.v0 * T * u + P.a0 * T * T * u2 / 2 + P.c3 * u3 + P.c4 * u3 * u + P.c5 * u3 * u2;
      m.v = (P.v0 * T + P.a0 * T * T * u + 3 * P.c3 * u2 + 4 * P.c4 * u3 + 5 * P.c5 * u3 * u) / T;
      m.a = (P.a0 * T * T + 6 * P.c3 * u + 12 * P.c4 * u2 + 20 * P.c5 * u3) / (T * T);
    }
    var bodies = slots.map(function (s) {
      return { s: s, box: s.querySelector(".box"), shd: s.querySelector(".shd"), phi: sp(90, SP.close), z: sp(0, SP.close), tr: { x: 0, v: 0, a: 0, t: 0, plan: null }, th: 0, om: 0, out: "" };
    });
    function measureGeo() {
      var cs = getComputedStyle(bodies[0].box), w = parseFloat(cs.width) || 160, h = parseFloat(cs.height) || w;
      geo = { w: w, d: w / 3, h: h, zc: -w / 2 + w / 6, S1: w * .62 - w / 6 - 2, S2: w * 1.24 - w / 3 - 4, g: G_K * 9.81 * (h / .165), L: .62 * h };
    }
    // where each box is going, from its classes and the open one
    function targets(b, k) {
      var s = b.s, open = s.classList.contains("open"), flip = open && s.classList.contains("flip"), hov = b.hover && !open;
      return { phi: flip ? 180 : open ? 0 : hov ? 80 : 90, z: open ? 0 : geo.zc + (hov ? 10 : 0), tr: k < active ? 0 : k === active ? geo.S1 : geo.S2,
        p: flip ? SP.flip : open ? SP.open : SP.close };
    }
    function retarget(k, dlTurn, dlSlide, p) {
      var b = bodies[k], T = targets(b, k); if (p) T.p = p;
      var turn = function () { aim(b.phi, T.phi, T.p); aim(b.z, T.z, T.p); }, slide = function () { if (Math.abs(T.tr - b.tr.t) > .5 || b.tr.plan) slideTo(b.tr, T.tr); };
      if (dlTurn > 0) queue.push({ at: simT + dlTurn, fn: turn }); else turn();
      if (dlSlide >= 0) { if (dlSlide > 0) queue.push({ at: simT + dlSlide, fn: slide }); else slide(); }
      wake();
    }
    // a step along the shelf, overlapping, never all at once: the open box turns back to its side first and, narrow
    // again, slides home to the row (its stop rocks it into its neighbour and the row answers); the run in between moves
    // in a wave from it; the new box slides into the room and turns to face once it is there
    function choreograph(from, to) {
      queue = [];
      var back = bodies[from].phi.x > 90 ? .42 : .28; // from the window (180 deg) the turn back is longer
      bodies.forEach(function (b, k) {
        if (k === from) return retarget(k, 0, back);
        var dist = Math.abs(k - from), dl = Math.min(.5, back - .08 + .05 * dist);
        if (k === to) return retarget(k, dl + .24, dl);
        var T = targets(b, k); if (Math.abs(T.tr - b.tr.t) > .5 || Math.abs(T.phi - b.phi.t) > .5) retarget(k, dl, dl);
      });
    }
    function snap() {
      measureGeo(); queue = [];
      bodies.forEach(function (b, k) {
        var T = targets(b, k);
        b.phi.x = b.phi.t = T.phi; b.z.x = b.z.t = T.z; b.phi.v = b.z.v = 0;
        b.tr.x = b.tr.t = T.tr; b.tr.v = b.tr.a = 0; b.tr.plan = null;
        b.th = b.om = 0; b.out = "";
      });
      render(true);
    }
    // half the width of a box's footprint on the board as it turns
    function half(phi) { var r = phi * Math.PI / 180; return geo.w / 2 * Math.abs(Math.cos(r)) + geo.d / 2 * Math.abs(Math.sin(r)); }
    function rock(b, h) {
      var a = b.tr.a, thr = geo.g * 2 * half(b.phi.x) / geo.h, ae = a > thr ? a - thr : a < -thr ? a + thr : 0;
      if (!ae && !b.th && !b.om) return;
      b.om += (-ROCK_W * ROCK_W * b.th - 2 * ROCK_Z * ROCK_W * b.om - ae / geo.L) * h; b.th += b.om * h;
      if (!ae && Math.abs(b.th) < 1e-4 && Math.abs(b.om) < 2e-3) b.th = b.om = 0;
    }
    function contacts() {
      var H = geo.h, pitch = geo.d + 4;
      for (var k = 0; k < bodies.length - 1; k++) {
        var A = bodies[k], B = bodies[k + 1];
        if (!A.th && !B.th) continue;
        var gap = ((k + 1) * pitch + B.tr.x - half(B.phi.x)) - (k * pitch + A.tr.x + half(A.phi.x));
        if (gap <= 0 || H * (Math.sin(A.th) - Math.sin(B.th)) < gap) continue; // apart, or still passing each other
        var vr = H * (Math.cos(A.th) * A.om - Math.cos(B.th) * B.om); if (vr <= 0) continue;
        var bA = 2 * half(A.phi.x), bB = 2 * half(B.phi.x), mA = (bA * bA + H * H) / (H * H), mB = (bB * bB + H * H) / (H * H);
        var J = (1 + E_HIT) * vr / (1 / mA + 1 / mB);
        A.om -= J / mA / H; B.om += J / mB / H;
      }
    }
    function stepAll(h) {
      for (var i = 0; i < queue.length; i++) if (queue[i].at <= simT + 1e-9) { var q = queue.splice(i--, 1)[0]; q.fn(); }
      for (var k = 0; k < bodies.length; k++) { var b = bodies[k]; stepSp(b.phi, h); stepSp(b.z, h); stepSlide(b.tr); rock(b, h); }
      contacts();
    }
    function still() {
      if (queue.length) return false;
      for (var k = 0; k < bodies.length; k++) { var b = bodies[k]; if (!restSp(b.phi) || !restSp(b.z) || b.tr.plan || b.th || b.om) return false; }
      return true;
    }
    function render(all) {
      for (var k = 0; k < bodies.length; k++) {
        var b = bodies[k], deg = b.th * 180 / Math.PI, side = deg >= 0 ? 1 : -1;
        var o = b.phi.x.toFixed(2) + "|" + b.z.x.toFixed(1) + "|" + b.tr.x.toFixed(1) + "|" + deg.toFixed(3);
        if (!all && o === b.out) continue; b.out = o;
        b.box.style.transform = "translateZ(" + b.z.x.toFixed(2) + "px) rotateY(" + b.phi.x.toFixed(2) + "deg)";
        b.s.style.translate = b.tr.x.toFixed(2) + "px 0";
        b.s.style.rotate = deg.toFixed(3) + "deg";
        b.s.style.transformOrigin = "calc(50% + " + (side * half(b.phi.x)).toFixed(1) + "px) 100%";
        if (b.foil) b.foil(b.phi.x);
        // fb3: the contact shadow's penumbra keeps to the one light as the box turns (world offset right .03 w, back
        // .04 w, into the box's own turn); a box rocked up on one edge lifts off its shadow, which pales a little
        if (b.shd) {
          var r = b.phi.x * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r), WX = .03 * geo.w, WZ = -.04 * geo.w;
          b.shd.style.setProperty("--lx", (cs * WX - sn * WZ).toFixed(1) + "px");
          b.shd.style.setProperty("--lz", (sn * WX + cs * WZ).toFixed(1) + "px");
          b.shd.style.opacity = Math.max(.55, 1 - Math.abs(deg) * .09).toFixed(3);
        }
      }
      if (LOG) LOG.push([+simT.toFixed(4)].concat(bodies.map(function (b) { return [+b.phi.x.toFixed(2), +b.tr.x.toFixed(2), +(b.th * 180 / Math.PI).toFixed(3)]; })));
    }
    function frame(now) {
      mraf = 0;
      var dt = lastT ? Math.min(.25, (now - lastT) / 1000) : 1 / 60; lastT = now; accT += dt; // the clock keeps up with the timers that set the classes
      while (accT >= HS) { stepAll(HS); simT += HS; accT -= HS; }
      if (still()) { bodies.forEach(function (b) { b.phi.x = b.phi.t; b.z.x = b.z.t; b.phi.v = b.z.v = 0; }); render(false); lastT = 0; return; }
      render(false);
      mraf = requestAnimationFrame(frame);
    }
    function wake() { if (!mraf && !RM) mraf = requestAnimationFrame(frame); }
    if (!RM) {
      snap(); stage.classList.add("phys");
      bodies.forEach(function (b, k) {
        b.s.addEventListener("pointerenter", function (e) { if (e.pointerType !== "mouse") return; b.hover = true; if (!b.s.classList.contains("open")) retarget(k, 0, -1, SP.hover); });
        b.s.addEventListener("pointerleave", function () { if (!b.hover) return; b.hover = false; if (!b.s.classList.contains("open")) retarget(k, 0, -1, SP.hover); });
      });
    }
    function holdFor(i) { return slots[i].classList.contains("reverse") ? CARD_HOLD : STEP; }
    function select(i, user) {
      i = (i + N) % N;
      if (i !== active) {
        cardTimers.forEach(clearTimeout); cardTimers = [];
        var prev = slots[active], from = active;
        prev.classList.remove("open", "flip", "card-out", "flaps-open"); prev.setAttribute("aria-pressed", "false"); prev.tabIndex = -1;
        active = i;
        var s = slots[i];
        s.classList.add("open"); s.setAttribute("aria-pressed", "true"); s.tabIndex = 0;
        colours(i); layout();
        if (!RM) choreograph(from, i);
        // the window box: its front, then it turns round, opens and the card slides up out of it, then back in
        if (s.classList.contains("reverse") && !RM) {
          if (!bagDone) { bagDone = true; stage.style.setProperty("--bag", "url(" + bagTex() + ")"); }
          cardTimers.push(setTimeout(function () { s.classList.add("flip"); retarget(i, 0, 0); }, AT_FLIP));
          cardTimers.push(setTimeout(function () { s.classList.add("flaps-open"); }, AT_FLAPS));
          cardTimers.push(setTimeout(function () { s.classList.add("card-out"); }, AT_CARD));
          cardTimers.push(setTimeout(function () { s.classList.remove("card-out"); }, CARD_HOLD - IN_CARD));
          cardTimers.push(setTimeout(function () { s.classList.remove("flaps-open"); }, CARD_HOLD - IN_FLAPS));
        }
      }
      if (user && live) live.textContent = slots[i].getAttribute("data-label") + ", " + (slots[i].getAttribute("data-title") || "");
      schedule(holdFor(i) + (user ? USER_HOLD : 0));
    }
    // autoplay: one box after another; it waits while the pointer or the focus is on the shelf, the shelf is off
    // screen, the tab is hidden or the visitor pressed pause. Never under reduced motion.
    function blocked() { return waiting || paused || hover || focusIn || !inView || D.hidden; }
    function schedule(ms) { if (RM) return; clearTimeout(timer); timer = setTimeout(tick, ms); }
    function tick() { if (blocked()) { timer = setTimeout(tick, 400); return; } select(active + 1, false); }

    slots.forEach(function (s, i) { s.addEventListener("click", function () { select(i, true); }); });
    row.addEventListener("keydown", function (e) {
      var k = e.key, to = null;
      if (k === "ArrowRight" || k === "ArrowDown") to = active + 1; else if (k === "ArrowLeft" || k === "ArrowUp") to = active - 1;
      else if (k === "Home") to = 0; else if (k === "End") to = N - 1;
      if (to === null) return;
      e.preventDefault(); select(to, true); slots[active].focus({ preventScroll: true });
    });
    row.addEventListener("focusin", function () { focusIn = true; });
    row.addEventListener("focusout", function (e) { if (!row.contains(e.relatedTarget)) focusIn = false; });
    stage.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") hover = true; });
    stage.addEventListener("pointerleave", function () { hover = false; });
    // a swipe along the shelf on a phone steps through it
    var sx = 0, sy = 0, st = false;
    stage.addEventListener("pointerdown", function (e) { if (e.pointerType === "mouse") return; st = true; sx = e.clientX; sy = e.clientY; }, { passive: true });
    stage.addEventListener("pointerup", function (e) {
      if (!st) return; st = false;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) select(active + (dx < 0 ? 1 : -1), true);
    }, { passive: true });
    stage.addEventListener("pointercancel", function () { st = false; });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
      inView = es[0].isIntersecting;
      // the browser's bar takes the shelf's ground while the shelf is on screen (one colour, not the box's: fb3)
      if (meta) meta.setAttribute("content", inView ? BG : metaPaper);
    }, { threshold: .25 }).observe(stage);
    if (pauseBtn && !RM) {
      pauseBtn.hidden = false;
      var lP = pauseBtn.getAttribute("data-label"), lR = pauseBtn.getAttribute("data-title");
      pauseBtn.addEventListener("click", function () {
        paused = !paused; pauseBtn.setAttribute("aria-pressed", paused ? "true" : "false");
        if (pauseLbl) pauseLbl.textContent = paused ? lR : lP;
        if (!paused) schedule(600);
      });
    }
    var rz = 0; addEventListener("resize", function () { cancelAnimationFrame(rz); rz = requestAnimationFrame(function () { layout(); if (!RM) snap(); }); });

    // the special edition's foil: the light bands slide across it while the box turns (only while it turns)
    var foil = row.querySelector(".slot.foil");
    if (foil) {
      var fbox = foil.querySelector(".box"), gF = D.getElementById("tm-holoF"), gS = D.getElementById("tm-holoS"), running = 0, raf = 0;
      var follow = function () {
        var t = getComputedStyle(fbox).transform, deg = 0;
        if (t && t !== "none") { var m = t.match(/matrix(3d)?\(([^)]+)\)/); if (m && m[1]) { var v = m[2].split(",").map(Number); deg = Math.atan2(-v[2], v[0]) * 180 / Math.PI; } }
        var k = deg / 90;
        if (gF) gF.setAttribute("gradientTransform", "translate(" + (k * 9 - 1.5).toFixed(3) + " " + (k * 6 - 1).toFixed(3) + ")");
        if (gS) gS.setAttribute("gradientTransform", "translate(" + (k * 2.4 - 2).toFixed(3) + " " + (k * 3 - 2.4).toFixed(3) + ")");
        raf = running > 0 ? requestAnimationFrame(follow) : 0;
      };
      fbox.addEventListener("transitionrun", function (e) { if (e.target !== fbox) return; running++; if (!raf) raf = requestAnimationFrame(follow); });
      var done = function (e) { if (e.target !== fbox) return; running = Math.max(0, running - 1); if (!running) requestAnimationFrame(follow); };
      fbox.addEventListener("transitionend", done); fbox.addEventListener("transitioncancel", done);
      follow();
      // r549: the box's turn is the engine's now (no transitions): it hands the angle over every frame it moves
      var fb = bodies[slots.indexOf(foil)], lastK = null;
      if (fb && !RM) fb.foil = function (deg) {
        var k = deg / 90; if (lastK !== null && Math.abs(k - lastK) < .002) return; lastK = k;
        if (gF) gF.setAttribute("gradientTransform", "translate(" + (k * 9 - 1.5).toFixed(3) + " " + (k * 6 - 1).toFixed(3) + ")");
        if (gS) gS.setAttribute("gradientTransform", "translate(" + (k * 2.4 - 2).toFixed(3) + " " + (k * 3 - 2.4).toFixed(3) + ")");
      };
    }

    // the grain, the cards and the labels, once the page has painted
    idle(function () {
      stage.style.setProperty("--paper", "url(" + paperTex() + ")");
      stage.style.setProperty("--specks", "url(" + speckTex() + ")");
      slots.forEach(function (s) { var c = s.getAttribute("data-card"), l = s.getAttribute("data-lab"); if (c) s.style.setProperty("--card", "url(" + c + ")"); if (l) s.style.setProperty("--lab", "url(" + l + ")"); });
    });
    layout();
    schedule(STEP);
    // ---- GENESIS PATCH (spec in animatie-geneza-logo/README.md, section 4): the shelf waits on a box with its card out
    // for the genesis header's card to be put in, then goes on as if the card had just come out
    window.TMShelf = {
      wait: function (k) {
        var i = slots.findIndex(function (s) { return s.getAttribute("data-k") === k; }); if (i < 0) return;
        waiting = true; clearTimeout(timer); cardTimers.forEach(clearTimeout); cardTimers = [];
        var prev = slots[active];
        if (prev !== slots[i]) { prev.classList.remove("open", "flip", "card-out", "flaps-open"); prev.setAttribute("aria-pressed", "false"); prev.tabIndex = -1; }
        active = i; var s = slots[i];
        s.classList.add("tg-instant", "open", "flip", "flaps-open", "card-out"); s.setAttribute("aria-pressed", "true"); s.tabIndex = 0;
        if (!bagDone) { bagDone = true; stage.style.setProperty("--bag", "url(" + bagTex() + ")"); }
        colours(i); layout(); if (!RM) snap();
        requestAnimationFrame(function () { requestAnimationFrame(function () { s.classList.remove("tg-instant"); }); });
      },
      align: function (x) { alignX = x; if (waiting) layout(); },
      land: function () {
        var s = slots[active]; waiting = false;
        cardTimers.push(setTimeout(function () { s.classList.remove("card-out"); }, 1400));
        cardTimers.push(setTimeout(function () { s.classList.remove("flaps-open"); }, 2550));
        schedule(3900);
      }
    };
  })();

  // ---------- the chocolate box: flat dieline, folding into the box when it comes into view ----------
  // r549c (Daniel, 15 Dec): it folds the moment its middle reaches the middle of the screen, and unfolds when it goes
  // back below it (a scroll check against the centre line, both directions; a reload further down shows it folded).
  // Once folded, a second, identical box, blue with the pink TWO MIN, comes out from behind it: the first steps aside to
  // the left, the second slides out to the right and comes forward beside it, both on springs (the first 1.5 Hz /
  // damping .78, the second sideways 1.25 Hz / .66, about 5 % past and back, forward 1 Hz / .9, so its path arcs out
  // from behind before it comes level). Unfolding plays it back: the blue one goes behind first, then the sheet opens.
  var cs = D.querySelector("[data-tm-choc]");
  if (cs) (function () {
    var btn = D.querySelector("[data-tm-fold]"), lbl = btn && btn.querySelector("[data-tm-fl]");
    var lF = btn && btn.getAttribute("data-label"), lU = btn && btn.getAttribute("data-title");
    var one = cs.querySelector(".cb-one"), two = cs.querySelector(".cb-two");
    var ry = 0, touched = false, u = 3, pairT = 0, foldT = 0;
    function size() { var r = cs.getBoundingClientRect(); u = Math.max(1, Math.min(r.width / 236, r.height / 256)); cs.style.setProperty("--u", u.toFixed(3) + "px"); place(); }
    function turn(deg) {
      ry = deg; cs.style.setProperty("--ry", ry.toFixed(1) + "deg");
      // the copper catches the light as the box turns
      cs.style.setProperty("--sh", (50 + Math.sin(ry * Math.PI / 180) * 45).toFixed(1) + "%");
    }
    // the pair, in the box's millimetres: centres 88 mm apart (a box shows ~72 mm turned to the light, 16 mm of air)
    var P = 44, BEHIND = -22, HS = 1 / 240, mr = 0, last = 0, acc = 0;
    function spr(f, z) { return { x: 0, v: 0, t: 0, w: 2 * Math.PI * f, z: z }; }
    var s1 = spr(1.5, .78), s2 = spr(1.25, .66), s2z = spr(1, .9); s2z.x = s2z.t = BEHIND;
    function place() {
      if (!two) return;
      one.style.translate = (s1.x * u).toFixed(2) + "px 0";
      two.style.translate = (s2.x * u).toFixed(2) + "px 0 " + (s2z.x * u).toFixed(2) + "px";
    }
    function settled() { return [s1, s2, s2z].every(function (q) { return Math.abs(q.x - q.t) < .01 && Math.abs(q.v) < .02; }); }
    function loop(now) {
      mr = 0; var dt = last ? Math.min(.25, (now - last) / 1000) : 1 / 60; last = now; acc += dt;
      while (acc >= HS) { [s1, s2, s2z].forEach(function (q) { q.v += (-q.w * q.w * (q.x - q.t) - 2 * q.z * q.w * q.v) * HS; q.x += q.v * HS; }); acc -= HS; }
      if (settled()) { [s1, s2, s2z].forEach(function (q) { q.x = q.t; q.v = 0; }); last = 0; if (!cs.classList.contains("pair")) cs.classList.remove("two-on"); place(); return; }
      place(); mr = requestAnimationFrame(loop);
    }
    function pair(on, instant) {
      if (!two || (on && cs.classList.contains("pair") && !instant)) return;
      cs.classList.toggle("pair", on);
      if (on) cs.classList.add("two-on");
      s1.t = on ? -P : 0; s2.t = on ? P : 0; s2z.t = on ? 0 : BEHIND;
      if (instant || RM) { [s1, s2, s2z].forEach(function (q) { q.x = q.t; q.v = 0; }); if (!on) cs.classList.remove("two-on"); place(); return; }
      // the blue box follows a beat after the first one starts to step aside
      if (on) { s2.t = 0; setTimeout(function () { if (cs.classList.contains("pair")) { s2.t = P; wake(); } }, 120); }
      wake();
    }
    function wake() { if (!mr) mr = requestAnimationFrame(loop); }
    function fold(on, instant) {
      clearTimeout(pairT); clearTimeout(foldT);
      var paired = cs.classList.contains("pair");
      var go = function () {
        if (instant) cs.classList.add("snap");
        cs.classList.toggle("folded", on);
        if (on && !touched) turn(-32); else if (!on && !touched) turn(0);
        if (btn) { btn.setAttribute("aria-pressed", on ? "true" : "false"); if (lbl) lbl.textContent = on ? lU : lF; }
        if (instant) requestAnimationFrame(function () { requestAnimationFrame(function () { cs.classList.remove("snap"); }); });
      };
      if (on) {
        go();
        // the sheet is a box after its tucks close (1.75 s); a breath, then the second one
        if (instant || RM) pair(true, true); else pairT = setTimeout(function () { pair(true); }, 1900);
      } else if (paired && !instant && !RM) {
        // the blue box goes back behind first, then the sheet opens
        pair(false); foldT = setTimeout(go, 650);
      } else { pair(false, true); go(); }
    }
    size(); addEventListener("resize", size);
    if (btn) { btn.hidden = false; btn.addEventListener("click", function () { fold(!cs.classList.contains("folded")); }); }
    if (RM) fold(true, true);
    else {
      // the centre line: folded while the box's middle is at or above the middle of the screen
      var above = null, sraf = 0;
      var check = function () {
        sraf = 0; var r = cs.getBoundingClientRect(), now = r.top + r.height / 2 <= innerHeight / 2;
        if (above === null) { above = now; if (now) fold(true, true); return; }
        if (now !== above) { above = now; fold(now); }
      };
      var onScroll = function () { if (!sraf) sraf = requestAnimationFrame(check); };
      var near = false, pre = false;
      // the blue print is decoded before it is first shown, so its first frame is not a long one
      var preload = function () { if (pre || !two) return; pre = true; var m = (two.getAttribute("style") || "").match(/url\(([^)]+)\)/); if (m) { var im = new Image(); im.src = m[1]; if (im.decode) im.decode().catch(function () {}); } };
      if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
        var n = es[0].isIntersecting; if (n === near) return; near = n;
        if (n) { preload(); addEventListener("scroll", onScroll, { passive: true }); onScroll(); } else { removeEventListener("scroll", onScroll); check(); }
      }, { rootMargin: "50% 0px" }).observe(cs);
      else { addEventListener("scroll", onScroll, { passive: true }); }
      check();
    }
    // drag (or the arrow keys) to turn it
    var dx0 = 0, ry0 = 0, drag = false, pid = 0;
    cs.addEventListener("pointerdown", function (e) { drag = true; pid = e.pointerId; dx0 = e.clientX; ry0 = ry; touched = true; });
    cs.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== pid) return;
      var dx = e.clientX - dx0;
      if (!cs.classList.contains("drag") && Math.abs(dx) > 4) { cs.classList.add("drag"); try { cs.setPointerCapture(pid); } catch (er) {} }
      if (cs.classList.contains("drag")) turn(ry0 + dx * .45);
    });
    var end = function () { drag = false; cs.classList.remove("drag"); };
    cs.addEventListener("pointerup", end); cs.addEventListener("pointercancel", end);
    cs.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault(); touched = true; turn(ry + (e.key === "ArrowLeft" ? -20 : 20));
    });
  })();

  // ---------- The product: pointing at a box tints the chapter with its colour; pressing its name keeps it ----------
  (function () {
    var sec = D.querySelector("[data-tm-prod]"); if (!sec) return;
    var groups = [].slice.call(sec.querySelectorAll("[data-pg]")), pinned = null;
    function tint(g) {
      if (!g) { sec.classList.remove("tinted"); return; }
      sec.style.setProperty("--pb", g.getAttribute("data-c")); sec.style.setProperty("--pf", g.getAttribute("data-fg")); sec.style.setProperty("--pfs", g.getAttribute("data-fgs"));
      sec.classList.add("tinted");
    }
    groups.forEach(function (g) {
      var h = g.querySelector(".tm-pg-h");
      g.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") tint(g); });
      g.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") tint(pinned); });
      h.addEventListener("click", function () {
        pinned = pinned === g ? null : g;
        groups.forEach(function (x) { x.querySelector(".tm-pg-h").setAttribute("aria-pressed", x === pinned ? "true" : "false"); });
        tint(pinned);
      });
    });
  })();

  // ---------- "See how it all started": the page fast-forwards to the film (Daniel, 5 Dec) ----------
  // r493g: the link is a tab docked on the right edge of the screen, all the way down, with a preview of the film; it slides
  // away once the film is on screen (or passed) and comes back above it. A click: a few seconds, eased, the chapters flying
  // past, the year in the tab running back to the film's; it stops on the film, which starts muted (its sound button is
  // right there) and takes the focus. Any wheel, touch or key of the visitor stops it where it is. Under reduced motion it
  // is a plain jump. #film works as a direct link too.
  // r566 (Daniel, 17 Dec, the audit §5): a link to a chapter (#film, #lab, #ten, #chocolate...) lands on it in every browser.
  // The domino's height is now reserved in CSS (tm-domino.css), so the browser's own jump is right from the start; WebKit
  // animates that jump (scroll-behavior: smooth) and drops it half-way when the pinned scenes above settle, so once the
  // page has settled (fonts in, then just after load) the chapter is put in place without animation, unless the
  // visitor has already moved the page themselves
  (function () {
    var id = decodeURIComponent(location.hash.slice(1)), t = id && D.getElementById(id);
    if (!t) return;
    var own = false, mark = function () { own = true; };
    ["wheel", "touchstart", "keydown", "mousedown"].forEach(function (k) { addEventListener(k, mark, { passive: true, once: true }); });
    function land() {
      if (own || location.hash.slice(1) !== id) return;
      var want = parseFloat(getComputedStyle(t).scrollMarginTop) || 0;
      if (Math.abs(t.getBoundingClientRect().top - want) <= 8) return;
      H.style.scrollBehavior = "auto"; t.scrollIntoView({ block: "start" }); H.style.scrollBehavior = "";
    }
    if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { requestAnimationFrame(land); });
    addEventListener("load", function () { setTimeout(land, 300); setTimeout(land, 1200); });
  })();
  var ffBtn = D.querySelector("[data-tm-ff]"), film = D.getElementById("film");
  // r567 (the audit §7): the tab stays away while the genesis or the shelf is on screen (tm-case.css, html.tm-pk-early)
  (function () {
    var early = [D.querySelector(".tg"), D.querySelector("[data-tm-shelf-pin]")].filter(Boolean);
    if (!ffBtn || !early.length || !("IntersectionObserver" in window)) return;
    var seen = new Set(early); H.classList.add("tm-pk-early");
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
      H.classList.toggle("tm-pk-early", seen.size > 0);
    });
    early.forEach(function (el) { io.observe(el); });
  })();
  if (ffBtn && film) (function () {
    var yearEl = ffBtn.querySelector("[data-tm-year]");
    var box = film.querySelector("[data-tm-film]") || film, NOW = new Date().getFullYear(), BACK = 10, run = 0;
    var FILM_Y = NOW - BACK;
    // the tab: off while the film (or what comes after it) is on screen; inert then, so it leaves the tab order too
    function show(on) { ffBtn.classList.toggle("off", !on); if (on) ffBtn.removeAttribute("tabindex"); else ffBtn.setAttribute("tabindex", "-1"); ffBtn.setAttribute("aria-hidden", on ? "false" : "true"); }
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
      var e = es[0]; if (run) return;
      show(!(e.isIntersecting || e.boundingClientRect.top < 0));
    }, { rootMargin: "0px 0px -25% 0px" }).observe(film);
    function target() {
      var r = box.getBoundingClientRect(), y = scrollY + r.top - Math.max(16, (innerHeight - r.height) / 2);
      return Math.max(0, Math.min(y, H.scrollHeight - innerHeight));
    }
    function arrive() {
      try { history.replaceState(null, "", "#film"); } catch (e) {}
      show(false);
      box.focus({ preventScroll: true });
      var f = film.querySelector(".yt");
      if (f && window.__ytPlay && f.hasAttribute("data-yt")) window.__ytPlay(f, true);
    }
    var stopEv = ["wheel", "touchstart", "keydown", "mousedown"];
    function stop() { if (!run) return; cancelAnimationFrame(run); run = 0; clean(); }
    function clean() {
      H.style.scrollBehavior = "";
      ffBtn.classList.remove("run");
      if (yearEl) yearEl.textContent = FILM_Y;
      stopEv.forEach(function (t) { removeEventListener(t, stop, { passive: true }); });
    }
    var ease = function (p) { return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
    // fb3: on a touch screen (no hover) the tab is tucked in to its preview: the first tap brings it out with its words, the
    // second plays; it tucks itself back in after 4 s or when the page scrolls (not while it fast-forwards)
    var TOUCH = window.matchMedia && matchMedia("(hover: none)").matches, tuck = 0;
    function tuckIn() { clearTimeout(tuck); ffBtn.classList.remove("open"); }
    if (TOUCH) addEventListener("scroll", function () { if (!run && ffBtn.classList.contains("open")) tuckIn(); }, { passive: true });
    ffBtn.addEventListener("click", function (e) {
      e.preventDefault();
      if (TOUCH && !run && !ffBtn.classList.contains("open") && !ffBtn.matches(":focus-visible")) {
        ffBtn.classList.add("open"); clearTimeout(tuck); tuck = setTimeout(tuckIn, 4000); return;
      }
      tuckIn();
      if (RM) { H.style.scrollBehavior = "auto"; scrollTo(0, target()); H.style.scrollBehavior = ""; arrive(); return; }
      stop();
      var y0 = scrollY, dist = Math.abs(target() - y0), dur = Math.min(3600, Math.max(1800, dist * .32)), t0 = 0;
      H.style.scrollBehavior = "auto";
      ffBtn.classList.add("run"); if (yearEl) yearEl.textContent = NOW;
      // the click itself (mousedown already passed) must not stop it; the listeners go on after this tick
      setTimeout(function () { if (run) stopEv.forEach(function (t) { addEventListener(t, stop, { passive: true }); }); }, 0);
      var step = function (t) {
        if (!t0) t0 = t;
        var p = Math.min(1, (t - t0) / dur), k = ease(p);
        scrollTo(0, y0 + (target() - y0) * k);
        if (yearEl) yearEl.textContent = NOW - Math.round(BACK * k);
        if (p < 1) run = requestAnimationFrame(step);
        else { run = 0; clean(); arrive(); }
      };
      run = requestAnimationFrame(step);
    });
    if (location.hash === "#film") addEventListener("load", function () { box.focus({ preventScroll: true }); });
  })();
})();
