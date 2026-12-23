/* r631 · Winter mode's first screen, live: the tree stands in a snowfield that goes to the horizon. mods.js keeps
   everything that decides (which star is next, when it is lit, the keys, the finger); this file only reads that (A.view())
   and draws it. A: what mods.js hands over (see its G3). If anything fails here, A.lost() and the 2D tree is back. */
(function () {
  "use strict";
  var S3 = window.__czScene; if (!S3 || S3.winter) return;
  var W = window, D = document, H = D.documentElement, U = S3.u, clamp = U.clamp, lerp = U.lerp, smooth = U.smooth, hash = U.hash, NAVY = U.NAVY, CREAM = U.CREAM, YEL = U.YEL, GSEQ = U.GSEQ;
  /* quality, best first: [pixel ratio at most, the pixel ratio of a phone, half the points?] */
  var TIER = [[2, 2, 1], [1.5, 1.6, 1], [1.25, 1.35, 0.5], [1, 1, 0.5]];

  S3.winter = function (A, stage, look) {
    var st = stage || new S3.Stage(), self = {}, F0 = new S3.Field(st), run = false, raf = 0, dead = false, ready = false, tier = +(W.__czTier || 0), poll = 0;
    var L = null, eye = { x: 0, y: 0, vx: 0, vy: 0 }, ptr = { x: 0, y: 0, cx: -1, cy: -1, on: 0 }, t0 = look ? look.t0 : performance.now(), last = 0, born = look ? -9 : 0, gar = [], cone = null, coneK = "", ride = null, litT = -1, reachT = [], stat = { n: 0, slow: 0, ms: 0, avg: 0, dts: [], base: 16.7, warm: 0, drop: 0 }, intro = look ? look.intro : 0.35, off = null, held = false;
    if (st.dead) { st.free(); return null; }
    var c = st.c, gl = st.gl;
    st.lost = function () { stop(true); };
    var now = function () { return (performance.now() - t0) / 1000; };

    /* ── the measure of the page: the tree's own stars, the words to keep clear of, where the fold ends ── */
    function measure() {
      if (dead) return; var n = A.nodes(), vw = H.clientWidth, ph = vw < 900, S = A.S(), ft = A.foot(), F, q, i;
      if (n.length < 8 || !(S > 20)) return;
      F = ph ? 3.9 * Math.max(S, 130) : 3.75 * S; q = { n: n, vw: vw, ph: ph, S: S, foot: ft, ext: ph ? 42 : 84, F: F, tx: n[0].x, gy: n[0].y + (ph ? 9 : 15), up: ph ? Math.max(84, S * 0.72) : S * 0.54 };
      q.h = Math.round(ft + q.ext); if (look && !off) off = { gy: look.gy - q.gy, tx: look.tx - q.tx, up: look.up - q.up, F: look.F - q.F }; L = q; F0.lay({ vw: vw, vh: q.h, ph: ph, F: F, tx: q.tx }); st.E = [ft - (ph ? 26 : 40), ft + q.ext - 2];
      st.Q.fill(0); A.rects().slice(0, 7).forEach(function (r, k) { st.Q.set([r[0] - 6, r[1] - 4, r[2] + 6, r[3] + 4], k * 4 + 4); }); q.hint = A.hint();
      garland(); size();
      /* the body: rings of points, the same number of px apart on any screen */
      var gap = ph ? 7.2 : 11, R = 0.66 * S, y0 = n[7].y + 0.06 * S, y1 = n[2].y, key = [Math.round(S), ph].join(), P = [], j, u, m, a; if (key !== coneK) { coneK = key; for (j = 0; y0 + j * gap <= y1 + 1; j++) { u = j * gap / (y1 - y0); m = Math.max(4, Math.round(U.TAU * R * (0.05 + 0.95 * u) / (gap * 1.18))); for (i = 0; i < m; i++) { a = (i + (j & 1) * 0.5) / m * U.TAU + j * 0.13; P.push(u, a, hash(i, j, 4), 0); } } if (cone) st.drop(cone); cone = st.vao([[0, 4]], new Float32Array(P)); }
      q.cone = [n[7].x, y0, y1, R];
      q.quick = ft; if (!run) wake();
    }
    /* the line of the tree is a garland wound round it: star to star it passes in front, then behind (its stars are the
       silhouette, on the page's plane; what is between them has depth) */
    function garland() {
      var n = L.n, cx = L.tx, i, k, m, a, b, ra, rb, l, u, r, th, P, s, prev, Z = 0; gar = [];
      for (i = 0; i < 7; i++) {
        a = n[i]; b = n[i + 1]; P = []; m = i < 2 ? 1 : 16; ra = Math.abs(a.x - cx); rb = Math.abs(b.x - cx); l = a.x < cx || (i === 6 && a.x <= cx);
        for (k = 0; k <= m; k++) { u = k / m; r = lerp(ra, rb, u); th = l ? Math.PI * (1 - u) : -Math.PI * u; if (i < 2) P.push([lerp(a.x, b.x, u), lerp(a.y, b.y, u), 0]); else P.push([k === m ? b.x : cx + Math.cos(th) * r, lerp(a.y, b.y, u), k === m || !k ? 0 : Math.sin(th) * r * (i === 6 ? 0.5 : 1)]); }
        s = [0]; for (k = 1; k < P.length; k++) { prev = P[k - 1]; s.push(s[k - 1] + Math.sqrt(Math.pow(P[k][0] - prev[0], 2) + Math.pow(P[k][1] - prev[1], 2) + Math.pow(P[k][2] - prev[2], 2))); }
        gar.push({ p: P, s: s, L: s[s.length - 1], z: Z }); Z += s[s.length - 1];
      }
    }
    function on1(g, s) { var k = 1; while (k < g.s.length - 1 && g.s[k] < s) k++; var u = clamp((s - g.s[k - 1]) / ((g.s[k] - g.s[k - 1]) || 1)), a = g.p[k - 1], b = g.p[k]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; }
    /* how much of segment i there is: from its foot (dir 1) or from its top (dir -1) */
    function stretch(g, k, dir, w, col, al) { var a = dir > 0 ? 0 : g.L * (1 - k), b = dir > 0 ? g.L * k : g.L, p = on1(g, a), q, i; for (i = 1; i < g.p.length; i++) { if (g.s[i] <= a) continue; q = g.s[i] < b ? g.p[i] : on1(g, b); st.seg(p[0], p[1], p[2], q[0], q[1], q[2], w, col, al * (q[2] + p[2] < -4 ? 0.62 : 1)); p = q; if (g.s[i] >= b) break; } return p; }
    function size() { var q = TIER[tier], d = Math.min(W.devicePixelRatio || 1, L.ph ? q[1] : q[0]); st.size(L.vw, L.h, d); F0.half = q[2]; }

    /* ── the way of the sleigh: out of the star, off behind the tree, small, over the far snow; round, and past us ── */
    function fly() {
      var s = L.S, x = L.tx, g = L.gy, k = L.ph ? 0.6 : 1, R = L.ph ? 0.8 : 1, P = [[0, -1.95, 0], [0.3 * R, -2.05, -0.12], [0.85 * R, -1.62, -0.95], [0.5, -1.02, -2.2], [-0.5, -0.72, -2.8], [-1.4 * k, -0.46, -2.2], [-1.62 * k, -0.42, -1.15], [-0.95 * k, -0.52, -0.1], [0, -0.8, 0.6], [0.62, -1.02, 1.25], [1.12, -1.2, 2], [1.7, -1.32, 2.9], [3, -1.3, 4]].map(function (p) { return [x + p[0] * s, g + p[1] * s, p[2] * s]; }), w = new S3.Way(P), gx = A.gift()[0], i, q, bd = 1e9, bs = w.st[8];
      /* where the stamp is let go: the place on the near half of the way that is over the spot it lands on */
      for (i = w.st[6]; i < w.st[10]; i += 6) { q = w.at(i); var X = eye0()[0] + (q[0] - eye0()[0]) * L.F / (L.F - q[2]); if (Math.abs(X - gx) < bd) { bd = Math.abs(X - gx); bs = i; } }
      return { w: w, sc: s / 285, t: now(), drop: bs, T: [[0, 0], [0.5, w.st[1] * 0.9], [1.35, w.st[4]], [2.05, w.st[6]], [2.75, w.st[8]], [3.35, w.st[10]], [3.95, w.L + 420]], done: false };
    }
    /* length along the way at a time: through the marks, never backwards (monotone cubic) */
    function trip(T, t) { var i, n = T.length, h, m, d0, d1, u; if (t <= 0) return 0; for (i = 1; i < n - 1; i++) if (t < T[i][0]) break; var sl = function (k) { return (T[k + 1][1] - T[k][1]) / (T[k + 1][0] - T[k][0]); }, tn = function (k) { if (!k) return 0; if (k === n - 1) return sl(n - 2); var a = sl(k - 1), b = sl(k); return a * b <= 0 ? 0 : 2 * a * b / (a + b); }; h = T[i][0] - T[i - 1][0]; m = T[i][1] - T[i - 1][1]; u = (t - T[i - 1][0]) / h; if (u > 1) return T[i][1] + (t - T[i][0]) * tn(i); d0 = tn(i - 1) * h; d1 = tn(i) * h; return T[i - 1][1] + u * d0 + u * u * (3 * m - 2 * d0 - d1) + u * u * u * (d0 + d1 - 2 * m); }
    function sleigh(front) {
      var r = ride, s = trip(r.T, now() - r.t), sc = r.sc, w = r.w, gap = 80, q, o, pl, hands = [], sl = s - 206 * sc, z = w.at(Math.max(0, sl))[2], lp = F0.lamp[0]; if ((z > 0) !== front && r.T) { if (!front) return; }
      if ((z > 0) !== front) return;
      for (q = 0; q < 2; q++) { o = s - q * gap * sc; if (o < 2) continue; pl = w.ride(o, sc * Math.min(1, o / (150 * sc)), 0); S3.deer(st, pl, A.DR, ((now() - r.t) * 2.3 + q * 0.37) % 1, 2.1 * sc, q * 11); hands.push(pl(32, -4, 0)); }
      if (sl > 2) { pl = w.ride(sl, sc * Math.min(1, sl / (150 * sc)), 26); A.SL.forEach(function (p, k) { S3.sculpt(st, pl, p.p, p.c, 1, 7.4, 2.15 * sc, k * 3, 0); }); if (A.santa) { o = pl(-7, -61, 0); st.bulb(o[0], o[1], o[2], 3.4 * sc, YEL, 1.5); } o = pl(A.santa ? 6 : 38, A.santa ? -35 : -24, 0); hands.forEach(function (h) { st.seg(o[0], o[1], o[2], h[0], h[1], h[2], 1.3 * sc, CREAM, 0.7); }); }
    }
    function sleighStep() {
      var r = ride, t = now() - r.t, s = trip(r.T, t), sl = s - 230 * r.sc, i, a, p, h, g, lp = F0.lamp[0], q;
      /* what falls off it: sparks, each on its own way down */
      for (i = 0; i < (L.ph ? 46 : 84); i++) { a = (t * 1 + i / 84 * 1.1) % 1.1; q = trip(r.T, t - a) - 236 * r.sc; if (t - a < 0.2 || q < 4 || q > r.w.L) continue; p = r.w.at(q); h = hash(i, 1, 3); g = hash(i, 2, 3); st.dot(p[0] + (h - 0.5) * 60 * r.sc * a, p[1] + 14 * r.sc + 90 * r.sc * a * a + (g - 0.5) * 30 * r.sc, p[2] + (hash(i, 3, 3) - 0.5) * 50 * r.sc * a, (1.3 + 1.7 * g) * r.sc * (1 - a / 1.1), i % 5 ? YEL : i % 2 ? CREAM : GSEQ[0], 1); }
      p = r.w.at(clamp(sl, 0, r.w.L)); lp[0] = p[0]; lp[1] = Math.min(p[2], F0.zn * 0.8); lp[2] = 0.62 * L.S; lp[3] = smooth(t / 0.8) * (sl > r.w.L * 0.94 ? 0 : 0.95);
      if (!r.done && sl > r.drop) { r.done = true; p = r.w.at(sl); g = L.F / (L.F - p[2]); A.drop(eye0()[0] + (p[0] - eye0()[0]) * g, eye0()[1] + (p[1] - 0.1 * L.S - eye0()[1]) * g, clamp(0.34 * r.sc * g, 0.2, 0.8)); }
      if (sl > r.w.L + 200) { ride = null; lp[3] = 0; }
    }
    /* where the sleigh passes in front of the tree, on the screen: the tree's points draw back from it */
    function over() { if (!ride) return [0, 0, 0]; var p = ride.w.at(trip(ride.T, now() - ride.t) - 100 * ride.sc), k; if (p[2] < 0 || p[2] > L.F * 0.8) return [0, 0, 0]; k = L.F / (L.F - p[2]); return [st.C[0] + (p[0] - st.C[0]) * k, st.C[1] + (p[1] - st.C[1]) * k, 175 * ride.sc * k * smooth(p[2] / (0.3 * L.S))]; }
    /* the eye as it is now, in the page's px */
    function eye0() { return st.C; }

    /* ── one frame ── */
    function frame(dt) {
      var t = now(), v = A.view(), q = L, C = st.C, i, k, n, on, g, u, a, lit = v.lit && v.t >= v.doneT, lt = lit ? v.t - v.doneT : -1, ink = lit ? YEL : CREAM, sY = Math.max(0, W.scrollY), px, py, w = q.ph ? 1.7 : 2.3, back = v.lv ? clamp(1 - (performance.now() - v.lv) / 260) : 1, red;
      st.t = t; if (!born) born = t;
      /* the eye: it rises as the page is scrolled (the snow opens, as from a crane), leans with the mouse, and holds still while a line is being drawn */
      intro += (0 - intro) * (1 - Math.exp(-dt * 2.6)); if (intro < 0.002) intro = 0;
      px = v.busy ? eye.hx || 0 : ptr.on ? ptr.x : 0; py = v.busy ? eye.hy || 0 : ptr.on ? ptr.y : 0; eye.hx = px; eye.hy = py;
      for (i = 0; i < 2; i++) { eye.vx += ((px - eye.x) * 20 - eye.vx * 8.6) * dt / 2; eye.x += eye.vx * dt / 2; eye.vy += ((py - eye.y) * 20 - eye.vy * 8.6) * dt / 2; eye.y += eye.vy * dt / 2; }
      u = lit ? smooth(lt / 3) : 0;
      /* it came in on the change of world, laid out by guess: what was wrong is let go of slowly, nothing jumps */
      if (off) { k = Math.exp(-dt * 3.4); off.gy *= k; off.tx *= k; off.up *= k; off.F *= k; if (Math.abs(off.gy) + Math.abs(off.tx) + Math.abs(off.F) < 0.4) off = null; } var O = off || { gy: 0, tx: 0, up: 0, F: 0 }, GY = q.gy + O.gy; F0.o.tx = q.tx + O.tx;
      C[0] = q.vw * 0.5 + eye.x * q.S * 0.42 + u * Math.sin(t * 0.32) * q.S * 0.07 - intro * q.S * 0.9 + sY * 0.12;
      C[1] = GY - (q.up + O.up) * (1 - 0.72 * intro) - sY * 0.55 + eye.y * q.S * 0.1;
      C[2] = (q.F + O.F) * (1 - 0.42 * intro) * (1 - (lit ? 0.075 * U.knock(lt, 0.8, 0.35) : 0));
      F0.grow = clamp((t - born) / 1.15);
      /* the snow stays off the invitation, and closes over it once the tree is lit */
      if (q.hint) { a = lit ? 1 - smooth(lt / 0.7) : 1; g = q.hint; st.Q[0] = lerp(g[2], g[0], a) - 6 * a; st.Q[1] = lerp((g[1] + g[3]) / 2, g[1] - 4, a); st.Q[2] = g[2] + 6 * a - 40 * (1 - a); st.Q[3] = lerp((g[1] + g[3]) / 2, g[3] + 4, a); if (a <= 0) st.Q[2] = st.Q[0]; }
      F0.lit = lit ? back : 0; F0.front = lit ? lt * (q.ph ? 520 : 980) : 0;
      /* the light of the hand on the snow */
      g = F0.lamp[1]; a = ptr.on && ptr.cy > 0 ? F0.at(ptr.cx, ptr.cy + sY, q.gy) : null; if (a) { g[0] = a[0]; g[1] = a[1]; g[2] = 0.2 * q.S * clamp((C[2] - a[1]) / C[2], 0.5, 2.2); } g[3] += ((a ? 0.5 : 0) - g[3]) * (1 - Math.exp(-dt * 7));
      st.begin(NAVY, clamp((t - born) / 0.6));
      F0.far(q.ph ? 60 : 120, CREAM); F0.ground(GY, CREAM, YEL);
      if (ride) { sleighStep(); if (ride) sleigh(false); st.flush(); }
      /* the tree */
      if (lit && cone) { u = st.use("cone"); gl.uniform4f(u.uN, q.cone[0], q.cone[1], q.cone[2], q.cone[3]); gl.uniform4f(u.uG, lt, t * 0.05 + eye.x * 0.12, q.ph ? 1.75 : 2.7, back); a = U.rgb(YEL); gl.uniform3f(u.uB, a[0], a[1], a[2]); a = U.mix(NAVY, YEL, 0.42); gl.uniform3f(u.uX, a[0], a[1], a[2]); a = over(); gl.uniform3f(u.uO, a[0], a[1], a[2]); st.points(cone); }
      n = q.n; var shake = lit && lt < 0.9 ? Math.exp(-lt * 5) * Math.sin(lt * 62) * 5 : 0;
      for (i = 0; i < v.M; i++) {
        g = gar[i]; if (v.eT[i] > 1e8) continue; k = (v.eG[i] ? clamp((v.t - v.eT[i]) / v.eG[i]) : v.t >= v.eT[i] ? 1 : 0) * back; if (k <= 0) continue;
        stretch(g, k, v.eD[i], w, ink, lit ? 1 : 0.9);
        if (i > 1 && k === 1) { var bg = q.ph ? 15 : 27, m = Math.floor(g.L / bg), b, P; for (b = 1; b < m; b++) { P = on1(g, b * g.L / m); a = (v.t - v.eT[i] - b * 0.03) / 0.25; if (a <= 0) continue; var gc = 2.6 + 3 * hash(b, i, 1), gu = (t + 9 * hash(b, i, 2)) % gc; st.bulb(P[0], P[1] + (q.ph ? 2.4 : 4), P[2], (q.ph ? 1.9 : 3.1) * Math.min(1, U.spring(a, 1.1, 0.4)) * (P[2] < -4 ? 0.8 : 1), GSEQ[(b + i) % 4], lit ? 1.05 + (gu < 0.55 ? 0.5 * Math.sin(Math.PI * gu / 0.55) : 0) + 0.6 * Math.exp(-lt * 3) : 0.78, 1); } }
      }
      /* undone and scrolled away: what is missing shows dotted. Nobody is drawing: the way to the next star shows itself */
      var run1 = function (g, k, al) { var s, P; for (s = 12; s < g.L * k - 8; s += q.ph ? 6 : 9) { P = on1(g, s); st.dot(P[0], P[1], P[2], q.ph ? 1 : 1.5, CREAM, al); } };
      if (!lit && !v.lv) { for (k = 0; k < v.gh; k++) { i = v.s < 0 ? k : v.s + v.f + k; if (i < v.M) run1(gar[i], 1, 0.4); } if (v.inv) { hint(v.inv[0], v.inv[1], v.ik); hint(v.inv[1], v.inv[2], v.ik2); } }
      function hint(a, b, k) { if (a == null || b == null || !(k > 0)) return; var g = gar[Math.min(a, b)], s, P, d = q.ph ? 6 : 9; for (s = 12; s < g.L * k - 6; s += d) { P = on1(g, b > a ? s : g.L - s); st.dot(P[0], P[1], P[2], q.ph ? 1.15 : 1.7, CREAM, 0.85); } P = on1(g, b > a ? g.L * k : g.L * (1 - k)); if (k < 1) st.dot(P[0], P[1], P[2], q.ph ? 2.2 : 3.4, CREAM, 1, 1); }
      if (v.drag && v.cur >= 0 && !v.done) st.seg(n[v.cur].x, n[v.cur].y, 0, v.drag[0], v.drag[1] , 0, w, CREAM, 0.8);
      for (i = 0; i < v.N; i++) {
        on = v.s >= 0 && i >= v.s - v.b && i <= v.s + v.f && v.t >= v.fT[i]; k = v.t - v.fT[i]; a = v.inv ? (i === v.inv[0] ? v.ip : i === v.inv[1] && v.ik >= 1 ? 0.6 : 0) : 0; if (i === v.hov) a = Math.max(a, 0.6);
        u = (q.ph ? 3.4 : 5) * (i === 7 && lit ? 1.45 : 1); u *= (on || lit ? 0.86 + 0.3 * (on && k < 1.5 ? U.spring(k, 2.6, 0.28) : 1) : 0.8 + 0.08 * Math.sin(t * 2.2 + i * 1.9)) * (1 + 0.35 * a) + (lit ? 0.5 * Math.exp(-lt * 2.5) : 0);
        g = clamp((v.t - 0.1 - 0.05 * i) / 0.3); if (!look) g = 1; if (v.lv) g = clamp(back * 2);
        st.dot(n[i].x + shake * (i / 7), n[i].y, 0, u * g, ink, on || lit ? 1 : 0.92, 2); if (on && k < 0.6) st.ring(n[i].x, n[i].y, 0, k / 0.6, (i === 7 ? 0.62 : 0.3) * q.S, 22, q.ph ? 1.7 : 2.6, lit ? YEL : CREAM);
        if (on && reachT[i] !== v.fT[i]) { reachT[i] = v.fT[i]; if (k < 0.4) F0.pulse(n[i].x, 0, 0.55); }
      }
      if (lit) st.ring(n[7].x, n[7].y, 0, lt / 1.0, q.S * 1.7, 40, q.ph ? 3 : 5, YEL);
      if (ride) sleigh(true); st.flush();
      F0.fall(CREAM, 0.95 * clamp((t - born) / 0.8));
    }

    /* ── the loop: only while the fold is on screen, the tab is seen and nothing covers it ── */
    var nav = D.getElementById("mnav");
    function covered() { return D.hidden || (nav && nav.classList.contains("open") && nav.offsetParent !== null) || !!D.querySelector("dialog[open]"); }
    function away() { return !L || W.scrollY > L.h - 4; }
    function wake() { clearTimeout(poll); if (dead || raf || !L) return; if (away()) { run = false; return; } if (covered()) { run = false; poll = setTimeout(wake, 200); return; } run = true; last = 0; stat.warm = 0; raf = requestAnimationFrame(tick); }
    function tick(ts) {
      raf = 0; if (dead) return; if (away() || covered()) { run = false; if (!away()) poll = setTimeout(wake, 200); return; }
      var r = st.ready(), a, dt, m; if (r < 0) { stop(true); return; } raf = requestAnimationFrame(tick); if (!r) return;
      if (!ready) { ready = true; if (A.ready) A.ready(); measure(); if (!c.parentNode) D.body.appendChild(c); }
      dt = last ? ts - last : 16.7; last = ts; if (held) return; a = performance.now();
      try { frame(Math.min(0.05, dt / 1000)); } catch (e) { if (W.console && console.warn) console.warn("[3d]", e); stop(true); return; }
      m = performance.now() - a; stat.n++; stat.ms += (m - stat.ms) / Math.min(stat.n, 60); judge(dt);
    }
    /* does it keep up? A window of 48 frames; when a third of them came late, fewer pixels, then fewer points; at the last
       step, twice late in a row, the 2D tree takes over for the rest of the visit */
    function judge(dt) {
      if (++stat.warm < 40 || dt > 400) return; stat.dts.push(dt); stat.sum = (stat.sum || 0) + dt; if (stat.dts.length < 48 && (stat.sum < 1100 || stat.dts.length < 16)) return; stat.sum = 0;
      var d = stat.dts.slice().sort(function (a, b) { return a - b; }), n = d.length, b = stat.cap || Math.max(6.9, Math.min(stat.base, d[4])), late = d.filter(function (x) { return x > Math.max(b * 1.55, 20.5); }).length; stat.base = b; stat.avg = d.reduce(function (a, b2) { return a + b2; }, 0) / d.length; stat.dts = [];
      if (late < n / 3) { stat.slow = 0; return; } if (++stat.slow < 2) return; stat.slow = 0; stat.warm = 0;
      /* an even 30 a second that fewer pixels did not change is the browser's own limit (battery saver), not a slow device */
      if (stat.avg < 36 && d[Math.floor(n * 0.9)] - d[Math.floor(n * 0.1)] < 4) { if (stat.even && Math.abs(stat.even - stat.avg) < 1) { stat.cap = stat.avg; tier = W.__czTier = 0; size(); return; } stat.even = stat.avg; } else stat.even = 0;
      if (tier < TIER.length - 1) { tier = Math.min(TIER.length - 1, tier + (stat.avg > 34 ? 2 : 1)); W.__czTier = tier; size(); } else { try { sessionStorage.setItem("cz-3d", "0"); } catch (e) {} stop(true); }
    }
    function onMove(e) { if (e.pointerType === "touch") return; ptr.x = clamp(e.clientX / W.innerWidth * 2 - 1, -1, 1); ptr.y = clamp(e.clientY / W.innerHeight * 2 - 1, -1, 1); ptr.cx = e.clientX; ptr.cy = e.clientY; ptr.on = 1; }
    function onOut() { ptr.on = 0; }
    /* a tap on the snow: a ring of light runs from it */
    function onDown(e) { if (!run || !L || (e.target.closest && e.target.closest("a, button, input, .mk-stamp, .mods-menu, .hdr"))) return; var a = F0.at(e.clientX, e.clientY + W.scrollY, L.gy); if (a) F0.pulse(a[0], a[1], 0.8); }
    W.addEventListener("pointermove", onMove, { passive: true }); W.addEventListener("pointerdown", onDown, { passive: true }); W.addEventListener("scroll", wake, { passive: true }); D.addEventListener("visibilitychange", wake); H.addEventListener("mouseleave", onOut, { passive: true });

    function stop(back) {
      if (dead) return; dead = true; run = false; cancelAnimationFrame(raf); clearTimeout(poll); W.removeEventListener("pointermove", onMove); W.removeEventListener("pointerdown", onDown); W.removeEventListener("scroll", wake); D.removeEventListener("visibilitychange", wake); H.removeEventListener("mouseleave", onOut);
      var r = ride; ride = null; st.free(); if (back) A.lost(!!(r && !r.done));
    }
    self.measure = measure; self.on = function () { return ready && !dead; }; self.stop = function () { stop(false); };
    self.ride = function () { if (dead || !L) return false; ride = fly(); return true; };
    self.land = function (x) { if (L && !dead) F0.pulse(x, 0.1 * L.S, 1); };
    self.state = function () { return { on: ready && !dead, run: run, tier: tier, dpr: st.d, w: c.width, h: c.height, points: F0.g ? Math.round((F0.half < 1 ? F0.n1 : F0.g.n) + F0.air.n * F0.half + (cone ? cone.n : 0)) : 0, ms: +stat.ms.toFixed(2), dt: +stat.avg.toFixed(1), n: stat.n, ride: !!ride, F: L && Math.round(L.F) }; };
    /* while the next world comes over it, it stands still: one scene at a time */
    self.hold = function (v) { held = v; };
    c.className = "mk-gl mk-gl-in"; measure(); wake(); if (look && raf) { cancelAnimationFrame(raf); tick(performance.now()); } return self;
  };
})();
