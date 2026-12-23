/* r632 · the change of world. The new world starts at the MODS button and takes the page over as a halftone, its own scene
   already alive inside it; under full cover the page is changed (mods.js, swap), then the cover opens, or, on the first
   screen of winter, simply becomes the scene of that screen. From one Stellar to the other, on the first screen, the way
   is through the heart. About a second; the canvas never takes a tap or a scroll. The old page stays the real page until it is covered. */
(function () {
  "use strict";
  var S3 = window.__czScene; if (!S3 || S3.turn) return;
  var W = window, D = document, H = D.documentElement, U = S3.u, clamp = U.clamp, lerp = U.lerp, smooth = U.smooth, hash = U.hash;
  var FIELD = { skywinter: U.NAVY, sky: "#0d0c09", skywhite: "#fbfaf5", off: "#fbfaf5" }, INK = { skywinter: U.CREAM, sky: "#fbfaf5", skywhite: "#0d0c09", off: "#0d0c09" }, TINT = { skywinter: U.BLUE, sky: U.YEL, skywhite: U.YEL, off: U.YEL };
  var IN = 0.54, DIVE = 0.62, OUT = 0.38, pre = null, tm = 0;

  /* a stage kept ready while the list is open, so the change starts on the frame it is asked for */
  S3.warm = function () { clearTimeout(tm); tm = setTimeout(function () { if (pre) { pre.free(); pre = null; } }, 30000); if (pre && !pre.dead && !pre.gone) { pre.ready(); return; } pre = new S3.Stage(); if (pre.dead) { pre = null; return; } var s = pre, n = 0; (function look() { if (pre === s && !s.ready() && n++ < 200) setTimeout(look, 30); })(); };

  /* o: { to, x, y (where it starts), first (the visitor is on the first screen), heart (its ten stars, on the screen) or null, el (the
     first screen), swap(stage, look, cb): change the page, in pieces, cb(true) if the
     stage was kept; flush(): all of it now; end() }. false: not ready, change it plainly */
  S3.turn = function (o) {
    var st = pre, vw = H.clientWidth, vh = W.innerHeight, ph = vw < 900, S, F, look = null, f, t0, last, phase = 0, tp = 0, raf = 0, fin = false, asked = false, an = null, go = null, dive = o.heart && o.heart.length === 10, gl;
    if (!st || st.ready() !== 1) return false; pre = null; clearTimeout(tm);
    st.lost = function () { quit(true); };
    st.size(vw, vh + (o.to === "skywinter" && o.first ? 84 : 0), Math.min(W.devicePixelRatio || 1, ph ? 1.6 : W.__czTier ? 1.25 : 2)); st.c.className = "mk-gl mk-gl-cover"; st.t = 0;
    S = ph ? clamp(0.19 * vh, 100, 172) : clamp(0.34 * vh, 180, 340); F = (ph ? 3.9 : 3.75) * S; f = new S3.Field(st);
    look = { t0: performance.now(), intro: 1, tx: ph ? vw * 0.72 : vw / 2 + Math.min(0.31 * vw, 440), gy: vh - (ph ? 0.127 : 0.17) * vh, up: S * (ph ? 0.72 : 0.54), F: F, S: S };
    f.lay({ vw: vw, ph: ph, F: F, tx: look.tx }); t0 = look.t0; last = t0;
    var hx = 0, hy = 0, K = 1, far = 0, bx = o.x, by = o.y;
    if (dive) { o.heart.forEach(function (p) { hx += p[0] / 10; hy += p[1] / 10; }); K = Math.max(6, 2.5 * Math.sqrt(Math.pow(Math.max(hx, vw - hx), 2) + Math.pow(Math.max(hy, vh - hy), 2)) / Math.max(30, Math.abs(o.heart[3][0] - hx))); bx = hx; by = hy; }
    far = Math.sqrt(Math.pow(Math.max(bx, vw - bx), 2) + Math.pow(Math.max(by, vh - by), 2) );
    /* how much nearer the heart is, u: 0..1. The page itself comes closer with it */
    function zoom(u) { return Math.exp(Math.log(K) * Math.pow(u, 1.7)); }
    if (dive && o.el && o.el.animate) { var r = o.el.getBoundingClientRect(), kf = [], i; for (i = 0; i <= 14; i++) kf.push({ scale: String(Math.min(9, zoom(i / 14))), offset: i / 14 }); o.el.style.transformOrigin = (hx - r.left) + "px " + (hy - r.top) + "px"; an = o.el.animate(kf, { duration: DIVE * 1000, fill: "forwards", easing: "linear" }); }

    /* changing the page takes the main thread a moment, longer on a phone: the cover goes on moving forward by itself (the
       compositor carries it), so it never looks stuck. A canvas that stays as winter's scene settles back to its size */
    function drift() { if (!go && st.c.animate) { st.c.style.transformOrigin = (dive ? hx : vw / 2) + "px " + (dive ? hy : o.first && o.to === "skywinter" ? look.gy - look.up : vh / 2) + "px"; go = st.c.animate([{ transform: "scale(1)" }, { transform: "scale(1.24)" }], { duration: 3600, easing: "linear", fill: "forwards" }); } }
    function settle() { if (!go) return; var p = Math.min(1, (go.currentTime || 0) / 3600), c = st.c; go.cancel(); go = null; c.animate([{ transform: "scale(" + (1 + 0.24 * p) + ")" }, { transform: "scale(1)" }], { duration: 900, easing: "cubic-bezier(.2,.7,.2,1)" }); }
    function world(t) {
      var C = st.C, k, i, a, q, z, sp, ink = INK[o.to]; st.t = t; st.begin(FIELD[o.to], 1);
      if (o.to === "skywinter") {
        if (o.first) { look.intro = 1 - 0.2 * smooth(t / 0.7); C[0] = vw * 0.5 - look.intro * S * 0.9; C[1] = look.gy - look.up * (1 - 0.72 * look.intro); C[2] = F * (1 - 0.42 * look.intro); f.grow = 1; f.far(ph ? 60 : 120, ink); f.ground(look.gy, ink, U.YEL); }
        else { C[0] = vw * 0.5; C[1] = vh * 0.6; C[2] = F; }
        f.fall(ink, 0.95);
      } else if (o.to !== "off") {
        /* the stars come towards us as we enter: near ones leave a line, as long as the speed */
        C[0] = dive ? hx : lerp(bx, vw * 0.5, 0.6); C[1] = dive ? hy : lerp(by, vh * 0.5, 0.6); C[2] = 900; f.fly = 0;
        sp = 5200 * Math.pow(1 - clamp(t / 1.15), 2) + 90; q = 900 * 5.6 - 5200 * 1.15 / 3 * (1 - Math.pow(1 - clamp(t / 1.15), 3));
        for (i = 0; i < (ph ? 130 : 240); i++) { a = hash(i, 1, 21) * U.TAU; k = (0.08 + hash(i, 2, 21)) * Math.max(vw, vh) * 0.8; z = 840 - ((hash(i, 3, 21) * 4600 + q) % 4600); var x = C[0] + Math.cos(a) * k, y = C[1] + Math.sin(a) * k, al = clamp((z + 3760) / 900); if (sp > 400) st.seg(x, y, z, x, y, z - sp * 0.034, 1.5, ink, 0.75 * al); st.dot(x, y, z, 1.2 + 0.9 * hash(i, 4, 21), i % 13 ? ink : U.YEL, al, i % 13 || z < -900 ? 0 : 2); }
        st.flush();
      }
    }
    function cover(now) {
      var t = (now - t0) / 1000, u, k, P, i, c, d;
      world(t);
      if (phase === 0) {
        u = clamp(t / (dive ? DIVE : IN));
        if (dive) { k = zoom(u); P = o.heart.map(function (p) { return [hx + (p[0] - hx) * k, hy + (p[1] - hy) * k]; }); st.cut({ poly: P, band: lerp(2, ph ? 70 : 110, smooth(u * 2)), pitch: ph ? 9 : 12 }, u < 0.96 ? TINT[o.to] : null); c = U.YEL; d = Math.min(3.4, Math.sqrt(k)); for (i = 0; i < 10; i++) { st.seg(P[i][0], P[i][1], 0, P[(i + 1) % 10][0], P[(i + 1) % 10][1], 0, 1.6 * d, c, 1 - smooth((u - 0.7) / 0.3)); st.dot(P[i][0], P[i][1], 0, 4.6 * d, c, 1 - smooth((u - 0.7) / 0.3), 2); } st.flush(); }
        else { k = ph ? 130 : 230; st.cut({ x: bx, y: by, r: (far + k + 30) * (0.35 * u + 0.65 * u * u * (3 - 2 * u)), ky: 0.96, band: k, pitch: ph ? 10 : 13 }, TINT[o.to]); }
        if (u > 0.82) drift();
        if (u >= 1) { phase = 1; world(t); }
      } else if (phase === 3) {
        u = (now - tp) / 1000 / OUT; if (u >= 1) { quit(false); return false; }
        k = ph ? 120 : 200; st.cut({ x: bx, y: by, r: (far + k + 30) * (1 - Math.pow(1 - u, 1.5)), ky: 0.96, band: k, pitch: ph ? 10 : 13 }, null, true);
      }
      return true;
    }
    function swap() { if (fin || phase > 1) return; phase = 2; if (an) { an.cancel(); an = null; } if (o.el) o.el.style.transformOrigin = ""; /* r636 · the page is changed in short pieces, and the cover goes on being drawn between them */
      try { o.swap(o.to === "skywinter" && o.first && !st.gone ? st : null, look, swapped); } catch (e) { if (W.console && console.warn) console.warn("[3d] swap", e); swapped(false); } }
    function swapped(kept) { if (fin || phase !== 2) return; tp = performance.now(); if (kept) { fin = true; settle(); D.removeEventListener("visibilitychange", hid); clearTimeout(guard); st.drop(f.g); st.drop(f.l); st.drop(f.air); o.end(); } else phase = 3; }
    function step() {
      raf = 0; if (fin) return; var now = performance.now();
      if (phase === 1 && !asked) { asked = true; setTimeout(swap, 0); } /* not inside a frame: that frame would carry the whole page's style and layout as well */
      if (cover(now)) raf = requestAnimationFrame(step);
    }
    /* whatever happens (the tab is hidden, the context is lost, no frames come), the page is changed and the cover goes */
    function quit(hard) { if (fin) return; if (phase < 2) swap(); if (phase === 2 && o.flush) o.flush(); if (fin) return; fin = true; cancelAnimationFrame(raf); D.removeEventListener("visibilitychange", hid); clearTimeout(guard); st.free(); o.end(); }
    function hid() { if (D.hidden) quit(true); }
    var guard = setTimeout(function () { quit(true); }, 3500);
    D.addEventListener("visibilitychange", hid); D.body.appendChild(st.c); cover(t0); raf = requestAnimationFrame(step); return true;
  };
})();
