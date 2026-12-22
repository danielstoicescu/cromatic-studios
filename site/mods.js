/* r455 · the site's mods (worlds). One for now: "sky", the constellation mod.
   Everything drawn here sits on ONE lattice: square, pitch P device pixels (6 CSS px at any whole
   devicePixelRatio), origin at the document's (0,0). Every canvas is placed on a whole device pixel and
   knows its own offset on that lattice, so a dot is the same dot whichever section draws it. Canvases
   scroll with their section (nothing is redrawn on scroll), moving things hop from cell to cell.
   Own module, own stylesheet (mods.css): the normal site does not run any of this unless the mod is on.
   r456 · motion (refs: mods-constellation/motion-study.md). One step clock: canvases draw 20 times a second,
   CSS uses steps(). Two beats: 67 ms (characters, flares, rows) and 133 ms (stars, cards). Things arrive as
   meteors on lattice cells, land with a four-point flare, lines draw after, halftone swells last, words light
   one by one. Nothing glides, nothing bounces, the field never moves.
   r458 · the four streets are galaxies (a figure built star by star, in the street's colour, in its own field of
   stars); one route runs from the heart's tip through the services and every figure to the form, whose choices are
   stars being joined. Canvases exist only while their scene is near the screen; the two that follow the page
   (route, transients) move by transform; the heart repaints only what changes. */
(function () {
  "use strict";
  var D = document, H = D.documentElement, W = window;
  if (!H.classList.contains("mods-ok") || !D.createElement("canvas").getContext) return;
  var KEY = "cz-mod", CLS = "m-sky", WH = "m-white", WT = "m-winter", mod = "off";
  /* r476 · two skies share this code: "sky" (the night) and "skywhite" (paper: ink points, graphite hairlines, the one
     yellow as light behind the lit word and inside the heart). Every colour below is read from the mod's CSS tokens. */
  /* r616 · a third sky, "skywinter" (html.m-sky.m-winter): the Christmas party's night (navy, cream, the one yellow), its two
     faces (Young Serif, Big Shoulders), a string of lights the headline hangs from, snow, and a tree of stars for the heart */
  var isSky = function (v) { return v === "sky" || v === "skywhite" || v === "skywinter"; };
  var winter = function () { return H.classList.contains(WT); };
  var mq = W.matchMedia ? W.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var on = false, dpr = 1, P = 6, mods = [], raf = 0, sprites = {}, lw = 1;
  var STEP = 50, B1 = 67, B2 = 133, MO = "mk-mo", lastSt = -1, fx = null, hero = null, svc = null, formM = null, route = null, space = null, warned = false;
  var COL = { dot: "#fbfaf5", acc: "#FED012", fill: "#FED012", field: "#0d0c09", hl: "" };
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var ease = function (v) { v = clamp(v); return 1 - (1 - v) * (1 - v) * (1 - v); };
  var hash = function (i, j, s) { var h = (i * 374761393 + j * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

  function metrics() {
    dpr = W.devicePixelRatio || 1;
    var p = Math.max(2, Math.round(6 * dpr));
    lw = Math.max(1, Math.round(dpr));
    var cs = getComputedStyle(H), tok = function (n, d) { return (cs.getPropertyValue(n) || "").trim() || d; };
    COL.acc = tok("--m-acc", "#FED012"); COL.dot = tok("--m-dot", "#fbfaf5"); COL.field = tok("--m-field", "#0d0c09");
    COL.fill = tok("--m-fill", COL.acc); COL.hl = H.classList.contains(WH) ? COL.fill : "";
    if (p !== P || !sprites.ok) { P = p; sprites = { ok: 1 }; return true; }
    return false;
  }
  /* a dot is a prerendered sprite of a whole device-pixel size, blitted at a whole device pixel */
  function sprite(col, d) {
    var k = col + d, c = sprites[k];
    if (c) return c;
    c = D.createElement("canvas"); c.width = c.height = d;
    var x = c.getContext("2d"); x.fillStyle = col;
    if (d <= 2) x.fillRect(0, 0, d, d); else { x.beginPath(); x.arc(d / 2, d / 2, d / 2, 0, 6.2832); x.fill(); }
    return (sprites[k] = c);
  }
  /* intensity 0..1 -> dot area; i, j are GLOBAL lattice indices */
  function dot(L, i, j, I, col) {
    if (!(I >= 0.006)) return;
    var dr = P * 0.86 * Math.sqrt(I > 1 ? 1 : I), d = Math.round(dr);
    if (d < 1) d = 1;
    var a = (dr * dr) / (d * d); if (a > 1) a = 1; if (a < 0.1) return;
    var o = (P - d) >> 1, x = L.x;
    x.globalAlpha = a;
    if (d <= 2) { x.fillStyle = col || COL.dot; x.fillRect(i * P - L.x0 + o, j * P - L.y0 + o, d, d); }
    else x.drawImage(sprite(col || COL.dot, d), i * P - L.x0 + o, j * P - L.y0 + o);
  }
  /* a flare: four arms on the lattice, full on its first step, gone in 300 ms (k: 0..1 of its life) */
  function flare(plot, i, j, k, len, col) {
    if (!(k >= 0) || k >= 1) return;
    var n = Math.max(1, Math.round(len * (1 - 0.65 * k))), a = 1 - k * 0.8, d, v;
    plot(i, j, a, col);
    for (d = 1; d <= n; d++) { v = a * Math.pow(1 - d / (n + 1), 1.25); plot(i + d, j, v, col); plot(i - d, j, v, col); plot(i, j + d, v, col); plot(i, j - d, v, col); }
  }
  /* one sky, one wind: whatever falls comes from the same side, six cells across for five down */
  var WX = -6, WY = -5;
  /* a meteor: a head as bright as a star, with its halo, and ONE continuous hairline tail that tapers to nothing;
     cell to cell on a straight line, decelerating into place (u: seconds since it left). Returns the tail's box. */
  function meteor(L, plot, si, sj, i, j, u, dur, col) {
    var a = ease(u / dur), hi = si + Math.round((i - si) * a), hj = sj + Math.round((j - sj) * a);
    var dx = i - si, dy = j - sj, len = Math.sqrt(dx * dx + dy * dy) || 1, tl = Math.min(len * a, 4 + 40 * (1 - a));
    var hx = px(L, hi), hy = py(L, hj), tx = hx - dx / len * tl * P, ty = hy - dy / len * tl * P, x = L.x, o = (lw % 2) / 2, g;
    if (tl > 1) {
      g = x.createLinearGradient(hx, hy, tx, ty); g.addColorStop(0, col || COL.dot); g.addColorStop(1, "rgba(13,12,9,0)");
      x.globalAlpha = 0.95; x.strokeStyle = g; x.lineWidth = lw; x.beginPath(); x.moveTo(hx + o, hy + o); x.lineTo(tx + o, ty + o); x.stroke();
      /* the taper: the third nearest the head carries twice the weight */
      x.globalAlpha = 0.55; x.lineWidth = 2 * lw; x.beginPath(); x.moveTo(hx, hy); x.lineTo(hx + (tx - hx) * 0.34, hy + (ty - hy) * 0.34); x.stroke();
    }
    plot(hi, hj, 1, col); plot(hi + 1, hj, 0.42, col); plot(hi - 1, hj, 0.42, col); plot(hi, hj + 1, 0.42, col); plot(hi, hj - 1, 0.42, col);
    plot(hi + 1, hj + 1, 0.16, col); plot(hi - 1, hj + 1, 0.16, col); plot(hi + 1, hj - 1, 0.16, col); plot(hi - 1, hj - 1, 0.16, col); plot(hi + 2, hj, 0.1, col); plot(hi - 2, hj, 0.1, col); plot(hi, hj + 2, 0.1, col); plot(hi, hj - 2, 0.1, col);
    return [Math.min(hx, tx) - 2 - lw, Math.min(hy, ty) - 2 - lw, Math.max(hx, tx) + 2 + lw, Math.max(hy, ty) + 2 + lw];
  }
  /* a canvas over a host (or over the box it is given, in document px), snapped to the device-pixel grid and phased
     on the global lattice. It holds pixels only while its scene is near the screen (off: parked, no backing). */
  function Layer(host, cls, pad, box) {
    this.host = host; this.pad = pad || 0; this.box = box || null; this.off = true;
    var c = this.c = D.createElement("canvas");
    c.className = "mk " + (cls || ""); c.setAttribute("aria-hidden", "true"); c.width = c.height = 0;
    this.x = c.getContext("2d");
  }
  function snap(v) { var c = Math.floor(v + 0.001), k, q; for (k = 0; k < 17 && c - k >= 0; k++) { q = (c - k) * dpr; if (Math.abs(q - Math.round(q)) < 0.002) return c - k; } return c; }
  Layer.prototype.fit = function () {
    var h = this.host, r = h.getBoundingClientRect(), pd = this.pad, vw = H.clientWidth, b = this.box ? this.box() : null;
    var l = r.left + W.scrollX + h.clientLeft, t = r.top + W.scrollY + h.clientTop;
    var L0 = Math.max(0, b ? b[0] : l - pd), R0 = Math.min(vw, b ? b[2] : l + h.clientWidth + pd), T0 = Math.max(0, b ? b[1] : t - pd), B0 = b ? b[3] : t + h.clientHeight + pd;
    /* every edge sits on a whole CSS pixel that is also a whole device pixel (at 2.625x that is every 8th), so the
       browser has nothing to round: no half-pixel offset, no canvas stretched by a fraction of a pixel */
    var l0 = snap(L0), t0 = snap(T0), x0 = Math.round(l0 * dpr), y0 = Math.round(t0 * dpr), w = Math.max(1, Math.round((snap(R0) - l0) * dpr)), hh = Math.max(1, Math.round((snap(B0) - t0) * dpr));
    var ch = x0 !== this.x0 || y0 !== this.y0 || w !== this.w || hh !== this.h || P !== this.p;
    this.x0 = x0; this.y0 = y0; this.w = w; this.h = hh; this.p = P;
    this.i0 = Math.floor(x0 / P); this.i1 = Math.ceil((x0 + w) / P); this.j0 = Math.floor(y0 / P); this.j1 = Math.ceil((y0 + hh) / P);
    var c = this.c, s = c.style;
    if (this.off) { if (c.width) c.width = c.height = 0; return ch; }
    if (!c.parentNode) h.appendChild(c);
    if (c.width !== w) c.width = w; if (c.height !== hh) c.height = hh;
    s.left = (x0 / dpr - l) + "px"; s.top = (y0 / dpr - t) + "px"; s.width = (w / dpr) + "px"; s.height = (hh / dpr) + "px";
    return ch;
  };
  Layer.prototype.park = function (rm) { var c = this.c; this.off = true; if (c.width) c.width = c.height = 0; if (rm && c.parentNode) c.parentNode.removeChild(c); };
  /* client px -> global lattice cell */
  var gi = function (cx) { return Math.floor((cx + W.scrollX) * dpr / P); };
  var gj = function (cy) { return Math.floor((cy + W.scrollY) * dpr / P); };
  /* centre of a cell in a layer's device pixels; +h keeps a hairline of odd width on whole pixels */
  var px = function (L, i) { return i * P - L.x0 + P / 2; }, py = function (L, j) { return j * P - L.y0 + P / 2; };

  /* ── the field: sparse stars, two tiles of coprime period on the same lattice, behind the whole page ── */
  function sky() {
    var out = [];
    [[41, 3, 0.011, 0.34], [53, 7, 0.0026, 0.8]].forEach(function (o) {
      var n = o[0], c = D.createElement("canvas"); c.width = c.height = n * P;
      var x = c.getContext("2d"); x.fillStyle = COL.dot;
      for (var j = 0; j < n; j++) for (var i = 0; i < n; i++) {
        if (hash(i, j, o[1]) > o[2]) continue;
        var d = Math.max(1, Math.round(dpr * (hash(i, j, o[1] + 1) < 0.3 ? 2 : 1))), q = (P - d) >> 1;
        x.globalAlpha = o[3] * (0.45 + 0.55 * hash(i, j, o[1] + 2));
        x.fillRect(i * P + q, j * P + q, d, d);
      }
      out.push("url(" + c.toDataURL("image/png") + ") 0 0/" + (n * P / dpr) + "px " + (n * P / dpr) + "px");
    });
    H.style.setProperty("--m-sky", out.join(","));
    /* r616 · winter: one tile of snow (41 cells, the field's first period), flakes of two sizes on the lattice; it falls by
       CSS (mods.css, .mk-snow), a cell a step, and stands still with reduced motion */
    if (winter()) {
      var n = 41, c = D.createElement("canvas"), x; c.width = c.height = n * P; x = c.getContext("2d"); x.fillStyle = COL.dot;
      for (var j = 0; j < n; j++) for (var i = 0; i < n; i++) {
        var h = hash(i, j, 91); if (h > 0.009) continue;
        var big = hash(i, j, 92) < 0.35, d = Math.max(2, Math.round(dpr * (big ? 3 : 2))), q = (P - d) >> 1;
        x.globalAlpha = big ? 0.85 : 0.5 + 0.3 * hash(i, j, 93); x.beginPath(); x.arc(i * P + q + d / 2, j * P + q + d / 2, d / 2, 0, 6.2832); x.fill();
      }
      H.style.setProperty("--m-snow", "url(" + c.toDataURL("image/png") + ") 0 0/" + (n * P / dpr) + "px " + (n * P / dpr) + "px");
    } else H.style.removeProperty("--m-snow");
  }


  /* ── r463 · finer points. Type and drawings sit on a sub-lattice: the page's pitch divided by two or three, same
     origin, so a title of 30 px still has ten points to its capital and a small drawing keeps its parts. ── */
  function sub(n) { return Math.max(2, Math.round(P / n)); }
  /* X, Y: the cell's corner in device pixels of the document; tp: the pitch of the sub-lattice */
  function sdot(L, X, Y, tp, I, col, f) {
    if (!(I >= 0.006)) return;
    var dr = tp * (f || 0.86) * Math.sqrt(I > 1 ? 1 : I), d = Math.round(dr); if (d < 1) d = 1;
    var a = (dr * dr) / (d * d); if (a > 1) a = 1; if (a < 0.1) return;
    var o = (tp - d) >> 1, x = L.x; x.globalAlpha = a;
    if (d <= 2) { x.fillStyle = col || COL.dot; x.fillRect(X - L.x0 + o, Y - L.y0 + o, d, d); }
    else x.drawImage(sprite(col || COL.dot, d), X - L.x0 + o, Y - L.y0 + o);
  }
  /* the words of a heading as points: the real font, sampled on the sub-lattice. Flat [a, b, tone, word, order]. */
  function glyphs(ws, tp, fs) {
    var rs = [], x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, r = D.createRange();
    [].forEach.call(ws, function (w, n) { r.selectNodeContents(w); var b = r.getClientRects()[0]; if (!b || b.width < 1) return; rs.push([w, b, n]); x0 = Math.min(x0, b.left); y0 = Math.min(y0, b.top); x1 = Math.max(x1, b.right); y1 = Math.max(y1, b.bottom); });
    if (!rs.length) return null;
    var sx = W.scrollX, sy = W.scrollY, mg = Math.ceil(fs * 0.3 * dpr / tp), k = 3, sc = k * dpr / tp;
    var a0 = Math.floor((x0 + sx) * dpr / tp) - 2, b0 = Math.floor((y0 + sy) * dpr / tp) - mg, cols = Math.ceil((x1 + sx) * dpr / tp) - a0 + 2, rows = Math.ceil((y1 + sy) * dpr / tp) - b0 + mg;
    if (cols < 2 || rows < 2 || cols * rows > 400000) return null;
    var ox = a0 * tp / dpr - sx, oy = b0 * tp / dpr - sy, c = D.createElement("canvas"); c.width = cols * k; c.height = rows * k;
    var x = c.getContext("2d", { willReadFrequently: true }), out = [], d, i, j, u, v, sum, q, wn, cx, cy;
    try {
      x.fillStyle = "#fff"; x.textBaseline = "alphabetic";
      rs.forEach(function (a) {
        var cs = getComputedStyle(a[0]), f = parseFloat(cs.fontSize) * sc, t = a[0].textContent, b = a[1]; if (cs.textTransform === "uppercase") t = t.toUpperCase();
        x.font = cs.fontStyle + " " + cs.fontWeight + " " + f + "px " + cs.fontFamily;
        if ("letterSpacing" in x) x.letterSpacing = ((parseFloat(cs.letterSpacing) || 0) * sc) + "px";
        var m = x.measureText(t), as = m.fontBoundingBoxAscent || f * 0.8, de = m.fontBoundingBoxDescent || f * 0.2;
        x.fillText(t, (b.left - ox) * sc, (b.top - oy) * sc + b.height * sc * as / (as + de));
      });
      d = x.getImageData(0, 0, c.width, c.height).data;
    } catch (e) { return null; }
    for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) {
      sum = 0; for (v = 0; v < k; v++) for (u = 0; u < k; u++) sum += d[((j * k + v) * c.width + i * k + u) * 4 + 3];
      sum /= k * k * 255; if (sum < 0.3) continue;
      cx = ox + (i + 0.5) * tp / dpr; cy = oy + (j + 0.5) * tp / dpr; wn = -1;
      /* r467 · the word whose own box holds the point first; the margin (accents, a comma under ț) only after */
      for (q = 0; q < rs.length; q++) { var b = rs[q][1]; if (cx >= b.left - 1 && cx <= b.right + 1 && cy >= b.top && cy <= b.bottom) { wn = rs[q][2]; break; } }
      if (wn < 0) for (q = 0; q < rs.length; q++) { b = rs[q][1]; if (cx >= b.left - 1 && cx <= b.right + 1 && cy >= b.top - fs * 0.3 && cy <= b.bottom + fs * 0.3) { wn = rs[q][2]; break; } }
      if (wn < 0) wn = out.length ? out[out.length - 2] : 0;
      out.push(a0 + i, b0 + j, Math.min(1, 0.3 + sum * 0.9), wn, 0.62 * i / cols + 0.38 * j / rows);
    }
    return out.length ? { c: out, n: rs.length, cols: cols, rows: rows, a0: a0, b0: b0, last: rs[rs.length - 1][2] } : null;
  }

  /* ── a big title (a street's name, the heading of a section) is made of points. The words stay in the page for
     readers and machines, unpainted; the points are the same letters, same place. They come in on the wind out of the
     field, land dim, and the words light one by one. Now and then a gust crosses them; a pointer pushes them aside. ── */
  /* r467 · the hero's emphasis, in points. r472c (Daniel, 12 Nov: "brand sa ramana cu negru, ca textul de dinainte de el"):
     only the key word ("experiences" / "experiențele"), as on the normal site; "brand" / "de brand" stay in the plain dots */
  function emWords(ws) {
    var r = {}, t = [].map.call(ws, function (w) { return (w.textContent || "").trim().toLowerCase(); }), k, e = -1;
    for (k = 0; k < t.length; k++) if (/^experien/.test(t[k]) || ws[k].classList.contains("mk-em")) { e = k; break; }
    if (e < 0) return null; r[e] = 1;
    return r;
  }
  var titles = [];
  function Title(el) {
    var self = this, L = new Layer(el, "mk-ti", 42), g = null, st = 2, t0 = 0, tp = 3, key = "", TL = 0, TE = 0, wm = 100, FL = 5, SW = 420;
    var gT = -1, gTm = 0, pa = 0, pb = 0, pT = -1e9, pA = 0, pV = 0, pJ = 0, hero = el.id === "pw-h";
    this.el = el; this.live = false; this.hero = hero; el._mkT = this; titles.push(this);
    var sn = el.classList.contains("ss-name");
    function measure() {
      var fs = parseFloat(getComputedStyle(el).fontSize) || 40, r = el.getBoundingClientRect(), k;
      el.classList.add("mk-t");
      tp = Math.max(sub(fs >= 50 ? 2 : 3), dpr < 1.5 ? 3 : 2); L.fit();
      k = Math.round(r.left + W.scrollX) + ":" + Math.round(r.top + W.scrollY) + ":" + Math.round(r.width) + ":" + Math.round(r.height) + ":" + tp + ":" + (el.textContent || "").length + ":" + (D.fonts ? D.fonts.status : "");
      if (k !== key || !g) { key = k; var ws = words(el); g = glyphs(ws, tp, fs); if (g) { wm = Math.min(133, 600 / g.n); TL = SW + 140 + FL * STEP + 100; TE = TL + g.n * wm + 100; if (hero) g.em = emWords(ws); } }
      if (!g) { el.classList.remove("mk-t"); L.park(true); return; }
      if (st === 0 && el.classList.contains("mk-in")) st = 2;
      if (L.off) return;
      if (!self.live) draw(st === 2 ? 1e9 : -1, 0);
    }
    function draw(t, now) {
      var x = L.x, c, q, a, b, I, s, n, h, u, d, w = 0.62 * 1.2, gu = gT >= 0 ? (now - gT) / 700 * 1.5 - 0.25 : -9, pk = now - pT < 300;
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, L.w, L.h);
      if (!g || t < 0) return; c = g.c; /* r476b (Daniel: the title anchors on paper) · on the white sky a point is fuller (72% of the pitch, not 60%) and
         stronger (tone lifted), so the plain words read as ink, not as grey */
      /* r616 · winter: the headline hangs from the lights as type, only the word the tree stands for is points (cream until
         the tree is lit, then the one yellow, and fuller); a street's last word is set solid in its colour, the rest in points */
      var wt = winter(), wl = wt && H.classList.contains("mk-heart");
      var wh = !!COL.hl, dd = Math.max(1, Math.round(tp * (wh ? 0.72 : wt && hero ? 0.8 : 0.6))), oo = (tp - dd) >> 1, col, em = g.em, R = hero ? 12 : 9, PU = hero ? 3.5 : 2.5, pk = Math.abs(pA) > 0.02;
      for (q = 0; q < c.length; q += 5) {
        a = c[q]; b = c[q + 1]; I = c[q + 2];
        if (t < 1e8) {
          h = hash(a, b, 31); s = c[q + 4] * SW + h * 140;
          if (t < s) { if (h > 0.2) continue; n = FL + 1; I *= 0.3; }
          else { n = FL - Math.floor((t - s) / STEP); if (n > 0) I *= 0.55; else { u = TL + c[q + 3] * wm; I *= t < u ? (n === 0 ? 0.8 : 0.5) : (t < u + STEP ? 1.25 : 1); n = 0; } }
          /* on the wind: every step one hop nearer, from up-left */
          if (n > 0) { u = n * (1 + (hash(a, b, 32) * 3 | 0)); b -= n * (1 + (hash(a, b, 33) * 2 | 0)); a -= u; }
        } else {
          /* a gust: a band crosses the title on the wind, its points lean one cell and brighten */
          if (gu > -1) { d = c[q + 4] - gu; if (d > -0.07 && d < 0.07) { a += 1; b += 1; I *= 1.3; } }
          /* r467 · the pointer pushes the points aside; pA springs (elastic) back to rest when it leaves */
          if (pk) { d = (a - pa) * (a - pa) + (b - pb) * (b - pb); if (d < R * R) { u = Math.sqrt(d) || 1; h = (1 - u / R) * PU * pA; a += Math.round((a - pa) / u * h); b += Math.round((b - pb) / u * h); I *= 1 - 0.2 * Math.min(1, Math.abs(pA)); } }
        }
        /* a point, not a tile: a little over half the pitch, so the dark shows between; tone is its light */
        if (wh) I = I * 1.3 + 0.08; if (I > 1) I = 1; if (I < 0.05) continue; col = em && em[c[q + 3]] ? COL.acc : COL.dot;
        if (wt) { if (hero) { if (!(em && em[c[q + 3]])) continue; col = wl ? COL.acc : COL.dot; } else if (sn && c[q + 3] === g.last && g.n > 1) continue; }
        if (col === COL.acc && COL.hl) { x.globalAlpha = I * 0.9; x.fillStyle = COL.hl; x.fillRect(a * tp - L.x0, b * tp - L.y0, tp, tp); col = COL.dot; }
        x.globalAlpha = I;
        if (dd <= 2) { x.fillStyle = col; x.fillRect(a * tp - L.x0 + oo, b * tp - L.y0 + oo, dd, dd); } else x.drawImage(sprite(col, dd), a * tp - L.x0 + oo, b * tp - L.y0 + oo);
      }
      x.globalAlpha = 1;
    }
    function gust() { clearTimeout(gTm); if (!on || mq.matches || !self.vis || st !== 2) return; gTm = setTimeout(function () { if (!on || !self.vis || st !== 2 || self.live || asleep()) { gust(); return; } gT = Math.floor(performance.now() / STEP) * STEP; self.live = true; kick(); }, 4200 + 5000 * Math.random()); }
    function poke(cx, cy) {
      if (!on || mq.matches || !g || st !== 2 || L.off) return;
      pa = Math.floor((cx + W.scrollX) * dpr / tp); pb = Math.floor((cy + W.scrollY) * dpr / tp); pT = performance.now();
      if (!self.live) { self.live = true; kick(); }
    }
    el.addEventListener("pointermove", function (e) { if (e.pointerType !== "touch") poke(e.clientX, e.clientY); }, { passive: true });
    /* on touch: a tap or a drag across it nudges the points the same way */
    ["touchstart", "touchmove"].forEach(function (ev) { el.addEventListener(ev, function (e) { var t = e.touches && e.touches[0]; if (t) poke(t.clientX, t.clientY); }, { passive: true }); });
    this.measure = measure; this.start = function () {};
    this.stop = function () { clearTimeout(gTm); self.live = false; gT = -1; st = 2; key = ""; g = null; L.park(true); el.classList.remove("mk-t"); };
    this.park = function () { clearTimeout(gTm); if (self.live) { self.live = false; if (st === 1) st = 2; gT = -1; } L.park(); };
    this.unpark = function () { L.off = false; if (st === 2) gust(); };
    this.ok = function () { return !!g; };
    this.repaint = function () { if (g && !L.off && st === 2 && !self.live) draw(1e9, performance.now()); };
    /* before its turn in the queue it holds nothing; out of the queue (reduced motion) it is simply there */
    this.hold = function () { st = 0; self.live = false; gT = -1; clearTimeout(gTm); if (!L.off) draw(-1, 0); };
    this.free = function () { st = 2; self.live = false; if (!L.off) draw(1e9, 0); };
    this.play = function (dl) {
      if (!g || mq.matches || !self.vis || L.off) { st = 2; if (!L.off) draw(1e9, 0); return; }
      st = 1; t0 = performance.now() + (dl || 0); self.live = true; kick();
    };
    this.frame = function (now) {
      if (st === 1) { var t = now - t0; draw(t, now); if (t > TE) { st = 2; self.live = false; draw(1e9, now); gust(); } return; }
      if (st !== 2) { self.live = false; return; }
      var gl = gT >= 0 && now - gT < 700, tg = now - pT < 140 ? 1 : 0, dt = Math.min(0.06, Math.max(0.016, (now - (pJ || now - 50)) / 1000)), pl;
      pJ = now; pV += (120 * (tg - pA) - 6 * pV) * dt; pA += pV * dt; pl = tg || Math.abs(pA) > 0.02 || Math.abs(pV) > 0.05; if (!pl) { pA = pV = 0; pJ = 0; }
      if (!gl) { if (gT >= 0) { gT = -1; gust(); } }
      draw(1e9, now); if (!gl && !pl) { self.live = false; draw(1e9, now); }
    };
    this.state = function () { return { pA: +pA.toFixed(2), em: g && g.em ? Object.keys(g.em).length : 0, st: st, n: g ? g.c.length / 5 : 0, tp: tp, w: L.w, h: L.h, off: L.off }; };
  }
  /* ── r463 · space. Behind the page, one canvas that stays on the screen: the far stars, each at its own depth.
     Scrolling is travelling: the camera moves forward and a little down, so the stars open out of a point low on the
     screen and stream past, the near ones faster than the page, the far ones hardly at all; the heading drifts from
     side to side and rolls a few degrees between sections. The next galaxy is seen ahead, small, and grows as it
     comes. The page itself (words, figures, the route) is the near plane and stays on its lattice. Drawn only on a
     frame in which the page has moved; with reduced motion the flat field is kept instead. ── */
  function Space(figs) {
    var c = D.createElement("canvas"), x = c.getContext("2d"), self = this, st = [], w = 0, h = 0, k = 1, vw = 0, vh = 0, last = -1, pend = 0, tm = 0, lastS = 0, N = 0, okk = false, TR = 2400;
    c.className = "mk mk-space"; c.setAttribute("aria-hidden", "true"); c.width = c.height = 0;
    this.el = c; this.fixed = true; this.vis = true; this.live = false;
    function off() { okk = false; H.classList.remove("mk-3d"); if (c.parentNode) c.parentNode.removeChild(c); c.width = c.height = 0; }
    function measure() {
      if (mq.matches || !on) { off(); return; }
      if (!c.parentNode) D.body.appendChild(c);
      H.classList.add("mk-3d");
      k = Math.min(dpr, 2); vw = c.clientWidth || H.clientWidth; vh = c.clientHeight || W.innerHeight;
      var nw = Math.round(vw * k), nh = Math.round(vh * k), n = vw < 700 ? 150 : 300, i;
      if (nw !== w || nh !== h) { c.width = w = nw; c.height = h = nh; }
      if (n !== N) { N = n; st = []; for (i = 0; i < n; i++) st.push({ x: hash(i, 3, 71) * 0.8, y: hash(i, 5, 72) * 0.8, z: hash(i, 7, 73), m: 0.5 + 0.5 * hash(i, 9, 74), px: 0, py: 0, c: 1e9 }); }
      okk = true; last = lastS = W.scrollY; draw(last, false);
    }
    function draw(S, streak) {
      if (!okk) return;
      var vx = w * (0.5 + 0.2 * Math.sin(S / 1700)), vy = h * 0.78, an = 0.07 * Math.sin(S / 2300 + 1), ca = Math.cos(an), sa = Math.sin(an), F = w * 0.78, G = h * 0.95, c0 = S / TR;
      var i, s, d, cy, G2, Z, X, Y, px, py, al, sz, dx, dy, ln;
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.fillStyle = COL.dot; x.strokeStyle = COL.dot; x.lineCap = "butt";
      /* the field is a tile of stars repeated sideways and up, so every depth fills the screen: far planes show
         several tiles, small and dim, the near plane a corner of one */
      var T = 0.8, dc = (S - lastS) / TR, Zp, m, n2, m0, m1, n0, n1, XX, YY, f2;
      for (i = 0; i < N; i++) {
        s = st[i]; d = s.z - c0; d -= Math.floor(d); Z = 0.12 + d * 0.95;
        al = s.m * Math.min(1, (1 - d) * 6, d * 10) * (0.6 + 0.4 * (1 - d)); if (al < 0.03) continue;
        sz = Math.max(1, Math.round(k * (0.9 + 2.4 * (1 - d) * (1 - d))));
        Zp = streak && d + dc > 0.02 && d + dc < 0.98 ? Z + dc * 0.95 : 0;
        m0 = Math.ceil((-(vx + 30) * Z / F - s.x) / T); m1 = Math.floor(((w - vx + 30) * Z / F - s.x) / T);
        n0 = Math.ceil((-(vy + 30) * Z / G - s.y) / T); n1 = Math.floor(((h - vy + 30) * Z / G - s.y) / T);
        for (m = m0; m <= m1; m++) for (n2 = n0; n2 <= n1; n2++) {
          XX = s.x + m * T; YY = s.y + n2 * T; X = XX * ca - YY * sa; Y = XX * sa + YY * ca;
          px = vx + X * F / Z; py = vy + Y * G / Z;
          if (Zp) {
            dx = px - (vx + X * F / Zp); dy = py - (vy + Y * G / Zp); ln = Math.sqrt(dx * dx + dy * dy);
            if (ln > 1.5 * k) { if (ln > 90 * k) { f2 = 90 * k / ln; dx *= f2; dy *= f2; } x.globalAlpha = al * 0.5; x.lineWidth = sz; x.beginPath(); x.moveTo(px - dx, py - dy); x.lineTo(px, py); x.stroke(); }
          }
          x.globalAlpha = al; x.fillRect(Math.round(px - sz / 2), Math.round(py - sz / 2), sz, sz);
        }
      }
      lastS = S;
      /* the galaxies ahead: each seen from far, at the place it will take, growing as it comes; it melts into the
         field as its own section comes up the screen, where it is built for real */
      var f, g, a, q, n, mx, my, zz, ty, tx, r2, P1 = P / dpr;
      for (f = 0; f < figs.length; f++) {
        g = figs[f].far(); if (!g) continue;
        mx = 0; my = 0; for (q = 0; q < g.n.length; q++) { mx += g.n[q].i; my += g.n[q].j; } mx = mx / g.n.length * P1; my = my / g.n.length * P1;
        a = (my - (S + 0.55 * vh)) / vh; if (a < 0.5 || a > 3.2) continue;
        al = clamp((a - 0.5) / 0.3) * clamp((3.2 - a) / 0.7) * 0.8; zz = 1 + 1.7 * (a - 0.5);
        for (q = 0; q < g.n.length; q++) {
          n = g.n[q]; tx = n.i * P1 + P1 / 2; ty = n.j * P1 + P1 / 2 - my + 0.55 * vh;
          px = vx + (tx * k - vx) / zz; py = vy + (ty * k - vy) / zz; r2 = Math.max(1, Math.round(k * 3.2 / zz));
          x.globalAlpha = al; x.fillRect(Math.round(px - r2 / 2), Math.round(py - r2 / 2), r2, r2);
          if (zz < 2.6) { x.globalAlpha = al * 0.45; x.fillRect(Math.round(px - r2 * 1.5), Math.round(py - k / 2), r2 * 3, Math.max(1, Math.round(k))); x.fillRect(Math.round(px - k / 2), Math.round(py - r2 * 1.5), Math.max(1, Math.round(k)), r2 * 3); }
        }
      }
      x.globalAlpha = 1;
    }
    function step() {
      pend = 0; if (!okk || !on) return;
      var S = W.scrollY, dS = Math.abs(S - last), mv = dS > 1.5 && dS < vh * 1.2;
      draw(S, mv); last = S;
      /* at rest the streaks are gone: one clean picture */
      clearTimeout(tm); if (mv) tm = setTimeout(function () { if (okk && on && !pend) draw(W.scrollY, false); }, 90);
    }
    W.addEventListener("scroll", function () { if (okk && on && !pend) pend = requestAnimationFrame(step); }, { passive: true });
    this.measure = measure; this.start = function () {}; this.stop = function () { clearTimeout(tm); off(); };
    this.frame = function () { self.live = false; };
    this.state = function () { return { ok: okk, w: w, h: h, n: N }; };
  }
  /* a hairline from star to star (k: how much of it is drawn), kept clear of both stars; w: its weight in device px */
  function hair(L, A, B, k, col, al, gap, w) {
    var x = L.x, ax = px(L, A.i), ay = py(L, A.j), bx = px(L, B.i), by = py(L, B.j), len = Math.sqrt((bx - ax) * (bx - ax) + (by - ay) * (by - ay)), g = P * (gap == null ? 2.4 : gap);
    if (len < g * 2.2 || k <= 0) return;
    w = w || lw;
    var ux = (bx - ax) / len, uy = (by - ay) / len, o = (w % 2) / 2, e = g + (len - 2 * g) * k;
    x.globalAlpha = al; x.strokeStyle = col; x.lineWidth = w; x.beginPath();
    x.moveTo(ax + ux * g + o, ay + uy * g + o); x.lineTo(ax + ux * e + o, ay + uy * e + o); x.stroke();
  }
  /* a colour of the palette, lightened towards the paper (the core of a coloured star) */
  var mixes = {};
  function mix(c, t) {
    var k = c + t + COL.dot, m = mixes[k], n, z; if (m) return m; if (!/^#[0-9a-f]{6}$/i.test(c)) return c;
    n = parseInt(c.slice(1), 16); z = /^#[0-9a-f]{6}$/i.test(COL.dot) ? parseInt(COL.dot.slice(1), 16) : 0xfbfaf5;
    return (mixes[k] = "#" + [n >> 16, (n >> 8) & 255, n & 255].map(function (v, q) { v = Math.round(v + ([z >> 16, (z >> 8) & 255, z & 255][q] - v) * t).toString(16); return v.length < 2 ? "0" + v : v; }).join(""));
  }
  /* a star at rest: a disc (core: its own colour, else the halo's) and its halftone halo */
  function star(L, i, j, R, I, rad, col, core) {
    for (var dj = -R; dj <= R; dj++) for (var di = -R; di <= R; di++) { var rr = Math.sqrt(di * di + dj * dj); if (rr < 0.5 || rr > R + 0.4) continue; dot(L, i + di, j + dj, I * Math.exp(-(rr / (R * 0.52)) * (rr / (R * 0.52))), col); }
    var x = L.x; x.globalAlpha = 1; x.fillStyle = core || col || COL.dot; x.beginPath(); x.arc(px(L, i), py(L, j), P * rad, 0, 6.2832); x.fill();
  }
  /* a dotted run on the lattice between two cells (k: how much of it is there) */
  function dots(plot, a, b, k, I, col) {
    var di = b.i - a.i, dj = b.j - a.j, st = Math.max(Math.abs(di), Math.abs(dj)), q;
    for (q = 3; q <= (st - 3) * k; q += 2) plot(a.i + Math.round(di * q / st), a.j + Math.round(dj * q / st), I, col);
  }

  /* r465 · the breathing of a built figure: slow, a little different for every star. b: 0.8..1.2 */
  function breathe(ts, k) { return 1 + 0.08 * Math.sin(ts * 1.25 + k * 1.7); }
  /* r467 · one star of a figure twinkles at a time, as elsewhere in the mod: every 450 ms another one (a node or a
     coloured star of its field) flares on its own, the rest hold still. Returns [i, j, u, node?] or null. */
  function twinkler(ns, field, ts, seed) {
    var cf = 0, k, slot = Math.floor(ts / 0.45), u = (ts - slot * 0.45) / 0.3, c, n;
    if (u >= 1) return null;
    for (k = 0; k < field.length; k += 5) if (field[k + 3]) cf++;
    c = Math.floor(hash(slot, seed, 61) * (ns.length + cf));
    if (c < ns.length) { n = ns[c].v || ns[c]; return [n.i, n.j, u, 1]; }
    c -= ns.length; for (k = 0; k < field.length; k += 5) if (field[k + 3] && !c--) return [field[k], field[k + 1], u, 0];
    return null;
  }
  /* r467 · the stars of a figure can be played with: they step aside from the pointer and spring back with an
     elastic overshoot (a tap or a drag nudges them on touch). Offsets are whole lattice cells, like everything
     in the mod. No layout is read: the pointer is kept in document device px, the stars are lattice cells. */
  var PTR = { x: -1e9, y: -1e9, kx: -1e9, ky: -1e9, kt: 0 };
  function jigInit(ns) { ns.forEach(function (n) { n.ox = n.oy = n.vx = n.vy = 0; n.kt = 0; n.v = { i: n.i, j: n.j }; }); }
  function jig(ns, dt, ox0, oy0) {
    if (mq.matches) return false;
    var R = 80 * dpr, R2 = R * 1.4, PU = 24 * dpr, act = false, k, n, hx, hy, dx, dy, d, f, tx, ty;
    for (k = 0; k < ns.length; k++) {
      n = ns[k]; if (!n.v) jigInit([n]);
      hx = n.i * P + P / 2 + ox0; hy = n.j * P + P / 2 + oy0; tx = ty = 0;
      dx = hx - PTR.x; dy = hy - PTR.y; d = Math.sqrt(dx * dx + dy * dy);
      if (d < R && d > 0.5) { f = 1 - d / R; f *= f; tx = dx / d * f * PU; ty = dy / d * f * PU; act = true; }
      if (PTR.kt > n.kt) { n.kt = PTR.kt; dx = hx - PTR.kx; dy = hy - PTR.ky; d = Math.sqrt(dx * dx + dy * dy); if (d < R2 && d > 0.5) { f = (1 - d / R2) * 700 * dpr; n.vx += dx / d * f; n.vy += dy / d * f; } }
      n.vx += (90 * (tx - n.ox) - 5 * n.vx) * dt; n.vy += (90 * (ty - n.oy) - 5 * n.vy) * dt;
      n.ox = Math.max(-40 * dpr, Math.min(40 * dpr, n.ox + n.vx * dt)); n.oy = Math.max(-40 * dpr, Math.min(40 * dpr, n.oy + n.vy * dt));
      if (Math.abs(n.ox) > 0.5 || Math.abs(n.oy) > 0.5 || Math.abs(n.vx) > 4 || Math.abs(n.vy) > 4) act = true; else { n.ox = n.oy = n.vx = n.vy = 0; }
      n.v.i = n.i + Math.round(n.ox / P); n.v.j = n.j + Math.round(n.oy / P);
    }
    return act;
  }
  /* a hint between two stars, made like the sky: points of uneven size and light at uneven steps, a few a cell off
     the line, some missing (k: how much of it is there) */
  function skyRun(plot, a, b, k, I, col) {
    var di = b.i - a.i, dj = b.j - a.j, st = Math.max(Math.abs(di), Math.abs(dj)), q = 3, h, i, j, ax = Math.abs(di) > Math.abs(dj);
    while (q <= (st - 3) * k) {
      i = a.i + Math.round(di * q / st); j = a.j + Math.round(dj * q / st); h = hash(i, j, 81);
      if (h < 0.18) { if (ax) j += h < 0.09 ? 1 : -1; else i += h < 0.09 ? 1 : -1; }
      if (h > 0.12) plot(i, j, I * (0.35 + 1.3 * hash(i, j, 82) * hash(i, j, 83)), col);
      q += 2 + Math.floor(hash(i, j, 84) * 2.5);
    }
  }
  /* ── fold 1 · the heart. Ten stars; the visitor joins them, star to star (a drag, taps, keys). White while it is
     being drawn; when the figure closes it lights: yellow lines and stars, a halftone that swells in, a double beat,
     and the word it stands for in the headline. At rest it shows how: the first line draws itself dotted, and
     retracts. Scrolling never draws it (dotted ghosts at most). It only repaints what changes. ── */
  var SHAPE = [[0, -0.6], [0.45, -1], [0.88, -0.78], [0.98, -0.28], [0.55, 0.42], [0, 1], [-0.55, 0.42], [-0.98, -0.28], [-0.88, -0.78], [-0.45, -1]];
  /* r616 · winter: the heart is a tree (Daniel, 22 Dec: "hai să facem inima brad"). Eight stars, an open line, not a ring:
     from the foot of the trunk upward, in a zigzag that narrows like a garland wound round a fir; the last star is the one
     on top. HULL: the outline the light fills once it is closed. */
  var TREE = [[0, 1], [0, 0.74], [-0.64, 0.74], [0.515, 0.4], [-0.405, 0.07], [0.296, -0.24], [-0.17, -0.53], [0, -0.92]];
  var HULL = [7, 5, 3, 2, 4, 6];
  function Hero(wall) {
    /* in winter the canvas covers the whole fold: the string of lights the headline hangs from, and the snow at its foot */
    var host = wall.querySelector(".f5-wall") || wall, L = new Layer(host, "mk-hero", 96, function () { if (!winter()) return null; var r = wall.getBoundingClientRect(); return [0, r.top + W.scrollY, H.clientWidth, r.bottom + W.scrollY]; }), self = this, N = SHAPE.length;
    var ro = /^ro/i.test(H.lang || ""), box = D.createElement("div"), say = D.createElement("p"), btns = [];
    var PTS = SHAPE, OPEN = false, M = N, form = "", strs = [], bulbs = [], hz = null, hzY = 0, lastTouch = false;
    var nodes = [], segs = [], cells = [], cx = 0, cy = 0, rmax = 1, S = 100, t0 = 0, ph = false, bb = null, fLo = null, fHi = null, fO = [0, 0], fG = 0.6, wallH = 800;
    var eT = [], eD = [], eG = [], fT = [], s = -1, f = 0, b = 0, cur = -1, doneT = 1e9, lit = false, idleT = 0, autoT = 0, drag = null, pend = null, pxy = null, hov = -1, kickT = -99, lv = 0, gh = 0, sigB = null, sigI = -2, fresh = false, born = 0;
    var BEAT = 1.28, FLY = 0.6, TL = 1.2, HINT = 1.5, AUTO = 6.8, CYC = 1.6, CY2 = 2.4;
    var plot = function (i, j, I, col) { dot(L, i, j, I, col); };
    box.className = "mk-stars"; box.setAttribute("role", "group");
    say.className = "mk-say";
    /* the figure of this world: the heart (a ring of ten) or the tree (a line of eight); the stars are buttons */
    function shape() {
      var w = winter() ? "tree" : "heart"; if (w === form) return; form = w;
      OPEN = w === "tree"; PTS = OPEN ? TREE : SHAPE; N = PTS.length; M = OPEN ? N - 1 : N;
      btns.forEach(function (bt) { if (bt.parentNode) bt.parentNode.removeChild(bt); }); btns = [];
      PTS.forEach(function (p, k) { var bt = D.createElement("button"); bt.type = "button"; bt.className = "mk-star"; bt.setAttribute("aria-label", (ro ? "Steaua " : "Star ") + (k + 1) + (ro ? " din " : " of ") + N); bt.tabIndex = k ? -1 : 0; box.appendChild(bt); btns.push(bt); });
      box.setAttribute("aria-label", OPEN ? (ro ? "Unește stelele, de la trunchi spre vârf, ca să aprinzi bradul" : "Join the stars, from the trunk to the top, to light the tree") : (ro ? "Unește stelele ca să desenezi inima" : "Join the stars to draw the heart"));
      say.textContent = OPEN ? (ro ? "Unește stelele de la trunchi în sus" : "Join the stars from the trunk up") : (ro ? "Unește stelele" : "Join the stars");
      eT = []; eD = []; eG = []; fT = []; nodes = []; segs = []; cells = []; hov = -1;
    }
    /* the next star to reach: on the ring, the one after the end the line grew from; on the tree, up, then down if the
       visitor began in the middle */
    function nxt() { if (s < 0) return 0; if (!OPEN) return (s + f + 1) % N; return s + f < N - 1 ? s + f + 1 : s - b - 1; }
    function clock() { return (performance.now() - t0) / 1000; }
    function wake() { lastSt = -1; sigB = null; kick(); if (mq.matches && on) frame(performance.now()); }
    function measure() {
      shape();
      if (on && !box.parentNode) { host.appendChild(box); host.appendChild(say); }
      L.fit(); nodes = []; segs = []; cells = []; sigB = null; fLo = fHi = null; bb = null; strs = []; bulbs = []; hz = null;
      var r = host.getBoundingClientRect(), vw = H.clientWidth; if (r.width < 60 || r.height < 60) return;
      ph = vw < 900; wallH = wall.offsetHeight || 800;
      var pT = ph ? 32 : 0, pB = ph ? (OPEN ? 120 : 48) : (OPEN ? 56 : 40), av = Math.max(120, r.height - pT - pB), k, sy;
      S = Math.min((ph ? Math.min(0.82 * vw, vw - 72) : r.width * 0.94) / (OPEN ? 1.2 : 1.96), av * (ph ? 1 : 0.92) / (OPEN ? 1.96 : 2), 340);
      if (OPEN && ph) S = Math.min(S, vw * 0.42, 172);
      sy = ph && !OPEN ? Math.max(1, Math.min(1.22, av / (2 * S))) : 1;
      var ci = gi(r.left + r.width / 2), cj = gj(r.top + pT + av / 2), sc = S * dpr / P, sv = sc * sy;
      if (OPEN) scenery();
      PTS.forEach(function (p, q) {
        var n = { i: ci + Math.round(p[0] * sc), j: cj + Math.round(p[1] * sv), mag: 0.45 + 0.55 * hash(q, 7, 5), dl: 0 }, far = 6 + Math.round(3 * hash(q, 2, 4));
        n.si = n.i + WX * far; n.sj = n.j + WY * far;
        nodes.push(n);
      });
      /* the stars come as a wave front, left to right, 35 ms apart */
      nodes.slice().sort(function (a, c) { return (a.i - c.i) || (a.j - c.j); }).forEach(function (n, q) { n.dl = 0.1 + 0.05 * q; n.rank = q; if (!q) { n.si = n.i + WX * 13; n.sj = n.j + WY * 13; } });
      TL = 0.1 + 0.05 * (N - 1) + FLY;
      for (k = 0; k < M; k++) segs.push([nodes[k], nodes[(k + 1) % N]]);
      cx = ci; cy = 0; nodes.forEach(function (n) { cy += n.j; }); cy /= N;
      var poly = OPEN ? HULL.map(function (q) { return nodes[q]; }) : null;
      /* the fill, sampled on the lattice: a screen inside the outline, denser towards it, and a glow that hugs it */
      var i0 = Math.max(L.i0, ci - Math.round(sc) - 6), i1 = Math.min(L.i1, ci + Math.round(sc) + 7), j0 = Math.max(L.j0, cj - Math.round(sv) - 6), j1 = Math.min(L.j1, cj + Math.round(sv) + 7);
      rmax = 1;
      for (var j = j0; j < j1; j++) for (var i = i0; i < i1; i++) {
        var dm = 1e9, ins = false, q2;
        for (k = 0; k < M; k++) {
          var A = segs[k][0], B = segs[k][1], ex = B.i - A.i, ey = B.j - A.j, t = clamp(((i - A.i) * ex + (j - A.j) * ey) / (ex * ex + ey * ey || 1)), qx = A.i + ex * t - i, qy = A.j + ey * t - j, dd = qx * qx + qy * qy;
          if (dd < dm) dm = dd;
          if (!OPEN && (A.j > j) !== (B.j > j) && i < A.i + ex * (j - A.j) / ey) ins = !ins;
        }
        /* the tree's light fills its outline, not the zigzag */
        if (OPEN) for (k = 0, q2 = poly.length - 1; k < poly.length; q2 = k++) { var P1 = poly[k], P2 = poly[q2]; if ((P1.j > j) !== (P2.j > j) && i < P1.i + (P2.i - P1.i) * (j - P1.j) / (P2.j - P1.j)) ins = !ins; }
        dm = Math.sqrt(dm);
        var rim = dm < 0.75 ? 0 : 0.16 * Math.exp(-(dm / 1.9) * (dm / 1.9)), scr = ins && !((i + j) & 1) ? 0.03 + 0.1 * Math.pow(1 - Math.min(1, dm / (sc * 0.42)), 2) : 0;
        if (rim < 0.012 && !scr) continue;
        var rr = Math.sqrt((i - cx) * (i - cx) + (j - cy) * (j - cy)); if (rr > rmax) rmax = rr;
        cells.push(i, j, rim, scr, rr);
      }
      /* the fill at rest and at the top of a beat, drawn once each: a beat is two blits, not thousands of dots */
      fG = 0.6 * (vw < 600 ? 0.5 : 1); fO = [i0, j0];
      if (cells.length && !L.off) [fG, fG * 6.7].forEach(function (g, q) {
        var c = D.createElement("canvas"), T; c.width = Math.max(1, (i1 - i0) * P); c.height = Math.max(1, (j1 - j0) * P); T = { x: c.getContext("2d"), x0: i0 * P, y0: j0 * P };
        for (k = 0; k < cells.length; k += 5) dot(T, cells[k], cells[k + 1], (cells[k + 2] * 0.8 + cells[k + 3]) * g, COL.fill);
        if (q) fHi = c; else fLo = c;
      });
      bb = [(i0 - 4) * P - L.x0, (j0 - 4) * P - L.y0, (i1 - i0 + 8) * P, (j1 - j0 + 8) * P];
      var ox = r.left + W.scrollX + host.clientLeft, oy = r.top + W.scrollY + host.clientTop;
      nodes.forEach(function (n, q) { n.x = (n.i * P + P / 2) / dpr; n.y = (n.j * P + P / 2) / dpr; btns[q].style.left = (n.x - ox) + "px"; btns[q].style.top = (n.y - oy) + "px"; });
      ghost();
    }
    /* ── winter's scenery, measured with the tree. strs: one string of lights per line of the headline (document px): it
       comes in from the edge of the page, sags, and every word before the lit one hangs from a bulb of it. hz: the
       ground, drawn once: engraved blue lines and drifts of snow in points, at the foot of the fold. ── */
    var WC = ["#F65342", "", "", "#119BFE"];
    function scenery() {
      var h1 = D.getElementById("pw-h"), ws = h1 ? h1.querySelectorAll(".mk-hang") : [], rg = D.createRange(), rows = {}, keys = [], vw = H.clientWidth, sx = W.scrollX, sy0 = W.scrollY, n = 0;
      [].forEach.call(ws, function (w) {
        rg.selectNodeContents(w); var b = rg.getClientRects()[0], cs = getComputedStyle(w), fs = parseFloat(cs.fontSize) || 40, dr = parseFloat((cs.translate || "").split(" ")[1]) || 0, t0, k;
        if (!b || b.width < 1) return;
        t0 = b.top + sy0 - dr; k = Math.round(t0 / (fs * 0.6));
        if (!rows[k]) { rows[k] = { t: t0, l: 1e9, r: -1e9, fs: fs, w: [] }; keys.push(k); }
        rows[k].t = Math.min(rows[k].t, t0); rows[k].l = Math.min(rows[k].l, b.left + sx); rows[k].r = Math.max(rows[k].r, b.right + sx);
        rows[k].w.push({ x: b.left + sx + Math.min(b.width * 0.3, fs * 0.22), y: b.top + sy0 + fs * 0.1, n: n++ });
      });
      keys.sort(function (a, c) { return a - c; }).forEach(function (k, q) {
        var o = rows[k], fs = o.fs, xl = q ? Math.max(0, o.l - fs * 0.7) : 0, xr = Math.min(vw, o.r + fs * 0.8);
        strs.push({ xl: xl, xr: xr, y0: o.t - fs * 0.34, sag: fs * 0.2, w: o.w, fs: fs });
      });
      /* the ground: a strip as wide as the canvas at its foot */
      var hh = Math.round(Math.min(130, Math.max(70, 0.12 * L.h / dpr)) * dpr), c, T, i, j, k, g, y, a, top;
      if (L.off || L.w < 2 || L.h < hh * 2) return;
      c = D.createElement("canvas"); c.width = L.w; c.height = hh; hzY = L.h - hh;
      T = { x: c.getContext("2d"), x0: L.x0, y0: L.y0 + hzY };
      T.x.strokeStyle = "#119BFE"; T.x.lineWidth = lw; T.x.globalAlpha = 0.55;
      for (y = 4 * dpr, g = 4 * dpr; y < hh; y += g, g = Math.min(18 * dpr, g * 1.22)) { a = Math.round(y) + (lw % 2) / 2; T.x.beginPath(); T.x.moveTo(0, a); T.x.lineTo(L.w, a); T.x.stroke(); }
      top = Math.floor((L.y0 + L.h) / P) - 1;
      for (i = L.i0; i < L.i1; i++) {
        var xx = i * P / dpr, hc = ((Math.sin(xx / 230) * 0.5 + 0.5) * 54 + (Math.sin(xx / 71 + 1) * 0.5 + 0.5) * 18 + 16) / 6;
        if (ph) hc *= 0.7;
        for (j = 0; j < hc; j++) { k = 1 - j / hc; dot(T, i, top - j, (0.08 + 0.5 * k * k) * (0.7 + 0.3 * hash(i, j, 95)), COL.dot); }
      }
      hz = c;
    }
    function scene(t, red, back) {
      var x = L.x, o = (lw % 2) / 2, k, q, st, w, cx2, cy2, u, col, i, j;
      if (hz) { x.globalAlpha = back; x.drawImage(hz, 0, hzY); }
      for (k = 0; k < strs.length; k++) {
        st = strs[k];
        /* the wire comes first, drawn from the edge in 300 ms; then the bulbs light one by one, a beat apart */
        u = red ? 1 : clamp((t - 0.1 - 0.12 * k) / 0.3); if (u <= 0) continue;
        x.globalAlpha = 0.5 * back; x.strokeStyle = COL.dot; x.lineWidth = lw; x.beginPath();
        for (q = 0; q <= 40 * u; q++) { cx2 = (st.xl + (st.xr - st.xl) * q / 40) * dpr - L.x0; cy2 = (st.y0 + st.sag * Math.sin(Math.PI * q / 40)) * dpr - L.y0; if (q) x.lineTo(cx2, cy2); else x.moveTo(cx2, cy2); }
        x.stroke();
        for (q = 0; q < st.w.length; q++) {
          w = st.w[q]; u = red ? 9 : t - 0.35 - 0.133 * w.n; if (u < 0) continue;
          col = WC[w.n % 4] || (w.n % 4 === 1 ? COL.acc : COL.dot);
          i = Math.floor(w.x * dpr / P); j = Math.floor((st.y0 + st.sag * Math.sin(Math.PI * clamp((w.x - st.xl) / (st.xr - st.xl || 1)))) * dpr / P) + 1;
          /* the string the word hangs from, then its bulb */
          x.globalAlpha = 0.55 * back; x.strokeStyle = COL.dot; x.beginPath(); x.moveTo(px(L, i) + o, py(L, j) + 2 * P); x.lineTo(px(L, i) + o, Math.round(w.y * dpr - L.y0)); x.stroke();
          if (back > 0.5) { star(L, i, j, ph ? 2 : 3, 0.7, 0.42, col); flare(function (a, b2, I, c2) { dot(L, a, b2, I, c2); }, i, j, u / 0.3, 4, col); }
        }
      }
      x.globalAlpha = 1;
    }
    /* the stars leave the tab order once there is nothing left to draw (lit, or motion is off: it is simply there) */
    function tab() { var k = s < 0 || f + b >= M ? 0 : nxt(), off = lit || f + b >= M || mq.matches; btns.forEach(function (bt, q) { bt.tabIndex = !off && q === k ? 0 : -1; }); return k; }
    function edge(k, dir, at, g) { k = ((k % N) + N) % N; if (eT[k] < 1e8) return at; eT[k] = at; eD[k] = dir; eG[k] = g || 0; return at + 0.067; }
    function close() { var k, m = 0; for (k = 0; k < M; k++) if (eT[k] > m) m = eT[k]; doneT = Math.max(clock(), m) + 0.14; }
    /* a star is reached (a finger passed over it, a tap, a key): the line is there at once, at full length. A star
       further round is reached the shorter way, through the stars between, one every 67 ms. */
    function reach(q) {
      var t = clock(), at = Math.max(t, TL), n, hf, hb, left, pos, df, k;
      idleT = t;
      if (lit || f + b >= M) { fT[q] = t; if (lit) kickT = t; return; }
      if (s < 0) { s = q; f = b = 0; cur = q; fT[q] = t; tab(); return; }
      /* the tree is a line: a star above the top end extends it upward, one below the low end downward, through the
         stars between, one every 67 ms; it is done when it holds all eight */
      if (OPEN) {
        hf = s + f; hb = s - b;
        if (q > hf) { for (n = hf; n < q; n++) { fT[n + 1] = at; at = edge(n, 1, at); } f += q - hf; }
        else if (q < hb) { for (n = hb - 1; n >= q; n--) { fT[n] = at; at = edge(n, -1, at); } b += hb - q; }
        cur = q; if (f + b >= M) close(); tab(); return;
      }
      hf = (s + f) % N; hb = (((s - b) % N) + N) % N; left = N - f - b; pos = (((q - hb) % N) + N) % N;
      if (pos <= f + b) {
        if (left === 1 && (q === hf || q === hb) && q !== cur) { edge(hf, q === hb ? 1 : -1, at); if (q === hb) f++; else b++; fT[q] = at; close(); }
        cur = q; tab(); return;
      }
      df = (((q - hf) % N) + N) % N;
      /* as far either way: the line goes on from the end the finger is at */
      if (df < left - df || (df === left - df && !(cur === hb && cur !== hf))) { for (n = 0; n < df; n++) { k = (hf + n + 1) % N; fT[k] = at; at = edge(hf + n, 1, at); } f += df; }
      else { for (n = 0; n < left - df; n++) { k = (((hb - 1 - n) % N) + N) % N; fT[k] = at; at = edge(hb - 1 - n, -1, at); } b += left - df; }
      cur = q; tab();
    }
    /* one more line without a finger (nobody has done anything for a long while): this one grows, 120 ms */
    function advance() {
      var t = Math.max(clock(), TL + 0.07), hf, q;
      if (f + b >= M) return;
      if (s < 0) { s = 0; cur = 0; fT[0] = t; tab(); return; }
      if (OPEN) { q = nxt(); if (q > s + f) { edge(s + f, 1, t, 0.12); f++; fT[q] = eT[q - 1] + 0.12; } else { edge(q, -1, t, 0.12); b++; fT[q] = eT[q] + 0.12; } cur = q; }
      else { hf = (s + f) % N; edge(hf, 1, t, 0.12); f++; cur = (hf + 1) % N; fT[cur] = eT[hf] + 0.12; }
      if (f + b >= M) { close(); doneT += 0.12; } tab();
    }
    function light() {
      lit = true; H.classList.add("mk-heart"); try { sessionStorage.setItem("cz-heart", "1"); } catch (e) {}
      tab(); if (route) route.poke();
      /* the tree: the word it stands for lights in the headline; a finger that closed it feels it */
      if (OPEN) { titles.forEach(function (t) { if (t.hero) t.repaint(); }); if (lastTouch && !mq.matches && W.navigator && navigator.vibrate) try { navigator.vibrate(28); } catch (e) {} }
    }
    function reset(full) {
      var k, red = mq.matches, seen = false; try { seen = sessionStorage.getItem("cz-heart") === "1"; } catch (e) {}
      s = -1; f = b = 0; cur = -1; lit = false; doneT = 1e9; drag = null; pend = null; pxy = null; kickT = -99; lv = 0; sigB = null;
      for (k = 0; k < N; k++) { eT[k] = 1e9; eD[k] = 1; eG[k] = 0; fT[k] = -9; }
      H.classList.remove("mk-heart");
      /* drawn before in this visit (or motion is off): it builds itself and is lit at once */
      if (seen || red || full) { s = 0; f = M; for (k = 0; k < M; k++) { eT[k] = red ? -9 : TL + 0.07 + k * 0.067; eG[k] = red ? 0 : 0.12; } doneT = red ? -9 : TL + 0.07 + M * 0.067 + 0.06; }
      idleT = TL; autoT = 0; tab(); ghost();
    }
    /* scrolling away with the heart undone: the lines it still lacks show dotted, never solid */
    function ghost() { var g = lit || f + b >= M || mq.matches ? 0 : Math.max(0, Math.min(M - f - b, Math.floor(W.scrollY / (wallH * 0.45) * (N + 1)))); if (g === gh) return false; gh = g; return true; }
    /* the beat, stepped: lub, dub, rest. 0..1 in eighths, so between two values nothing is repainted */
    function env(t) {
      var e = function (v) { return v < 0 ? 0 : v < 0.05 ? 1 : Math.exp(-(v - 0.05) / 0.14); }, u = t - doneT - 0.9, v = 0.9 * e(t - kickT);
      if (u >= 0 && !OPEN) { u %= BEAT; v = Math.max(v, e(u), 0.7 * e(u - 0.26)); }
      return Math.round(Math.min(1, v) * 8) / 8;
    }
    function frame(now) {
      /* the first picture of the sky is the first the visitor can see: the clock starts there, so the meteors are seen */
      if (fresh) { t0 = now; if (D.readyState === "complete" || now - born > 600) fresh = false; }
      var x = L.x, red = mq.matches, t = red ? 99 : (now - t0) / 1000, lk = lv ? (now - lv) / 1000 : -1, k, n, u, q;
      if (nodes.length < N) { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, L.w, L.h); return; }
      var done = s >= 0 && f + b >= M, back = lk >= 0 ? clamp(1 - lk / 0.1) : 1, clip = false;
      if (!red && !lv && !done && drag === null && !pend && t - idleT > AUTO && t >= autoT) { advance(); autoT = t + 0.6; done = f + b >= M; }
      if (done && !lit && t >= doneT) light();
      var E = lit && !red ? env(t) : 0, INK = lit ? COL.acc : COL.dot;
      /* nobody is drawing: the line to the next star draws itself dotted, holds, retracts; the star it leaves pulses */
      var iA = nodes[s < 0 ? 0 : (s + f) % N], iB = nodes[s < 0 ? 1 : (s + f + 1) % N], iC = N - f - b > 2 ? nodes[s < 0 ? 2 : (s + f + 2) % N] : null, inv = -1, ik = 0, ik2 = 0, ip = 0, hq;
      /* the tree: from the end that grows, towards the star after it, and the one after that (if the line goes on) */
      if (OPEN) { hq = s < 0 ? 1 : nxt(); if (s < 0 || hq > s + f) { iA = nodes[hq - 1]; iB = nodes[hq]; iC = M - f - b >= 2 && hq + 1 < N ? nodes[hq + 1] : null; } else { iA = nodes[hq + 1]; iB = nodes[hq]; iC = M - f - b >= 2 && hq > 0 ? nodes[hq - 1] : null; } if (!iB) iB = iA; }
      if (!red && !lv && !done && drag === null && !pend && t > TL + 0.4 && t - idleT > HINT) {
        u = t - idleT - HINT;
        /* shown twice, then it goes on to the star after: drag along */
        if (u < 2 * CYC || !iC) { u %= CYC; ik = u < 0.6 ? u / 0.6 : u < 0.9 ? 1 : u < 1.3 ? 1 - (u - 0.9) / 0.4 : 0; }
        else { u = (u - 2 * CYC) % CY2; ik = u < 0.6 ? u / 0.6 : u < 1.7 ? 1 : u < 1.9 ? 1 - (u - 1.7) / 0.2 : 0; ik2 = u < 0.6 ? 0 : u < 1.2 ? (u - 0.6) / 0.6 : u < 1.5 ? 1 : u < 1.7 ? 1 - (u - 1.5) / 0.2 : 0; }
        inv = Math.round(u / 0.05); ip = u < 0.3 ? 1 - u / 0.3 : 0;
      }
      /* is anything moving? If not, nothing is repainted; if only the invitation is, only its corner is */
      var quiet = !red && !lv && t > TL + 0.5 && (!done || t > doneT + 0.9), part = false;
      if (quiet) for (k = 0; k < N; k++) if ((eT[k] < 1e8 && t < eT[k] + eG[k] + 0.06) || t < fT[k] + 0.36) { quiet = false; break; }
      if (quiet) {
        q = [lit, E, hov, gh, s, f, b, cur, pend ? 1 : 0, drag !== null && pxy ? pxy[0] + "," + pxy[1] : "", form].join("|");
        if (q === sigB) { if (inv === sigI) return; part = true; }
        sigB = q;
      } else sigB = null;
      sigI = inv;
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-over";
      if (part) {
        var iZ = iC || iB, ri = Math.min(iA.i, iB.i, iZ.i), rj = Math.min(iA.j, iB.j, iZ.j), rx = (ri - 8) * P - L.x0, ry = (rj - 8) * P - L.y0, rw = (Math.max(iA.i, iB.i, iZ.i) - ri + 17) * P, rh = (Math.max(iA.j, iB.j, iZ.j) - rj + 17) * P;
        x.save(); x.beginPath(); x.rect(rx, ry, rw, rh); x.clip(); x.clearRect(rx, ry, rw, rh);
      } else if (quiet && bb) { x.clearRect(bb[0], bb[1], bb[2], bb[3]); if (OPEN) { x.save(); x.beginPath(); x.rect(bb[0], bb[1], bb[2], bb[3]); x.clip(); clip = true; } } else x.clearRect(0, 0, L.w, L.h);
      /* winter: the string of lights and the snow are repainted wherever the canvas was cleared */
      if (OPEN) scene(t, red, back);
      /* the tree, closed, trembles for a moment: the whole figure a cell to one side and back, every 50 ms */
      var sk = OPEN && lit && !red && !lv && t >= doneT && t < doneT + 0.45 ? (Math.floor((t - doneT) / 0.05) % 2 ? 1 : -1) * P : 0;
      if (sk) x.setTransform(1, 0, 0, 1, sk, 0);
      /* lit: the halftone swells from the middle outward, 800 ms, decelerating; then it beats */
      if (lit && back > 0) {
        var kF = (t - doneT) / 0.8, fr = ease(kF) * 1.3, sw2;
        if (kF < 1) { for (k = 0; k < cells.length; k += 5) { sw2 = clamp((fr - cells[k + 4] / rmax) * 4) * back; if (sw2 > 0) dot(L, cells[k], cells[k + 1], (cells[k + 2] * 0.8 + cells[k + 3]) * fG * sw2, COL.fill); } }
        else if (fLo) { x.globalAlpha = back; x.drawImage(fLo, fO[0] * P - L.x0, fO[1] * P - L.y0); if (E > 0) { x.globalAlpha = E * back; x.drawImage(fHi, fO[0] * P - L.x0, fO[1] * P - L.y0); } }
      }
      if (!done && !lv) {
        /* r467 · the hints are drawn like the sky they are in (Daniel: part of the sky, made from its own stars) */
        for (q = 0; q < gh; q++) { k = s < 0 ? q : (s + f + q) % N; if (OPEN && k >= M) break; skyRun(plot, nodes[k], nodes[(k + 1) % N], 1, 0.2); }
        if (inv >= 0) { skyRun(plot, iA, iB, ik, 0.4); if (ik2 > 0) skyRun(plot, iB, iC, ik2, 0.4); }
      }
      /* the lines: there at once when a finger drew them, grown in 120 ms when they drew themselves; on leaving they retract */
      var W2 = lw + Math.round(1.5 * lw * E);
      for (k = 0; k < M; k++) { if (eT[k] > 1e8) continue; var kS = (eG[k] ? clamp((t - eT[k]) / eG[k]) : t >= eT[k] ? 1 : 0) * back; if (kS > 0) { if (eD[k] > 0) hair(L, segs[k][0], segs[k][1], kS, INK, 0.92, null, W2); else hair(L, segs[k][1], segs[k][0], kS, INK, 0.92, null, W2); } }
      /* the line that follows the finger: from the middle of the star, no gap */
      if (drag !== null && pxy && cur >= 0 && !done) {
        var A = nodes[cur], ax = px(L, A.i), ay = py(L, A.j), o = (lw % 2) / 2;
        if (Math.abs(pxy[0] - ax) + Math.abs(pxy[1] - ay) > P) { x.globalAlpha = 0.7; x.strokeStyle = COL.dot; x.lineWidth = lw; x.beginPath(); x.moveTo(Math.round(ax) + o, Math.round(ay) + o); x.lineTo(Math.round(pxy[0]) + o, Math.round(pxy[1]) + o); x.stroke(); }
      }
      /* the stars: they come in as meteors, cell by cell, then sit; lit, their halos swell with the beat */
      var R0 = ph ? (OPEN && S < 190 ? 2 : 3) : 4, R = R0 + Math.round((ph ? 1.5 : 2) * E);
      for (k = 0; k < N; k++) {
        n = nodes[k]; u = t - n.dl;
        if (part && n !== iA && n !== iB && n !== iC) continue;
        if (lk > 0.1) { q = lk - 0.1 - 0.008 * n.rank; if (q < 0) star(L, n.i, n.j, R0, 0.6, 0.6, INK); else if (q < 0.22) meteor(L, plot, n.i, n.j, n.i + WX * 6, n.j + WY * 6, q, 0.22, INK); continue; }
        if (u <= 0) continue;
        if (u < FLY) { meteor(L, plot, n.si, n.sj, n.i, n.j, u, FLY, null); continue; }
        var inn = s >= 0 && (OPEN ? k >= s - b && k <= s + f : ((((k - (s - b)) % N) + N) % N) <= f + b) && t >= fT[k], hv = k === hov || (drag !== null && k === cur) || (pend && pend.k === k) ? 1 : 0, pv = inv < 0 ? 0 : n === iA ? ip : n === iB && ik >= 1 ? 0.6 : n === iC && ik2 >= 1 ? 0.6 : 0;
        if (!lv) { flare(plot, n.i, n.j, (u - FLY) / 0.3, 6); flare(plot, n.i, n.j, (t - fT[k]) / 0.3, 6, INK); if (lit) flare(plot, n.i, n.j, (t - doneT) / 0.3, 7, COL.acc); }
        star(L, n.i, n.j, R + (pv > 0.5 ? 1 : 0), (inn || lit ? 0.62 + 0.3 * n.mag : 0.3 + 0.25 * n.mag) * (1 + 0.8 * E) * ease((u - FLY) / 0.4) + 0.3 * hv + 0.5 * pv, (inn || lit ? 0.62 + 0.3 * n.mag : 0.48 + 0.22 * n.mag) * (1 + 0.16 * E) + 0.14 * hv + 0.12 * pv, INK);
      }
      if (sk) x.setTransform(1, 0, 0, 1, 0, 0);
      if (part) x.restore(); if (clip) x.restore();
      x.globalAlpha = 1;
    }
    function idx(el) { return btns.indexOf(el && el.closest ? el.closest(".mk-star") : null); }
    function at(cx, cy) { pxy = [Math.round((cx + W.scrollX) * dpr - L.x0), Math.round((cy + W.scrollY) * dpr - L.y0)]; }
    /* the finger (or the mouse) is at cx, cy: the line follows it, and a star it comes near is reached */
    function trace(cx, cy) {
      var X = cx + W.scrollX, Y = cy + W.scrollY, R = OPEN && ph ? 22 : Math.max(22, S * 0.13), k, n;
      at(cx, cy); idleT = clock();
      /* the tree: only the star that comes next listens to the finger (44 px round it on a phone), so the two close stars
         of the trunk never catch a line meant for the other */
      for (k = 0; k < N; k++) { n = nodes[k]; if (OPEN && s >= 0 && k !== s + f + 1 && k !== s - b - 1) continue; if (k !== cur && (n.x - X) * (n.x - X) + (n.y - Y) * (n.y - Y) < R * R) { reach(k); break; } }
      wake();
    }
    /* how well a movement from star k heads for one of its two neighbours (cosine of the angle, the better one) */
    function toward(k, dx, dy) {
      var a = nodes[k], m = Math.sqrt(dx * dx + dy * dy) || 1, best = -1;
      [(k + 1) % N, (k + N - 1) % N].forEach(function (q) { if (OPEN && Math.abs(q - k) !== 1) return; var vx = nodes[q].x - a.x, vy = nodes[q].y - a.y, l = Math.sqrt(vx * vx + vy * vy) || 1; best = Math.max(best, (vx * dx + vy * dy) / (l * m)); });
      return best;
    }
    function tfind(list, id) { for (var q = 0; q < list.length; q++) if (list[q].identifier === id) return list[q]; return null; }
    /* one pointer at a time. A mouse or a pen draws at once. A finger is followed through its touch events (they
       keep coming whatever the browser decides about scrolling): it is a tap until it moves, and the first movement
       decides. On a star drawing wins: towards either neighbouring star (within 35 degrees), sideways, or after
       resting on the star, it draws, at any speed; only a plainly vertical swipe that heads for no neighbour
       scrolls the page, as it does anywhere else in the hero. */
    var TOUCH = "ontouchstart" in W, tid = -1;
    box.addEventListener("pointerdown", function (e) {
      var k = idx(e.target); if (!on || k < 0 || e.button || mq.matches || !e.isPrimary || drag !== null || pend) return;
      if (TOUCH && e.pointerType === "touch") return;
      drag = e.pointerId; lastTouch = false; try { btns[k].setPointerCapture(e.pointerId); } catch (er) {}
      reach(k); at(e.clientX, e.clientY); wake();
    });
    box.addEventListener("touchstart", function (e) {
      var tc = e.changedTouches[0], k = idx(e.target); if (!on || k < 0 || mq.matches || drag !== null || pend || e.touches.length > 1 || !tc) return;
      pend = { tid: tc.identifier, k: k, x: tc.clientX, y: tc.clientY, t: performance.now() }; idleT = clock(); lastTouch = true; wake();
    }, { passive: true });
    box.addEventListener("touchmove", function (e) {
      var tc, dx, dy;
      if (pend) {
        tc = tfind(e.touches, pend.tid); if (!tc) return;
        dx = tc.clientX - pend.x; dy = tc.clientY - pend.y;
        if (dx * dx + dy * dy < 9) return; /* not a movement yet */
        if (performance.now() - pend.t >= 160 || Math.abs(dx) >= 0.8 * Math.abs(dy) || toward(pend.k, dx, dy) >= 0.82) { drag = "touch"; tid = pend.tid; reach(pend.k); pend = null; }
        else { pend = null; wake(); return; }
      }
      if (drag !== "touch" || !(tc = tfind(e.touches, tid))) return;
      if (e.cancelable) e.preventDefault();
      trace(tc.clientX, tc.clientY);
    }, { passive: false });
    ["touchend", "touchcancel"].forEach(function (ev) { box.addEventListener(ev, function (e) {
      if (pend && tfind(e.changedTouches, pend.tid)) { if (ev === "touchend") reach(pend.k); pend = null; wake(); }
      if (drag === "touch" && tfind(e.changedTouches, tid)) { drag = null; pxy = null; idleT = clock(); wake(); }
    }); });
    /* the mouse is followed on the window: a capture that is lost does not end the line, only the button coming up does */
    function drop() { drag = null; pxy = null; idleT = clock(); wake(); }
    W.addEventListener("pointermove", function (e) { if (!on || drag !== e.pointerId) return; if (e.pointerType === "mouse" && !e.buttons) { drop(); return; } trace(e.clientX, e.clientY); });
    ["pointerup", "pointercancel"].forEach(function (ev) { W.addEventListener(ev, function (e) { if (drag === e.pointerId) drop(); }); });
    box.addEventListener("pointerover", function (e) { if (e.pointerType === "mouse") { hov = idx(e.target); wake(); } });
    box.addEventListener("pointerout", function () { if (hov >= 0) { hov = -1; wake(); } });
    box.addEventListener("focusin", function (e) { hov = idx(e.target); wake(); });
    box.addEventListener("focusout", function () { hov = -1; wake(); });
    box.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    /* keys: Enter or Space reaches the star in focus and moves on to the next; arrows walk the ring */
    box.addEventListener("click", function (e) { var k = idx(e.target); if (!on || k < 0 || e.detail) return; reach(k); if (!mq.matches && !(f + b >= N)) btns[tab()].focus(); wake(); });
    box.addEventListener("keydown", function (e) { var k = idx(e.target), d = /^Arrow(Right|Down)$/.test(e.key) ? 1 : /^Arrow(Left|Up)$/.test(e.key) ? -1 : 0; if (k < 0 || !d) return; e.preventDefault(); btns[(k + d + N) % N].focus(); });
    W.addEventListener("scroll", function () { if (on && nodes.length && !lv && ghost()) wake(); }, { passive: true });
    this.el = wall; this.live = true;
    this.measure = function () { measure(); };
    this.start = function () { shape(); t0 = born = performance.now(); fresh = !mq.matches; reset(); self.live = true; };
    /* leaving is the build played backwards and faster: the fill and the lines retract, then the stars streak away */
    this.leave = function () { if (lv || mq.matches) return 0; lv = performance.now(); drag = null; pend = null; wake(); return 400; };
    this.stop = function () { H.classList.remove("mk-heart"); if (box.parentNode) { box.parentNode.removeChild(box); say.parentNode.removeChild(say); } L.park(true); hz = null; strs = []; bulbs = []; };
    this.park = function () { L.park(); fLo = fHi = null; hz = null; }; this.unpark = function () { L.off = false; };
    this.frame = frame;
    this.lit = function () { return lit; };
    this.tip = function () { return nodes.length ? nodes[OPEN ? 0 : 5] : null; };
    this.state = function () { return { s: s, f: f, b: b, cur: cur, lit: lit, gh: gh, S: Math.round(S), stars: nodes.map(function (n) { return [Math.round(n.x - W.scrollX), Math.round(n.y - W.scrollY)]; }) }; };
    this.seek = function (sec) { fresh = false; t0 = performance.now() - sec * 1000; };
    this.finish = function () { reset(true); wake(); };
  }

  /* ── the streets are galaxies. Each one a full scene: its figure, large, in the colour of the street, inside a
     field of its own stars. It is built like the reel builds: one star and one line every 117 ms, the flare walking
     from star to star. Coordinates 0..1 in a box of proportion ar. pa: the star each one is drawn from (-1: it
     arrives on its own). seq: the order (a number: that star lands with its line; a pair: one more line).
     dt: stars whose line is dotted (the long way round). out: where the route leaves. ── */
  var FIGS = {
    A: { ar: 1, st: [[0.34, 0.03], [0.28, 0.22], [0.56, 0.03], [0.5, 0.22], [0.08, 0.38], [0.72, 0.38], [0.95, 0.46], [0.9, 0.68], [0.69, 0.64], [0.62, 0.95], [0.18, 0.95]], pa: [-1, 0, -1, 2, -1, 4, 5, 6, 7, 8, 9], seq: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, [10, 4], [5, 8]], dt: [], out: 10 },
    B: { ar: 1.4, st: [[0.05, 0.66], [0.24, 0.42], [0.41, 0.58], [0.62, 0.22], [0.76, 0.38], [0.97, 0.03], [0.79, 0.04], [0.96, 0.24], [0.97, 0.97], [0.5, 0.97], [0.03, 0.97]], pa: [-1, 0, 1, 2, 3, 4, 5, 5, -1, 8, 9], seq: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, [10, 0]], dt: [], out: 10 },
    C: { ar: 1, st: [[0.34, 0.03], [0.66, 0.03], [0.66, 0.34], [0.97, 0.34], [0.97, 0.66], [0.66, 0.66], [0.66, 0.97], [0.34, 0.34], [0.03, 0.34], [0.03, 0.66], [0.34, 0.66], [0.34, 0.97]], pa: [-1, 0, 1, 2, 3, 4, 5, 0, 7, 8, 9, 10], seq: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, [6, 11]], dt: [], out: 11 },
    D: { ar: 1.5, st: [[0.04, 0.14], [0.36, 0.02], [0.7, 0.1], [0.93, 0.36], [0.93, 0.86], [0.856, 0.694], [0.797, 0.859]], pa: [-1, 0, 1, 2, 3, 4, 4], seq: [0, 1, 2, 3, 4, [0, 4], 5, 6], dt: [1, 2, 3, 4], out: 4 }
  };
  function Figure(stage, key) {
    var F = FIGS[key] || FIGS.C, dom = stage.closest(".dom-street") || stage, band = stage.closest(".street-band") || stage, head = dom.querySelector(".street-head");
    var L = new Layer(stage, "mk-fig", 0, function () { var a = band.getBoundingClientRect(), b = head ? head.getBoundingClientRect() : a; return [0, Math.min(a.top, b.top) + W.scrollY - 30, H.clientWidth, Math.max(a.bottom, b.bottom) + W.scrollY + 30]; });
    var col = COL.acc, core = COL.acc, nodes = [], field = [], t0 = 0, done = false, self = this, FLY = 0.6, F2 = 0.38, BEAT = 0.117, TE = 2, it = [], cyD = 0, bt = 0, ph = hash(key.charCodeAt(0) || 0, 7, 51) * 6.28, dx = 0, dyD = 0, want = -1, jt = 0, seed = (key.charCodeAt(0) || 0) * 7;
    var plot = function (i, j, I, c) { dot(L, i, j, I, c); };
    this.el = stage; this.live = false; dom._mkFig = this;
    function measure() {
      L.fit(); nodes = []; field = []; it = [];
      col = (getComputedStyle(dom).getPropertyValue("--dc") || "").trim() || COL.acc; core = mix(col, 0.55);
      var r = band.getBoundingClientRect(), vw = H.clientWidth, wide = vw >= 900, hr = head ? head.getBoundingClientRect() : null, wl = hr ? hr.left : 20, c, w, h, fw, fh, bx, by;
      if (r.width < 40 || r.height < 40) return;
      /* where the figure lives: beside the words on a wide screen, above them on a narrow one; if there is no
         room there, it takes the band whatever its shape (a phone on its side) */
      c = wide && hr ? [hr.right + 40, r.top + 40, vw - Math.max(40, wl), r.bottom - 40] : [44, r.top + 24, vw - 28, r.bottom - 24];
      if (c[2] - c[0] < 120 || c[3] - c[1] < 120) c = [r.left + 24, r.top + 24, r.right - 24, r.bottom - 24];
      w = c[2] - c[0]; h = c[3] - c[1];
      fw = Math.max(Math.min(100, w), Math.min(w, h * F.ar, wide ? 560 : 340)); fh = fw / F.ar; bx = c[0] + (w - fw) / 2; by = c[1] + (h - fh) / 2;
      cyD = by + fh / 2 + W.scrollY;
      nodes = F.st.map(function (p) { return { i: gi(bx + p[0] * fw), j: gj(by + p[1] * fh), at: 1e9 }; }); jigInit(nodes);
      /* the order of the build: what lands when, and from where */
      F.seq.forEach(function (s, q) {
        var at = FLY + q * BEAT, n;
        if (s.length) { it.push({ a: nodes[s[0]], b: nodes[s[1]], at: at, dt: false }); return; }
        n = nodes[s]; n.at = at; n.from = F.pa[s] >= 0 ? nodes[F.pa[s]] : null;
        if (n.from) it.push({ a: n.from, b: n, at: at, dt: F.dt.indexOf(s) >= 0 });
      });
      TE = FLY + (F.seq.length - 1) * BEAT + 0.12;
      /* its own stars: dense round the figure, thinning out; none under the words, none on the figure's stars */
      var ci = gi(bx + fw / 2), cj = gj(by + fh / 2), fr = Math.max(fw, fh) / 2 * dpr / P, bl = [], i, j, k, d, v, ok;
      [].forEach.call(dom.querySelectorAll(".ss-name, .sh-sub, .sh-lead, .sh-more"), function (el) { var b = el.getBoundingClientRect(); if (b.width) bl.push([gi(b.left - 5), gj(b.top - 5), gi(b.right + 5), gj(b.bottom + 5)]); });
      for (j = L.j0 + 1; j < L.j1 - 1; j++) for (i = L.i0 + 1; i < L.i1 - 1; i++) {
        v = hash(i, j, 21); if (v > 0.04) continue;
        d = Math.sqrt((i - ci) * (i - ci) + (j - cj) * (j - cj)) / (0.9 * fr);
        if (v > 0.0035 + 0.034 * Math.exp(-d * d)) continue;
        ok = true;
        for (k = 0; ok && k < bl.length; k++) if (i >= bl[k][0] && i <= bl[k][2] && j >= bl[k][1] && j <= bl[k][3]) ok = false;
        for (k = 0; ok && k < nodes.length; k++) if (Math.abs(nodes[k].i - i) < 3 && Math.abs(nodes[k].j - j) < 3) ok = false;
        if (ok) field.push(i, j, 0.12 + 0.6 * hash(i, j, 22) * hash(i, j, 25), hash(i, j, 23) < 0.55 ? 1 : 0, hash(i, j, 24));
      }
    }
    /* r465 · the galaxy lives in the moving space: it is a plane a little behind the page (it lags the scroll by a
       tenth, at most 32 px either way, and is level with the page, and with the route, when it is mid-screen), it
       drifts by a pixel or two, and its own far stars sit deeper still, a lattice cell at a time. Off with reduced
       motion: the figure then stays exactly where it is built. */
    function depth() { return mq.matches || !on ? 0 : Math.max(-32, Math.min(32, (W.innerHeight / 2 - (cyD - W.scrollY)) * 0.1)); }
    /* r469 (Daniel: the parallax pulled the figure off the line that comes in to its stars) · the figure itself, its
       lines and its stars, stays on the page's lattice, glued to the route; only its own far stars keep the depth */
    function place() { var c = L.c; if (c.style.transform) c.style.transform = ""; }
    /* r467 · it is built when the reader gets to it: when its middle is well inside the screen, not as the street's
       name first shows at the bottom edge */
    function reached() { var c = cyD - W.scrollY, vh = W.innerHeight; return c > vh * 0.12 && c < vh * 0.78; }
    W.addEventListener("scroll", function () { if (!on || !nodes.length) return; if (self.vis) place(); if (want >= 0 && self.vis && reached()) { want = -1; go(0); } }, { passive: true });
    function draw(t, now) {
      var x = L.x, k, n, e, u, idle = t > TE && now > 0 && !mq.matches, ts = (now || 0) / 1000, br, fs = Math.round(depth() * dpr / P); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, L.w, L.h);
      if (!nodes.length || t < 0) return;
      /* the field steps in while the figure is built; built, it twinkles, its coloured stars breathing slower */
      for (k = 0; k < field.length; k += 5) if (t >= field[k + 4] * TE) dot(L, field[k], field[k + 1] + fs, field[k + 2] * (t - field[k + 4] * TE < 0.07 ? 1.6 : 1), field[k + 3] ? col : null);
      var W2 = Math.max(2, Math.round(1.5 * dpr));
      for (k = 0; k < it.length; k++) { e = it[k]; u = clamp((t - e.at + BEAT) / BEAT); if (u <= 0) continue; if (e.dt) dots(plot, e.a.v || e.a, e.b.v || e.b, u, 0.5, col); else hair(L, e.a.v || e.a, e.b.v || e.b, u, col, 1, 1.7, W2); }
      for (k = 0; k < nodes.length; k++) {
        n = nodes[k]; u = t - n.at;
        /* a star no line leads to arrives as a meteor, on the wind */
        if (!n.from && u < 0) { if (n !== nodes[F.seq[0]] && u > -F2) meteor(L, plot, n.i + WX * 3, n.j + WY * 3, n.i, n.j, u + F2, F2, col); continue; }
        if (u < 0) continue;
        flare(plot, n.i, n.j, u / 0.3, 6, col); flare(plot, n.i, n.j, (t - TE) / 0.3, 4, col);
        br = idle ? breathe(ts, k) : 1; e = n.v || n;
        star(L, e.i, e.j, 3, 0.6 * br, 0.55 * (0.94 + 0.06 * br), col, core);
      }
      /* a star pushed aside drags the end of the route with it: a run of the route's own points from where the line
         ends (the star's place) to where the star is now, so they leave and come back together */
      [nodes[F.seq[0]], nodes[F.out]].forEach(function (m) { if (m && m.v && (m.v.i !== m.i || m.v.j !== m.j)) dots(plot, m, m.v, 1, 0.34); });
      /* built: one star at a time flares (a node, or a coloured star of its field) */
      if (idle && (e = twinkler(nodes, field, ts, seed))) flare(plot, e[0], e[1] + (e[3] ? 0 : fs), e[2], e[3] ? 5 : 3, col);
      x.globalAlpha = 1;
    }
    this.measure = function () { measure(); place(); if (L.off) return; if (want >= 0 && self.vis && reached()) { want = -1; go(0); return; } if (done || mq.matches) { done = true; draw(99, performance.now()); if (!mq.matches && self.vis) { self.live = true; kick(); } } else if (!self.live) draw(-1); };
    this.start = function () {}; this.stop = function () { self.live = false; L.park(true); };
    /* out of sight: the canvas gives its pixels back; a build cut short is simply finished when it comes back */
    this.park = function () { if (self.live) { done = true; self.live = false; } L.park(); }; this.unpark = function () { L.off = false; if (done && !mq.matches) { self.live = true; kick(); } };
    /* the route has reached this galaxy */
    /* the galaxy begins (its name has come on screen, or the route has reached it): one long meteor on the wind, over
       the page, lands on its first star; the figure is built from there */
    this.play = function (dl) {
      if (done || self.live || want >= 0) return; if (!nodes.length || mq.matches) { done = true; if (!L.off) draw(99, performance.now()); return; }
      if (!self.vis || !reached()) { want = dl || 0; return; }
      go(dl);
    };
    function go(dl) {
      if (done || self.live) return;
      var n = nodes[F.seq[0]]; t0 = performance.now() + (dl || 0); self.live = true;
      if (fx) fx.meteor(n.i + WX * 9, n.j + WY * 9, n.i, n.j, t0, FLY * 1000, col);
      kick();
    }
    this.frame = function (now) {
      if (!done) { var t = (now - t0) / 1000; draw(t, now); if (t > TE + 0.4) { done = true; draw(99, now); } return; }
      /* built: it breathes, ten pictures a second, while it is on screen */
      if (mq.matches || !self.vis || L.off) { self.live = false; return; }
      /* the pointer near it: every step (the stars spring back); otherwise ten pictures a second */
      var mv = jig(nodes, Math.min(0.06, Math.max(0.016, (now - (jt || now - 50)) / 1000)), 0, 0); jt = now;
      if (!mv && now - bt < 100) return; bt = now;
      draw(99, now);
    };
    this.reset = function () { done = false; self.live = false; want = -1; };
    this.first = function () { return nodes.length ? nodes[F.seq[0]] : null; };
    this.far = function () { return nodes.length ? { n: nodes, col: col } : null; };
    this.top = function () { return band.getBoundingClientRect().top; };
    this.exit = function () { return nodes.length ? nodes[F.out] : null; };
    this.state = function () { return { want: want, jig: nodes.reduce(function (m, q) { return Math.max(m, Math.abs(q.ox || 0), Math.abs(q.oy || 0)); }, 0) / dpr, node0: nodes.length ? [(nodes[0].i * P + P / 2) / dpr - W.scrollX, (nodes[0].j * P + P / 2) / dpr - W.scrollY] : null, tf: L.c.style.transform, done: done, live: self.live, n: nodes.length, w: L.w, h: L.h, off: L.off, box: nodes.length ? [Math.min.apply(0, nodes.map(function (n) { return n.i; })) * P / dpr, Math.min.apply(0, nodes.map(function (n) { return n.j; })) * P / dpr, Math.max.apply(0, nodes.map(function (n) { return n.i; })) * P / dpr, Math.max.apply(0, nodes.map(function (n) { return n.j; })) * P / dpr] : null }; };
  }

  /* ── the route: one line of lattice dots through the whole sky. It leaves the tip of the heart, passes the five
     service stars, enters each galaxy at its first star and leaves it at its last, and ends on the form. Between
     scenes it keeps to the left margin. It is drawn as far as you have ever scrolled; its head is a star that hops
     from cell to cell. Only what is new is drawn: the head's old place is cleared, the new dots added. ── */
  function Route(figs) {
    var c = D.createElement("canvas"), self = this, L = { c: c, x: null, x0: 0, y0: 0, w: 0, h: 0 }, top = -1, bot = -1, pi = [], pj = [], stops = [], farJ = -1, hdJ = -2, drawn = 0, last = null, lastLit = null;
    c.className = "mk mk-route"; c.setAttribute("aria-hidden", "true"); L.x = c.getContext("2d");
    this.el = c; this.fixed = true; this.vis = true; this.live = false;
    var plot = function (i, j, I, col) { dot(L, i, j, I, col); };
    function fit() {
      var vh = W.innerHeight, m = Math.round(vh * 0.2), dh = Math.max(H.scrollHeight, vh), t = snap(Math.max(0, W.scrollY - m)), b = Math.min(dh, W.scrollY + vh + m);
      var w = Math.max(1, Math.round(snap(H.clientWidth) * dpr)), y0 = Math.round(t * dpr), h = Math.max(1, Math.round((snap(b) - t) * dpr));
      if (!c.parentNode) D.body.appendChild(c);
      L.x0 = 0; L.y0 = y0; if (c.width !== w) c.width = w; if (c.height !== h) c.height = h;
      /* moved by transform: the window follows the page without a single layout shift */
      L.w = w; L.h = h; c.style.transform = "translate(0," + (y0 / dpr) + "px)"; c.style.width = (w / dpr) + "px"; c.style.height = (h / dpr) + "px"; top = t; bot = t + h / dpr;
    }
    function need() { var y = W.scrollY, vh = W.innerHeight; return top < 0 || (y < top && top > 0) || (y + vh > bot && bot < H.scrollHeight - 2) || c.width !== Math.max(1, Math.round(snap(H.clientWidth) * dpr)); }
    /* how many dots lie on rows up to j */
    function upto(j) { var a = 0, b = pj.length, m; while (a < b) { m = (a + b) >> 1; if (pj[m] <= j) a = m + 1; else b = m; } return a; }
    /* what the line may not cross: every line of text and everything with a face (cards, pictures, buttons, fields),
       by lattice row */
    var blk = {};
    function wall(b) {
      if (!b || b.width < 2 || b.height < 2) return;
      var i0 = gi(b.left - 5), i1 = gi(b.right + 5), j0 = gj(b.top - 5), j1 = gj(b.bottom + 5), j;
      for (j = j0; j <= j1; j++) (blk[j] || (blk[j] = [])).push(i0, i1);
    }
    function walls() {
      var m = D.querySelector("main"), tw, n, r = D.createRange(), rs, k;
      blk = {}; if (!m) return;
      tw = D.createTreeWalker(m, 4, null);
      while ((n = tw.nextNode())) { if (!/\S/.test(n.nodeValue) || !n.parentElement || n.parentElement.closest(".mk-say, .mk-stars")) continue; r.selectNodeContents(n); rs = r.getClientRects(); for (k = 0; k < rs.length; k++) wall(rs[k]); }
      [].forEach.call(m.querySelectorAll("img, video, picture, .bcard, .btn, .sh-more, input, textarea, .czp-chip, .czp-go, .crew li, .photos figure"), function (el) { wall(el.getBoundingClientRect()); });
    }
    function hit(i, j) { var a = blk[j], k; if (a) for (k = 0; k < a.length; k += 2) if (i >= a[k] && i <= a[k + 1]) return true; return false; }
    function clear(j, a, b) { var i, c; if (a > b) { c = a; a = b; b = c; } for (i = a; i <= b; i++) if (hit(i, j)) return false; return true; }
    function dirty(n0) { for (var k = n0; k < pi.length; k++) if (hit(pi[k], pj[k])) return true; return false; }
    function run(A, B) {
      var di = B.i - A.i, dj = B.j - A.j, n = Math.max(Math.abs(di), dj), q, i, j;
      for (q = 2; q <= n; q += 2) { i = A.i + Math.round(di * q / n); j = A.j + Math.round(dj * q / n); pi.push(i); pj.push(j); }
    }
    /* from A down to B: straight if they share a column or are close; otherwise out to the lane, down it, and in */
    function leg(A, B, lane) {
      var n0 = pi.length, dj = B.j - A.j, r1, r2, j, k, w;
      path(A, B, lane);
      if (!dirty(n0)) return;
      /* something is in the way: straight down to the first free row, across it to the lane, down the lane, across
         the last free row above the star, down into it. Whatever would still cross something is left out. */
      if (dj >= 10) {
        pi.length = pj.length = n0;
        r1 = A.j + 2; for (j = A.j + 2; j <= Math.min(A.j + 60, B.j - 6); j += 2) if (clear(j, A.i, lane)) { r1 = j; break; }
        r2 = B.j - 2; for (j = B.j - 2; j >= Math.max(r1 + 2, B.j - 60); j -= 2) if (clear(j, lane, B.i)) { r2 = j; break; }
        if (r2 < r1) r2 = r1;
        run(A, { i: A.i, j: r1 }); run({ i: A.i, j: r1 }, { i: lane, j: r1 }); run({ i: lane, j: r1 }, { i: lane, j: r2 }); run({ i: lane, j: r2 }, { i: B.i, j: r2 }); run({ i: B.i, j: r2 }, B);
      }
      for (k = w = n0; k < pi.length; k++) if (!hit(pi[k], pj[k])) { pi[w] = pi[k]; pj[w] = pj[k]; w++; }
      pi.length = pj.length = w;
    }
    function path(A, B, lane) {
      var dj = B.j - A.j, d1 = Math.abs(A.i - lane), d2 = Math.abs(B.i - lane), s1, s2, r1, r2, M1, M2;
      if (dj < 2) return;
      if (A.i === B.i || dj < 14 || (A.i - lane) * (B.i - lane) < 0) { run(A, B); return; }
      s1 = Math.max(1, Math.min(6, Math.ceil(d1 / (0.45 * dj)))); s2 = Math.max(1, Math.min(6, Math.ceil(d2 / (0.45 * dj)))); r1 = Math.ceil(d1 / s1); r2 = Math.ceil(d2 / s2);
      if (r1 + r2 > dj - 2) { run(A, B); return; }
      M1 = { i: lane, j: A.j + r1 }; M2 = { i: lane, j: B.j - r2 };
      run(A, M1); run(M1, M2); run(M2, B);
    }
    function measure() {
      var tip = hero && hero.tip(), way = [], k, A, B, wr = D.querySelector("#services .wrap, .sec .wrap"), m = wr ? wr.getBoundingClientRect().left : 20, lane = Math.floor(Math.max(9, Math.min(60, m * 0.5)) * dpr / P), e;
      pi = []; pj = []; stops = []; drawn = 0; top = -1; last = null;
      if (!tip) return;
      walls();
      way.push({ i: tip.i, j: tip.j + 3 });
      if (svc) svc.heads().forEach(function (h) { way.push({ i: h.i, j: h.j }); });
      figs.forEach(function (f) { var a = f.first(), b = f.exit(); if (a) way.push({ i: a.i, j: a.j, fig: f, out: b }); });
      e = formM && formM.entry(); if (e) way.push({ i: e.i, j: e.j, end: true });
      for (k = 1; k < way.length; k++) {
        A = way[k - 1].out || way[k - 1]; B = way[k];
        leg(A, B, lane);
        /* the last two dots before a star are left out: the line stops short of it, like every line here */
        while (pj.length && Math.abs(pi[pi.length - 1] - B.i) < 2 && Math.abs(pj[pj.length - 1] - B.j) < 2) { pi.pop(); pj.pop(); }
        if (B.fig || B.end) stops.push({ j: B.j, i: B.i, fig: B.fig, end: B.end, hit: 0 });
      }
      /* rows must never go back (a figure's exit above the next entry is the rule; this keeps it one) */
      for (k = 1; k < pj.length; k++) if (pj[k] < pj[k - 1]) pj[k] = pj[k - 1];
      self.end = way.length ? way[way.length - 1].j : 0;
    }
    function where() { return mq.matches ? 1e9 : gj(W.innerHeight * 0.62); }
    function draw() {
      var x = L.x, n, k, a, b, now = performance.now(), red = mq.matches, lit = !!(hero && hero.lit()), full = false, hp;
      if (need()) { fit(); full = true; }
      x.setTransform(1, 0, 0, 1, 0, 0);
      hdJ = where(); if (hdJ > farJ) farJ = hdJ;
      /* a galaxy that has settled in the window is entered at once: the line runs ahead to its first star */
      if (!red) for (k = 0; k < stops.length; k++) { a = stops[k]; if (!a.hit && a.fig && a.j > farJ && a.j < hdJ + gj(W.innerHeight) - gj(0) && a.fig.top() < W.innerHeight * 0.3) farJ = a.j; }
      n = upto(farJ);
      if (full) { x.clearRect(0, 0, L.w, L.h); a = upto(Math.floor(L.y0 / P) - 1); b = Math.min(n, upto(Math.ceil((L.y0 + L.h) / P))); for (k = a; k < b; k++) plot(pi[k], pj[k], 0.34); }
      else {
        if (last) { x.clearRect((last.i - 3) * P, (last.j - 3) * P - L.y0, 7 * P, 7 * P); for (k = Math.max(0, last.k - 30); k < Math.min(drawn, last.k + 30); k++) if (Math.abs(pi[k] - last.i) <= 3 && Math.abs(pj[k] - last.j) <= 3) plot(pi[k], pj[k], 0.34); }
        for (k = drawn; k < n; k++) plot(pi[k], pj[k], 0.34);
      }
      drawn = n; last = null;
      for (k = 0; k < stops.length; k++) {
        a = stops[k]; if (a.hit || a.j > farJ) continue; a.hit = 1;
        b = !red && Math.abs(hdJ - a.j) < 40;
        if (a.fig) a.fig.play(); else if (formM) formM.arrive(b);
        if (fx && b && a.end) fx.flare(a.i, a.j, now, COL.acc, 7);
      }
      /* the head: white until the heart is lit, then the yellow */
      hp = upto(hdJ) - 1;
      if (!red && hp >= 0 && hp < pj.length - 1) { last = { i: pi[hp], j: pj[hp], k: hp }; star(L, last.i, last.j, 2, 0.55, 0.56, lit ? COL.acc : COL.dot); }
      lastLit = lit; x.globalAlpha = 1;
    }
    this.measure = function () { measure(); draw(); };
    this.start = function () { stops.forEach(function (st) { st.hit = 0; }); farJ = -1; drawn = 0; top = -1; };
    this.stop = function () { c.width = c.height = 0; top = -1; if (c.parentNode) c.parentNode.removeChild(c); };
    this.frame = function () { draw(); self.live = false; };
    this.poke = function () { if (mq.matches) draw(); else { self.live = true; kick(); } };
    this.pts = function () { return [pi, pj]; };
    this.state = function () { var cs = {}; pi.forEach(function (i) { cs[i] = 1; }); return { cols: Object.keys(cs).length, n: pj.length, far: farJ, head: hdJ, drawn: drawn, w: c.width, h: c.height, lane: pi.length ? Math.min.apply(0, pi) : -1, stops: stops.map(function (st) { return [st.i, st.j, !!st.hit]; }) }; };
    W.addEventListener("scroll", function () { if (!on || !pj.length) return; if (need() || where() !== hdJ) self.poke(); }, { passive: true });
  }

  /* ── fold 2 · services: five stars (the route joins them), the drawing of the open one as a halftone. Two small
     canvases instead of one over the whole list: a narrow one down the column of stars, one over the open drawing. ── */
  function Services(list) {
    var colX = 0, self = this, heads = [], cur = -1, landT = [], mt = 0, arts = [], aio = null;
    var L = new Layer(list, "mk-sv", 0, function () { var r = list.getBoundingClientRect(); return [colX - 48, r.top + W.scrollY - 36, colX + 48, r.bottom + W.scrollY + 36]; });
    var plot = function (i, j, I, col) { dot(L, i, j, I, col); };
    this.el = list; this.live = false;
    /* r465 · each service is a constellation of its own, built the way the streets are: points, one hairline from
       star to star, a bright node where the idea sits. Coordinates 0..1 in a box of proportion ar (the drawing's
       320 x 220). pa: the star each one is drawn from (-1: it arrives on the wind, or pops in where it is, pop).
       seq: the order (a number: that star lands with its line; a pair: one more line; a third 1: dotted).
       dt: stars whose line is dotted. big: the bright nodes. type: points that pulse in turn once it is built.
       strategy  a path of small decisions that climbs to one bright star (and the two it is steered by)
       identity  a mark: the diamond is cut, then its facets meet in the middle
       websites  the window, its bar and three dots, then the pointer comes down the wind
       video     the ring of the screen, dotted, then the play triangle, its tip the bright one
       social    a speech bubble, and three dots typing inside it */
    var RING = []; for (var rk = 0; rk < 8; rk++) RING.push([0.5 + 0.3 * Math.cos(-Math.PI / 2 + rk * Math.PI / 4), 0.5 + 0.44 * Math.sin(-Math.PI / 2 + rk * Math.PI / 4)]);
    var SVF = [
      { st: [[0.06, 0.92], [0.2, 0.74], [0.34, 0.8], [0.46, 0.58], [0.6, 0.62], [0.7, 0.4], [0.84, 0.2], [0.95, 0.07], [0.96, 0.36]], pa: [-1, 0, 1, 2, 3, 4, 5, 6, 6], seq: [0, 1, 2, 3, 4, 5, 6, 7, 8], dt: [7, 8], big: [6] },
      { st: [[0.5, 0.04], [0.75, 0.5], [0.5, 0.96], [0.25, 0.5], [0.5, 0.5]], pa: [-1, 0, 1, 2, 0], seq: [0, 1, 2, 3, [3, 0], 4, [4, 1], [4, 3]], big: [4] },
      { st: [[0.08, 0.1], [0.92, 0.1], [0.92, 0.9], [0.08, 0.9], [0.08, 0.3], [0.92, 0.3], [0.15, 0.2], [0.22, 0.2], [0.29, 0.2], [0.58, 0.47], [0.58, 0.8], [0.66, 0.71], [0.76, 0.71]], pa: [-1, 0, 1, 2, -1, 4, -1, -1, -1, -1, 9, 10, 11], seq: [0, 1, 2, 3, [3, 0], 4, 5, 6, 7, 8, 9, 10, 11, 12, [12, 9]], pop: [4, 6, 7, 8], big: [9] },
      { st: RING.concat([[0.43, 0.3], [0.43, 0.7], [0.65, 0.5]]), pa: [-1, 0, 1, 2, 3, 4, 5, 6, -1, 8, 9], seq: [0, 1, 2, 3, 4, 5, 6, 7, [7, 0, 1], 8, 9, 10, [10, 8]], dt: [1, 2, 3, 4, 5, 6, 7], big: [10] },
      { st: [[0.1, 0.12], [0.9, 0.12], [0.9, 0.66], [0.46, 0.66], [0.28, 0.9], [0.3, 0.66], [0.1, 0.66], [0.36, 0.39], [0.5, 0.39], [0.64, 0.39]], pa: [-1, 0, 1, 2, 3, 4, 5, -1, -1, -1], seq: [0, 1, 2, 3, 4, 5, 6, [6, 0], 7, 8, 9], pop: [7, 8, 9], type: [7, 8, 9] }
    ];
    var SAR = 320 / 220, SFLY = 0.6, SF2 = 0.38, SBEAT = 0.117;
    function geo(F, s, col) {
      var fw = Math.min(s.width * 0.9, s.height * 0.9 * SAR), fh = fw / SAR, bx = s.left + (s.width - fw) / 2, by = s.top + (s.height - fh) / 2, it = [], field = [], g;
      var nodes = F.st.map(function (p, q) { return { i: gi(bx + p[0] * fw), j: gj(by + p[1] * fh), at: 1e9, from: null, big: (F.big || []).indexOf(q) >= 0, pop: (F.pop || []).indexOf(q) >= 0, ty: (F.type || []).indexOf(q) }; }); jigInit(nodes);
      F.seq.forEach(function (sq, q) {
        var at = SFLY + q * SBEAT, n;
        if (sq.length) { it.push({ a: nodes[sq[0]], b: nodes[sq[1]], at: at, dt: !!sq[2] }); return; }
        n = nodes[sq]; n.at = at; n.from = F.pa[sq] >= 0 ? nodes[F.pa[sq]] : null;
        if (n.from) it.push({ a: n.from, b: n, at: at, dt: (F.dt || []).indexOf(sq) >= 0 });
      });
      /* a few stars of its own round it, thinning out; none on the figure's stars */
      var i0 = gi(s.left), i1 = gi(s.right), j0 = gj(s.top), j1 = gj(s.bottom), ci = (i0 + i1) / 2, cj = (j0 + j1) / 2, fr = Math.max(i1 - i0, j1 - j0) / 2, i, j, k, v, d, ok;
      for (j = j0; j <= j1; j++) for (i = i0; i <= i1; i++) {
        v = hash(i, j, 31); if (v > 0.03) continue; d = Math.sqrt((i - ci) * (i - ci) + (j - cj) * (j - cj)) / fr; if (v > 0.003 + 0.016 * Math.exp(-d * d * 1.5)) continue;
        ok = true; for (k = 0; ok && k < nodes.length; k++) if (Math.abs(nodes[k].i - i) < 3 && Math.abs(nodes[k].j - j) < 3) ok = false;
        if (ok) field.push(i, j, 0.12 + 0.5 * hash(i, j, 32), hash(i, j, 33) < 0.45 ? 1 : 0, hash(i, j, 34));
      }
      g = { sm: fw < 240, nodes: nodes, it: it, field: field, col: col, core: mix(col, 0.55), TE: SFLY + (F.seq.length - 1) * SBEAT + 0.12, ab: [s.left + W.scrollX - 24, s.top + W.scrollY - 24, s.right + W.scrollX + 24, s.bottom + W.scrollY + 24] };
      return g;
    }
    /* t: seconds since the build began (> 1e8: built); now: the clock, for the breathing once it is built */
    function drawArt(a, t, now) {
      var g = a.g, LA = a.L, x = LA.x, k, n, e, u, ns, tt, br, plotA; if (LA.off || !LA.w) return;
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, LA.w, LA.h);
      if (!g || t < 0) return;
      plotA = function (i, j, I, c) { dot(LA, i, j, I, c); };
      var fin = t > 1e8, idle = fin && now > 0 && !mq.matches, ts = now / 1000, TE = g.TE, W2 = Math.max(2, Math.round(1.5 * dpr));
      for (k = 0; k < g.field.length; k += 5) {
        if (!fin && t < g.field[k + 4] * TE) continue;
        dot(LA, g.field[k], g.field[k + 1], g.field[k + 2] * (!fin && t - g.field[k + 4] * TE < 0.07 ? 1.6 : 1), g.field[k + 3] ? g.col : null);
      }
      for (k = 0; k < g.it.length; k++) { e = g.it[k]; u = fin ? 1 : clamp((t - e.at + SBEAT) / SBEAT); if (u <= 0) continue; if (e.dt) dots(plotA, e.a.v || e.a, e.b.v || e.b, u, 0.5, g.col); else hair(LA, e.a.v || e.a, e.b.v || e.b, u, g.col, 0.9, g.sm ? 1.2 : 1.7, g.sm ? Math.max(2, Math.round(dpr)) : W2); }
      ns = g.nodes;
      for (k = 0; k < ns.length; k++) {
        n = ns[k]; u = fin ? 99 : t - n.at;
        if (!n.from && !n.pop && u < 0) { if (k !== 0 && u > -SF2) meteor(LA, plotA, n.i + WX * 3, n.j + WY * 3, n.i, n.j, u + SF2, SF2, g.col); continue; }
        if (u < 0) continue;
        if (!fin) { flare(plotA, n.i, n.j, u / 0.3, n.big ? 6 : 4, g.col); flare(plotA, n.i, n.j, (t - TE) / 0.3, n.big ? 4 : 0, g.col); }
        br = idle ? breathe(ts, k) : 1;
        if (idle && n.ty >= 0) br *= Math.floor(ts / 0.4) % 3 === n.ty ? 1.5 : 0.7;
        /* a small drawing (a phone) keeps its stars small, so the figure still reads */
        e = n.v || n;
        if (n.big) star(LA, e.i, e.j, g.sm ? 2 : 3, 0.6 * br, (g.sm ? 0.45 : 0.55) * (0.94 + 0.06 * br), g.col, g.core);
        else star(LA, e.i, e.j, g.sm ? 1 : 2, 0.42 * br, g.sm ? 0.32 : 0.4, g.col, n.ty >= 0 ? g.core : null);
      }
      if (idle && (e = twinkler(ns, g.field, ts, g.nodes.length * 13))) flare(plotA, e[0], e[1], e[2], e[3] ? 5 : 3, g.col);
      x.globalAlpha = 1;
    }
    function drawHeads() {
      var x = L.x, tn = performance.now(); if (L.off) return; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, L.w, L.h);
      heads.forEach(function (h, idx) {
        var lt = landT[idx] || 0; if (tn < lt) return;
        if (lt) flare(plot, h.i, h.j, (tn - lt) / 300, 5);
        var onn = idx === cur, R = onn ? 4 : 2, col = onn ? h.col : COL.dot;
        for (var dj = -R; dj <= R; dj++) for (var di = -R; di <= R; di++) { var rr = Math.sqrt(di * di + dj * dj); if (rr < 0.5 || rr > R + 0.4) continue; dot(L, h.i + di, h.j + dj, (onn ? 0.7 : 0.3) * Math.exp(-(rr / (onn ? 2 : 1.3)) * (rr / (onn ? 2 : 1.3))), col); }
        x.globalAlpha = 1; x.fillStyle = col; x.beginPath(); x.arc(px(L, h.i), py(L, h.j), P * (onn ? 0.74 : 0.5), 0, 6.2832); x.fill();
        if (onn) { var f = P * 6, o2 = Math.floor(lw / 2), g = x.createLinearGradient(px(L, h.i) - f, 0, px(L, h.i) + f, 0); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.5, col); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(px(L, h.i) - f, py(L, h.j) - o2, f * 2, lw);
          g = x.createLinearGradient(0, py(L, h.j) - f, 0, py(L, h.j) + f); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.5, col); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(px(L, h.i) - o2, py(L, h.j) - f, lw, f * 2); }
      });
    }
    function artOf(card) {
      for (var q = 0; q < arts.length; q++) if (arts[q].card === card) return arts[q];
      var a = { card: card, box: card.querySelector(".sv5-art"), key: "", g: null, st: 0, t0: 0, sp: 1, ab: [0, 0, 1, 1], seen: false };
      a.L = new Layer(list, "mk-sv mk-sva", 0, function () { return a.ab; }); arts.push(a);
      if (aio && a.box) aio.observe(a.box);
      return a;
    }
    function fitArt(a) { var g = a.g; if (!g) { a.L.park(); return; } a.ab = g.ab; a.L.off = L.off; a.L.fit(); }
    function inView(a) { var r = a.box.getBoundingClientRect(), vh = W.innerHeight; return r.width > 20 && r.top < vh * 0.82 && r.bottom > vh * 0.08; }
    /* a drawing is built when the reader gets to it, not before */
    /* on the wide stage five drawings share one cell: only the open service has its own */
    function shown(a) { return cur < 0 || a.card.classList.contains("on"); }
    function play(a) {
      if (!a.g || a.st || !shown(a)) return;
      if (mq.matches || !on) { a.st = 2; drawArt(a, 1e9, 0); return; }
      a.st = 1; a.sp = a.seen ? 1.7 : 1; a.seen = true; a.t0 = Math.floor(performance.now() / STEP) * STEP; self.live = true;
      /* one meteor on the wind lands on its first star; the figure is built from there */
      if (fx) { var n0 = a.g.nodes[0]; fx.meteor(n0.i + WX * 7, n0.j + WY * 7, n0.i, n0.j, a.t0, SFLY * 1000 / a.sp, a.g.col); }
      kick();
    }
    if (W.IntersectionObserver) aio = new IntersectionObserver(function (es) {
      if (!on) return;
      es.forEach(function (e) { for (var q = 0; q < arts.length; q++) { var a = arts[q]; if (a.box !== e.target) continue;
        a.vis = e.isIntersecting; if (a.vis && a.st === 2) { self.live = true; kick(); }
        if (e.isIntersecting) { if (!a.st && a.g) play(a); }
        /* a service that was closed is built again when it is opened again */
        else if (e.boundingClientRect.width < 2 && a.st === 2) { a.st = 0; drawArt(a, -1, 0); }
      } });
    }, { threshold: 0.3 });
    function measure() {
      heads = []; cur = -1;
      [].forEach.call(list.querySelectorAll(".sv5-card"), function (card, idx) {
        var h3 = card.querySelector(".sv5-head h3"), hd = card.querySelector(".sv5-head"); if (!h3) return;
        var r = h3.getBoundingClientRect(), rh = hd.getBoundingClientRect(), cs = getComputedStyle(card);
        var bl = parseFloat(getComputedStyle(h3, "::before").left), X = rh.left + (isNaN(bl) ? 20 : bl) + 8; if (!idx) colX = X + W.scrollX;
        heads.push({ card: card, i: gi(X), j: gj(r.top + r.height / 2), col: (cs.getPropertyValue("--sc") || "").trim() || COL.acc });
        if (card.classList.contains("on")) cur = idx;
      });
      /* under 1000 px every service is open: none of them is "the" one */
      if (list.querySelectorAll(".sv5-card.on").length > 1) cur = -1;
      L.fit(); drawHeads();
      heads.forEach(function (h, hi) {
        var a = artOf(h.card), svg = a.box && a.box.querySelector("svg"), s = svg ? svg.getBoundingClientRect() : null, key;
        if (!s || s.width < 20) { a.key = ""; a.g = null; if (a.st === 1) a.st = 0; a.L.park(); return; }
        key = Math.round(s.left + W.scrollX) + ":" + Math.round(s.top + W.scrollY) + ":" + Math.round(s.width) + ":" + P;
        if (key === a.key) { if (a.g) { fitArt(a); if (!shown(a)) { a.st = 0; drawArt(a, -1, 0); } else if (!a.st && !mq.matches && W.IntersectionObserver) { drawArt(a, -1, 0); if (inView(a)) play(a); } else if (a.st !== 1) { a.st = 2; drawArt(a, 1e9, 0); } } return; }
        a.key = key; a.g = null; a.L.park();
        a.g = geo(SVF[hi % SVF.length], s, h.col); fitArt(a);
        if (!shown(a)) { a.st = 0; drawArt(a, -1, 0); }
        else if (a.st === 2 || mq.matches || !W.IntersectionObserver) { a.st = 2; drawArt(a, 1e9, 0); }
        else { a.st = 0; if (inView(a)) play(a); }
      });
    }
    new MutationObserver(function () { if (!on) return; clearTimeout(mt); mt = setTimeout(measure, 40); }).observe(list, { attributes: true, attributeFilter: ["class"], subtree: true });
    this.measure = measure; this.start = function () {};
    this.stop = function () { L.park(true); arts.forEach(function (a) { a.L.park(true); a.key = ""; a.g = null; a.st = 0; a.seen = false; }); };
    this.park = function () { L.park(); arts.forEach(function (a) { a.L.park(); if (a.st === 1) a.st = 2; }); }; this.unpark = function () { L.off = false; };
    this.frame = function (now) {
      var pend = false, q, a, t;
      drawHeads();
      for (q = 0; q < arts.length; q++) {
        a = arts[q];
        /* built and on screen: it breathes, ten pictures a second */
        if (a.st === 2 && a.g && a.vis && shown(a) && !mq.matches) { pend = true; var mv = jig(a.g.nodes, Math.min(0.06, Math.max(0.016, (now - (a.jt || now - 50)) / 1000)), 0, 0); a.jt = now; if (mv || now - (a.bt || 0) >= 100) { a.bt = now; drawArt(a, 1e9, now); } continue; }
        if (a.st !== 1) continue; if (!a.g) { a.st = 0; continue; } t = (now - a.t0) * a.sp / 1000; if (t > a.g.TE + 0.4) { a.st = 2; drawArt(a, 1e9, now); } else { drawArt(a, t, now); pend = true; }
      }
      for (q = 0; q < landT.length; q++) if (landT[q] < 1e15 && landT[q] > performance.now() - 360) pend = true;
      if (!pend) self.live = false;
    };
    this.hold = function () { landT = heads.map(function () { return 1e18; }); drawHeads(); };
    this.free = function () { landT = []; };
    this.land = function (card, at) { var c = null; heads.forEach(function (h, idx) { if (h.card === card) { landT[idx] = at; c = h; } }); self.live = true; kick(); return c; };
    this.heads = function () { return heads; };
    this.state = function () { return arts.map(function (a) { return { st: a.st, vis: !!a.vis, n: a.g ? a.g.nodes.length : 0, lines: a.g ? a.g.it.length : 0, field: a.g ? a.g.field.length / 5 : 0, w: a.L.w, h: a.L.h, off: a.L.off }; }); };
  }

  /* ── transients: one canvas over the part of the page on screen, in document coordinates (it follows the page by
     transform, nothing is redrawn on scroll), every dot on the same lattice. Meteors, flares, type resolving. It
     holds no pixels while nothing is in the air. ── */
  function Fx() {
    var c = D.createElement("canvas"), self = this, L = { c: c, x: null, x0: 0, y0: 0, w: 0, h: 0 }, list = [], box = null, top = -1, bot = -1, parked = true;
    c.className = "mk mk-fx"; c.setAttribute("aria-hidden", "true"); c.style.display = "none"; c.width = c.height = 0; L.x = c.getContext("2d");
    this.el = c; this.fixed = true; this.vis = true; this.live = false;
    function fit() {
      var vh = W.innerHeight, m = Math.round(vh * 0.25), dh = Math.max(H.scrollHeight, vh), t = snap(Math.max(0, W.scrollY - m)), b = Math.min(dh, W.scrollY + vh + m);
      var w = Math.max(1, Math.round(snap(H.clientWidth) * dpr)), y0 = Math.round(t * dpr), h = Math.max(1, Math.round((snap(b) - t) * dpr));
      if (!c.parentNode) D.body.appendChild(c);
      L.x0 = 0; L.y0 = y0; if (c.width !== w) c.width = w; if (c.height !== h) c.height = h; else L.x.clearRect(0, 0, w, h);
      L.w = w; L.h = h; c.style.transform = "translate(0," + (y0 / dpr) + "px)"; c.style.width = (w / dpr) + "px"; c.style.height = (h / dpr) + "px"; top = t; bot = t + h / dpr; box = null;
    }
    function need() { var y = W.scrollY, vh = W.innerHeight; return top < 0 || (y < top && top > 0) || (y + vh > bot && bot < H.scrollHeight - 2) || c.width !== Math.max(1, Math.round(snap(H.clientWidth) * dpr)); }
    function grow(X0, Y0, X1, Y1) { if (X0 < box[0]) box[0] = X0; if (Y0 < box[1]) box[1] = Y0; if (X1 > box[2]) box[2] = X1; if (Y1 > box[3]) box[3] = Y1; }
    function plot(i, j, I, col) {
      var X = i * P - L.x0, Y = j * P - L.y0; if (X < -P || Y < -P || X > L.w || Y > L.h) return;
      grow(X, Y, X + P, Y + P);
      dot(L, i, j, I, col);
    }
    function add(e) { list.push(e); if (parked) { parked = false; c.style.display = ""; top = -1; } if (need()) fit(); self.live = true; kick(); return e; }
    function park() { parked = true; c.style.display = "none"; c.width = c.height = 0; top = -1; self.live = false; }
    this.measure = function () { if (!parked && need()) fit(); };
    this.start = function () {}; this.stop = function () { list.length = 0; park(); if (c.parentNode) c.parentNode.removeChild(c); };
    this.count = function () { return list.length; };
    this.frame = function (now) {
      var x = L.x, k, e, u; x.setTransform(1, 0, 0, 1, 0, 0);
      if (need()) fit(); else if (box && box[2] > box[0]) x.clearRect(box[0] - 1, box[1] - 1, box[2] - box[0] + 2, box[3] - box[1] + 2);
      box = [1e9, 1e9, -1e9, -1e9];
      for (k = list.length - 1; k >= 0; k--) { e = list[k]; u = now - e.t0; if (u < 0) continue; if (!e.draw(u)) { list.splice(k, 1); if (e.end) e.end(); } }
      x.globalAlpha = 1;
      if (!list.length && !(box[2] > box[0])) park();
    };
    W.addEventListener("scroll", function () { if (on && !parked && need()) { fit(); lastSt = -1; } }, { passive: true });
    this.flare = function (i, j, at, col, len) { return add({ t0: at, draw: function (u) { flare(plot, i, j, u / 300, len || 5, col); return u < 300; } }); };
    this.meteor = function (si, sj, i, j, at, dur, col) { return add({ t0: at, draw: function (u) { var b; if (u < dur) { b = meteor(L, plot, si, sj, i, j, u / 1000, dur / 1000, col); grow(b[0], b[1], b[2], b[3]); return true; } flare(plot, i, j, (u - dur) / 300, 5, col); return u < dur + 300; } }); };
    /* type resolving out of points: the cells of the letters come on in a sweep, bright for one step, then dim;
       at the end they are cut and the real letters take over (end) */
    this.text = function (cells, at, dur, end) { return add({ t0: at, end: end, draw: function (u) { if (u >= dur) return false; var sw = dur - 120; for (var k = 0; k < cells.length; k += 4) { var o = cells[k + 3] * sw; if (u >= o) plot(cells[k], cells[k + 1], cells[k + 2] * (u - o < 70 ? 1 : 0.5)); } return true; } }); };
  }

  /* ── the form is the last figure of the journey: the route lands on its first star, every choice is a star that
     joins the line, the last star is the button. Nothing about the form itself changes (fields, names, checks,
     what is sent): this only draws beside it. ── */
  function Form(form) {
    var L = new Layer(form, "mk-form", 36), self = this, ent = null, sub = null, items = [], chain = [], fT = [], ready = false, quiet = 0, arrT = -1e9;
    var plot = function (i, j, I, c) { dot(L, i, j, I, c); };
    this.el = form; this.live = false;
    function val(el) { return el.matches(".czp-chip") ? el.getAttribute("aria-pressed") === "true" : !!(el.value || "").trim(); }
    function measure() {
      L.fit(); items = []; ent = sub = null;
      var r = form.getBoundingClientRect(), go = form.querySelector(".czp-go"), g; if (r.width < 60) return;
      ent = { i: gi(r.left) + 1, j: gj(r.top) - 3, id: "e" };
      [].forEach.call(form.querySelectorAll(".czp-chip, .czp-f input, .czp-f textarea"), function (el, q) {
        var b = el.getBoundingClientRect(), chip = el.matches(".czp-chip"); if (!b.width) return;
        items.push({ el: el, chip: chip, i: gi(b.left + (chip ? 11 : -3)), j: gj(chip ? b.top + b.height / 2 : b.bottom - 3), id: "n" + q, lane: Math.round((chip ? 24 : 12) * dpr / P), on: false, t: -1e9 });
      });
      if (go) { g = go.getBoundingClientRect(); if (g.width) sub = { i: gi(g.left - 14), j: gj(g.top + g.height / 2), id: "s" }; }
      if (sub) ent.i = sub.i = Math.min(ent.i, sub.i);
      update(true);
    }
    /* what is joined: a spine runs down from the first star to the button; every choice made is a star joined to
       it by a line that keeps to the gaps between the rows, so no line ever crosses a word */
    function update(still) {
      var now = performance.now(), need = { name: 0, email: 0, phone: 0 }, was = chain.map(function (n) { return n.id; }).join(), ch = false;
      chain = ent ? [ent] : [];
      items.forEach(function (it) {
        var v = val(it.el); if (v !== !!it.on) ch = true;
        if (v && !it.on) { it.t = still ? -1e9 : now; if (!still) fT.push([it, now + 120]); }
        it.on = v; if (v) { chain.push(it); if (it.el.name in need) need[it.el.name] = 1; }
      });
      if (sub) chain.push(sub);
      ready = !!(need.name && need.email && need.phone);
      if (form.classList.contains("mk-ready") !== ready) { form.classList.toggle("mk-ready", ready); ch = true; if (ready && !still && sub) fT.push([sub, now + 120]); }
      if (still || mq.matches) { if (!L.off) draw(now); }
      else if (ch || was !== chain.map(function (n) { return n.id; }).join()) { quiet = now + 600; self.live = true; kick(); }
    }
    /* one straight piece of the chain: ga, gb cells kept clear at its ends (0 at a corner) */
    function seg(A, B, k, ga, gb) {
      var x = L.x, ax = px(L, A.i), ay = py(L, A.j), bx = px(L, B.i), by = py(L, B.j), len = Math.sqrt((bx - ax) * (bx - ax) + (by - ay) * (by - ay)), w = Math.max(1, Math.round(dpr)), o = (w % 2) / 2, s0 = ga * P, s1;
      if (k <= 0 || len <= (ga + gb) * P) return;
      s1 = s0 + (len - (ga + gb) * P) * k;
      x.globalAlpha = 0.85; x.strokeStyle = COL.acc; x.lineWidth = w; x.beginPath();
      x.moveTo(ax + (bx - ax) / len * s0 + o, ay + (by - ay) / len * s0 + o); x.lineTo(ax + (bx - ax) / len * s1 + o, ay + (by - ay) / len * s1 + o); x.stroke();
    }
    function draw(now) {
      var x = L.x, k, u, sp, low, a, b, it; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, L.w, L.h);
      if (!ent || form.classList.contains("done")) return;
      sp = ent.i; low = ent.j;
      for (k = 0; k < items.length; k++) { it = items[k]; if (it.on) low = Math.max(low, it.j + it.lane); }
      if (sub) { if (ready) low = sub.j; else low = Math.min(low, sub.j); }
      if (low > ent.j) seg(ent, { i: sp, j: low }, 1, 1.6, ready ? 2.4 : 0);
      if (sub && low < sub.j) dots(plot, { i: sp, j: low }, sub, 1, 0.42, COL.acc);
      for (k = 0; k < items.length; k++) {
        it = items[k]; if (!it.on) continue; u = clamp((now - it.t) / 120);
        a = { i: sp, j: it.j + it.lane }; b = { i: it.i, j: it.j + it.lane };
        if (it.i !== sp) seg(a, b, clamp(u * 2), 0, 0);
        if (u > 0.5) seg(b, it, clamp(u * 2 - 1), 0, it.chip ? 1.6 : 1);
      }
      for (k = fT.length - 1; k >= 0; k--) { u = (now - fT[k][1]) / 300; if (u >= 1) fT.splice(k, 1); else flare(plot, fT[k][0].i, fT[k][0].j, u, 5, COL.acc); }
      flare(plot, ent.i, ent.j, (now - arrT) / 300, 7, COL.acc);
      star(L, ent.i, ent.j, 2, 0.5, 0.5, now >= arrT ? COL.acc : COL.dot);
      items.forEach(function (it) { if (it.on) star(L, it.i, it.j, it.chip ? 2 : 1, 0.6, it.chip ? 0.5 : 0.42, COL.acc); else dot(L, it.i, it.j, it.chip ? 0.3 : 0.22); });
      if (sub) star(L, sub.i, sub.j, 3, ready ? 0.75 : 0.4, 0.6, ready ? COL.acc : COL.dot);
      x.globalAlpha = 1;
    }
    form.addEventListener("click", function () { if (on) setTimeout(function () { update(false); }, 0); });
    form.addEventListener("input", function () { if (on) update(false); });
    form.addEventListener("change", function () { if (on) update(false); });
    new MutationObserver(function () { if (on && form.classList.contains("done")) { self.live = false; if (!L.off) draw(performance.now()); later(); } }).observe(form, { attributes: true, attributeFilter: ["class"] });
    this.measure = measure; this.start = function () {};
    this.stop = function () { self.live = false; form.classList.remove("mk-ready"); L.park(true); };
    this.park = function () { L.park(); }; this.unpark = function () { L.off = false; };
    this.frame = function (now) { now = performance.now(); draw(now); if (now > quiet && !fT.length && now > arrT + 320) self.live = false; };
    /* the route has arrived */
    this.arrive = function (show) { arrT = show ? performance.now() : -1e8; if (show) { quiet = arrT + 400; self.live = true; kick(); } else if (!L.off) draw(performance.now()); };
    this.entry = function () { return ent; };
    this.state = function () { return { chain: chain.map(function (n) { return n.id; }), ready: ready, items: items.length, ent: ent && [ent.i * P / dpr, ent.j * P / dpr], sub: sub && [sub.i * P / dpr, sub.j * P / dpr] }; };
  }
  /* the words of the form block, in this world (the keys live with the form's other strings, in boarding.mjs) */
  var cpy = null;
  function copy(v) {
    var sec = D.getElementById("contact"), f = sec && sec.querySelector("form.czp"), T = f && W.__CZP_T && W.__CZP_T[f.getAttribute("data-lang") || "en"], s = T && T.sky, lg;
    if (!v) { if (cpy) cpy.forEach(function (u) { u(); }); cpy = null; return; }
    if (!s || cpy) return;
    cpy = [];
    function put(el, t) { if (!el || !t) return; var old = el.textContent; el.textContent = t; cpy.push(function () { el.textContent = old; }); }
    function tail(el, t) { var n = el && el.lastChild; while (n && !(n.nodeType === 3 && /\S/.test(n.nodeValue))) n = n.previousSibling; if (!n || !t) return; var old = n.nodeValue; n.nodeValue = t; cpy.push(function () { n.nodeValue = old; }); }
    put(sec.querySelector(".eyebrow"), s.eb); put(sec.querySelector(".c-txt .sec-lead"), s.lead);
    lg = f.querySelectorAll(".czp-q > legend"); tail(lg[2], s.q3); tail(lg[3], s.pax);
    put(f.querySelector(".czp-go > span"), s.go);
    if (s.doc) { var al = f.getAttribute("aria-label"); f.setAttribute("aria-label", s.doc); cpy.push(function () { f.setAttribute("aria-label", al); }); }
    ["printing", "busy", "hello", "sent", "fix", "passenger"].forEach(function (k) { if (!s[k] || !(k in T)) return; var old = T[k]; T[k] = s[k]; cpy.push(function () { T[k] = old; }); });
  }

  /* ── the loop: only what is on screen and has something to move ── */
  function tick(now) {
    raf = 0; if (!on || asleep()) return;
    var any = false, t = performance.now(), st = Math.floor(now / STEP), k;
    /* the step clock: 20 pictures a second, like the reel; the frames in between cost nothing */
    if (st === lastSt) { for (k = 0; k < mods.length; k++) if (mods[k].vis && mods[k].live) { kick(); break; } return; }
    lastSt = st; now = st * STEP;
    for (k = 0; k < mods.length; k++) { var m = mods[k]; if (m.vis && m.live) { try { m.frame(now); any = true; } catch (e) { m.live = false; if (!warned) { warned = true; if (W.console && console.warn) console.warn("[mod] frame", e); } } } }
    if (any) { var d = performance.now() - t, s = W.__czMod; s.n++; s.ms += (d - s.ms) / Math.min(s.n, 60); if (d > s.max) s.max = d; kick(); }
  }
  function asleep() { return D.hidden || D.visibilityState === "hidden"; }
  function kick() { if (!raf && on && !mq.matches && !asleep()) raf = requestAnimationFrame(tick); }
  /* a scene holds its canvas only while it is near the screen */
  var io = W.IntersectionObserver ? new IntersectionObserver(function (es) {
    if (!on) return;
    es.forEach(function (e) { mods.forEach(function (m) {
      if (m.el !== e.target || m.vis === e.isIntersecting) return;
      m.vis = e.isIntersecting;
      if (m.vis) { if (m.unpark) m.unpark(); m.measure(); if (m.armed) { m.armed = false; m.start(); } if (mq.matches && m.frame && m.live) m.frame(performance.now()); }
      else if (m.park) m.park();
    }); });
    if (route) route.poke(); kick();
  }, { rootMargin: "200px 0px" }) : null;
  var built = false, tm = 0, hooks = null, nearIO = null;
  /* every scene is measured, on screen or not: the route needs all of them after a resize or a rotation. Nothing is
     measured or drawn while the tab is hidden; it is done once when the tab comes back */
  var stale = false;
  function measureAll() { if (!on) return; if (asleep()) { stale = true; return; } stale = false; if (metrics()) sky(); mods.forEach(function (m) { m.measure(); if (mq.matches && m.frame && m.live) m.frame(performance.now()); }); if (route) route.measure(); kick(); }
  function later() { clearTimeout(tm); tm = setTimeout(measureAll, 90); }
  function build() {
    built = true;
    /* stellar-527 · since live 5.x the home opens on the cards (#hk); the mod's hero is the TVs fold laid beside it (render.mjs) */
    if (W.__czMkTv) W.__czMkTv();
    var wall = D.querySelector(".pwall.pw-first"), list = D.querySelector(".sv5-list"), form = D.querySelector("#contact form.czp"), figs = [];
    if (wall) mods.push(hero = new Hero(wall));
    if (list) mods.push(svc = new Services(list));
    [].forEach.call(D.querySelectorAll(".dom-street"), function (d) { var st = d.querySelector(".street-band .sb-stage"), f; if (st) { mods.push(f = new Figure(st, (d.id || "").slice(-1).toUpperCase())); figs.push(f); } });
    if (form) mods.push(formM = new Form(form));
    mods.push(fx = new Fx());
    if (hero) mods.push(route = new Route(figs));
    [].forEach.call(D.querySelectorAll("#pw-h, .ss-name, h2.sv5-h, h2.ptitle"), function (h) { mods.push(new Title(h)); });
    mods.push(space = new Space(figs));
    mods.forEach(function (m) { if (m.fixed) return; m.vis = !io; });
    /* r467 · the pointer, for the stars that step aside (jig) */
    W.addEventListener("pointermove", function (e) { if (!on || e.pointerType === "touch") return; PTR.x = (e.clientX + W.scrollX) * dpr; PTR.y = (e.clientY + W.scrollY) * dpr; kick(); }, { passive: true });
    D.addEventListener("pointerleave", function () { PTR.x = PTR.y = -1e9; }, { passive: true }); H.addEventListener("mouseleave", function () { PTR.x = PTR.y = -1e9; }, { passive: true });
    W.addEventListener("pointerdown", function (e) { if (!on) return; PTR.kx = (e.clientX + W.scrollX) * dpr; PTR.ky = (e.clientY + W.scrollY) * dpr; PTR.kt = performance.now(); kick(); }, { passive: true });
    W.addEventListener("touchmove", function (e) { var t = on && e.touches && e.touches[0]; if (!t) return; PTR.x = (t.clientX + W.scrollX) * dpr; PTR.y = (t.clientY + W.scrollY) * dpr; kick(); }, { passive: true });
    W.addEventListener("touchend", function () { PTR.x = PTR.y = -1e9; }, { passive: true });
    W.addEventListener("resize", later); W.addEventListener("orientationchange", function () { later(); setTimeout(measureAll, 400); });
    if (W.ResizeObserver) new ResizeObserver(later).observe(D.body);
    if (D.fonts && D.fonts.ready) D.fonts.ready.then(later);
    W.addEventListener("load", function () { later(); if (on) copy(true); });
    D.addEventListener("visibilitychange", function () { if (asleep()) return; if (stale) measureAll(); kick(); });
    if (mq.addEventListener) mq.addEventListener("change", measureAll);
  }
  /* the hero's own rig (site.js) rests while the mod is on, and comes back with the normal site */
  function rig(rest) { var w = W.__czWall; if (!w || !w.hooks) return; if (rest) { if (w.hooks.length) hooks = (hooks || []).concat(w.hooks.splice(0)); } else if (hooks && !(D.querySelector(".pwall.pw-first.mk-tv"))) { [].push.apply(w.hooks, hooks); hooks = null; } } /* stellar-527: the mod's own copy of the TVs fold is hidden off the mod, its rig stays at rest */
  function em() { var h = D.getElementById("pw-h"); if (!h || h.querySelector(".mk-em")) return; [].forEach.call(h.querySelectorAll(".si-w"), function (s) { if (/^experien/i.test(s.textContent)) s.classList.add("mk-em"); });  if (h.querySelector(".mk-em")) return;
    /* no split words (reduced motion): wrap the word in place */
    var w = D.createTreeWalker(h, 4, null), n, m, r, sp; while ((n = w.nextNode())) { m = /experien[^\s]*/i.exec(n.nodeValue); if (m) { r = n.splitText(m.index); r.splitText(m[0].length); sp = D.createElement("span"); sp.className = "mk-em"; r.parentNode.insertBefore(sp, r); sp.appendChild(r); break; } } }
  /* r616 · winter: every word of the headline but the lit one hangs from a string of lights, each at its own drop (in
     Romanian "de brand" comes after the lit word: it hangs from a second string under it). Undone off winter. */
  var DROPS = ["0em", ".36em", ".14em", ".44em", ".2em", ".3em"];
  function hang(v) {
    var h = D.getElementById("pw-h"), ws, e = -1;
    if (!h) return;
    [].forEach.call(h.querySelectorAll(".mk-hang"), function (w) { w.classList.remove("mk-hang"); w.style.removeProperty("--dr"); });
    if (!v) return;
    ws = words(h);
    [].forEach.call(ws, function (w, k) { if (e < 0 && (w.classList.contains("mk-em") || w.closest(".mk-em"))) e = k; });
    [].forEach.call(ws, function (w, k) { if (k === e) return; w.classList.add("mk-hang"); w.style.setProperty("--dr", DROPS[k % DROPS.length]); });
  }
  /* the snow that falls in winter: one layer behind the page (mods.css), there only in that world */
  var snowEl = null;
  function snow(v) {
    if (v && !snowEl) { snowEl = D.createElement("div"); snowEl.className = "mk-snow"; snowEl.setAttribute("aria-hidden", "true"); D.body.appendChild(snowEl); }
    else if (!v && snowEl) { if (snowEl.parentNode) snowEl.parentNode.removeChild(snowEl); snowEl = null; }
  }
  /* the section headings: one word carries the weight (the normal site sets them as two pills) */
  function unwrap(sp) { var p = sp.parentNode; if (!p) return; while (sp.firstChild) p.insertBefore(sp.firstChild, sp); p.removeChild(sp); p.normalize(); }
  var EMW = /(humans|oameni|coffee|cafea|dream|visezi)/i;
  function emph(v) {
    [].forEach.call(D.querySelectorAll("h2.ptitle"), function (h) {
      var old = h.querySelector(".mk-b"), tw, n, m, r, sp;
      if (!v) { if (old) { old.classList.remove("mk-b"); if (old.classList.contains("mk-b0")) unwrap(old); } return; }
      if (old) return;
      old = [].filter.call(h.querySelectorAll(".mk-wd, .mk-b0"), function (s) { return EMW.test(s.textContent); })[0];
      if (old) { old.classList.add("mk-b"); return; }
      tw = D.createTreeWalker(h, 4, null);
      while ((n = tw.nextNode())) { m = EMW.exec(n.nodeValue); if (m) { r = n.splitText(m.index); r.splitText(m[0].length); sp = D.createElement("span"); sp.className = "mk-b0 mk-b"; r.parentNode.insertBefore(sp, r); sp.appendChild(r); break; } }
    });
  }
  /* ── motion · how every element of the page arrives (see the header note) ──────────────────────────────────
     Four manners, by what the thing is:
       h  big type: resolves out of lattice points, is cut to the real letters in dim grey, its words light one by one
       m  labels, links, buttons: typed on
       p  sentences: there at once, dim, in two steps with a 2 px settle, then lit (the reel's caption)
       c  things with weight (cards, people, pictures): a meteor lands on their corner, flares, they step in
     One queue for the whole page, so whatever enters together arrives in reading order on the beat. */
  var ents = [], io2 = null, regd = false, qT = 0, GAP = { h: 620, m: B1, p: 100, c: B2 };
  function reg(sel, type) {
    [].forEach.call(D.querySelectorAll(sel), function (el) {
      if (el._mk || (type !== "c" && el.closest(".bcard"))) return;
      if (el.parentElement && el.parentElement.closest(".mk-e")) return;
      if (type !== "c" && type !== "h" && el.querySelector(".mk-e")) return;
      if (type === "m" && !el.matches(".btn, .eyebrow, .czp-go") && el.parentElement.closest("p, li, h1, h2, h3, summary, label, address")) return;
      el._mk = type; el.classList.add("mk-e", "mk-" + type); ents.push(el);
    });
  }
  function register() {
    regd = true;
    reg(".sv5-head, .bento .bcard, .crew li, .photos figure, main figure.rv, details.rv", "c");
    reg(".sv5-panel, .czp-q", "p");
    reg("main h1, main h2, .ss-name", "h");
    reg(".hdr .nav > *, .hdr .lang-sw, main .eyebrow, main .btn, main .sh-more, main .czp-go, main .mono, .ftr-links > *, .ftr .mono", "m");
    reg(".hdr .brand, .hdr .menu-btn, main p, main h3, main li, .sh-sub, .ftr-in > div:first-child > *, .ftr-addr > *, .ftr-motto, .czf-in > *", "p");
    io2 = new IntersectionObserver(enter, { rootMargin: "0px 0px -6% 0px" });
  }
  function unregister() {
    if (io2) io2.disconnect(); io2 = null; regd = false;
    ents.forEach(function (el) { el.classList.remove("mk-e", "mk-in", "mk-" + el._mk); el._mk = null; [].forEach.call(el.querySelectorAll(".mk-wd"), unwrap); [].forEach.call(el.querySelectorAll(".si-w"), function (w) { w.style.removeProperty("--mi"); }); el._in = 0; ["--d", "--tw", "--n", "--mw", "--mx", "--my"].forEach(function (p) { el.style.removeProperty(p); }); });
    ents = [];
  }
  function arm(wait) {
    if (!regd) register();
    ents.forEach(function (el) { el._in = 0; el.classList.remove("mk-in"); io2.unobserve(el); io2.observe(el); });
    if (svc) svc.hold();
    titles.forEach(function (t) { t.hold(); });
    qT = performance.now() + (wait || 0);
    H.classList.add(MO); H.classList.remove("mk-pre");
  }
  function disarm() { H.classList.remove(MO, "mk-pre", "mk-out"); if (io2) ents.forEach(function (el) { io2.unobserve(el); el._in = 1; el.classList.add("mk-in"); }); if (svc) svc.free(); titles.forEach(function (t) { t.free(); }); }
  function enter(es) {
    if (!on) return;
    var now = performance.now(), list = [], tot = 0, sc;
    es.forEach(function (e) { var el = e.target; if (!e.isIntersecting || el._in) return; el._in = 1; if (io2) io2.unobserve(el); list.push([el, e.boundingClientRect]); });
    if (!list.length) return;
    list.sort(function (a, b) { return (Math.round(a[1].top / 28) - Math.round(b[1].top / 28)) || (a[1].left - b[1].left); });
    if (qT < now) qT = now;
    /* never more than 1.6 s of backlog: a crowd arrives closer together, still in order */
    list.forEach(function (a) { tot += GAP[a[0]._mk]; }); sc = Math.min(1, 1600 / (tot + Math.max(0, qT - now)));
    /* whatever is on screen begins within a quarter of a second, however much went by before it */
    if (qT > now + 150) qT = now + 150;
    list.forEach(function (a) { var el = a[0], ty = el._mk; try { go(el, ty, Math.round((qT - now) / STEP) * STEP, now); } catch (e) { el.classList.add("mk-in"); } qT += GAP[ty] * sc; });
  }
  /* when the page comes to rest, nothing on screen may still be waiting (a fling, a jump, the end of the page) */
  var wd = 0;
  function sweep() {
    if (!on || !io2 || !H.classList.contains(MO)) return;
    var es = [], vh = W.innerHeight; ents.forEach(function (el) { if (el._in) return; var r = el.getBoundingClientRect(); if (r.height && r.top < vh - 2 && r.bottom > 2) es.push({ target: el, isIntersecting: true, boundingClientRect: r }); });
    if (es.length) enter(es);
  }
  W.addEventListener("scroll", function () { if (!on) return; clearTimeout(wd); wd = setTimeout(sweep, 120); }, { passive: true });
  /* the words of a heading, each in its own span (the site's own split is used where there is one) */
  function words(h) {
    var ws = h.querySelectorAll(".si-w, .mk-wd");
    if (!ws.length) {
      var tw = D.createTreeWalker(h, 4, null), ns = [], n; while ((n = tw.nextNode())) if (/\S/.test(n.nodeValue)) ns.push(n);
      ns.forEach(function (n) { var f = D.createDocumentFragment(); n.nodeValue.split(/(\s+)/).forEach(function (t) { if (!t) return; if (/^\s+$/.test(t)) { f.appendChild(D.createTextNode(t)); return; } var sp = D.createElement("span"); sp.className = "mk-wd"; sp.textContent = t; f.appendChild(sp); }); n.parentNode.replaceChild(f, n); });
      ws = h.querySelectorAll(".mk-wd");
    }
    [].forEach.call(ws, function (w, k) { w.style.setProperty("--mi", k); });
    h.style.setProperty("--mw", Math.round(Math.min(90, 1100 / Math.max(1, ws.length))) + "ms");
    return ws;
  }
  /* the letters of those words, sampled onto the lattice: [i, j, tone, order 0..1] per cell */
  function letters(ws) {
    var rs = [], x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, r = D.createRange();
    [].forEach.call(ws, function (w) { r.selectNodeContents(w); var b = r.getClientRects()[0]; if (!b || b.width < 1) return; rs.push([w, b]); x0 = Math.min(x0, b.left); y0 = Math.min(y0, b.top); x1 = Math.max(x1, b.right); y1 = Math.max(y1, b.bottom); });
    if (!rs.length) return null;
    var i0 = gi(x0), j0 = gj(y0), cols = gi(x1) - i0 + 1, rows = gj(y1) - j0 + 1, k = 3, sc = dpr * k / P, ox = i0 * P / dpr - W.scrollX, oy = j0 * P / dpr - W.scrollY;
    if (cols < 2 || rows < 1 || cols * rows > 60000) return null;
    var c = D.createElement("canvas"); c.width = cols * k; c.height = rows * k;
    var x = c.getContext("2d", { willReadFrequently: true }), out = []; x.fillStyle = "#fff"; x.textBaseline = "alphabetic";
    rs.forEach(function (a) {
      var cs = getComputedStyle(a[0]), fs = parseFloat(cs.fontSize) * sc, t = a[0].textContent, b = a[1]; if (cs.textTransform === "uppercase") t = t.toUpperCase();
      x.font = cs.fontStyle + " " + cs.fontWeight + " " + fs + "px " + cs.fontFamily;
      if ("letterSpacing" in x) x.letterSpacing = ((parseFloat(cs.letterSpacing) || 0) * sc) + "px";
      var m = x.measureText(t), as = m.fontBoundingBoxAscent || fs * 0.8, de = m.fontBoundingBoxDescent || fs * 0.2;
      x.fillText(t, (b.left - ox) * sc, (b.top - oy) * sc + b.height * sc * as / (as + de));
    });
    var d = x.getImageData(0, 0, c.width, c.height).data, i, j, u, v, sum;
    for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) {
      sum = 0; for (v = 0; v < k; v++) for (u = 0; u < k; u++) sum += d[((j * k + v) * c.width + i * k + u) * 4 + 3];
      sum /= k * k * 255; if (sum < 0.16) continue;
      out.push(i0 + i, j0 + j, Math.min(1, 0.25 + sum * 1.2), 0.78 * i / cols + 0.22 * hash(i, j, 6));
    }
    return out;
  }
  function go(el, ty, d, now) {
    var r, er, tr, n, c, ti, tj, k, lit = function () { if (el._mk && !el.classList.contains("mk-in")) el.classList.add("mk-in"); };
    el.style.setProperty("--d", d + "ms");
    setTimeout(lit, d + 1600);
    if (ty === "h") {
      /* a title made of points: they come in on the wind, its galaxy (a street's) starts with it */
      if (el._mkT && el._mkT.ok()) { el._mkT.play(d); if (el.classList.contains("ss-name")) { r = el.closest(".dom-street"); if (r && r._mkFig) r._mkFig.play(d); } setTimeout(lit, d); return; }
      var ws = words(el), cells = fx ? letters(ws) : null;
      /* a street's name: dim at once, then its words light one by one (as the headline does); its galaxy starts with it */
      if (el.classList.contains("ss-name")) { r = el.closest(".dom-street"); if (r && r._mkFig) r._mkFig.play(d); setTimeout(lit, d); return; }
      if (!cells || !cells.length) { lit(); return; }
      fx.text(cells, now + d, 420, lit);
      return;
    }
    if (ty === "m") {
      /* typed on: a clip that advances one character at a time */
      er = el.getBoundingClientRect(); r = D.createRange(); r.selectNodeContents(el); tr = r.getBoundingClientRect();
      n = Math.max(3, Math.min(22, (el.textContent || "").replace(/\s+/g, " ").trim().length));
      el.style.setProperty("--tw", Math.ceil(el.matches(".btn, .lang-sw, .sh-more, .czp-go") || !tr.width ? er.width + 4 : Math.min(er.width, tr.right - er.left) + 6) + "px");
      el.style.setProperty("--n", n); lit(); return;
    }
    if (ty === "c") {
      er = el.getBoundingClientRect(); c = svc && el.classList.contains("sv5-head") ? svc.land(el.closest(".sv5-card"), now + d + 300) : null;
      ti = c ? c.i : gi(er.left); tj = c ? c.j : gj(er.top);
      /* the plate resolves from points that sit on the page's lattice */
      el.style.setProperty("--mx", (-(((er.left + W.scrollX) % 6) + 6) % 6) + "px"); el.style.setProperty("--my", (-(((er.top + W.scrollY) % 6) + 6) % 6) + "px");
      if (fx && fx.count() < 40 && er.bottom > -40 && er.top < W.innerHeight + 40) {
        /* every meteor of the page falls on the same wind */
        k = 3 + Math.round(2 * hash(ti, tj, 3));
        if (c) fx.meteor(ti + WX * k, tj + WY * k, ti, tj, now + d, 300); else fx.meteor(ti + WX * k, tj + WY * k, ti, tj, now + d, 300, COL.acc);
      }
      el.style.setProperty("--d", (d + 300) + "ms"); lit(); return;
    }
    lit();
  }

  /* a tap leaves a flare where it landed */
  D.addEventListener("pointerdown", function (e) {
    if (!on || mq.matches || !fx || !e.isPrimary || !e.target.closest) return;
    if (e.target.closest(".mk-star") || !e.target.closest("a, button, summary, label, input, select, textarea, [role=button]")) return;
    fx.flare(gi(e.clientX), gj(e.clientY), performance.now(), COL.acc, 5);
  }, { passive: true });

  /* r466 · back from a project. The world is kept for the whole visit in this tab (sessionStorage, read by the head
     switch too), so the logo, the menu, a close or the back button all land in it. Where the visitor was is kept
     as the card they opened and its place on the screen: the page is laid out again under the mod, so the card,
     not the pixel, is what is found again. */
  var RET = "cz-mod-ret";
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {} return null; }
  (function () { var m = /[?&]mod=([a-z]+)/.exec(location.search); if (m) ss(KEY, m[1]); })();
  function remember(a) {
    var r = a.getBoundingClientRect(), h = a.getAttribute("href") || "";
    if (!h || h.charAt(0) === "#") return;
    ss(RET, JSON.stringify({ p: location.pathname, h: h, top: Math.round(r.top), y: Math.round(W.scrollY), t: Date.now() }));
  }
  function back() {
    var s = ss(RET), r, to, el, nav;
    if (!s) return;
    try { r = JSON.parse(s); } catch (e) { ss(RET, null); return; }
    ss(RET, null);
    /* a close on the project's page goes to #work: coming back from that project, the card wins over the anchor */
    if (!r || r.p !== location.pathname || Date.now() - r.t > 36e5) return;
    try { to = new URL(r.h, location.href).pathname; } catch (e) { return; }
    nav = W.performance && performance.getEntriesByType ? (performance.getEntriesByType("navigation")[0] || {}).type : "";
    /* only on the way back from that project: the back button, or a link on its page (the logo, the menu, a close) */
    if (nav !== "back_forward" && !(D.referrer && D.referrer.indexOf(location.origin + to) === 0)) return;
    try { history.scrollRestoration = "manual"; } catch (e) {}
    el = [].filter.call(D.querySelectorAll('main a[href="' + r.h.replace(/"/g, "") + '"]'), function (a) { return a.getBoundingClientRect().height > 0; })[0];
    if (!el) { W.scrollTo(0, r.y); return; }
    W.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + W.scrollY - r.top));
    hold(el, r.top);
  }
  /* leaving the page (a project opens, the language changes): the heart un-builds, the page steps out as points,
     then we go. A visitor who came in by ?mod=sky keeps the world across the site's own links. */
  function modPath(u) { return /^\/(ro\/)?$/.test(u.pathname); }
  function stored() { try { return localStorage.getItem(KEY) === mod; } catch (e) { return false; } }
  D.addEventListener("click", function (e) {
    if (!on || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !e.target.closest) return;
    var a = e.target.closest("a[href]"), u, t, wait;
    if (!a || a.target && a.target !== "_self" || a.hasAttribute("download")) return;
    try { u = new URL(a.href, location.href); } catch (er) { return; }
    if (u.origin !== location.origin || !/^https?:$/.test(u.protocol)) return;
    if (u.pathname === location.pathname && u.search === location.search) return; /* a jump on the same page */
    if (modPath(u) && !stored() && !/[?&]mod=/.test(u.search)) {
      u.searchParams.set("mod", mod);
      if (u.pathname === location.pathname) {
        /* the same page, reached by its bare address: stay, and go to the place */
        e.preventDefault();
        t = u.hash.length > 1 ? D.getElementById(decodeURIComponent(u.hash.slice(1))) : null;
        try { history.replaceState(null, "", u.pathname + u.search + u.hash); } catch (er) {}
        if (t) t.scrollIntoView(); else W.scrollTo(0, 0);
        return;
      }
    }
    if (!modPath(u)) remember(a);
    if (mq.matches) { if (u.href !== a.href) { e.preventDefault(); location.href = u.href; } return; }
    e.preventDefault();
    H.classList.add("mk-out");
    wait = hero && hero.vis ? hero.leave() : 0;
    setTimeout(function () { location.href = u.href; }, wait ? 400 : 200);
  });
  W.addEventListener("pageshow", function (e) { if (!e.persisted) return; ss(RET, null); H.classList.remove("mk-out"); if (on && hero) { hero.start(); kick(); } });

  function set(v, keep, wait) {
    var id = v === true ? (H.classList.contains(WH) ? "skywhite" : H.classList.contains(WT) ? "skywinter" : "sky") : isSky(v) ? v : "off";
    /* one sky to the other: the first is put away whole, the second built from the start */
    if (on && id !== "off" && id !== mod) set(false);
    mod = id; on = id !== "off"; H.classList.toggle(CLS, on); H.classList.toggle(WH, id === "skywhite"); H.classList.toggle(WT, id === "skywinter");
    if (keep) { try { localStorage.setItem(KEY, mod); } catch (e) {} ss(KEY, mod); }
    [].forEach.call(D.querySelectorAll("[data-mod]"), function (b) { b.setAttribute("aria-pressed", on ? "true" : "false"); });
    var tc = D.querySelector('meta[name="theme-color"]'); if (tc) { if (!tc._n) tc._n = tc.content; tc.content = on ? (id === "skywhite" ? "#fbfaf5" : id === "skywinter" ? "#16295A" : "#0d0c09") : tc._n; }
    if (on) {
      metrics(); sky(); if (!built) build(); rig(true); setTimeout(function () { if (on) rig(true); }, 1500); em(); emph(true); copy(true); hang(id === "skywinter"); snow(id === "skywinter");
      if (W.IntersectionObserver && !nearIO) nearIO = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle("mk-near", e.isIntersecting); }); }, { rootMargin: "-22% 0px -22% 0px" });
      if (nearIO) [].forEach.call(D.querySelectorAll(".bento .bcard"), function (b) { nearIO.observe(b); });
      /* the hero's canvas is measured before anything else so the route knows where it starts */
      mods.forEach(function (m) { if (m.fixed) return; if (io) { m.vis = false; var r = m.el.getBoundingClientRect(); m.vis = r.bottom > -200 && r.top < W.innerHeight + 200; io.observe(m.el); } if (m.vis) { if (m.unpark) m.unpark(); } else if (m.park) m.park(); });
      mods.forEach(function (m) { m.measure(); if (m.fixed || m.vis) m.start(); else m.armed = true; });
      if (mq.matches || !W.IntersectionObserver) { disarm(); measureAll(); } else arm(wait);
      kick();
    }
    else {
      rig(false); disarm(); copy(false); emph(false); hang(false); snow(false); unregister();
      mods.forEach(function (m) { if (io && !m.fixed) io.unobserve(m.el); m.live = false; m.armed = false; m.stop(); });
      if (nearIO) nearIO.disconnect();
      [].forEach.call(D.querySelectorAll(".mk-near"), function (b) { b.classList.remove("mk-near"); });
      [].forEach.call(D.querySelectorAll(".mk-em"), function (b) { b.classList.remove("mk-em"); });
      H.classList.remove("mk-heart", "mk-out", "mk-3d"); H.style.removeProperty("--m-sky"); H.style.removeProperty("--m-snow");
    }
  }
  /* the switch. Off: the lines retract, the page steps out as points, the normal site is cut in. On: the sky is
     cut in and everything on screen gathers. No curtain in between. The switch stays where the finger is. */
  var busy = false;
  /* the page changes height more than once while a world is cut in (the sections re-lay, the fonts land):
     the switch is held where it was until the page has settled, or until the visitor moves */
  var holdN = 0;
  function letgo() { holdN++; }
  ["wheel", "touchstart", "keydown", "pointerdown"].forEach(function (t) { W.addEventListener(t, letgo, { passive: true, capture: true }); });
  function anchor(b, y0) {
    var y1 = b.getBoundingClientRect().top;
    if (Math.abs(y1 - y0) > 0.5) { try { W.scrollTo({ top: W.scrollY + y1 - y0, left: W.scrollX, behavior: "instant" }); } catch (e) { W.scrollTo(W.scrollX, W.scrollY + y1 - y0); } }
  }
  function hold(b, y0) {
    var id = ++holdN, t0 = performance.now(), ro = null;
    function step() { if (id !== holdN) { if (ro) ro.disconnect(); return; } anchor(b, y0); if (performance.now() - t0 < 900) requestAnimationFrame(step); else if (ro) ro.disconnect(); }
    if (W.ResizeObserver) { ro = new ResizeObserver(function () { if (id === holdN) anchor(b, y0); }); ro.observe(D.body); }
    step();
  }
  function flip(b, to) {
    var r = b.getBoundingClientRect(), y0 = r.top;
    set(to, true, 0);
    if (r.width) hold(b, y0);
    H.classList.remove("mk-out");
  }
  function toggle(b, id) {
    if (busy) return;
    var to = id === undefined ? (on ? "off" : "sky") : id, r = b.getBoundingClientRect(), w;
    if (to === mod) return;
    /* in (from the normal site, or from one sky to the other): cut in and gather; out: the steps below */
    if (mq.matches || !r.width || to !== "off") { flip(b, to); return; }
    busy = true;
    H.classList.add("mk-out"); w = hero && hero.vis ? hero.leave() : 0;
    /* the lines retract and the page steps out, the stars leave; then the page is cut in under the dark, and the dark
       breaks into points, three steps, and is gone. Nothing white is shown in one piece. */
    setTimeout(function () {
      var v = D.createElement("div"), o = -(Math.round(W.scrollY) % 6), n = 0;
      v.setAttribute("aria-hidden", "true");
      v.style.cssText = "position:fixed;inset:0;z-index:2147483000;pointer-events:none;background:" + COL.field + ";contain:strict";
      D.body.appendChild(v);
      flip(b, "off");
      (function step() {
        var rad = [0, 2.7, 1.9, 1.1][n++], m;
        if (n > 4) { if (v.parentNode) v.parentNode.removeChild(v); busy = false; return; }
        if (rad) { m = "radial-gradient(circle at 3px 3px, #000 " + rad + "px, transparent " + (rad + 0.4) + "px) 0 " + o + "px / 6px 6px"; v.style.webkitMask = m; v.style.mask = m; }
        setTimeout(step, n === 1 ? 34 : B1);
      })();
    }, w ? 400 : 200);
  }
  /* r466 · MODS: the one way in, next to the city, the same place and size in every mod. It opens the list of
     worlds; the normal site is one of them. More mods are more rows here. */
  var WORLDS = [
    { id: "off", en: "The normal site", ro: "Site-ul normal", en2: "Paper and colour", ro2: "Hârtie și culoare" },
    { id: "sky", en: "Stellar dark", ro: "Stelar dark", en2: "Points of light", ro2: "Puncte de lumină" },
    { id: "skywhite", en: "Stellar light", ro: "Stelar light", en2: "Ink points on paper", ro2: "Puncte de tuș pe hârtie" },
    { id: "skywinter", en: "Stellar winter", ro: "Stelar de iarnă", en2: "Lights and snow at night", ro2: "Lumini și zăpadă, noaptea" }
  ];
  (function () {
    /* r470 (Daniel, option B): two ways in, the same list. Desktop: the header's MODS, the list floats under it.
       Phone (up to 860 px, where the menu is): a MODS row in the menu, the list opens in place under it. */
    var hb = D.querySelector(".hdr-in > .mods-btn"), mb = D.querySelector(".mnav > .mods-mb"), btns = [hb, mb].filter(Boolean);
    var ro = /^ro/i.test(H.lang || ""), pan, items = [], by = null, burger = D.querySelector(".menu-btn"), nav = D.getElementById("mnav");
    if (!btns.length) return;
    pan = D.createElement("div"); pan.className = "mods-menu"; pan.id = "mods-menu"; pan.hidden = true;
    pan.setAttribute("role", "group"); pan.setAttribute("aria-label", ro ? "Alege un mod" : "Choose a mod");
    WORLDS.forEach(function (w) {
      var b = D.createElement("button"); b.type = "button"; b.className = "mods-it"; b.setAttribute("data-w", w.id);
      b.innerHTML = "<b></b><span class=\"mono\"></span>"; b.firstChild.textContent = ro ? w.ro : w.en; b.lastChild.textContent = ro ? w.ro2 : w.en2;
      pan.appendChild(b); items.push(b);
    });
    D.body.appendChild(pan);
    btns.forEach(function (b) { b.setAttribute("aria-controls", "mods-menu"); });
    function cur() { return mod; }
    function mark() {
      items.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-w") === cur() ? "true" : "false"); });
      var c = mb && mb.querySelector(".mods-cur"), w = WORLDS.filter(function (x) { return x.id === cur(); })[0];
      if (c && w) c.textContent = ro ? w.ro : w.en;
    }
    function inNav() { return by === mb && mb; }
    function place() { if (inNav() || !by) return; var r = by.getBoundingClientRect(), vw = H.clientWidth; pan.style.top = Math.round(r.bottom + 10) + "px"; pan.style.right = Math.max(8, Math.round(vw - r.right)) + "px"; }
    function open(b) {
      by = b; mark();
      if (inNav()) { pan.style.top = pan.style.right = ""; if (mb.nextSibling !== pan) mb.parentNode.insertBefore(pan, mb.nextSibling); }
      else { if (pan.parentNode !== D.body) D.body.appendChild(pan); place(); }
      pan.hidden = false; b.setAttribute("aria-expanded", "true");
      var c = pan.querySelector('[aria-pressed="true"]') || items[0]; c.focus({ preventScroll: true });
    }
    function close(f) { if (pan.hidden) return; pan.hidden = true; btns.forEach(function (b) { b.setAttribute("aria-expanded", "false"); }); if (f && by && by.offsetParent) by.focus({ preventScroll: true }); }
    /* the phone menu closes at once (no slide) when a world is picked, so the page under it is what stays in place */
    function shut() {
      if (!nav || !nav.classList.contains("open")) return;
      var t = nav.style.transition; nav.style.transition = "none"; nav.classList.remove("open"); if (burger) burger.setAttribute("aria-expanded", "false");
      void nav.offsetHeight; nav.style.transition = t;
    }
    /* what the visitor was reading stays under the eye while the world changes */
    function here() {
      var e = D.elementFromPoint(W.innerWidth / 2, W.innerHeight / 2), m = D.querySelector("main");
      while (e && e.parentElement && e.parentElement !== m && e !== D.body) { if (e.getBoundingClientRect().height < W.innerHeight * 0.9 && e.matches("section, .dom-street, .sv5-card, .bcard, p, h2, h3, li, figure")) break; e = e.parentElement; }
      return e && e !== D.body && e !== H ? e : (m || D.body);
    }
    setTimeout(mark, 0); /* after the world of the visit is set, at the end of this script */
    btns.forEach(function (b) {
      b.hidden = false;
      b.addEventListener("click", function () { if (pan.hidden || by !== b) { close(false); open(b); } else close(true); });
    });
    pan.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest(".mods-it") : null; if (!b) return;
      var w = b.getAttribute("data-w"), fromNav = !!inNav();
      if (fromNav && w !== cur()) { close(false); shut(); if (burger) burger.focus({ preventScroll: true }); }
      else close(true);
      if (w !== cur()) toggle(here(), w);
      mark();
    });
    pan.addEventListener("keydown", function (e) {
      var k = items.indexOf(D.activeElement), d = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(true); return; }
      if (d && k >= 0) { e.preventDefault(); items[(k + d + items.length) % items.length].focus(); }
    });
    D.addEventListener("keydown", function (e) { if (e.key === "Escape" && !pan.hidden) close(true); });
    D.addEventListener("pointerdown", function (e) { if (!pan.hidden && !inNav() && !pan.contains(e.target) && !btns.some(function (b) { return b.contains(e.target); })) close(false); }, true);
    if (burger) burger.addEventListener("click", function () { close(false); });
    W.addEventListener("resize", function () { if (!inNav()) close(false); });
    W.addEventListener("scroll", function () { if (!pan.hidden) place(); }, { passive: true });
  })();
  W.__czMod = { n: 0, ms: 0, max: 0, set: set, mods: mods, toggle: toggle, state: function () { return { ents: ents.length, in: ents.filter(function (e) { return e.classList.contains("mk-in"); }).length, fx: fx ? fx.count() : 0, step: STEP, P: P }; } };
  [].forEach.call(D.querySelectorAll("[data-mod]"), function (b) { b.hidden = false; b.addEventListener("click", function () { toggle(b); }); });
  if (H.classList.contains(CLS)) { set(true); back(); } else { H.classList.remove("mk-pre"); ss(RET, null); }
})();
