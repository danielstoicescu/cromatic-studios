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
//     phone (round 7, Daniel, 18 Dec: "pe mobile ar trebui să găsim o cu totul altă soluție ... evantaiul acela nu spune
//     nimic") the six become one heart: they land as tiles, two columns of three, and the heart's own outline closes on
//     them as they land, so six pictures read as one shape (site/hero-gl.js cuts them in its canvas; the DOM fold clips
//     its two stages). ?phone=fan shows the round 6 hand, ?phone=sheet the six as prints, ?phone=deck a squared deck.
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
  // Round 6 fixes (Tudor's B1): the composition is solved once on a 1440 x 900 frame and scaled to the screen, but the
  // stage scales its places with its height and the cards with its width, so on a short laptop window (1440 x 780,
  // 1280 x 720) a far card's middle slid under a nearer one and a click on it opened its neighbour. Here the rest is
  // solved again on the screen as it is, for the DOM fold, the still fold and the drawn fold alike (hero-gl.js asks for
  // it): each card clear of the words (clear()), then no card's middle under a nearer card (M px round the nearer
  // card's box, room for the drift and the hand's parallax), every middle on the screen, and no card within EG px of the
  // eye's box. A broken pair is mended by the shortest move of either card that keeps it clear of the words and leaves
  // less broken than before (the nearer card moves at a cost, the eye never); a pair nothing can mend is left, never
  // chased. Where nothing is broken nothing moves, so the approved composition at 1440 x 900 stays as it was.
  // L: the cards as seen at rest, [{ x, y, hw, hh, a: turn in degrees, r: stacking rank (higher paints over), e: the
  // eye }]; sw, sh: the stage. Returns each card's nudge [dx, dy] in screen pixels. A nearer card and the eye are
  // judged by the box round them as turned (gw, gh), the words by the card's own box (as clear() always has).
  function rest(L, B, sw, sh) {
    var M = 16, EG = 14, n = L.length, P = [], i;
    for (i = 0; i < n; i++) {
      var o0 = L[i], q0 = clear(o0.x, o0.y, o0.hw, o0.hh, B, 22), ca = Math.abs(Math.cos((o0.a || 0) * R2D)), sa = Math.abs(Math.sin((o0.a || 0) * R2D));
      o0.gw = o0.hw * ca + o0.hh * sa; o0.gh = o0.hw * sa + o0.hh * ca;
      P.push([o0.x + q0[0], o0.y + q0[1]]);
    }
    // (a phone keeps its six as they are: their own places, B6, only clear of the words)
    if (phoneQ.matches) return P.map(function (p, k) { return [p[0] - L[k].x, p[1] - L[k].y]; });
    var eye = -1; for (i = 0; i < n; i++) if (L[i].e) eye = i;
    // the part of the stage on the screen at the top of the page (the stage starts under the header): a card's middle
    // stays on it, or no click reaches it (Tudor's sweep at 1024 x 600)
    var vis = Math.min(sh, W.innerHeight - Math.max(0, sec.getBoundingClientRect().top + W.scrollY));
    var off = function (pa) { return pa[0] < 24 || pa[0] > sw - 24 || pa[1] < 24 || pa[1] > vis - 24; }; // (24: room for the drift)
    // a's middle under b (b paints over a)
    var cov = function (a, b, pa, pb) { return L[b].r > L[a].r && Math.abs(pa[0] - pb[0]) < L[b].gw + M && Math.abs(pa[1] - pb[1]) < L[b].gh + M; };
    var eyeNear = function (a, pa) { if (eye < 0 || a === eye) return false; var e = L[eye], pe = P[eye]; return Math.max(Math.abs(pa[0] - pe[0]) - L[a].gw - e.gw, Math.abs(pa[1] - pe[1]) - L[a].gh - e.gh) < EG; };
    var bad = function (a, pa) {
      var o = L[a], q = clear(pa[0], pa[1], o.hw, o.hh, B, 20), out = pa[0] < o.hw * 0.2 - 0.5 || pa[0] > sw - o.hw * 0.2 + 0.5 || pa[1] < o.hh * 0.6 - 0.5 || pa[1] > vis - Math.max(24, o.hh * 0.6) + 0.5;
      return Math.abs(q[0]) + Math.abs(q[1]) > 0.5 || out ? 1000 : 0; // (never onto the words, never out to the frame's edge)
    };
    // everything broken at once (keys), a middle that takes no click weighing ten times the eye's gap. A move is taken
    // if the weight goes down, or stays and breaks nothing that was mended before (one pair traded for another, never
    // back), so nothing is flung about chasing one pair
    var broken = function () {
      var v = { w: 0, k: [] };
      for (var k = 0; k < n; k++) {
        if (off(P[k])) { v.w += 10; v.k.push(k + ",2"); }
        if (eyeNear(k, P[k])) { v.w += 1; v.k.push(k + ",1"); }
        for (var q = 0; q < n; q++) if (q !== k && cov(k, q, P[k], P[q])) { v.w += 10; v.k.push(k + "," + q + ",0"); }
      }
      return v;
    };
    var skip = {}, done = {}, T = broken();
    for (var it = 0; it < 40 && T.w > 0; it++) {
      // the first pair still to mend: a middle off the screen, then a middle under a nearer card, then the eye's gap
      var fix = null;
      ["2", "0", "1"].forEach(function (ty) { if (!fix) T.k.forEach(function (key) { if (!fix && !skip[key] && key.slice(-1) === ty) fix = key; }); });
      if (!fix) break;
      var f = fix.split(",").map(Number), a = f[0], ty = f[f.length - 1], b = ty === 0 ? f[1] : ty === 1 ? eye : a, C = [], pa = P[a], pb = P[b], A = L[a], Bb = L[b];
      if (ty === 2) {
        // back onto the screen, the shorter way, or all the way in
        // (and on up or down, step by step, to the first place clear of the words)
        var cx = Math.min(Math.max(pa[0], A.hw * 0.2), sw - A.hw * 0.2), cy = Math.min(Math.max(pa[1], A.hh * 0.6), vis - Math.max(24, A.hh * 0.6));
        C.push([a, [cx, pa[1]]], [a, [pa[0], cy]], [a, [cx, cy]]);
        for (var st = 1; st <= 40; st++) [0, -1, 1, -2, 2].forEach(function (sx) { C.push([a, [cx + sx * A.gw, cy + (cy < pa[1] ? -1 : 1) * st * 10]]); });
      } else if (ty === 1) {
        // out of the eye's gap, the four ways
        var gx = A.gw + Bb.gw + EG + 1, gy = A.gh + Bb.gh + EG + 1;
        C.push([a, [pb[0] - gx, pa[1]]], [a, [pb[0] + gx, pa[1]]], [a, [pa[0], pb[1] - gy]], [a, [pa[0], pb[1] + gy]]);
      } else {
        // a's middle out from under b: a moves (four ways, four corners), or b moves the other way
        var mx = Bb.gw + M + 1, my = Bb.gh + M + 1;
        C.push([a, [pb[0] - mx, pa[1]]], [a, [pb[0] + mx, pa[1]]], [a, [pa[0], pb[1] - my]], [a, [pa[0], pb[1] + my]]);
        C.push([a, [pb[0] - mx, pb[1] - my]], [a, [pb[0] + mx, pb[1] - my]], [a, [pb[0] - mx, pb[1] + my]], [a, [pb[0] + mx, pb[1] + my]]);
        if (b !== eye) C.push([b, [pa[0] + mx, pb[1]]], [b, [pa[0] - mx, pb[1]]], [b, [pb[0], pa[1] + my]], [b, [pb[0], pa[1] - my]]);
      }
      var best = null, bv = 1e9, bT = null;
      C.forEach(function (c) {
        var k = c[0], p = c[1], o = P[k], bd = bad(k, p);
        if (bd >= 1000) return;
        P[k] = p; var t2 = broken(); P[k] = o;
        if (t2.w > T.w || t2.k.indexOf(fix) >= 0 || (t2.w === T.w && t2.k.some(function (key) { return done[key]; }))) return;
        var v = Math.hypot(p[0] - o[0], p[1] - o[1]) * (k !== a ? 1.5 : 1) + bd + t2.w * 30;
        if (v < bv) { bv = v; best = c; bT = t2; }
      });
      if (!best) { skip[fix] = 1; continue; }
      P[best[0]] = best[1]; T = bT; done[fix] = 1;
    }
    return P.map(function (p, k) { return [p[0] - L[k].x, p[1] - L[k].y]; });
  }
  // how much of a card lies under the words (they move up by sh, the scroll inside the section): the card as it is seen,
  // centre x, y, half sizes hw, hh, turned rz degrees on the screen, sampled on a grid of 8 x 6 points; in flight (fl,
  // 0 at rest and once landed, 1 on the way) its 3D turns and its speed reach up to 10 px further. Only the part on the screen counts (a card flying in from outside is judged
  // by what is seen of it). (Tudor's QA 2, N1: the box used to be 10% + 10 px bigger than the card all the way into the
  // ending, and blind to the card's turn, so cards that had landed clear of the words stayed pale)
  // (round 5: a card only just coming in over the frame's edge, a sliver with no point of the 8 x 6 grid on the screen,
  // is sampled again on a grid three times finer, so a card entering under a title line goes pale from its first pixels)
  function under(x, y, hw, hh, rz, B, sh, fl) {
    fl = (fl || 0) * 10; hw += fl; hh += fl;
    var co = Math.cos(rz * R2D), si = Math.sin(rz * R2D), n = 0, o = 0;
    // nowhere near a word (its turned box against every word box): nothing to sample
    var ex = Math.abs(hw * co) + Math.abs(hh * si), ey = Math.abs(hw * si) + Math.abs(hh * co), near = false;
    for (var q = 0; q < B.length && !near; q++) { var bq = B[q]; near = x + ex > bq.l - 8 && x - ex < bq.r + 8 && y + ey > bq.t - sh - 8 && y - ey < bq.b - sh + 8; }
    if (!near) return 0;
    // (and round 5, the 4:3 cards are bigger: the grid is never coarser than 20 px, and a single point under a word is
    // enough, so no corner the size of a letter sits on a word before the card goes pale)
    var nx0 = Math.min(24, Math.max(8, Math.ceil(hw / 10))), ny0 = Math.min(18, Math.max(6, Math.ceil(hh / 10)));
    for (var g = 1; g <= 3 && n < 4; g += 2) {
      n = 0; o = 0;
      var nx = nx0 * g, ny = ny0 * g;
      for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) {
        var u = ((i + 0.5) / nx * 2 - 1) * hw, v = ((j + 0.5) / ny * 2 - 1) * hh, px = x + u * co - v * si, py = y + u * si + v * co;
        if (px < 0 || py < 0 || px > vw || py > vh) continue;
        n++;
        for (var k = 0; k < B.length; k++) { var w = B[k]; if (px > w.l - 8 && px < w.r + 8 && py > w.t - sh - 8 && py < w.b - sh + 8) { o++; break; } }
      }
      if (n === nx * ny) break; // wholly on the screen: the coarse grid was enough
    }
    return n && o ? Math.max(o / n, 0.03) : 0;
  }
  // round 5: where a held card should stand once it has grown to be read (half sizes hw, hh, around x, y), so the words
  // do not cover it: clear of them by 10 px, but never so far that the pointer (px, py; null for the keyboard) would
  // leave it (it rises off the words as it grows, under the hand; it never dodges); sh is the scroll inside the section
  // (the yellow key word counts here too: cards may rest behind it, but one being read should come out from under it)
  // (round 6 fixes: rw, rh, the card's half sizes as it rests. The pointer stays inside the card as it is now too, not
  // only once it has grown, or a small card under the yellow word slid out from under the hand on its way up and the
  // click fell on the paper: Tudor's sweep, RO 1024 x 768)
  function heldSpot(x, y, hw, hh, px, py, sh, rw, rh) {
    var kr = sec.querySelector(".hk-k").getBoundingClientRect(), sr = sec.getBoundingClientRect(), K0 = { l: kr.left - sr.left, r: kr.right - sr.left, t: kr.top - sr.top + 0.12 * kr.height, b: kr.bottom - sr.top - 0.1 * kr.height };
    var B = WB.concat([K0]).map(function (b) { return { l: b.l, r: b.r, t: b.t - sh, b: b.b - sh }; }), q = clear(x, y, hw, hh, B, 10), f = 1;
    var lw = Math.min(hw, rw || hw) - 6, lh = Math.min(hh, rh || hh) - 6;
    if (px != null) for (; f > 0; f -= 0.05) if (Math.abs(px - x - q[0] * f) < lw && Math.abs(py - y - q[1] * f) < lh) break;
    f = Math.max(0, f);
    return [q[0] * f, q[1] * f];
  }
  // pale or not, with hysteresis (N1: no blinking): a card goes pale once 3% of it lies under the words (two points of
  // the grid), and comes back once it has been clear of them (no point) for a quarter of a second, unless it is about to
  // pass under them again (ahead(): where the card and the words will be in a fifth, two fifths and three fifths of a
  // second at their present speeds), so passing under a title line and then the offer is one pale passage, not two
  // blinks; o keeps the state, now is in seconds
  // Round 7 (Daniel, 18 Dec: "mai multă mișcare când se adună"): in the gather every card crosses the offer once (the
  // words scroll up through the field while the cards fly down to the heart), and the quarter second of waiting, the
  // look three fifths of a second ahead and the slow return kept most of them washed out for half a second after they
  // were clear: about half the gather was paper. Now a card comes back once it has been clear for an eighth of a second
  // and will not pass under them again within two fifths of one (the look ahead stops at 0.4 s); it still goes pale the
  // moment any of it is under a word, so the words read exactly as before.
  function pale(o, ov, now, ahead) {
    if (ov >= 0.03) { o.pOn = true; o.pT = now; }
    else if (o.pOn) { if (ov >= 0.01 || (ahead && ahead() >= 0.03)) o.pT = now; else if (now - o.pT > 0.12) o.pOn = false; }
    o.pP = o.pOn && ov < 0.01; // clear, waiting to come back: the loops keep running until it has (o.pP)
    return o.pOn ? 1 : 0;
  }
  // round 6 (Daniel, 4 Dec: "ori facem experience să aibă transparența aia pe care ți-am arătat-o la referința"): the cards
  // are seen through the yellow word. Over the paper the word stays exactly #FED012 and solid. Where a card lies under a
  // letter, the letter shows that card as light in the yellow: its picture in greys, screened onto the yellow
  // (Y + (1 - Y) x grey), so the yellow only ever gets lighter where the card is bright: never darker, never amber or olive.
  // How: a layer over the key word only (.hk-thru: its box, a little round the letters and never over another line of
  // the title, the offer or its links, in columns where such a line cuts in; mix-blend-mode screen, black wherever
  // nothing shows through) holds copies of the cards that reach the word (their pictures in greys, on a grey that lifts
  // the yellow a little across the card) inside a stage of the fold's own size moved to match, under a mask of the
  // word's letters, white on black (multiply), so the copies show only inside the yellow letters, never on the ink plate. The mask's letters are drawn by the stylesheet
  // from an attribute (::before, content: attr(data-k)): the layer holds no text, no second h1, no offer and no links, so
  // what reads the page (screen readers, axe, Lighthouse) finds the title once and the offer on the paper (round 6 fixes,
  // Tudor's B2: the old layer covered the whole fold and copied the title). Each copy follows its card (a
  // MutationObserver on the card's style, which both engines write). The layer scrolls with the words, so the letters
  // always match, and it shows only at rest at the top: it fades as the gather begins (the cards stay while the words go).
  // Desktop only; ?type=solid keeps the solid word for comparison (?type=over, Luca's overprint, too); not with more
  // contrast or forced colours.
  function thru() {
    if (/[?&]type=(solid|over)\b/.test(location.search) || !W.MutationObserver) return;
    var lays = [], mo = null, pairs = [], ready = false, on = false, rq = 0;
    var wide = matchMedia("(min-width: 701px)"), hc = matchMedia("(prefers-contrast: more), (forced-colors: active)");
    function see() {
      var v = lays.length > 0 && ready && sec.getBoundingClientRect().top > -2;
      if (v !== on) { on = v; sec.classList.toggle("hk-see", v); }
    }
    function build() {
      if (mo) { mo.disconnect(); mo = null; }
      lays.forEach(function (l) { l.parentNode.removeChild(l); }); lays = [];
      pairs = []; see();
      if (!wide.matches || hc.matches || document.documentElement.classList.contains("m-sky")) return;
      var kEl = sec.querySelector(".hk-k"), kr = kEl && kEl.getBoundingClientRect(), m = 50;
      if (!kr || !kr.width) return;
      // the layer's box: the word's line, reaching a little past it for the letters' overhang and their hairline weight,
      // cut back where another line of the title, the offer or a link starts. Where such a line takes only part of the
      // width ("de brand" under "experiențele"), the box is cut in columns, each as tall as it may be (so the comma under
      // the ț keeps its see-through and nothing reaches over "de brand")
      var sr = sec.getBoundingClientRect(), ks = getComputedStyle(kEl), fs = parseFloat(ks.fontSize) || 100;
      var L0 = kr.left - sr.left - 0.06 * fs, R0 = kr.right - sr.left + 0.06 * fs, T0 = kr.top - sr.top - 0.15 * fs, B0 = kr.bottom - sr.top + 0.3 * fs;
      var kt = kr.top - sr.top, kb = kr.bottom - sr.top, xs = [L0, R0], cols = [];
      var cut = words().filter(function (b) { return b.r > L0 && b.l < R0 && (b.t >= kb - 0.2 * fs ? b.t < B0 : b.b <= kt + 0.2 * fs ? b.b > T0 : false); });
      cut.forEach(function (b) { if (b.l > L0 && b.l < R0) xs.push(b.l - 1); if (b.r > L0 && b.r < R0) xs.push(b.r + 1); });
      xs.sort(function (p, q) { return p - q; });
      for (var i = 0; i + 1 < xs.length; i++) {
        var l = xs[i], r = xs[i + 1], t = T0, bo = B0;
        if (r - l < 1) continue;
        cut.forEach(function (b) { if (b.r <= l || b.l >= r) return; if (b.t >= kb - 0.2 * fs) bo = Math.min(bo, b.t - 1); else if (b.b <= kt + 0.2 * fs) t = Math.max(t, b.b + 1); });
        var lc = cols[cols.length - 1];
        if (lc && Math.abs(lc[1] - l) < 0.01 && lc[2] === t && lc[3] === bo) lc[1] = r; else if (bo > t) cols.push([l, r, t, bo]);
      }
      // two columns at most (the offer and its two links under the English word would make six): the neighbours whose
      // joining gives up the least room join first
      while (cols.length > 2) {
        var bi = 0, bl = 1e12;
        for (var c = 0; c + 1 < cols.length; c++) {
          var A = cols[c], Bc = cols[c + 1], t2 = Math.max(A[2], Bc[2]), b2 = Math.min(A[3], Bc[3]);
          var loss = (A[3] - A[2] - (b2 - t2)) * (A[1] - A[0]) + (Bc[3] - Bc[2] - (b2 - t2)) * (Bc[1] - Bc[0]);
          if (loss < bl) { bl = loss; bi = c; }
        }
        var P1 = cols[bi], P2 = cols[bi + 1];
        cols.splice(bi, 2, [P1[0], P2[1], Math.max(P1[2], P2[2]), Math.min(P1[3], P2[3])]);
      }
      var cards = [].filter.call(sec.querySelectorAll(".hk-c:not(.hk-w)"), function (el) {
        var r = el.getBoundingClientRect();
        return el.querySelector("img") && r.width && !(r.right < kr.left - m || r.left > kr.right + m || r.bottom < kr.top - m || r.top > kr.bottom + m);
      });
      if (!cards.length) return;
      cols.forEach(function (cl) {
        var x0 = cl[0], y0 = cl[2], lay = document.createElement("div"), cv = document.createElement("div"), tv = document.createElement("div"), kv = document.createElement("div");
        lay.className = "hk-thru"; lay.setAttribute("aria-hidden", "true"); lay.inert = true;
        lay.style.cssText = "left:" + x0.toFixed(2) + "px;top:" + y0.toFixed(2) + "px;width:" + (cl[1] - x0).toFixed(2) + "px;height:" + (cl[3] - y0).toFixed(2) + "px";
        cv.className = "hk-thru-c"; tv.className = "hk-thru-t"; kv.className = "hk-thru-k";
        cv.style.cssText = "left:" + (-x0).toFixed(2) + "px;top:" + (-y0).toFixed(2) + "px;width:" + back.clientWidth + "px;height:" + back.clientHeight + "px";
        kv.setAttribute("data-k", kEl.textContent);
        kv.style.cssText = "left:" + (kr.left - sr.left - x0).toFixed(2) + "px;top:" + (kt - y0).toFixed(2) + "px;font-size:" + ks.fontSize + ";line-height:" + ks.lineHeight + ";letter-spacing:" + ks.letterSpacing + ";font-weight:" + ks.fontWeight + ";font-family:" + ks.fontFamily + ";font-feature-settings:" + ks.fontFeatureSettings + ";font-kerning:" + ks.fontKerning;
        tv.appendChild(kv);
        cards.forEach(function (el) {
          var rr = el.getBoundingClientRect();
          if (rr.right - sr.left < cl[0] - m || rr.left - sr.left > cl[1] + m || rr.bottom - sr.top < cl[2] - m || rr.top - sr.top > cl[3] + m) return; // (only the cards that reach this column)
          var im = el.querySelector("img"), c = document.createElement("span"), ci = document.createElement("img");
          c.className = "hk-tc" + (el.classList.contains("hk-fw") ? " hk-fw" : "");
          c.style.cssText = el.style.cssText;
          ci.alt = ""; ci.decoding = "async"; ci.src = im.currentSrc || im.src;
          c.appendChild(ci); cv.appendChild(c); pairs.push([el, c]);
        });
        if (!cv.firstChild) return;
        lay.appendChild(cv); lay.appendChild(tv); sec.appendChild(lay); lays.push(lay);
      });
      mo = new MutationObserver(function (list) {
        for (var i = 0; i < list.length; i++) for (var j = 0; j < pairs.length; j++) if (pairs[j][0] === list[i].target) pairs[j][1].style.cssText = pairs[j][0].style.cssText;
      });
      cards.forEach(function (el) { mo.observe(el, { attributes: true, attributeFilter: ["style"] }); });
      see();
    }
    var again = function () { cancelAnimationFrame(rq); rq = requestAnimationFrame(build); };
    build();
    // after the cards' entrance (the drawn fold throws them out of the light for about a second and a half; a card in
    // flight under the words is pale, its copy would not be)
    setTimeout(function () { ready = true; see(); }, sec.classList.contains("hk-live") ? 1800 : 0);
    W.addEventListener("scroll", see, { passive: true });
    W.addEventListener("resize", function () { clearTimeout(again.t); again.t = setTimeout(again, 200); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(again);
  }
  thru();
  // no motion (reduced motion, or a browser without frames): the same composition at rest as the moving fold, still
  // (Tudor's QA 2, N2): each card is nudged out of the words in its own depth (--nx/--ny, read by the stylesheet), and the
  // drawn fold (site/hero-gl.js) reads the same words and the same nudge from here
  if (!sec.classList.contains("hk-live") || !window.requestAnimationFrame) {
    var fit = function () {
      vw = document.documentElement.clientWidth; vh = back.clientHeight; WB = words();
      var bcs = getComputedStyle(back), po = bcs.perspectiveOrigin.split(" "), P0 = parseFloat(bcs.perspective) || 1200, ph = phoneQ.matches;
      var px = parseFloat(po[0]), py = parseFloat(po[1]); if (!(px >= 0)) px = vw / 2; if (!(py >= 0)) py = vh * 0.46;
      var E = [], L = [];
      [].forEach.call(sec.querySelectorAll(".hk-c"), function (el, i) {
        if (!el.offsetWidth) return;
        var z0 = parseFloat(getComputedStyle(el).getPropertyValue(ph ? "--mz" : "--pz")) || 0, d = P0 / Math.max(80, P0 - z0);
        var hx = el.offsetLeft + el.offsetWidth / 2, hy = el.offsetTop + el.offsetHeight / 2;
        E.push([el, d]); L.push({ x: px + (hx - px) * d, y: py + (hy - py) * d, hw: el.offsetWidth * d / 2, hh: el.offsetHeight * d / 2, a: parseFloat(getComputedStyle(el).getPropertyValue(ph ? "--mr" : "--pr")) || 0, r: (el.closest(".hk-front") ? 1000 : 0) + i, e: el.classList.contains("hk-e") && !ph });
      });
      rest(L, WB, vw, vh).forEach(function (q, i) { var el = E[i][0], d = E[i][1]; el.style.setProperty("--nx", (q[0] / d).toFixed(1) + "px"); el.style.setProperty("--ny", (q[1] / d).toFixed(1) + "px"); });
    };
    fit();
    var rq0 = 0;
    W.addEventListener("resize", function () { cancelAnimationFrame(rq0); rq0 = requestAnimationFrame(fit); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    sec.hk = { words: function () { return WB; }, clear: clear, rest: rest, under: under, pale: pale, heldSpot: heldSpot, C: function () { return []; }, at: function () { return { yF: 1, secTop: sec.getBoundingClientRect().top + W.scrollY, bcx: 0, bcy: 0, mode: "still" }; }, measure: fit, poke: function () {} };
    return;
  }
  var say = sec.querySelector(".hk-say"), key = sec.querySelector(".hk-k");
  var all = [].slice.call(sec.querySelectorAll(".hk-c")), C = [];
  var HEART = [".XX.XX.", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."];
  var AR = 3 / 4; // round 5 (Daniel: "proporția cardurilor poate să fie puțin mai înaltă ... mai un 4x3"): every card is 4:3, so the heart stands taller
  var PH = ((/[?&]phone=(fan|sheet|deck)\b/.exec(location.search) || [])[1]) || "one";
  var hold = { y0: 1, SL: 1, A: 0, Sh: 1, vd: 0, c: 0, L1: 0, R: 1, top: 0, bot: 0, off: -1, so: -1, gap: 45, Gm: 1, rE: 0, q0: 0, cx: 0, cy: 0, Ws: 0, mask: null };
  var bby = 0, clr = 0, ride = 0, sv = 0, P = 1200, ox = 0, oy = 0, secTop = 0, D = 1, yF = 1, phone = false, bcx = 0, bcy = 0, sayR = null;
  var t = 0, last = 0, raf = 0, vis = true, lastY = 0, beaten = false, hovC = null, ZREAD = -195, gh = 0;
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
    var rows = HEART, cols = rows[0].length, nr = rows.length, gap = cw * 0.09, ch = cw * AR;
    var Wd = cols * cw + (cols - 1) * gap, out = [];
    rows.forEach(function (row, ri) { for (var ci = 0; ci < cols; ci++) if (row[ci] === "X") out.push({ x: vw / 2 - Wd / 2 + cw / 2 + ci * (cw + gap), y: top + ch / 2 + ri * (ch + gap), r: null, up: (nr - 1 - ri) / (nr - 1) }); });
    return out;
  }
  // a hand of six, fanned from a point below it: the back cards on the left, the front ones on the right (the order the
  // two stages already paint in), dealt from left to right
  function fan(top, cw) {
    var ch = cw * AR, R = cw * 1.45, A = 16, out = [], minY = 1e9, maxY = -1e9, minX = 1e9, maxX = -1e9;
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
    var ch = cw * AR, gap = Math.max(10, cw * 0.07), out = [];
    for (var r = 0; r < 3; r++) for (var c2 = 0; c2 < 2; c2++) out.push({ x: vw / 2 + (c2 - 0.5) * (cw + gap), y: top + ch / 2 + r * (ch + gap), r: null, up: r / 2 });
    out.h = 3 * ch + 2 * gap;
    return out;
  }
  // a deck, squared up by hand: each card a hair off the one under it
  function deck(top, cw) {
    var ch = cw * AR, out = [], T = [-3.2, 2.1, -1.4, 2.8, -2.2, 0.6];
    for (var i = 0; i < 6; i++) out.push({ x: vw / 2 + (i - 2.5) * 3, y: top + ch / 2 + 12 + i * 3.4, r: T[i], up: i / 5, ord: i });
    out.h = ch + 30;
    return out;
  }
  // round 7, the phone's one heart. The outline is two circles on a square turned 45 degrees (a heart that comes from
  // two shapes, drawn the same way by the canvas's shader and by the DOM fold's clip): with the tip at the origin and y
  // up, the square's corners are (0, 0), (+-0.5, 0.5), (0, 1), the circles sit at (+-0.25, 0.75) with radius 0.3536.
  // It is 1.2071 units wide and 1.1036 tall, the notch between the lobes 0.1036 under its top.
  var HW = 1.2071, HH = 1.1036;
  // The six land as tiles under it: two columns of three rows. Round 8 (Daniel, 18 Dec: "inima din bucăți, fără linie
  // între ele"): no seam; the columns overlap by 2 px (each tile's soft edge lies on its neighbour's picture, never on
  // the paper), and a landed tile loses its corners and its rim (hero-gl.js; the DOM fold below), so the pieces meet as
  // one picture and only the heart's own outline has an edge. 4:3 tiles do not stack to a heart's height, so the rows overlap: the lobes' row starts at the
  // heart's top, the tip's row ends at its tip, the middle row sits halfway and over both. The middle row is the two
  // near cards (Steam, Pain Plaisir: the front stage, which paints over the back one), so the leads are whole in the
  // middle of the heart; the lobes and the tip are cut from the far ones. Tip first, then the middle, the lobes last.
  function one(top, cw) {
    var g = -2, Wd = 2 * cw + g, Hd = Wd * HH / HW, ch = cw * AR, out = [];
    var rows = [top + ch / 2, top + Hd / 2, top + Hd - ch / 2], up = [1, 0.45, 0];
    for (var r = 0; r < 3; r++) for (var c2 = 0; c2 < 2; c2++) out.push({ x: vw / 2 + (c2 - 0.5) * (cw + g), y: rows[r], r: 0, up: up[r], row: r, col: c2 });
    out.h = Hd; out.w = Wd; out.g = g;
    return out;
  }
  // the outline as a polygon (n points a side), y down, its top centre at (cx, top), u px a unit, inflated by k about
  // its middle (the DOM fold's clip; the canvas has its own exact distance)
  function outline(cx, top, u, k, n) {
    var pts = [], my = top + HH * u / 2, P2 = function (x, y) { pts.push([cx + x * u * k, my + (top + (HH - y) * u - my) * k]); };
    P2(0, 0);
    for (var i = 0; i <= n; i++) { var a = (-45 + 180 * i / n) * R2D; P2(0.25 + 0.35355 * Math.cos(a), 0.75 + 0.35355 * Math.sin(a)); }
    for (i = n; i >= 0; i--) { var b = (-45 + 180 * i / n) * R2D; P2(-(0.25 + 0.35355 * Math.cos(b)), 0.75 + 0.35355 * Math.sin(b)); }
    return "polygon(" + pts.map(function (p) { return p[0].toFixed(1) + "px " + p[1].toFixed(1) + "px"; }).join(",") + ")";
  }

  // ---- round 5: the hold and the heartbeat (shared with site/hero-gl.js through sec.hk) ----------------------------
  var stages = [].slice.call(sec.querySelectorAll(".hk-stage"));
  var C3 = function (u) { u = clamp(u, 0, 1); return u * u * u * u * (35 - 84 * u + 70 * u * u - 20 * u * u * u); };
  // the integral of the C2 smoothstep (6u^5 - 15u^4 + 10u^3): 0 to 1/2 over 0..1
  var I5 = function (u) { u = clamp(u, 0, 1); return u * u * u * u * (2.5 - 3 * u + u * u); };
  // how far the stages are raised at a scroll s past the gather (see measure(): the lift, the drift, the hand-over).
  // Written as the heart's speed on the screen, as a share of the page's: 0 when the gather ends, a bump that carries it
  // to the middle as the words leave, a slow drift through the middle (the scroll never goes dead), then up to the
  // page's own speed by the time the stage lets go. Speed and acceleration have no corner anywhere (C2).
  function liftAt(y) {
    var h = hold, s = y - h.y0;
    if (!(s > 0)) return 0;
    if (s < h.SL) { var u = s / h.SL; return h.SL * (h.vd * I5(u) + h.c * C3(u)); }
    s -= h.SL;
    if (s < h.A) return h.L1 + h.vd * s;
    var v = Math.min(1, (s - h.A) / Math.max(1, h.Sh));
    return h.L1 + h.vd * h.A + h.Sh * (h.vd * v + (1 - h.vd) * I5(v));
  }
  // Round 7 (Daniel, 18 Dec: "inima pe desktop să fie mai mare, poate de la început imaginile mai mari"): on a desktop the
  // heart is brought toward you as it rises. It forms under the words at the size the room there allows (as before),
  // then, while the words leave and it rises to the middle, it grows to about 1.3 times that (the most the screen takes
  // with the sound switch under it: hold.Gm), so alone in the middle it fills most of the screen. One screen-tall stage
  // cannot hold a heart that big where it forms (its canvas would cut the tip), so the rise is split: the heart is raised
  // inside the stage first (r, up to where the hand-over starts) and the stage itself only moves for the hand-over (the
  // translate, liftAt - r). The heart sees one rise, the same C2 profile as round 6; only who carries it changes.
  // The growth runs over the lift's scroll (a C2 smoothstep, from hold.q0 of it, which measure() pushes later if growing
  // earlier would bring the heart's top closer to the leaving words than the gather left it), so it ends as the heart
  // arrives in the middle.
  // frameAt(y): { G: the growth, r: the raise inside the stage }; a landed card is drawn at
  // (cx + (x - cx) G, cy + (y - cy) G - r), scaled G (site/hero-gl.js and draw() below; the links follow it).
  var S5 = function (u) { u = clamp(u, 0, 1); return u * u * u * (10 - 15 * u + 6 * u * u); };
  var FR = { G: 1, r: 0, cx: 0, cy: 0 };
  function frameAt(y) {
    var h = hold, l = liftAt(y);
    if (!(h.Gm > 1) || !(y > h.y0)) return { G: 1, r: 0, cx: h.cx, cy: h.cy };
    var r = Math.min(l, h.rE), q = (y - h.y0) / Math.max(1, h.SL);
    return { G: 1 + (h.Gm - 1) * S5((q - h.q0) / (1 - h.q0)), r: r, cx: h.cx, cy: h.cy };
  }
  // the stages carry the lift (both at once, a transform on two elements: the canvas, the links and the DOM cards move
  // together and nothing inside them restyles), on whole device pixels so the canvas stays sharp where it stops
  function lifted(force) {
    var dp = W.devicePixelRatio || 1, y = SY - secTop, l = liftAt(y), f = frameAt(y), o = Math.round((l - f.r) * dp) / dp;
    FR = f;
    if (o === hold.so && Math.round(l * dp) / dp === hold.off && !force) return;
    hold.so = o; hold.off = Math.round(l * dp) / dp;
    var tr = o ? "translate3d(0," + (-o) + "px,0)" : "";
    stages.forEach(function (el) { el.style.transform = tr; });
    sl.style.transform = hold.off ? "translate3d(0," + (-hold.off) + "px,0)" : ""; // (the sound switch rides with the heart; the beat does not move it)
  }
  // In the DOM fold the beat is the stages' own scale (the CSS property, so it composes with the lift's transform) about
  // the ending's middle: every card goes out along its own radius and grows by the same fraction. It is baked into one
  // Web Animation, thirteen beats long (three breaths), from the same pulse and started on the same clock, so the
  // compositor plays it and the main thread does nothing while it beats. The drawn fold beats inside its canvas.
  var beatAnim = null, bOrg = "";
  function domBeat(on) {
    if (on && bt0 >= 0 && stages[0].animate) {
      // (round 7: where the heart hangs now that it rises and grows inside the stage)
      var org = bcx.toFixed(1) + "px " + (FR.cy + (bby + ride - FR.cy) * FR.G - FR.r).toFixed(1) + "px";
      if (org !== bOrg) { bOrg = org; stages.forEach(function (el) { el.style.transformOrigin = org; }); }
      if (beatAnim) return;
      var dur = bOnset(13), kf = [];
      for (var i = 0, n = Math.round(dur * 60); i <= n; i++) kf.push({ scale: (1 + bAmp * pulse(i / 60)).toFixed(5) });
      bi = 0;
      beatAnim = stages.map(function (el) { var a = el.animate(kf, { duration: dur * 1000, iterations: Infinity }); a.startTime = bt0; return a; });
    } else if (!on && beatAnim) { beatAnim.forEach(function (a) { a.cancel(); }); beatAnim = null; }
  }
  // is any of the ending on the screen? (the stage sticks to the top until the section's end lets it go)
  function heartVis() {
    var y = SY - secTop, st = Math.max(-y, Math.min(0, hold.secH - y - vh)), f = frameAt(y), l = liftAt(y);
    var top = st + hold.cy - l - f.G * (hold.cy - hold.top), bot = st + hold.cy - l + f.G * (hold.bot - hold.cy);
    return bot > 0 && top < vh && !document.hidden;
  }
  // The beat: a resting heart, 68 a minute, breathing in it (the interval shortens on the in-breath and lengthens on the
  // out-breath, 3.5% over about four beats: sinus arrhythmia, the reason a real pulse never sounds like a metronome).
  // Each beat is two sounds of the valves, lub then dub 0.32 s later and weaker (0.62); the ending answers each as
  // tissue would, a damped spring kicked once (natural period 0.34 s, damping 0.5: it peaks 64 ms after the kick, falls
  // back past rest by a sixth and settles), so the swell has no corner. The swell starts at the middle and reaches the
  // edges about 90 ms later (0.22 ms a pixel), the way a contraction travels. Amplitude 4.5% of the ending's size.
  // Round 6 (Daniel, 4 Dec: "n-am reușit să fac să bată"): it beat on every engine, but where nobody looks. Swollen from
  // its middle, the middle stood still (the pointer rests there, and the card under it is held still too); 4.5% moved
  // only the far edges, about 24 px for a sixth of a second. Now it swells from its base (bby), 7%, and its middle comes
  // forward a little (hero-gl.js): the tip moves about 35 px, the middle about 15 px and grows. The contraction travels
  // a little faster (0.15 ms a pixel), so each beat lands as one thump, not a ripple.
  // Round 7 (Daniel, 18 Dec: "când bate să bată mai lite, acum se mișcă mult prea tare, cam la 40%"): 2.2% instead of 7%.
  // The heart he saw alone was 536 px tall at 1440 x 900 and its tip moved about 34 px on a lub; it is now about 700 px
  // tall there, so 2.2% moves the tip about 14 px: 40% of what it did, on the screen, where it counts. The same 2.2% on a
  // phone's heart (its tip moves about 6 px). Rhythm, lub-dub, the tissue spring and the wave are unchanged.
  var BEAT = { bpm: 68, s2: 0.32, a2: 0.62, amp: 0.022, wave: 0.00015, amp0: 0.07 };
  (function () { var m = /[?&]beat-amp=([\d.]+)/.exec(location.search); if (m && +m[1] > 0 && +m[1] < 0.2) BEAT.amp = +m[1]; })(); // (a dev shortcut, for A/B films)
  var bAmp = BEAT.amp;
  var bOn = [], bi = 0, BZ = 0.5, BW = 2 * Math.PI / 0.34, BWD = BW * Math.sqrt(1 - BZ * BZ);
  var BN = (function () { var tp = Math.atan(BWD / (BZ * BW)) / BWD; return 1 / (Math.exp(-BZ * BW * tp) * Math.sin(BWD * tp)); })();
  function bOnset(i) { while (bOn.length <= i) { var j = bOn.length; bOn.push(j ? bOn[j - 1] + 60 / BEAT.bpm * (1 + 0.035 * Math.sin(2 * Math.PI * j / 4.3)) : 0); } return bOn[i]; }
  function bImp(u) { return u <= 0 || u > 1.5 ? 0 : Math.exp(-BZ * BW * u) * Math.sin(BWD * u) * BN; }
  function pulse(s) {
    if (s < 0) return 0;
    while (bOnset(bi + 1) <= s) bi++;
    while (bi > 0 && bOn[bi] > s) bi--;
    var v = 0;
    for (var i = Math.max(0, bi - 1); i <= bi; i++) { var u = s - bOn[i]; v += bImp(u) + BEAT.a2 * bImp(u - BEAT.s2); }
    return v;
  }
  var bt0 = -1;
  function beatStart(now) { if (bt0 < 0) { bt0 = now; bi = 0; sndShow(); ringsWake(); } }
  function beatStop() { bt0 = -1; snd.stop(); domBeat(false); sndShow(); }
  // the swell (a fraction of the size) at now (ms), delay seconds later for a card further from the middle
  function beatAt(now, delay) { return bt0 < 0 ? 0 : bAmp * pulse((now - bt0) / 1000 - (delay || 0)); }
  // The sound: synthesised here, nothing downloaded. Round 5 had it behind ?beat-sound=1 only (still a dev shortcut);
  // round 6 gives the visitor a switch under the heart's tip (sndUI below). It starts only from a gesture on the page
  // (the switch's own click, or, for a visitor who turned it on before, their first press, key or tap: the browser's
  // own rule, and ours), never by itself; it plays only while the ending beats on the screen and stops when it leaves or
  // the tab is hidden. Each valve: a sine falling an octave (105 to 52 Hz for lub, 128 to 64 Hz for dub, shorter), felt
  // more than heard on a laptop; round 6 (small speakers roll off under about 150 Hz, so the round 5 voice was nearly
  // silent there): its second harmonic louder (0.62) and a short third (0.22) carry the same pitch to small speakers
  // (the ear fills in the fundamental), and the knock is a 12 ms push of noise around 230 Hz; all under a 700 Hz
  // low-pass, so nothing clicks. Scheduled on the audio clock 0.3 s ahead, from the same onsets as the swell, landing
  // on its peak.
  var SNDK = "cz-heart-sound";
  function voice(ac, out, nb, at, f0, f1, dec, amp) {
    var o = ac.createOscillator(), g = ac.createGain(), o2 = ac.createOscillator(), g2 = ac.createGain(), o3 = ac.createOscillator(), g3 = ac.createGain();
    var nz = ac.createBufferSource(), nf = ac.createBiquadFilter(), ng = ac.createGain();
    o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + dec * 2);
    o2.frequency.setValueAtTime(f0 * 2, at); o2.frequency.exponentialRampToValueAtTime(f1 * 2, at + dec * 2);
    o3.frequency.setValueAtTime(f0 * 3, at); o3.frequency.exponentialRampToValueAtTime(f1 * 3, at + dec * 2);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(amp * 0.7, at + 0.012); g.gain.setTargetAtTime(0, at + 0.02, dec);
    g2.gain.setValueAtTime(0, at); g2.gain.linearRampToValueAtTime(amp * 0.9, at + 0.01); g2.gain.setTargetAtTime(0, at + 0.016, dec * 0.75);
    g3.gain.setValueAtTime(0, at); g3.gain.linearRampToValueAtTime(amp * 0.38, at + 0.008); g3.gain.setTargetAtTime(0, at + 0.012, dec * 0.5);
    nz.buffer = nb; nf.type = "bandpass"; nf.frequency.value = 250; nf.Q.value = 0.9;
    ng.gain.setValueAtTime(0, at); ng.gain.linearRampToValueAtTime(amp * 1.1, at + 0.004); ng.gain.setTargetAtTime(0, at + 0.008, 0.012);
    o.connect(g); o2.connect(g2); o3.connect(g3); nz.connect(nf); nf.connect(ng); g.connect(out); g2.connect(out); g3.connect(out); ng.connect(out);
    var end = at + dec * 8 + 0.05; o.start(at); o2.start(at); o3.start(at); nz.start(at); o.stop(end); o2.stop(end); o3.stop(end); nz.stop(at + 0.12);
  }
  function noiseBuf(ac) {
    var n = ac.createBuffer(1, Math.round(ac.sampleRate * 0.12), ac.sampleRate), d = n.getChannelData(0), sd = 3;
    for (var i = 0; i < d.length; i++) { sd = (sd * 16807) % 2147483647; d[i] = sd / 1073741823.5 - 1; }
    return n;
  }
  function chain(ac) { var m = ac.createGain(), lp = ac.createBiquadFilter(); m.gain.value = 0.45; lp.type = "lowpass"; lp.frequency.value = 800; m.connect(lp); lp.connect(ac.destination); m.lp = lp; return m; }
  function beatPair(ac, out, nb, at) { voice(ac, out, nb, at, 105, 52, 0.05, 0.9); voice(ac, out, nb, at + BEAT.s2, 128, 64, 0.035, 0.55); }
  // n beats rendered offline (the same voice and onsets): sec.hk.beat.render(4) gives an AudioBuffer, for the ear
  function bakeBeat(n) {
    var K = W.OfflineAudioContext || W.webkitOfflineAudioContext; if (!K) return null;
    var ac = new K(1, Math.ceil(44100 * (bOnset(n) + 0.6)), 44100), nb = noiseBuf(ac), out = chain(ac);
    for (var i = 0; i < n; i++) beatPair(ac, out, nb, 0.05 + bOnset(i));
    return ac.startRendering();
  }
  var snd = (function () {
    var flag = /[?&]beat-sound=1\b/.test(location.search), want = flag, AC = null, master = null, noise = null, next = 0;
    try { if (!flag) want = W.localStorage.getItem(SNDK) === "1"; } catch (x) {}
    function arm() {
      if (!AC) {
        var K = W.AudioContext || W.webkitAudioContext; if (!K) return;
        AC = new K(); noise = noiseBuf(AC);
        AC.onstatechange = function () { sndUI(); };
      }
      if (AC.state !== "running") AC.resume();
    }
    // a visitor who turned it on before: their first gesture on the page wakes it (not a press on the switch itself:
    // the switch decides that one)
    ["pointerdown", "keydown", "touchend"].forEach(function (ev) {
      W.addEventListener(ev, function (e) {
        if (!want || (e.target && e.target.closest && e.target.closest(".hk-snd"))) return;
        try { arm(); } catch (x) {}
      }, { passive: true, capture: true });
    });
    return {
      on: function () { return !!master; }, armed: function () { return !!AC && want; },
      // what the switch shows: on only when it can actually be heard
      audible: function () { return want && !!AC && AC.state === "running"; },
      set: function (v) {
        want = v;
        try { W.localStorage.setItem(SNDK, v ? "1" : "0"); } catch (x) {}
        if (v) { try { arm(); } catch (x) {} } else { snd.stop(); if (AC && AC.state === "running") AC.suspend(); }
        sndUI();
      },
      tick: function (now, active) {
        if (!AC || !want) return;
        if (!active || bt0 < 0) { snd.stop(); return; }
        if (AC.state !== "running") { if (!document.hidden) AC.resume(); return; }
        var s = (now - bt0) / 1000;
        if (!master) { master = chain(AC); next = 0; while (bOnset(next) < s - 0.01) next++; }
        var lat = AC.outputLatency || AC.baseLatency || 0;
        while (bOnset(next) < s + 0.3) {
          var at = AC.currentTime + (bOnset(next) - s) + 0.03 - lat;
          if (at > AC.currentTime - 0.01) beatPair(AC, master, noise, Math.max(at, AC.currentTime + 0.002));
          next++;
        }
      },
      stop: function () {
        if (!master) return;
        var m = master; master = null;
        try { m.gain.setTargetAtTime(0, AC.currentTime, 0.015); setTimeout(function () { m.disconnect(); m.lp.disconnect(); }, 200); } catch (x) {}
      },
      sleep: function () { snd.stop(); if (AC && AC.state === "running") AC.suspend(); }
    };
  })();
  // Round 6: the switch (Luca's round 5 proposal, Daniel had no way to turn the sound on). One plain underlined line of
  // text under the heart's tip, set like "or drive in the Cromatic City": no pill, no icon, no box. It shows only while
  // the heart is on the screen and alone with it (it fades before the services come up over it), is a real button
  // (in the tab order only while shown), and remembers the choice (localStorage). Never with reduced motion: there is no
  // heart there (this script does not run that far). Its label is what a press does, "Hear it beat" / "Quiet" (RO
  // "Ascultă cum bate" / "Liniște"), with no aria-pressed (round 6 fixes, Tudor's S1: a changing label with a pressed
  // state read "Quiet, pressed"; an action label alone reads as it looks).
  var sl = document.createElement("div"), sb = document.createElement("button"), RO = /^ro\b/.test(document.documentElement.lang || "");
  sl.className = "hk-sl"; sb.type = "button"; sb.className = "hk-snd"; sb.tabIndex = -1;
  sl.appendChild(sb); sec.appendChild(sl);
  var sbOn = null, sbShown = false;
  function sndUI() {
    var v = snd.audible();
    if (v === sbOn) return;
    sbOn = v;
    sb.textContent = v ? (RO ? "Liniște" : "Quiet") : (RO ? "Ascultă cum bate" : "Hear it beat");
  }
  sb.addEventListener("click", function () { snd.set(!sbOn); poke(); });
  // shown while the ending beats on the screen alone: the words gone, its tip and the switch clear of the bottom edge and
  // of the services coming up under it
  function sndShow() {
    var y = SY - secTop, st = Math.max(-y, Math.min(0, hold.secH - y - vh)), tipB = st + hold.sb + 44 - hold.off;
    var svT = hold.secH - hold.pull - y; // where the services' top is on the screen
    var v = bt0 >= 0 && !document.hidden && heartVis() && tipB < vh - 4 && svT > tipB + 12 && y > hold.y0 + hold.Ws - 12; // (once the words, the offer and its links have left: one underlined line at a time; round 7: and the heart has grown)
    if (v === sbShown) return;
    sbShown = v; sb.classList.toggle("on", v); sb.tabIndex = v ? 0 : -1;
    if (!v && document.activeElement === sb) sb.blur();
  }
  function beatTick(now) { snd.tick(now, bt0 >= 0 && vis && heartVis()); }

  // ---- round 8: the phone's heart radiates ------------------------------------------------------------------------
  // Daniel, 18 Dec: "să radieze cu outline-uri galbene, care ies din ecran, când bate, pe mobile". Each valve sends one
  // wave out of the heart: the lub a strong one, the dub (0.32 s later) a lighter one, so the rings leave in pairs, as
  // the sound does. A ring is the heart's own outline, born on it at the swell's peak (64 ms after the valve) and carried
  // out about the heart's middle by a push that air slows (quadratic drag: dv/dt = -c v^2, so its size grows as
  // ln(1 + c v0 t) / c: fast off the heart, easing out, never stopping, out of the screen in about a second). It keeps
  // the ink it was born with spread along a longer line, so its stroke thins as 1/size, and it fades as the push dies
  // (e^-t/0.62 s). Cromatic yellow, a flat stroke, no glow. It lives on its own canvas, sticky like the stages, between
  // the back stage and the words: the type, the offer, the switch and the services all paint over it, and the heart is
  // cut out of it (the heart covers its own rings). Phone and "one" only; the desktop heart does not radiate; reduced
  // motion never gets here (no heart, no rings).
  var RING = { v0: 5.2, c: 0.5, w: 5, a: 0.92, tau: 0.62, born: 0.064, life: 1.6 };
  var RG = null, RU = [];
  if (PH === "one") {
    (function () {
      var rl = document.createElement("div"), rc = document.createElement("canvas");
      rl.className = "hk-rl"; rl.setAttribute("aria-hidden", "true"); rc.className = "hk-rc"; rl.appendChild(rc);
      back.parentNode.insertBefore(rl, back.nextSibling);
      RG = { c: rc, x: null, cw: 0, ch: 0, dp: 1, raf: 0, dirty: false };
      // the outline in units (tip at the origin, y up), 24 points a lobe: the same shape as outline()
      RU.push([0, 0]);
      for (var i = 0; i <= 24; i++) { var a = (-45 + 180 * i / 24) * R2D; RU.push([0.25 + 0.35355 * Math.cos(a), 0.75 + 0.35355 * Math.sin(a)]); }
      for (i = 24; i >= 0; i--) { var b = (-45 + 180 * i / 24) * R2D; RU.push([-(0.25 + 0.35355 * Math.cos(b)), 0.75 + 0.35355 * Math.sin(b)]); }
    })();
  }
  // the heart's outline as a distance (units, tip at the origin, y up; < 0 inside), as hero-gl.js draws it
  function hDist(x, y) {
    x = Math.abs(x);
    if (y + x > 1) return Math.hypot(x - 0.25, y - 0.75) - 0.35355;
    var t = Math.max(x + y, 0) / 2;
    return Math.sqrt(Math.min(x * x + (y - 1) * (y - 1), (x - t) * (x - t) + (y - t) * (y - t))) * (x > y ? 1 : -1);
  }
  // the outline on the canvas: its unit point (px, py) goes to (ox + px k, oy - py k)
  function hPath(x, ox, oy, k) { for (var i = 0; i < RU.length; i++) { var p = RU[i]; if (i) x.lineTo(ox + p[0] * k, oy - p[1] * k); else x.moveTo(ox + p[0] * k, oy - p[1] * k); } x.closePath(); }
  function ringsWake() { if (RG && !RG.raf && bt0 >= 0) RG.raf = requestAnimationFrame(ringsLoop); }
  function ringsLoop(now) { RG.raf = 0; if (ringsDraw(now)) RG.raf = requestAnimationFrame(ringsLoop); }
  function ringsDraw(now) {
    var R = RG, M = hold.mask, x = R.x;
    if (!(phone && M && bt0 >= 0 && !document.hidden && heartVis())) {
      if (R.dirty) { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, R.c.width, R.c.height); R.dirty = false; }
      return false;
    }
    var dp = Math.min(2, W.devicePixelRatio || 1), cw = Math.round(vw * dp), ch = Math.round(vh * dp);
    if (!x || cw !== R.cw || ch !== R.ch) { R.c.width = R.cw = cw; R.c.height = R.ch = ch; R.x = x = R.c.getContext("2d"); R.dp = dp; }
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cw, ch); R.dirty = true;
    x.setTransform(dp, 0, 0, dp, 0, 0);
    // where the heart is on this layer (the stages' place, less their lift), and its swell now, from the notch
    var y = SY - secTop, rd = Math.max(0, yF - clamp(y, 0, yF) - clr), u = M.u, top = M.top + rd - hold.so;
    var cx = M.cx, cy = top + HH * u / 2, ny = top + (HH - 1) * u, b = beatAt(now, 0), tipY = ny + (top + HH * u - ny) * (1 + b);
    // the heart covers its own rings (all but its outline cut out, the even-odd way), and they stop at the services'
    // top edge as those come up, so the next section reads on clean paper
    var st0 = Math.max(-y, Math.min(0, hold.secH - y - vh)), svB = Math.min(vh, hold.secH - hold.pull - y - st0);
    x.save(); x.beginPath(); x.rect(0, 0, vw, Math.max(0, svB)); hPath(x, cx, tipY, u * (1 + b)); x.clip("evenodd");
    x.strokeStyle = "#FED012"; x.lineJoin = "round";
    var s = (now - bt0) / 1000; pulse(s);
    for (var i = bi + 1; i >= Math.max(0, bi - 3); i--) for (var v = 0; v < 2; v++) {
      var st = v ? BEAT.a2 : 1, t = s - bOnset(i) - (v ? BEAT.s2 : 0) - RING.born;
      if (t < 0 || t > RING.life) continue;
      var v0 = RING.v0 * (0.8 + 0.2 * st), k = 1 + bAmp * st + Math.log(1 + RING.c * v0 * t) / RING.c;
      // gone once all four corners of the screen are inside it
      var ku = u * k, oy = cy + HH * ku / 2, out = true;
      for (var q = 0; q < 4 && out; q++) out = hDist(((q & 1) * vw - cx) / ku, (oy - (q >> 1) * vh) / ku) * ku < -RING.w;
      if (out) continue;
      var al = RING.a * Math.sqrt(st) * Math.exp(-t / RING.tau) * Math.min(1, t / 0.05);
      if (al < 0.01) continue;
      x.globalAlpha = al; x.lineWidth = RING.w * st / k;
      x.beginPath(); hPath(x, cx, oy, ku); x.stroke();
    }
    x.restore();
    return true;
  }

  function measure() {
    phone = phoneQ.matches;
    vw = document.documentElement.clientWidth; vh = back.clientHeight;
    var bcs = getComputedStyle(back);
    P = parseFloat(bcs.perspective) || 1200; ZREAD = P * (1 - 1 / 0.86);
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
      c.dom = i; c.fresh = !o;
      C.push(c);
    });
    // at rest each card keeps clear of the words and of its neighbours' middles (rest(): a nudge in its own depth); the
    // waiting cards (outside the frame) only clear the words
    var RL = [], RC = [];
    C.forEach(function (c) {
      var d = P / Math.max(80, P - c.z0), x = ox + (c.hx - ox) * d, y = oy + (c.hy - oy) * d;
      c.wx = 0; c.wy = 0;
      if (c.el.classList.contains("hk-w")) { var q = clear(x, y, c.w0 * d / 2, c.h0 * d / 2, WB, 22); c.wx = q[0] / d; c.wy = q[1] / d; }
      else { RL.push({ x: x, y: y, hw: c.w0 * d / 2, hh: c.h0 * d / 2, a: c.r0, r: (c.front ? 1000 : 0) + c.dom, e: !phone && c.el.classList.contains("hk-e") }); RC.push([c, d]); }
    });
    rest(RL, WB, vw, vh).forEach(function (q, i) { var c = RC[i][0], d = RC[i][1]; c.wx = q[0] / d; c.wy = q[1] / d; });
    C.forEach(function (c) { if (c.fresh) { c.x = c.wx; c.y = c.wy; c.fresh = false; } }); // a fresh card starts where it rests, already clear (no nudge seen at load)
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
      var unit = 5 * AR + 4 * 0.09;
      // round 5 (Daniel, 4 Dec: "inima cu 15-20% mai mare"): 18% over the room under the words; the lift brings it to
      // the middle alone, so it may reach past that room while it forms (never more than 92% of the screen's height)
      cw = Math.max(64, Math.min(vw * 0.084 * 1.18, 163, room / unit * 1.18, vh * 0.92 / unit)); H = cw * unit;
    } else if (mode === "one") {
      // round 7: as wide as the screen allows with room for its beat (20 px a side), as tall as the room under the words
      cw = Math.min((vw - 40 - 3) / 2, 240); H = one(0, cw).h;
      if (H > room) { cw *= room / H; H = room; }
    } else if (mode === "fan") {
      cw = Math.min(vw * 0.52, 250); var f0 = fan(0, cw);
      if (f0.w > vw - 44) cw *= (vw - 44) / f0.w; // the whole hand on the screen (round 6: 22 px a side, so the lub stays inside it too)
      H = fan(0, cw).h;
      if (H > room) { cw *= room / H; H = room; }
    } else if (mode === "sheet") {
      cw = Math.min((vw - 32 - 12) / 2, 260); H = sheet(0, cw).h;
      if (H > room) { cw *= room / H; H = room; }
    } else { cw = Math.min(vw * 0.66, 320); H = deck(0, cw).h; if (H > room) { cw *= room / H; H = room; } }
    var top0 = Math.max(vh * 0.06, (vh - block - H) / 2);
    // (the bigger heart, 4 Dec: the stage is one screen tall and the canvas lives in it, so the whole heart must form
    // inside it; it forms a little later instead, the yellow word already leaving at the top)
    if (mode === "heart") top0 = Math.min(top0, vh * 0.97 - block - H);
    yF = kTop - top0;
    if (yF < vh * 0.45) { yF = Math.min(kTop - vh * 0.06, vh * 0.45); top0 = kTop - yF; }
    yF = Math.max(yF, 1);
    var eTop = top0 + block;
    if (mode === "heart" && eTop + H > vh * 0.97) { cw = Math.max(64, (vh * 0.97 - eTop) / unit); H = cw * unit; } // (and where the gather must stay long, it gives back size instead)
    cells = mode === "heart" ? heart(eTop, cw) : mode === "one" ? one(eTop, cw) : mode === "fan" ? fan(eTop, cw) : mode === "sheet" ? sheet(eTop, cw) : deck(eTop, cw);
    // where the beat swells from: the ending's own middle (round 5: a hand too, so it pulses in place instead of hopping
    // away from its fan point)
    bcx = vw / 2; bcy = eTop + H / 2;
    // round 6: and where it is hung from. The heart swells from its base (the notch between the two lobes, where a real
    // heart is held by its vessels), so its tip and its middle move on every beat, not only its edges: swollen from
    // its own middle, the middle (where you look, and where the pointer rests) never moved at all. A hand still swells
    // from its own middle (it would hop otherwise). Round 7: the phone's one heart hangs from its notch too.
    bby = mode === "heart" ? eTop + H * 0.1 : mode === "one" ? eTop + H * (HH - 1) / HH : bcy;
    bAmp = BEAT.amp;
    // round 7: the phone's heart outline, for the canvas's cut and the DOM fold's clip (its top centre, px a unit)
    hold.mask = mode === "one" ? { cx: vw / 2, top: eTop, u: cells.w / HW, h: H } : null;
    // round 7: how much the desktop heart grows as it rises (see frameAt): 1.8 times at most (the Romanian title is taller
    // and leaves a smaller heart under it, so it grows more and arrives as big as the English one), to 80% of the screen's height, 90%
    // of its width, and with room under its tip for the sound switch (its gap, 44 px, and the drift's 20 px)
    var Gm = 1;
    if (mode === "heart") Gm = Math.max(1, Math.min(1.8, vw * 0.9 / (cw * (7 + 6 * 0.09)), vh * 0.8 / H, (vh / 2 - 70) / (0.54 * H)));
    // round 5 (Daniel: "după ce se strâng în inimă, inima să rămână singură pe mijlocul ecranului la scroll și să rămână
    // bătând"): the hold. Once the gather is done the section goes on a little; the stages stay where they stick while
    // the words scroll away, the ending rises to the middle of the screen as they go, stays there alone, then eases into
    // the page's own speed, so when the stage lets go it leaves at exactly the scroll's speed (no jolt).
    // Round 6 (Daniel, 4 Dec: "parcă își are un scroll în plus ... economisi ca număr de scroll-uri, tot să o ai în
    // mijloc"): the hold is cut to what reads. Before, it ran 1.2 screens (1.05 on a phone) after the gather: the heart
    // stood still for a third of it with nothing else moving, a scroll that did nothing. Now:
    // - the lift starts the moment the gather ends and lasts exactly as long as the words take to leave the top (SL), so
    //   the heart arrives in the middle as it becomes alone (never closer to the words than they were: the words leave
    //   at the page's speed, the heart rises at about half of it);
    // - alone, it drifts up through the middle at 18% of the page's speed (vd), so every notch still moves something;
    //   it is alone (no words, no services on the screen) for 14% of a screen (at least 100 px: about one wheel notch);
    // - the hand-over takes 22% of a screen, the speed going vd to 1 on the same smooth curve.
    // The services come in under the heart when the alone stretch ends: they follow it at the same distance as before.
    // (round 7: measured on the heart as it is once grown, GH)
    var GH = Gm * H;
    var gap = Math.max(24, vh * 0.05), L = Math.max(0, eTop + H / 2 - vh / 2), Wl = Math.max(0, sBot - yF);
    var SL = Math.max(Wl, L * 1.25, vh * 0.12), Sh = vh * 0.22, aloneT = Math.max(100, vh * 0.14), gapB = vh - (vh / 2 + GH / 2) - gap;
    var vd = 0.18, A = 0;
    for (var it = 0; it < 3; it++) {
      A = Math.max(vh * 0.05, (aloneT + gapB - Sh * (1 - vd) / 2 - (SL - Wl)) / (1 - vd / 2));
      var vmax = 2 * L / (A + SL); // the lift cannot run backwards: the drift's share of the rise must fit in L
      if (vd <= vmax + 1e-6) break;
      vd = Math.max(0, vmax);
    }
    hold.y0 = yF; hold.Wl = Wl; hold.SL = SL; hold.A = A; hold.Sh = Sh; hold.vd = vd; hold.L1 = L - vd * A / 2; hold.c = Math.max(0, hold.L1 / SL - vd / 2); hold.gap = gap;
    hold.R = SL + A + Sh;
    // round 7: the frame (frameAt): the raise inside the stage goes as far as the rise at the start of the hand-over (rE),
    // the growth starts at q0 of the lift. q0 is the earliest that keeps the heart's top as far from the leaving words as
    // the gather left it (less the pale test's 12 px) and the whole heart inside the stage's canvas; if no start does,
    // the growth is cut by 15% and tried again
    hold.cx = bcx; hold.cy = eTop + H / 2; hold.Gm = Gm; hold.rE = hold.L1 + vd * A; hold.q0 = 0;
    if (Gm > 1) {
      var fits = false;
      for (var tr = 0; tr < 10 && !fits; tr++) {
        for (var q0 = 0; q0 < 0.75 && !fits; q0 += 0.05) {
          hold.q0 = q0; fits = true;
          for (var s = 0; s <= SL + A && fits; s += 4) {
            var yy = yF + s, f = frameAt(yy), wB = sBot - yy, hT = hold.cy - liftAt(yy) - f.G * H / 2;
            if (wB > -60 && hT - wB < clr - 0.5) fits = false;
            if (hold.cy - f.r + f.G * H / 2 > vh - 1) fits = false;
          }
        }
        if (!fits) hold.Gm = Gm = 1 + (Gm - 1) * 0.85;
      }
      if (!fits) { hold.Gm = Gm = 1; hold.q0 = 0; }
      GH = Gm * H;
    }
    var dWant = Math.round(hold.y0 + hold.R);
    if (Math.abs(dWant - D) > 2) { sec.style.setProperty("--hk-d", dWant + "px"); D = Math.max(1, sec.offsetHeight - vh); }
    // the services follow the ending at the same distance on every screen: the empty paper under the ending (where the
    // stage lets it go, raised by the whole lift) is taken back by pulling the next section up over it
    hold.pull = Math.max(0, Math.round(vh - (hold.cy + GH / 2 - liftAt(hold.y0 + hold.R)) - gap));
    sec.style.setProperty("--hk-pull", hold.pull + "px");
    hold.top = eTop; hold.bot = eTop + H; hold.secH = sec.offsetHeight;
    // the sound switch: under the tip (of the grown heart), clear of how far the tip swells on a beat; it shows once the
    // words have gone and, on a desktop, the heart has grown (Ws)
    hold.sb = Math.round(hold.cy + GH / 2 + Math.max(22, GH * (mode === "heart" ? 0.04 : 0.05)));
    hold.Ws = Gm > 1 ? Math.max(Wl, SL) : Wl;
    sb.style.top = hold.sb + "px";
    lifted(true); sndUI(); sndShow();
    C.forEach(function (c) { c.cw = cw; c.cx = c.hx; c.cy = c.hy - vh; c.delay = 0.3; c.cr = c.ht0; c.ord = null; });
    var byX = function (a, b) { return a.hx - b.hx; };
    var byZ = C.slice().sort(function (a, b) { return b.z0 - a.z0; }), near2 = byZ.slice(0, 2).sort(byX), far4 = byZ.slice(2).sort(function (a, b) { return a.hy - b.hy; });
    if (mode === "one" && C.length === 6) {
      // round 7: the near two (the nearest at rest: Steam and Pain Plaisir) take the middle row, the far four the lobes
      // (the higher two) and the tip (the lower two), each pair left to right; the order on the table: lobes, tip, then
      // the middle over both
      var put = function (list, row, o0) { list.sort(byX).forEach(function (c, i) { var cell = cells[row * 2 + i]; c.cx = cell.x; c.cy = cell.y; c.cr = 0; c.ord = o0 + i; c.delay = cell.up * 0.34 + c.jit * 0.04; }); };
      put(far4.slice(0, 2), 0, 0); put(far4.slice(2), 2, 2); put(near2, 1, 4);
    } else if (mode === "fan" || mode === "deck" || mode === "one") {
      // a hand and a deck have an order on the table: the back stage's cards first, each stage left to right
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

  // Round 7 (Daniel, 18 Dec: "mai multă mișcare când se adună"): the gather as a vortex. On its way each card is carried
  // round the heart's middle (cx, cy), clockwise, the way everything drawn into one centre turns about it: it swings
  // early in its flight (the turn peaks a third of the way, 6.75 g (1 - g)^2, at g the card's own progress) and unwinds
  // into its place, so it lands square. Carried round, it also turns by the same angle (a body swung about a far point
  // turns with it). The turn is at most 38 degrees and never carries a card more than VX px off its straight path (a far
  // card turns less), so the field reads as one turning gesture, not twenty loose ones. Returns [dx, dy, turn in degrees].
  function swirl(px, py, g, cx, cy) {
    var dx = px - cx, dy = py - cy, rr = Math.hypot(dx, dy);
    if (rr < 1 || !(g > 0 && g < 1)) return [0, 0, 0];
    var VX = clamp(vw * 0.17, 70, 280), th = Math.min(38 * R2D, VX / rr) * 6.75 * g * (1 - g) * (1 - g), co = Math.cos(th), si = Math.sin(th);
    return [dx * co - dy * si - dx, dx * si + dy * co - dy, th / R2D];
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
    var spx = c.lsx + (c.lqx || 0) * h, spy = c.lsy + (c.lqy || 0) * h; // (the spot eases off the words with the hold)
    if (h > 0.001 && c.lsx != null) {
      tz = mix(tz, Math.max(c.zl + 60, ZREAD), h); // round 5: forward to at least 86% of the size it has at depth 0, to be read
      tx = mix(tx, (spx - ox) * (P - c.z) / P + ox - c.hx, h);
      ty = mix(ty, (spy - oy) * (P - c.z) / P + oy - c.hy, h);
      trz = mix(trz, clamp(c.r0 * 0.12, -1.5, 1.5), h); // round 5: straightens to within 1.5 degrees of level
    }
    var ts = mix(1 + h * 0.03, c.cw / c.w0 * (1 + h * 0.18), g); // in the ending a held card grows 18%, to be read
    tx += c.wx || 0; ty += c.wy || 0; // clear of the words at rest
    // the ending
    tx = mix(tx, c.cx - c.hx, g); ty = mix(ty, c.cy - c.hy + ride, g); tz = mix(tz, h * 30, g);
    trz = mix(trz, c.cr, g); try_ *= gi; trx *= gi;
    // round 7: carried round the heart's middle on the way, and tossed toward you (see swirl and site/hero-gl.js)
    if (g > 0 && g < 1) { var sw = swirl(c.hx + tx, c.hy + ty, g, bcx, bcy); tx += sw[0]; ty += sw[1]; trz += sw[2]; tz += Math.sin(Math.PI * g) * (c.front ? 110 : 190); }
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
      var q = proj(c), ex = q[0] - spx, ey = q[1] - spy, ed = Math.hypot(ex, ey);
      if (ed > 4) { var f2 = (1 - 4 / ed) / q[2]; c.x -= ex * f2; c.y -= ey * f2; c.vx *= 0.5; c.vy *= 0.5; }
    }
  }

  function draw(c, g) {
    if (c.held) return;
    // round 7: a landed card is drawn in the heart's frame (raised and grown inside the stage, frameAt)
    var x = c.x, y = c.y, s = c.s;
    if (g > 0 && (FR.G !== 1 || FR.r)) { var G = 1 + (FR.G - 1) * g; x = FR.cx + (c.hx + x - FR.cx) * G - c.hx; y = FR.cy + (c.hy + y - FR.cy) * G - FR.r * g - c.hy; s *= G; }
    c.el.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px," + c.z.toFixed(1) + "px) rotate(" + c.rz.toFixed(2) + "deg) rotateY(" + c.ry.toFixed(2) + "deg) rotateX(" + c.rx.toFixed(2) + "deg) scale(" + s.toFixed(4) + ")";
    var op = Math.max(0.62, Math.min(1, 1 + c.z / (phone ? 2000 : 2600)));
    // in flight, a card under the words goes pale as a whole (over the paper)
    var d0 = P / Math.max(80, P - c.z), pr = [ox + (c.hx + x - ox) * d0, oy + (c.hy + y - oy) * d0, d0], hw = c.w0 * pr[2] * s / 2, hh = c.h0 * pr[2] * s / 2, fl = Math.min(1, Math.min(g, 1 - g) * 6);
    pr[1] -= Math.max(0, hold.so); // the stages' lift (round 5; round 7: what the stage itself carries)
    var ahead = function () { var m = 0; for (var T = 0.2; T < 0.5; T += 0.2) m = Math.max(m, under(pr[0] + c.vx * pr[2] * T, pr[1] + c.vy * pr[2] * T, hw, hh, c.rz, WB, clamp(lastY + sv * T, 0, D), fl)); return m; };
    var ft = c.h > 0.5 ? (c.pOn = false, 0) : pale(c, under(pr[0], pr[1], hw, hh, c.rz, WB, clamp(lastY, 0, D), fl), t, ahead);
    c.ft = ft; c.fd += (ft - c.fd) * (ft > c.fd ? 0.45 : 0.25); // (round 7: back a little faster)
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
    if (sec.classList.contains("hk-gl")) { lastY = SY - secTop; domBeat(false); return; } // hero-gl draws and moves the cards (below)
    // round 5: formed, beating on the screen, nobody touching the page, every card still: the compositor plays the beat
    // and the loop sleeps (it keeps ticking only to schedule the sound, when that is on)
    if (calmD && beaten && !hovC && !held && now - lastIn > 400 && heartVis()) { domBeat(true); beatTick(now); if (snd.armed()) raf = requestAnimationFrame(frame); return; }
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
    bNow = now;
    var formed = true, settling = false;
    // the ending is laid out for the words in their last place; while they are still lower than the gap allows (the
    // scroll has not reached the end of the gather), the cards that have landed wait just under them, and rise with
    // them: a card that has landed never sits under the words, so it never stays pale (Tudor's QA 2, N1)
    ride = Math.max(0, yF - clamp(y, 0, yF) - clr);
    var gmin = 1;
    for (var i = 0; i < C.length; i++) {
      var c = C[i], g = smooth(clamp((sp - c.delay) / 0.56, 0, 1));
      if (g < 0.999) formed = false;
      gmin = Math.min(gmin, g);
      // round 7: a card that lands while the page is scrolled down is pressed into its place, harder the faster the
      // scroll (the springs give it back: one small settle, so it lands, it does not just stop)
      if (g >= 0.999 && !c.landed) { c.landed = 1; if (sv > 30) c.vz -= clamp(120 + 0.3 * sv, 0, 480); }
      else if (g < 0.9) c.landed = 0;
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
      step(c, dt, g);
      draw(c, g);
      if (c.pP || Math.abs(c.fd - c.ft) > 0.02) settling = true;
    }
    if (formed && !beaten) { beaten = true; beatStart(now); sec.classList.add("hk-formed"); }
    if (sp < 0.9 && beaten) { beaten = false; beatStop(); sec.classList.remove("hk-formed"); }
    // round 7: the phone's one heart. The outline closes on the six as they land (over the last quarter of the last one's
    // way, inflated about its middle down to its own size), clipping both stages; the canvas cuts its own (hero-gl.js)
    if (hold.mask) {
      var mk = S5((gmin - 0.75) / 0.25), M = hold.mask, cp = mk > 0.001 ? outline(M.cx, M.top + ride, M.u, 1 + 1.4 * (1 - mk), 20) : "";
      if (cp !== clipS) { clipS = cp; stages.forEach(function (el) { el.style.clipPath = cp; }); }
      // (round 8: a landed tile's corners go square as the outline closes, so the pieces meet without a notch)
      var cr = (8 * (1 - mk)).toFixed(1) + "px";
      if (cr !== clipR) { clipR = cr; C.forEach(function (c) { if (c.ord != null) c.el.style.borderRadius = mk > 0.001 ? cr : ""; }); }
    }
    var hv = beaten && heartVis();
    domBeat(hv);
    beatTick(now);
    // the ending formed, the beat done and every card still: the loop sleeps until the next scroll or pointer
    var still = formed && !settling;
    for (var j = 0; j < C.length && still; j++) still = Math.abs(C[j].vx) + Math.abs(C[j].vy) + Math.abs(C[j].vs) * 100 < 0.6;
    calmD = still;
    if (still && !hv && now - lastIn > 1200 && !hovC && !held) return;
    raf = requestAnimationFrame(frame);
  }
  var clipS = "", clipR = "", odd = false, lastIn = 0, held = 0, fi = 16.7, lastF = 0, bNow = 0, calmD = false;
  var go = function () { if (!raf && vis) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  var poke = function () { lastIn = performance.now(); go(); };

  // the scroll position comes from the scroll event (read there, where layout is clean); read inside the frame, after
  // the last frame's writes, it would force a style pass of its own every frame
  var SY = W.scrollY;
  W.addEventListener("scroll", function () { SY = W.scrollY; lifted(); sndShow(); ringsWake(); poke(); }, { passive: true });
  measure();
  lastY = SY - secTop;
  C.forEach(function (c) { draw(c, 0); }); // the same picture the stylesheet drew, now written by the script
  // hero-gl (round 4): while site/hero-gl.js draws the fold in WebGL (.hk-gl), this loop stands by; it keeps measuring
  // (the endings, the section's length) and hands its cards over, with their endings
  sec.hk = { words: function () { return WB; }, clear: clear, rest: rest, under: under, pale: pale, heldSpot: heldSpot, C: function () { return C; }, at: function () { return { yF: yF, secTop: secTop, bcx: bcx, bcy: bcy, bby: bby, mode: phone ? PH : "heart", clr: clr, mask: hold.mask }; }, measure: measure, poke: poke,
    // round 5: the hold (the stages' lift now, in px) and the beat, one clock for both folds
    // (round 7: lift() is what the stages themselves carry; frame() the heart's raise and growth inside them; swirl the
    // gather's vortex)
    lift: function () { return Math.max(0, hold.so); }, frame: function () { return FR; }, frameAt: frameAt, swirl: swirl, hold: hold, heartVis: heartVis, beat: { start: beatStart, stop: beatStop, at: beatAt, tick: beatTick, wave: BEAT.wave, get amp() { return bAmp; }, render: bakeBeat, sleep: function () { snd.sleep(); } } };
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
    var on = function (e) {
      var p = proj(c); c.lsx = p[0]; c.lsy = p[1]; c.ld = p[2]; c.zl = c.z; c.ht = 1; hovC = c;
      if (clamp((SY - secTop) / yF, 0, 1) < 0.05) { // at rest: it rises off the words as it grows (round 5)
        var zt = Math.max(c.z + 60, ZREAD), dT = P / Math.max(80, P - zt), br = back.getBoundingClientRect();
        var q = heldSpot(p[0], p[1], c.w0 * dT * 0.515, c.h0 * dT * 0.515, e && e.clientX != null ? e.clientX - br.left : null, e && e.clientY != null ? e.clientY - br.top : null, clamp(SY - secTop, 0, D), c.w0 * p[2] / 2, c.h0 * p[2] / 2);
        c.lqx = q[0]; c.lqy = q[1];
      } else { c.lqx = c.lqy = 0; }
      poke();
    };
    var off = function () { c.ht = 0; if (hovC === c) hovC = null; poke(); };
    c.el.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") on(e); });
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
  if (W.IntersectionObserver) new IntersectionObserver(function (es) { vis = es[es.length - 1].isIntersecting; vids(vis); if (!vis) { snd.stop(); domBeat(false); } go(); }).observe(sec);
  document.addEventListener("visibilitychange", function () { vis = !document.hidden && sec.getBoundingClientRect().bottom > 0; vids(vis); if (document.hidden) snd.sleep(); go(); });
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
