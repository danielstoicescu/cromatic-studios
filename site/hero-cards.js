// hero-cards: the first fold's motion (only on / and /ro/, its own deferred file). The cards are already in place from
// the first paint (site/hero-cards.css puts each one at its home: left/top in % of the stage, depth and tilt); this
// adds offsets to them on one frame loop, nothing else. Every card is a damped spring on six axes (x, y, depth, three
// turns) plus scale, integrated at 120 Hz whatever the screen does, and its target is the sum of a few honest forces:
//   - the drift: each card wanders on its own slow Lissajous path (11 to 23 s) and turns a little, like paper in air;
//   - banking: a card leans into its own velocity (it turns on the axis it is moving across), so speed reads as weight;
//   - the pointer (mouse only; Daniel, 3 Dec: "la hover se feresc cam mult și cam repede, ar trebui să stea mai mult pe
//     loc, să poți apăsa pe ele"; tuned to Luca's C2): the card under it goes still within 6 px of where the pointer
//     came onto it (a hard cap, whatever its depth does), turns to face you, comes 50 px forward and to 1.03, and shows
//     its name once it has turned; its neighbours make up to 10 px of room, slowly; a passing cursor only nudges the
//     cards it brushes (speed from it capped at 240 px/s); a pressed card does not move a hair until the button is up;
//   - the scroll's push: scrolling throws the cards the other way for a moment, then they settle (inertia, not easing);
//   - the gather: as the title scrolls up, every card leaves the drift for its place in the ending; the springs stiffen
//     as they arrive, so they lock with one small overshoot. The ending is laid out under the end of the title: when it
//     is whole, "experiences" and the offer stand right above it and the three are centred on the screen. On a desktop
//     the ending is the heart of twenty, which beats when the last card lands (lub-dub, then once more, softer). On a
//     phone the six are dealt into a hand, fanned from a point below it, the way prints are shown across a table (Daniel,
//     3 Dec: "pe telefon inima nu arată bine doar din 6"): one big card on top, the five under it fanned out, the whole
//     hand on the screen; the beat spreads the hand a little and it closes again. ?phone=sheet shows the runner-up (the
//     six laid out as prints, two by three, each a hair off square), ?phone=deck a squared deck.
// Speed shows as misregistration: two flat plates under each card, Cromatic yellow and blue, slip out of register along
// the card's velocity and lock back as it settles (a print that moved on the press), our answer to an RGB fringe.
// No card sits on the offer or the buttons (a soft wall pushes them off), so those words stay readable.
// Off screen or in a hidden tab nothing runs; reduced motion gets only the still fold, one screen, its cards nudged
// clear of the words as the moving fold rests (no .hk-live: see fit() below).
(function () {
  var sec = document.getElementById("hk");
  if (!sec) return;
  // every card on screen asks for its picture now: the markup keeps the desktop-only ones lazy (a phone never fetches
  // them), and WebKit's lazy loader is slow to see a picture inside a 3D transform (grey cards for a second or two)
  [].forEach.call(sec.querySelectorAll(".hk-c img[loading=lazy]"), function (im) { if (im.parentNode.offsetWidth) im.loading = "eager"; });
  var W = window, phoneQ = matchMedia("(max-width: 700px)"), R2D = Math.PI / 180, vw = 0, vh = 0;
  var back = sec.querySelector(".hk-back");
  // the words the cards keep clear of (Tudor's QA, round 4: B2, M1-M3): the title's ink lines ("We're here", "for the
  // brand"; in Romanian the lead-in and "de brand"), the offer and its two buttons, as boxes in the section's own pixels.
  // At rest no card lies under them (clear(), a nudge out of the box); in flight a card that passes under them goes pale
  // as a whole (pale()), so the words always read and no card is ever cut in two.
  var WB = [];
  function words() {
    var sr = sec.getBoundingClientRect(), out = [];
    [].forEach.call(sec.querySelectorAll(".hk-a, .hk-b, .hk-o, .hk-cta > *"), function (el) {
      var r = el.getBoundingClientRect();
      if (r.width && r.height) out.push({ l: r.left - sr.left, t: r.top - sr.top, r: r.right - sr.left, b: r.bottom - sr.top });
    });
    return out;
  }
  // how far a box (centre x, y; half sizes hw, hh) must move to clear every word (with a gap), the smaller way each time
  function clear(x, y, hw, hh, B, gap) {
    var dx = 0, dy = 0;
    for (var it = 0; it < 6; it++) {
      var moved = false;
      for (var i = 0; i < B.length; i++) {
        var b = B[i], l = b.l - gap, r = b.r + gap, t0 = b.t - gap, bt = b.b + gap, cx = x + dx, cy = y + dy;
        var px = Math.min(cx + hw - l, r - (cx - hw)), py = Math.min(cy + hh - t0, bt - (cy - hh));
        if (px <= 0 || py <= 0) continue;
        if (py < px) dy += cy < (t0 + bt) / 2 ? -py : py; else dx += cx < (l + r) / 2 ? -px : px;
        moved = true;
      }
      if (!moved) break;
    }
    return [dx, dy];
  }
  // how much of a card lies under the words (they move up by sh, the scroll inside the section): the card as it is seen,
  // centre x, y, half sizes hw, hh, turned rz degrees on the screen, sampled on a grid of 8 x 6 points; in flight (fl,
  // 0 at rest and once landed, 1 on the way) its 3D turns and its speed reach up to 10 px further. Only the part on the screen counts (a card flying in from outside is judged
  // by what is seen of it). (Tudor's QA 2, N1: the box used to be 10% + 10 px bigger than the card all the way into the
  // ending, and blind to the card's turn, so cards that had landed clear of the words stayed pale)
  function under(x, y, hw, hh, rz, B, sh, fl) {
    fl = (fl || 0) * 10; hw += fl; hh += fl;
    var co = Math.cos(rz * R2D), si = Math.sin(rz * R2D), n = 0, o = 0;
    for (var j = 0; j < 6; j++) for (var i = 0; i < 8; i++) {
      var u = ((i + 0.5) / 8 * 2 - 1) * hw, v = ((j + 0.5) / 6 * 2 - 1) * hh, px = x + u * co - v * si, py = y + u * si + v * co;
      if (px < 0 || py < 0 || px > vw || py > vh) continue;
      n++;
      for (var k = 0; k < B.length; k++) { var w = B[k]; if (px > w.l - 8 && px < w.r + 8 && py > w.t - sh - 8 && py < w.b - sh + 8) { o++; break; } }
    }
    return n ? o / n : 0;
  }
  // pale or not, with hysteresis (N1: no blinking): a card goes pale once 3% of it lies under the words (two points of
  // the grid), and comes back once it has been clear of them (no point) for a quarter of a second, unless it is about to
  // pass under them again (ahead(): where the card and the words will be in a fifth, two fifths and three fifths of a
  // second at their present speeds), so passing under a title line and then the offer is one pale passage, not two
  // blinks; o keeps the state, now is in seconds
  function pale(o, ov, now, ahead) {
    if (ov >= 0.03) { o.pOn = true; o.pT = now; }
    else if (o.pOn) { if (ov >= 0.01 || (ahead && ahead() >= 0.03)) o.pT = now; else if (now - o.pT > 0.25) o.pOn = false; }
    o.pP = o.pOn && ov < 0.01; // clear, waiting to come back: the loops keep running until it has (o.pP)
    return o.pOn ? 1 : 0;
  }
  // no motion (reduced motion, or a browser without frames): the same composition at rest as the moving fold, still
  // (Tudor's QA 2, N2): each card is nudged out of the words in its own depth (--nx/--ny, read by the stylesheet), and the
  // drawn fold (site/hero-gl.js) reads the same words and the same nudge from here
  if (!sec.classList.contains("hk-live") || !window.requestAnimationFrame) {
    var fit = function () {
      vw = document.documentElement.clientWidth; vh = back.clientHeight; WB = words();
      var bcs = getComputedStyle(back), po = bcs.perspectiveOrigin.split(" "), P0 = parseFloat(bcs.perspective) || 1200, ph = phoneQ.matches;
      var px = parseFloat(po[0]), py = parseFloat(po[1]); if (!(px >= 0)) px = vw / 2; if (!(py >= 0)) py = vh * 0.46;
      [].forEach.call(sec.querySelectorAll(".hk-c"), function (el) {
        if (!el.offsetWidth) return;
        var z0 = parseFloat(getComputedStyle(el).getPropertyValue(ph ? "--mz" : "--pz")) || 0, d = P0 / Math.max(80, P0 - z0);
        var hx = el.offsetLeft + el.offsetWidth / 2, hy = el.offsetTop + el.offsetHeight / 2;
        var q = clear(px + (hx - px) * d, py + (hy - py) * d, el.offsetWidth * d / 2, el.offsetHeight * d / 2, WB, 22);
        el.style.setProperty("--nx", (q[0] / d).toFixed(1) + "px"); el.style.setProperty("--ny", (q[1] / d).toFixed(1) + "px");
      });
    };
    fit();
    var rq0 = 0;
    W.addEventListener("resize", function () { cancelAnimationFrame(rq0); rq0 = requestAnimationFrame(fit); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    sec.hk = { words: function () { return WB; }, clear: clear, under: under, pale: pale, C: function () { return []; }, at: function () { return { yF: 1, secTop: sec.getBoundingClientRect().top + W.scrollY, bcx: 0, bcy: 0, mode: "still" }; }, measure: fit, poke: function () {} };
    return;
  }
  var say = sec.querySelector(".hk-say"), key = sec.querySelector(".hk-k");
  var all = [].slice.call(sec.querySelectorAll(".hk-c")), C = [];
  var HEART = [".XX.XX.", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."];
  var PH = ((/[?&]phone=(fan|sheet|deck)\b/.exec(location.search) || [])[1]) || "fan";
  var clr = 0, ride = 0, sv = 0, P = 1200, ox = 0, oy = 0, secTop = 0, D = 1, yF = 1, phone = false, bcx = 0, bcy = 0, sayR = null;
  var t = 0, last = 0, raf = 0, vis = true, lastY = 0, beatAt = -9, beaten = false, bstep = 0, hovC = null, gh = 0;
  var pm = { x: 0, y: 0, vx: 0, vy: 0, nx: 0, ny: 0, sx: 0, sy: 0, on: false, at: 0 };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var mix = function (a, b, k) { return a + (b - a) * k; };
  var smooth = function (k) { return k * k * (3 - 2 * k); };
  // a fixed sequence, so every visit drifts the same way (the composition is authored, not dice)
  var seed = 7, rnd = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  var num = function (cs, k) { return parseFloat(cs.getPropertyValue(k)) || 0; };
  var proj = function (c) { var d = P / Math.max(80, P - c.z); return [ox + (c.hx + c.x - ox) * d, oy + (c.hy + c.y - oy) * d, d]; };

  // the endings. Each returns its places (centre, turn, order on the table, when it lands) for a card width cw, and the
  // height it takes; they are laid out from a top edge given in screen pixels
  function heart(top, cw) {
    var rows = HEART, cols = rows[0].length, nr = rows.length, gap = cw * 0.09, ch = cw * 380 / 560;
    var Wd = cols * cw + (cols - 1) * gap, out = [];
    rows.forEach(function (row, ri) { for (var ci = 0; ci < cols; ci++) if (row[ci] === "X") out.push({ x: vw / 2 - Wd / 2 + cw / 2 + ci * (cw + gap), y: top + ch / 2 + ri * (ch + gap), r: null, up: (nr - 1 - ri) / (nr - 1) }); });
    return out;
  }
  // a hand of six, fanned from a point below it: the back cards on the left, the front ones on the right (the order the
  // two stages already paint in), dealt from left to right
  function fan(top, cw) {
    var ch = cw * 380 / 560, R = cw * 1.45, A = 16, out = [], minY = 1e9, maxY = -1e9, minX = 1e9, maxX = -1e9;
    for (var i = 0; i < 6; i++) {
      var a = (-1 + i * 0.4) * A, s = Math.sin(a * R2D), co = Math.cos(a * R2D);
      var x = vw / 2 + R * s, y = R * (1 - co);
      var ey = Math.abs(cw / 2 * s) + Math.abs(ch / 2 * co), ex = Math.abs(cw / 2 * co) + Math.abs(ch / 2 * s); // half its size once turned
      minY = Math.min(minY, y - ey); maxY = Math.max(maxY, y + ey); minX = Math.min(minX, x - ex); maxX = Math.max(maxX, x + ex);
      out.push({ x: x, y: y, r: a, up: i / 5, ord: i });
    }
    out.forEach(function (o) { o.y += top - minY; });
    out.h = maxY - minY; out.w = maxX - minX; out.py = R + top - minY; // the point the hand is fanned from
    return out;
  }
  // prints laid on the table: two by three, each a hair off square (its own small tilt), laid from the top row down
  function sheet(top, cw) {
    var ch = cw * 380 / 560, gap = Math.max(10, cw * 0.07), out = [];
    for (var r = 0; r < 3; r++) for (var c2 = 0; c2 < 2; c2++) out.push({ x: vw / 2 + (c2 - 0.5) * (cw + gap), y: top + ch / 2 + r * (ch + gap), r: null, up: r / 2 });
    out.h = 3 * ch + 2 * gap;
    return out;
  }
  // a deck, squared up by hand: each card a hair off the one under it
  function deck(top, cw) {
    var ch = cw * 380 / 560, out = [], T = [-3.2, 2.1, -1.4, 2.8, -2.2, 0.6];
    for (var i = 0; i < 6; i++) out.push({ x: vw / 2 + (i - 2.5) * 3, y: top + ch / 2 + 12 + i * 3.4, r: T[i], up: i / 5, ord: i });
    out.h = ch + 30;
    return out;
  }

  function measure() {
    phone = phoneQ.matches;
    vw = document.documentElement.clientWidth; vh = back.clientHeight;
    var bcs = getComputedStyle(back);
    P = parseFloat(bcs.perspective) || 1200;
    var po = bcs.perspectiveOrigin.split(" ");
    ox = parseFloat(po[0]) || vw / 2; oy = parseFloat(po[1]) || vh * 0.46;
    secTop = sec.getBoundingClientRect().top + W.scrollY;
    D = Math.max(1, sec.offsetHeight - vh);
    var r = say.getBoundingClientRect(), st = sec.getBoundingClientRect().top;
    sayR = { l: r.left - 14, r: r.right + 14, t: r.top - st - 14, b: r.bottom - st + 14 };
    WB = words();
    var prev = C; C = [];
    all.forEach(function (el, i) {
      if (!el.offsetWidth) return; // display:none here (a desktop-only card on a phone)
      var cs = getComputedStyle(el), o = prev.filter(function (c) { return c.el === el; })[0];
      var c = o || { el: el, inn: el.querySelector(".hk-in"), plates: el.querySelectorAll(".hk-p"), x: 0, y: 0, z: 0, vx: (rnd() - 0.5) * 60, vy: (rnd() - 0.5) * 60, vz: 0, rz: 0, ry: 0, rx: 0, vrz: 0, vry: 0, vrx: 0, s: 1, vs: 0, h: 0, ht: 0, op: -1, pk: -1, zi: "",
        ph: [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28, rnd() * 6.28, rnd() * 6.28, rnd() * 6.28], w: [6.28 / (11 + rnd() * 12), 6.28 / (13 + rnd() * 10), 6.28 / (15 + rnd() * 8), 6.28 / (9 + rnd() * 8)],
        k: 24 + rnd() * 12, zt: 0.55 + rnd() * 0.25, jit: rnd(), ht0: (rnd() - 0.5) * 3.2 };
      c.front = !!el.closest(".hk-front");
      c.hx = el.offsetLeft + el.offsetWidth / 2; c.hy = el.offsetTop + el.offsetHeight / 2; // the box's own centre (the stylesheet already put it out along its depth)
      c.z0 = num(cs, phone ? "--mz" : "--pz"); c.r0 = num(cs, phone ? "--mr" : "--pr");
      c.w0 = el.offsetWidth; c.h0 = el.offsetHeight;
      if (!o) { c.z = c.z0; c.rz = c.r0; c.fd = 0; }
      // at rest it keeps clear of the words (a nudge out of the box, in its own depth)
      var d = P / Math.max(80, P - c.z0), q = clear(ox + (c.hx - ox) * d, oy + (c.hy - oy) * d, c.w0 * d / 2, c.h0 * d / 2, WB, 22);
      c.wx = q[0] / d; c.wy = q[1] / d;
      if (!o) { c.x = c.wx; c.y = c.wy; } // a fresh card starts where it rests, already clear (no nudge seen at load)
      C.push(c);
    });
    // the ending sits under the end of the title: when it is whole, "experiences" and the offer under it stand just above
    // it and the three are centred on the screen (never closer than 6% to the top, and the gather always gets at least
    // 45% of a screen of scroll); it is as big as the width and that height allow. The section is exactly as long as
    // that scroll plus a breath (2%, the springs land), then the three leave together, as one picture.
    var kTop = key.getBoundingClientRect().top - st, sBot = r.bottom - st;
    var gapH = Math.max(20, vh * (phone ? 0.03 : 0.035)), block = sBot - kTop + gapH, room = vh * 0.89 - block;
    // how far the words may still be from their place before they would reach the ending (the gap, less the margin the
    // pale test keeps round the words): until then the landed cards ride just under them (ride, Tudor's QA 2, N1)
    clr = Math.max(0, gapH - 12);
    var mode = phone ? PH : "heart", cw, H, cells;
    if (mode === "heart") {
      var unit = 5 * 380 / 560 + 4 * 0.09;
      cw = Math.max(64, Math.min(vw * 0.084, 138, room / unit)); H = cw * unit;
    } else if (mode === "fan") {
      cw = Math.min(vw * 0.52, 250); var f0 = fan(0, cw);
      if (f0.w > vw - 24) cw *= (vw - 24) / f0.w; // the whole hand on the screen
      H = fan(0, cw).h;
      if (H > room) { cw *= room / H; H = room; }
    } else if (mode === "sheet") {
      cw = Math.min((vw - 32 - 12) / 2, 260); H = sheet(0, cw).h;
      if (H > room) { cw *= room / H; H = room; }
    } else { cw = Math.min(vw * 0.66, 320); H = deck(0, cw).h; if (H > room) { cw *= room / H; H = room; } }
    var top0 = Math.max(vh * 0.06, (vh - block - H) / 2);
    yF = kTop - top0;
    if (yF < vh * 0.45) { yF = Math.min(kTop - vh * 0.06, vh * 0.45); top0 = kTop - yF; }
    yF = Math.max(yF, 1);
    var eTop = top0 + block;
    cells = mode === "heart" ? heart(eTop, cw) : mode === "fan" ? fan(eTop, cw) : mode === "sheet" ? sheet(eTop, cw) : deck(eTop, cw);
    // where the beat starts from: the heart's middle; a hand opens from its fan point
    bcx = vw / 2; bcy = mode === "fan" ? cells.py : eTop + H / 2;
    var dWant = Math.round(yF + vh * 0.02);
    if (Math.abs(dWant - D) > 2) { sec.style.setProperty("--hk-d", dWant + "px"); D = Math.max(1, sec.offsetHeight - vh); }
    // the services follow the ending at the same distance on every screen: the empty paper under a small ending (a
    // phone's) is taken back by pulling the next section up over it
    sec.style.setProperty("--hk-pull", Math.max(0, Math.round(vh - (eTop + H) - Math.max(24, vh * 0.05))) + "px");
    C.forEach(function (c) { c.cw = cw; c.cx = c.hx; c.cy = c.hy - vh; c.delay = 0.3; c.cr = c.ht0; c.ord = null; });
    if (mode === "fan" || mode === "deck") {
      // a hand and a deck have an order on the table: the back stage's cards first, each stage left to right
      var byX = function (a, b) { return a.hx - b.hx; };
      var order = C.filter(function (c) { return !c.front; }).sort(byX).concat(C.filter(function (c) { return c.front; }).sort(byX));
      order.forEach(function (c, i) { var cell = cells[i]; if (!cell) return; c.cx = cell.x; c.cy = cell.y; c.cr = cell.r; c.ord = i; c.delay = cell.up * 0.34 + c.jit * 0.04; });
    } else {
      // outer places choose first, each takes the nearest card still free: the field folds in without crossing over itself
      cells.sort(function (a, b) { return Math.hypot(b.x - bcx, b.y - bcy) - Math.hypot(a.x - bcx, a.y - bcy); });
      var free = C.slice();
      cells.forEach(function (cell) {
        if (!free.length) return;
        var bi = 0, bd = 1e9;
        free.forEach(function (c, i) { var d = Math.hypot(c.hx - cell.x, c.hy - cell.y); if (d < bd) { bd = d; bi = i; } });
        var c = free.splice(bi, 1)[0];
        c.cx = cell.x; c.cy = cell.y; c.cr = cell.r == null ? c.ht0 : cell.r; c.delay = cell.up * 0.34 + c.jit * 0.06;
      });
    }
  }

  function step(c, dt, g) {
    if (c.held) return; // pressed: not a hair of movement until the button is up
    var tt = t, gi = 1 - g, h = c.h;
    // the drift and its turns (calmer while the pointer is on a card, still under it)
    var amp = (1 - h) * (1 - gh * 0.5), ax = vw * (phone ? 0.03 : 0.018) * amp, ay = vh * 0.022 * amp;
    var ox1 = Math.sin(tt * c.w[0] + c.ph[0]) * ax, oy1 = Math.sin(tt * c.w[1] + c.ph[1]) * ay, oz1 = Math.sin(tt * c.w[2] + c.ph[2]) * 70 * amp;
    var pr = proj(c), depth = pr[2];
    // the camera following the pointer (near cards shift more): a few pixels, never under the hand
    var par = phone ? 0 : 1 - h;
    var tx = ox1 - pm.sx * 8 * depth * par, ty = oy1 - pm.sy * 5 * depth * par;
    var tz = c.z0 + oz1;
    var trz = c.r0 + Math.sin(tt * c.w[3] + c.ph[3]) * 3.5 * amp, try_ = Math.sin(tt * c.w[1] * 0.8 + c.ph[4]) * 14 * amp, trx = Math.sin(tt * c.w[0] * 0.9 + c.ph[5]) * 9 * amp;
    // its neighbours make a little room around the card under the pointer, slowly (at most 10 px within 1.4 widths)
    if (hovC && hovC !== c && g < 0.6) {
      var dxh = pr[0] - hovC.lsx, dyh = pr[1] - hovC.lsy, dh = Math.hypot(dxh, dyh), Rn = hovC.w0 * hovC.ld * 1.4;
      if (dh > 1 && dh < Rn) { var push = 10 * (1 - dh / Rn) * gh / depth; tx += dxh / dh * push; ty += dyh / dh * push; }
    }
    // the card under the pointer (or the keyboard) stays where it was found: its centre is kept on that spot of the
    // screen whatever its depth does, it comes forward and faces you (its lean eases to a little of its own)
    if (h > 0.001 && c.lsx != null) {
      tz = mix(tz, c.zl + 50, h);
      tx = mix(tx, (c.lsx - ox) * (P - c.z) / P + ox - c.hx, h);
      ty = mix(ty, (c.lsy - oy) * (P - c.z) / P + oy - c.hy, h);
      trz = mix(trz, c.r0 * 0.4, h);
    }
    var ts = mix(1 + h * 0.03, c.cw / c.w0 * (1 + h * 0.05), g);
    tx += c.wx || 0; ty += c.wy || 0; // clear of the words at rest
    // the ending
    tx = mix(tx, c.cx - c.hx, g); ty = mix(ty, c.cy - c.hy + ride, g); tz = mix(tz, h * 30, g);
    trz = mix(trz, c.cr, g); try_ *= gi; trx *= gi;
    // banking into the motion (not for the card under the pointer)
    var bank = 1 - h;
    trz += clamp(c.vx * 0.016, -12, 12) * bank; try_ += clamp(c.vx * 0.03, -24, 24) * bank; trx += clamp(-c.vy * 0.024, -20, 20) * bank;
    var k = mix(c.k, 165, g * g), z = mix(c.zt, 0.56, g);
    if (h > 0.01) { k = mix(k, 224, h * gi); z = mix(z, 1, h * gi); } // it faces you in 0.42 s, critically damped: no overshoot
    var cd = 2 * z * Math.sqrt(k), kr = k * 1.6, cr = 2 * 0.7 * Math.sqrt(kr);
    // the wall around the offer and the buttons (every card while it drifts: in front it would hide the words, behind them
    // it would take their contrast); never the card under the pointer
    if (g < 0.6 && sayR && h < 0.5) {
      var top = sayR.t - clamp(lastY, 0, D), bot = sayR.b - clamp(lastY, 0, D);
      var ps = depth * c.s, hw = c.w0 * ps / 2, hh = c.h0 * ps / 2, sx = pr[0], sy = pr[1];
      var px = Math.min(sx + hw - sayR.l, sayR.r - (sx - hw)), py = Math.min(sy + hh - top, bot - (sy - hh));
      if (px > 0 && py > 0) {
        if (py < px) ty = c.y + (sy < (top + bot) / 2 ? -py : py) / depth * 1.15;
        else tx = c.x + (sx < (sayR.l + sayR.r) / 2 ? -px : px) / depth * 1.15;
      }
    }
    var n = Math.ceil(dt * 120), h1 = dt / n;
    for (var i = 0; i < n; i++) {
      c.vx += (k * (tx - c.x) - cd * c.vx) * h1; c.x += c.vx * h1;
      c.vy += (k * (ty - c.y) - cd * c.vy) * h1; c.y += c.vy * h1;
      c.vz += (k * (tz - c.z) - cd * c.vz) * h1; c.z += c.vz * h1;
      c.vs += (k * (ts - c.s) - cd * c.vs) * h1; c.s += c.vs * h1;
      c.vrz += (kr * (trz - c.rz) - cr * c.vrz) * h1; c.rz += c.vrz * h1;
      c.vry += (kr * (try_ - c.ry) - cr * c.vry) * h1; c.ry += c.vry * h1;
      c.vrx += (kr * (trx - c.rx) - cr * c.vrx) * h1; c.rx += c.vrx * h1;
    }
    // the hard cap: a hovered card's centre stays within 4 px of where the pointer came onto it (6 px with its turn)
    if (h > 0.05 && c.lsx != null) {
      var q = proj(c), ex = q[0] - c.lsx, ey = q[1] - c.lsy, ed = Math.hypot(ex, ey);
      if (ed > 4) { var f2 = (1 - 4 / ed) / q[2]; c.x -= ex * f2; c.y -= ey * f2; c.vx *= 0.5; c.vy *= 0.5; }
    }
  }

  function draw(c, g) {
    if (c.held) return;
    c.el.style.transform = "translate3d(" + c.x.toFixed(1) + "px," + c.y.toFixed(1) + "px," + c.z.toFixed(1) + "px) rotate(" + c.rz.toFixed(2) + "deg) rotateY(" + c.ry.toFixed(2) + "deg) rotateX(" + c.rx.toFixed(2) + "deg) scale(" + c.s.toFixed(4) + ")";
    var op = Math.max(0.62, Math.min(1, 1 + c.z / (phone ? 2000 : 2600)));
    // in flight, a card under the words goes pale as a whole (over the paper)
    var pr = proj(c), hw = c.w0 * pr[2] * c.s / 2, hh = c.h0 * pr[2] * c.s / 2, fl = Math.min(1, Math.min(g, 1 - g) * 6);
    var ahead = function () { var m = 0; for (var T = 0.2; T < 0.7; T += 0.2) m = Math.max(m, under(pr[0] + c.vx * pr[2] * T, pr[1] + c.vy * pr[2] * T, hw, hh, c.rz, WB, clamp(lastY + sv * T, 0, D), fl)); return m; };
    var ft = c.h > 0.5 ? (c.pOn = false, 0) : pale(c, under(pr[0], pr[1], hw, hh, c.rz, WB, clamp(lastY, 0, D), fl), t, ahead);
    c.ft = ft; c.fd += (ft - c.fd) * (ft > c.fd ? 0.45 : 0.15);
    op = Math.min(op, 1 - 0.86 * c.fd);
    if (Math.abs(op - c.op) > 0.012) { c.op = op; c.el.style.opacity = op.toFixed(3); }
    // a hand or a deck lies in its own order once the cards are on their way there
    var zi = c.ord != null && g > 0.5 ? String(10 + c.ord) : "";
    if (zi !== c.zi) { c.zi = zi; c.el.style.zIndex = zi; }
    // misregistration: the velocity in the card's own frame, the plates slip along it (yellow trails, blue leads)
    var sp = Math.hypot(c.vx, c.vy), a = -c.rz * R2D, lx = c.vx * Math.cos(a) - c.vy * Math.sin(a), ly = c.vx * Math.sin(a) + c.vy * Math.cos(a);
    var k = clamp((sp - 70) / 520, 0, 1);
    if (k < 0.02 && c.pk < 0.02) return;
    c.pk = k;
    var f = 0.018 / Math.max(0.4, c.s), mx = clamp(lx * f, -13, 13), my = clamp(ly * f, -13, 13);
    c.plates[0].style.transform = "translate(" + (-mx).toFixed(1) + "px," + (-my).toFixed(1) + "px)";
    c.plates[1].style.transform = "translate(" + (mx * 0.7).toFixed(1) + "px," + (my * 0.7).toFixed(1) + "px)";
    c.plates[0].style.opacity = c.plates[1].style.opacity = k.toFixed(2);
  }

  function frame(now) {
    raf = 0;
    if (!vis) return;
    if (sec.classList.contains("hk-gl")) { lastY = SY - secTop; return; } // hero-gl draws and moves the cards (below)
    var y = SY - secTop, sp = clamp(y / yF, 0, 1);
    // nobody has touched the page for 2.5 s and the cards only drift: on a 60 Hz (or faster) screen every other frame is
    // enough (the drift moves a quarter of a pixel a frame); the springs integrate the time that passed either way
    fi += ((now - lastF) - fi) * 0.1; lastF = now; odd = !odd;
    if (odd && fi < 20 && sp <= 0 && now - lastIn > 2500 && !hovC && !held) { raf = requestAnimationFrame(frame); return; }
    var dt = Math.min(0.034, Math.max(0.001, (now - last) / 1000 || 0.016)); last = now; t += dt;
    var dy = y - lastY; lastY = y; sv += (dy / dt - sv) * Math.min(1, dt / 0.09); // the scroll's speed, smoothed (pale's look ahead)
    // the pointer: smoothed position (the camera) and a decaying velocity (the nudge)
    pm.sx += (pm.nx - pm.sx) * Math.min(1, dt * 3); pm.sy += (pm.ny - pm.sy) * Math.min(1, dt * 3);
    if (now - pm.at > 60) { pm.vx *= 0.8; pm.vy *= 0.8; }
    gh += ((hovC ? 1 : 0) - gh) * Math.min(1, dt * 3); // the room around a hovered card opens slowly
    // the beat, once per stage whatever the frame rate: lub, dub 220 ms later, then once more, softer, a breath after
    var beat = 0, bt = t - beatAt;
    if (beaten && bstep < 4) { var B = [[0, 1], [0.22, 0.6], [1.15, 0.55], [1.37, 0.33]][bstep]; if (bt >= B[0]) { beat = B[1]; bstep++; } }
    var formed = true, settling = false;
    // the ending is laid out for the words in their last place; while they are still lower than the gap allows (the
    // scroll has not reached the end of the gather), the cards that have landed wait just under them, and rise with
    // them: a card that has landed never sits under the words, so it never stays pale (Tudor's QA 2, N1)
    ride = Math.max(0, yF - clamp(y, 0, yF) - clr);
    for (var i = 0; i < C.length; i++) {
      var c = C[i], g = smooth(clamp((sp - c.delay) / 0.56, 0, 1));
      if (g < 0.999) formed = false;
      c.h += (c.ht - c.h) * Math.min(1, dt * 9);
      // the scroll's push (before the ending takes them)
      if (dy && g < 1 && !c.held) c.vy -= clamp(dy, -60, 60) * 9 * (1 - g) * (1 - c.h);
      // a passing cursor nudges the cards it brushes, gently; never the one it is on or reaching for
      if (pm.on && g < 0.7 && c !== hovC && !c.held) {
        var pr = proj(c), dd = Math.hypot(pr[0] - pm.x, pr[1] - pm.y), Rw = 200;
        var inside = Math.abs(pm.x - pr[0]) < c.w0 * pr[2] * c.s / 2 + 40 && Math.abs(pm.y - pr[1]) < c.h0 * pr[2] * c.s / 2 + 40;
        if (!inside && dd < Rw) {
          var f = 1 - dd / Rw; f *= f * 0.11 * (1 - g) / pr[2];
          var vxp = clamp(pm.vx, -1500, 1500), vyp = clamp(pm.vy, -1500, 1500), nvx = c.vx + vxp * f * dt * 2, nvy = c.vy + vyp * f * dt * 2;
          var s0 = Math.hypot(c.vx, c.vy), s1 = Math.hypot(nvx, nvy);
          if (s1 > 240 && s1 > s0) { var m = Math.max(240, s0) / s1; nvx *= m; nvy *= m; } // speed from the nudge capped at 240 px/s
          c.vx = nvx; c.vy = nvy; c.vrz += vxp * f * dt * 0.12;
        }
      }
      // each beat swells the ending about 4% (every card out along its own radius, a little bigger) and the springs bring it back
      if (beat && !c.held) { c.vx += (c.cx - bcx) * 1.15 * beat; c.vy += (c.cy - bcy) * 1.15 * beat; c.vs += 0.7 * beat; }
      step(c, dt, g);
      draw(c, g);
      if (c.pP || Math.abs(c.fd - c.ft) > 0.02) settling = true;
    }
    if (formed && !beaten) { beaten = true; beatAt = t; bstep = 0; sec.classList.add("hk-formed"); }
    if (sp < 0.9 && beaten) { beaten = false; sec.classList.remove("hk-formed"); }
    // the ending formed, the beat done and every card still: the loop sleeps until the next scroll or pointer
    if (formed && !settling && bstep >= 4 && t - beatAt > 2.4 && now - lastIn > 1200 && !hovC && !held) { var still = true; for (var j = 0; j < C.length && still; j++) still = Math.abs(C[j].vx) + Math.abs(C[j].vy) + Math.abs(C[j].vs) * 100 < 0.6; if (still) return; }
    raf = requestAnimationFrame(frame);
  }
  var odd = false, lastIn = 0, held = 0, fi = 16.7, lastF = 0;
  var go = function () { if (!raf && vis) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  var poke = function () { lastIn = performance.now(); go(); };

  // the scroll position comes from the scroll event (read there, where layout is clean); read inside the frame, after
  // the last frame's writes, it would force a style pass of its own every frame
  var SY = W.scrollY;
  W.addEventListener("scroll", function () { SY = W.scrollY; poke(); }, { passive: true });
  measure();
  lastY = SY - secTop;
  C.forEach(function (c) { draw(c, 0); }); // the same picture the stylesheet drew, now written by the script
  // hero-gl (round 4): while site/hero-gl.js draws the fold in WebGL (.hk-gl), this loop stands by; it keeps measuring
  // (the endings, the section's length) and hands its cards over, with their endings
  sec.hk = { words: function () { return WB; }, clear: clear, under: under, pale: pale, C: function () { return C; }, at: function () { return { yF: yF, secTop: secTop, bcx: bcx, bcy: bcy, mode: phone ? PH : "heart", clr: clr }; }, measure: measure, poke: poke };
  // the pointer (a mouse; touch has the scroll's push instead)
  sec.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    var r = back.getBoundingClientRect(), now = performance.now(), dtp = Math.max(8, now - pm.at) / 1000;
    var x = e.clientX - r.left, y = e.clientY - r.top;
    if (pm.on) { pm.vx = mix(pm.vx, clamp((x - pm.x) / dtp, -4000, 4000), 0.5); pm.vy = mix(pm.vy, clamp((y - pm.y) / dtp, -4000, 4000), 0.5); }
    pm.x = x; pm.y = y; pm.at = now; pm.on = true; pm.nx = x / vw - 0.5; pm.ny = y / vh - 0.5;
    poke();
  }, { passive: true });
  sec.addEventListener("pointerleave", function () { pm.on = false; pm.nx = pm.ny = 0; poke(); });
  // a card under the pointer or the keyboard: it stays where it is seen right now (that spot is kept), lifts a touch
  var release = function () { C.forEach(function (c) { if (c.held) { c.held = false; c.vx = c.vy = c.vz = c.vs = c.vrz = c.vry = c.vrx = 0; } }); held = 0; poke(); };
  C.forEach(function (c) {
    var on = function () { var p = proj(c); c.lsx = p[0]; c.lsy = p[1]; c.ld = p[2]; c.zl = c.z; c.ht = 1; hovC = c; poke(); };
    var off = function () { c.ht = 0; if (hovC === c) hovC = null; poke(); };
    c.el.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") on(); });
    c.el.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") off(); });
    c.el.addEventListener("focus", on); c.el.addEventListener("blur", off);
    // pressed: frozen exactly where it is until the button comes up (the click lands on what was pressed)
    c.el.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse" || e.button !== 0) return; c.held = true; held = 1; });
  });
  W.addEventListener("pointerup", release); W.addEventListener("pointercancel", release); W.addEventListener("blur", release);
  var rq = 0;
  W.addEventListener("resize", function () { cancelAnimationFrame(rq); rq = requestAnimationFrame(function () { measure(); poke(); }); });
  // the title's own face can arrive after this script (the fallback wraps the offer differently): measure again then
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); poke(); });
  if (W.IntersectionObserver) new IntersectionObserver(function (es) { vis = es[es.length - 1].isIntersecting; vids(vis); go(); }).observe(sec);
  document.addEventListener("visibilitychange", function () { vis = !document.hidden && sec.getBoundingClientRect().bottom > 0; vids(vis); go(); });
  go();

  // the films, on a desktop only (a phone keeps its stills: a 4-second loop is not worth 240 KB of someone's data plan):
  // one plays at a time (two at once halve the frame rate on a modest machine). Steam's pour, the nearest card, plays
  // after the page has loaded and gone idle (never on Save-Data or a slow link); a card with a film of its own
  // (Routine's bottle) plays it while the pointer is on it, and Steam waits. The still stays underneath as the poster;
  // the film fades in over it once it plays
  var films = {}, cur = null, base = null, slow = (function () { var cn = navigator.connection; return !!(cn && (cn.saveData || /2g|3g/.test(cn.effectiveType || ""))); })();
  function film(c) {
    if (films[c.el.dataset.i]) return films[c.el.dataset.i];
    var v = document.createElement("video");
    v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true"); v.preload = "auto"; v.src = c.el.getAttribute("data-v");
    v.addEventListener("playing", function () { v.classList.add("on"); });
    c.inn.insertBefore(v, c.inn.querySelector(".hk-n"));
    return (films[c.el.dataset.i] = v);
  }
  function play(v) {
    if (cur && cur !== v) cur.pause();
    cur = v;
    if (v && vis) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  }
  function vids(on) { if (!cur) return; if (on) play(cur); else cur.pause(); }
  if (!slow && !phone) {
    C.forEach(function (c) {
      if (!c.el.hasAttribute("data-v") || c.el.hasAttribute("data-vm")) return;
      c.el.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse" && !phone) play(film(c)); });
      c.el.addEventListener("pointerleave", function () { if (base && cur !== base) play(base); });
    });
    var later = function () { (W.requestIdleCallback || function (f) { setTimeout(f, 600); })(function () { C.forEach(function (c) { if (c.el.hasAttribute("data-vm") && !base) { base = film(c); if (!cur) play(base); } }); }, { timeout: 2500 }); };
    if (document.readyState === "complete") later(); else W.addEventListener("load", later, { once: true });
  }
})();
