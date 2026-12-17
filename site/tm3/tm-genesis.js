/* Two Min, logo genesis header (v9.4, 17 Dec 2026: the hand-off fade rides with the box, so a page still scrolling at the
   hand-off no longer shows two Blueprint titles for 0.16 s; v9.3: a lighter canvas everywhere, and on the phone the opening as
   video up to the clean TWO MIN beat, then the canvas).
   The engine and the page player, as built by
   ~/Clienti/Two Min/05_Foto-Video/animatie-geneza-logo/web/build.mjs (src/config.js, font.js, logo.js, genesis.js,
   web/src/player.js), unminified; build/build.mjs minifies it into the page's tmc bundle. Edit it there, then copy. */
// ---- config.js
// Two Min, logo story 2016 to 2026. Single place for the swappable settings.
window.CFG = {
  // Roboto Condensed (OFL, Google Fonts repo), variable wght 100..900, approved by Daniel.
  font: { family: 'RobotoCondensed', url: '../fonts/roboto-condensed/RobotoCondensed%5Bwght%5D.ttf', capHeight: 0.711 },
  script: "'Snell Roundhand'",            // the small 'by' of Two by Two Espresso Bar (system font)
  colors: {
    paper: '#f7f4ec',
    white: '#ffffff',
    grid: 'rgba(96,140,188,0.42)',
    margin: 'rgba(214,64,52,0.78)',
    graphite: 'rgb(40,43,50)',
    ink: '#121212',
    lab: '#cb0100'
  },
  // 2020 sister houses, sampled from ref/logo-2020-*.jpg|png
  twoByTwo: {
    // v5: the side marks are drawn in their own colour straight on the notebook paper, no ground
    espresso: { ground: '#aeaca0', ink: '#ce4012', mark: '#ce4012' },   // orange
    vintage: { ground: '#5f7f7a', ink: '#ffffff', mark: '#5f7f7a' }     // sage
  },
  // box face / logo colour pairs from the live site; navy keeps gold foil
  boxes: [
    { name: 'orange', fill: '#d44b12', logo: '#f6dcc3', note: 'orange · cream' },
    { name: 'forest', fill: '#235633', logo: '#efe6cf', note: 'forest · cream' },
    { name: 'mosto', fill: '#553d50', logo: '#e3a6ec', note: 'mosto · lilac' },
    { name: 'blueprint', fill: '#9fc0e3', logo: '#f3ebd3', note: 'blueprint · cream' },
    { name: 'lime', fill: '#d2cd52', logo: '#262626', note: 'lime · charcoal' },
    { name: 'navy', fill: '#242d4a', logo: 'foil', note: 'navy · gold foil' },
    { name: 'pink', fill: '#e43987', logo: '#f6e9d4', note: 'pink · cream' }
  ],
  // v6: three colours, each one slams in (no navy and no gold here; blue is kept for the Blueprint ending only)
  boxBeat: ['orange', 'mosto', 'pink'],
  // v6 ending: the Blueprint box and its card (card print colour and paper as on the live shelf)
  blueprint: { board: '#9fc0e3', logo: '#f3ebd3', paper: '#f7f5f0', print: '#141414', text: '#121212' },
  cardFonts: { title: 'Round8One', body: 'MomsTypewriter' },
  foil: ['#bf9842', '#c9a24a', '#ecd189', '#c9a24a', '#bf9842'],
  duration: 39.35,   // v8.7: 40.75 less the 1.4 s of box colours
  fps: 60
};

// ---- font.js
// Single-stroke technical hand lettering (drawn by hand, written stroke by stroke).
// Units: x-height = 1, baseline y = 0, y grows downward.
(function () {
  const D = Math.PI / 180;
  function L(...p) { const o = []; for (let i = 0; i < p.length; i += 2) o.push([p[i], p[i + 1]]); return o; }
  function A(cx, cy, rx, ry, a0, a1, n) {
    n = n || Math.max(8, Math.ceil(Math.abs(a1 - a0) / 10));
    const o = [];
    for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * D; o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
    return o;
  }
  function J(...parts) { const o = []; parts.forEach(p => p.forEach(q => o.push(q))); return o; }
  function tilde(y) { const o = []; for (let i = 0; i <= 16; i++) { const x = i / 16 * 0.62; o.push([x, y - 0.075 * Math.sin(i / 16 * 2 * Math.PI)]); } return o; }

  const G = {
    'a': { w: .6, s: [A(.3, -.5, .3, .5, -15, -360), L(.6, -1, .6, 0)] },
    'b': { w: .6, s: [L(0, -1.55, 0, 0), A(.3, -.5, .3, .5, 180, -180)] },
    'c': { w: .55, s: [A(.3, -.5, .3, .5, -40, -320)] },
    'd': { w: .6, s: [A(.3, -.5, .3, .5, -15, -360), L(.6, -1.55, .6, 0)] },
    'e': { w: .6, s: [J(L(.02, -.5, .6, -.5), A(.31, -.5, .3, .5, 0, -310))] },
    'f': { w: .5, s: [J(A(.48, -1.3, .22, .25, -20, -180), L(.26, -1.3, .26, 0)), L(.04, -1, .5, -1)] },
    'g': { w: .6, s: [A(.3, -.5, .3, .5, -15, -360), J(L(.6, -1, .6, .25), A(.32, .25, .28, .3, 0, 160))] },
    'h': { w: .6, s: [L(0, -1.55, 0, 0), J(A(.3, -.62, .3, .38, 180, 360), L(.6, -.62, .6, 0))] },
    'i': { w: .06, s: [L(0, -1, 0, 0), L(-.01, -1.42, .05, -1.32)] },
    'j': { w: .3, s: [J(L(.25, -1, .25, .3), A(.05, .3, .2, .25, 0, 150)), L(.25, -1.38, .265, -1.355)] },
    'k': { w: .56, s: [L(0, -1.55, 0, 0), L(.52, -1, .02, -.42), L(.2, -.6, .56, 0)] },
    'l': { w: .2, s: [J(L(0, -1.55, 0, -.15), A(.15, -.15, .15, .15, 180, 90))] },
    'm': { w: .88, s: [L(0, -1, 0, 0), J(A(.22, -.62, .22, .38, 180, 360), L(.44, -.62, .44, 0)), J(A(.66, -.62, .22, .38, 180, 360), L(.88, -.62, .88, 0))] },
    'n': { w: .6, s: [L(0, -1, 0, 0), J(A(.3, -.62, .3, .38, 180, 360), L(.6, -.62, .6, 0))] },
    'o': { w: .62, s: [A(.31, -.5, .31, .5, -90, -450)] },
    'p': { w: .6, s: [L(0, -1, 0, .55), A(.3, -.5, .3, .5, 180, -180)] },
    'q': { w: .6, s: [A(.3, -.5, .3, .5, -15, -360), L(.6, -1, .6, .55)] },
    'r': { w: .45, s: [L(0, -1, 0, 0), A(.32, -.62, .32, .38, 180, 295)] },
    's': { w: .57, s: [J(A(.28, -.76, .26, .24, -25, -270), A(.28, -.26, .29, .26, -90, 150))] },
    't': { w: .46, s: [J(L(.18, -1.38, .18, -.18), A(.38, -.18, .2, .18, 180, 90)), L(0, -1, .46, -1)] },
    'u': { w: .6, s: [J(L(0, -1, 0, -.38), A(.3, -.38, .3, .38, 180, 0)), L(.6, -1, .6, 0)] },
    'v': { w: .6, s: [L(0, -1, .3, 0, .6, -1)] },
    'w': { w: .88, s: [L(0, -1, .22, 0, .44, -.72, .66, 0, .88, -1)] },
    'x': { w: .58, s: [L(0, -1, .58, 0), L(.58, -1, 0, 0)] },
    'y': { w: .6, s: [L(0, -1, .31, -.02), L(.6, -1, .14, .55)] },
    'z': { w: .6, s: [L(0, -1, .58, -1, 0, 0, .6, 0)] },
    '0': { w: .72, s: [A(.36, -.675, .36, .675, -90, -450)] },
    '1': { w: .4, s: [L(.06, -1.08, .34, -1.35, .34, 0)] },
    '2': { w: .72, s: [J(A(.35, -1.0, .33, .35, 200, 380), L(.66, -.88, 0, 0, .72, 0))] },
    '3': { w: .7, s: [J(A(.33, -1.02, .3, .33, 205, 450), A(.33, -.36, .36, .36, -90, 160))] },
    '4': { w: .74, s: [L(.52, 0, .52, -1.35, 0, -.42, .74, -.42)] },
    '5': { w: .7, s: [J(L(.64, -1.35, .12, -1.35, .06, -.78), A(.34, -.43, .35, .43, 226, 520))] },
    '6': { w: .7, s: [J(A(.42, -.72, .38, .72, -62, -165), A(.36, -.4, .33, .4, 200, 560))] },
    '7': { w: .7, s: [L(0, -1.35, .7, -1.35, .24, 0)] },
    '8': { w: .7, s: [A(.35, -1.03, .28, .32, 90, 450), A(.35, -.36, .34, .36, -90, 270)] },
    '9': { w: .7, s: [A(.35, -.95, .33, .4, 10, 370), L(.68, -.95, .6, 0)] },
    '.': { w: .05, s: [L(0, -.02, .015, 0)] },
    ',': { w: .08, s: [L(.05, -.06, -.03, .24)] },
    '-': { w: .4, s: [L(0, -.5, .4, -.5)] },
    '/': { w: .45, s: [L(.45, -1.35, 0, .1)] },
    '×': { w: .5, s: [L(.05, -.75, .45, -.25), L(.45, -.75, .05, -.25)] },
    '≈': { w: .62, s: [tilde(-.64), tilde(-.36)] },
    '=': { w: .55, s: [L(0, -.62, .55, -.62), L(0, -.38, .55, -.38)] },
    '·': { w: .12, s: [L(.04, -.5, .06, -.49)] },
    '→': { w: .9, s: [L(0, -.5, .86, -.5), L(.62, -.7, .88, -.5, .62, -.3)] },
    '°': { w: .3, s: [A(.15, -1.2, .13, .15, -90, 270)] },
    ':': { w: .1, s: [L(.03, -.75, .045, -.73), L(.03, -.04, .045, -.02)] },
    '+': { w: .55, s: [L(0, -.5, .55, -.5), L(.275, -.78, .275, -.22)] },
    '(': { w: .25, s: [A(.32, -.6, .3, .82, 230, 130)] },
    ')': { w: .25, s: [A(-.07, -.6, .3, .82, -50, 50)] },
    ' ': { w: .42, s: [] }
  };
  // vulgar fractions built from small digits
  function frac(n, d) { // stacked engineering fraction: small numeral, bar, small numeral
    const sc = .52, a = G[n], b = G[d];
    const w = Math.max(a.w, b.w) * sc + .1;
    const s = [];
    a.s.forEach(st => s.push(st.map(([x, y]) => [x * sc + (w - a.w * sc) / 2, y * sc - .78])));
    s.push(L(0, -.62, w, -.62));
    b.s.forEach(st => s.push(st.map(([x, y]) => [x * sc + (w - b.w * sc) / 2, y * sc + .28])));
    return { w, s };
  }
  G['½'] = frac('1', '2'); G['¼'] = frac('1', '4'); G['¾'] = frac('3', '4');

  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // Lay out a string into world-space strokes. size = x-height in world units.
  function layout(text, x, y, size, seed, opt) {
    opt = opt || {};
    const r = rng(seed || 7);
    const slant = opt.slant == null ? 0.14 : opt.slant;
    const track = opt.track == null ? 0.2 : opt.track;
    const strokes = [];
    let cx = 0;
    // total width first for alignment
    let tw = 0; for (const ch of text) { const g = G[ch] || G[' ']; tw += g.w + track; } tw -= track;
    if (opt.align === 'center') cx = -tw / 2; else if (opt.align === 'right') cx = -tw;
    let drift = 0;
    for (const ch of text) {
      const g = G[ch] || G[' '];
      const jy = (r() - .5) * .07, jr = (r() - .5) * 3 * Math.PI / 180, js = 1 + (r() - .5) * .07;
      drift += (r() - .5) * .025;
      const ca = Math.cos(jr), sa = Math.sin(jr);
      g.s.forEach(st => {
        const pts = st.map(([gx, gy]) => {
          let px = gx * js, py = gy * js;
          const rx = px * ca - py * sa, ry = px * sa + py * ca;
          const sx = cx + rx - ry * slant;
          const sy = ry + jy + drift;
          return [x + sx * size, y + sy * size];
        });
        strokes.push(pts);
      });
      cx += g.w + track;
    }
    // lengths
    let total = 0;
    const out = strokes.map(p => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); total += l; return { p, l: Math.max(l, size * .03) }; });
    return { strokes: out, total, width: tw * size };
  }
  window.HAND = { layout, G };
})();

// ---- logo.js
// Logo geometry in notebook squares (1 unit = 1 square of the math notebook).
// Module: stroke = bar = 3 squares. Wordmark cap height 19 (stem 2.986, i.e. 3 within 0.014).
// Wordmark: exact vector paths from 04_Livrabile-finale/10yers_twoMin.pdf (page 1).
// Arrangement from 05_Foto-Video/nanobanana-ref/00-logo-two-min.png, snapped to the grid.
// Origin: x = 0 at the left edge of the end-frame II' mark, y = 0 at the cap line.
(function () {
  const CAP = 19, K = CAP / 92.237;              // pdf pt -> squares
  const TOP_BASE = 19, BOT_TOP = 19.5;           // TWO sits on 19, MIN hangs from 19.5 (row gap 1/2)

  // world placement of each letter: left edge (snapped where the geometry allows)
  const T_STEM_L = -51;                          // T stem lands on whole squares [-51,-48]
  const PL = {
    T: { left: 225.660, top: 29.575, Lw: T_STEM_L - (233.697 - 225.660) * K, row: 'top' },
    W: { left: 258.865, top: 29.575, Lw: -32.5 - 64.565 * K, row: 'top' },
    O: { left: 325.804, top: 29.575, Lw: -32, row: 'top' },
    M: { left: 228.478, top: 129.859, Lw: -32.5 - 64.565 * K, row: 'bot' },
    I: { left: 296.130, top: 129.335, Lw: -32, row: 'bot' },
    N: { left: 313.785, top: 129.335, Lw: -28.5, row: 'bot' }
  };
  const tfOf = id => { const d = PL[id]; const Tw = d.row === 'top' ? 0 : BOT_TOP; return ([x, y]) => [(x - d.left) * K + d.Lw, (y - d.top) * K + Tw]; };

  const R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const lin = (P, A, B, w) => ({ type: 'lin', P, A, B, w });
  const arc = (box, C, rc, a0, a1, w) => ({ type: 'arc', P: R(...box), C, rc, a0: a0 * Math.PI / 180, a1: a1 * Math.PI / 180, w });

  // ---------- glyph outlines (pdf)
  const OUT = {
    T: [[233.697, 43.675], [225.660, 43.675], [225.660, 29.575], [256.492, 29.575], [256.492, 43.675], [248.192, 43.675], [248.192, 121.812], [233.697, 121.812]],
    W: [[272.962, 29.575], [276.389, 106.659], [277.707, 106.659], [279.156, 29.575], [303.140, 29.575], [304.588, 106.659], [305.906, 106.659], [309.330, 29.575], [323.430, 29.575], [318.289, 121.812], [293.651, 121.812], [291.806, 44.202], [290.488, 44.202], [288.644, 121.812], [264.003, 121.812], [258.865, 29.575]],
    M: [[278.943, 222.096], [275.519, 145.010], [274.201, 145.010], [272.753, 222.096], [248.769, 222.096], [247.320, 145.010], [246.002, 145.010], [242.575, 222.096], [228.478, 222.096], [233.616, 129.859], [258.257, 129.859], [260.102, 207.472], [261.419, 207.472], [263.264, 129.859], [287.903, 129.859], [293.043, 222.096]],
    I: R(296.130, 129.335, 310.625, 221.576),
    N: [[313.785, 129.335], [340.668, 129.335], [344.751, 206.947], [346.069, 206.947], [346.069, 129.335], [359.904, 129.335], [359.904, 221.573], [333.156, 221.573], [328.938, 144.489], [327.620, 144.489], [327.620, 221.573], [313.785, 221.573]]
  };

  // ---------- strokes: each letter is extruded along its strokes from the axis (pdf)
  const WL = [ // W legs, bottom (axis) to top
    lin([[258.865, 29.575], [272.962, 29.575], [276.389, 106.659], [277.048, 106.659], [277.048, 121.812], [264.003, 121.812]], [270.526, 121.812], [265.914, 29.575], 13.6),
    lin([[277.048, 121.812], [277.048, 106.659], [277.707, 106.659], [279.156, 29.575], [291.147, 29.575], [291.147, 44.202], [290.488, 44.202], [288.644, 121.812]], [282.846, 121.812], [285.152, 29.575], 12.4),
    lin([[291.147, 29.575], [303.140, 29.575], [304.588, 106.659], [305.247, 106.659], [305.247, 121.812], [293.651, 121.812], [291.806, 44.202], [291.147, 44.202]], [299.449, 121.812], [297.144, 29.575], 12.4),
    lin([[305.906, 106.659], [309.330, 29.575], [323.430, 29.575], [318.289, 121.812], [305.247, 121.812], [305.247, 106.659]], [311.768, 121.812], [316.380, 29.575], 13.6)
  ];
  const rotM = ([x, y]) => [551.908 - x, 251.671 - y];       // M = W turned 180 degrees (checked to 0.003 pt)
  const ML = WL.map(s => lin(s.P.map(rotM), rotM(s.A), rotM(s.B), s.w));
  const rc = 8.7;
  const CH = {
    T: [
      { foot: [240.945, 121.812], segs: [lin(R(233.697, 29.575, 248.192, 121.812), [240.945, 121.812], [240.945, 29.575], 14.495), lin(R(225.66, 29.575, 233.697, 43.675), [233.697, 36.625], [225.66, 36.625], 14.1)] },
      { foot: [240.945, 121.812], segs: [lin(R(233.697, 29.575, 248.192, 121.812), [240.945, 121.812], [240.945, 29.575], 14.495), lin(R(248.192, 29.575, 256.492, 43.675), [248.192, 36.625], [256.492, 36.625], 14.1)] }
    ],
    W: [{ foot: [276.324, 121.812], segs: [WL[0]] }, { foot: [276.324, 121.812], segs: [WL[1]] }, { foot: [305.970, 121.812], segs: [WL[2]] }, { foot: [305.970, 121.812], segs: [WL[3]] }],
    M: [{ foot: rotM([276.324, 121.812]), segs: [ML[0]] }, { foot: rotM([276.324, 121.812]), segs: [ML[1]] }, { foot: rotM([305.970, 121.812]), segs: [ML[2]] }, { foot: rotM([305.970, 121.812]), segs: [ML[3]] }],
    O: [
      { foot: [341.879, 121.812], segs: [arc([325.0, 106.659, 341.879, 124], [341.879, 106.659], rc, 90, 180, 14.5), lin(R(325.0, 44.73, 341.879, 106.659), [333.05, 106.659], [333.05, 44.73], 14.495), arc([325.0, 27, 341.879, 44.73], [341.879, 44.73], rc, 180, 270, 14.5)] },
      { foot: [341.879, 121.812], segs: [arc([341.879, 106.659, 359, 124], [341.879, 106.659], rc, 90, 0, 14.5), lin(R(341.879, 44.73, 359, 106.659), [350.708, 106.659], [350.708, 44.73], 14.495), arc([341.879, 27, 359, 44.73], [341.879, 44.73], rc, 360, 270, 14.5)] }
    ],
    I: [{ foot: [303.378, 129.335], segs: [lin(OUT.I, [303.378, 129.335], [303.378, 221.576], 14.495)] }],
    N: [
      { foot: [327.227, 129.335], segs: [lin(R(313.785, 129.335, 327.62, 221.573), [320.703, 129.335], [320.703, 221.573], 13.835)] },
      { foot: [327.227, 129.335], segs: [lin([[327.62, 129.335], [340.668, 129.335], [344.751, 206.947], [346.069, 206.947], [346.069, 221.573], [333.156, 221.573], [328.938, 144.489], [327.62, 144.489]], [334.144, 129.335], [339.613, 221.573], 12.6)] },
      { foot: [352.987, 129.335], segs: [lin(R(346.069, 129.335, 359.904, 221.573), [352.987, 129.335], [352.987, 221.573], 13.835)] }
    ]
  };

  const letters = {};
  const order = ['T', 'W', 'O', 'M', 'I', 'N'];
  order.forEach(id => {
    const f = tfOf(id), d = PL[id];
    const L = { id, row: d.row, axis: d.row === 'top' ? TOP_BASE : BOT_TOP };
    if (id === 'O') {
      const P = (x, y) => f([x, y]);
      L.segs = [
        ['M', P(325.804, 44.730)], ['C', P(325.804, 34.583), P(333.050, 28.653), P(341.879, 28.653)],
        ['C', P(350.838, 28.653), P(357.954, 34.583), P(357.954, 44.730)], ['L', P(357.954, 106.659)],
        ['C', P(357.954, 116.805), P(350.838, 122.735), P(341.879, 122.735)],
        ['C', P(333.050, 122.735), P(325.804, 116.805), P(325.804, 106.659)], ['Z'],
        ['M', P(340.297, 43.807)], ['L', P(343.459, 43.807)], ['L', P(343.459, 107.582)], ['L', P(340.297, 107.582)], ['Z']];
      L.arcTop = { c: P(341.879, 44.730), r: 16.075 * K };
      L.arcBot = { c: P(341.879, 106.659), r: 16.075 * K };
      L.walls = [[P(325.804, 44.73), P(325.804, 106.659)], [P(357.954, 44.73), P(357.954, 106.659)], [P(340.297, 43.807), P(340.297, 107.582)], [P(343.459, 43.807), P(343.459, 107.582)]];
    } else {
      L.poly = OUT[id].map(f);
      L.segs = [['M', L.poly[0]]].concat(L.poly.slice(1).map(p => ['L', p])).concat([['Z']]);
    }
    const pts = []; L.segs.forEach(s => s.slice(1).forEach(p => pts.push(p)));
    L.x0 = Math.min(...pts.map(p => p[0])); L.x1 = Math.max(...pts.map(p => p[0]));
    L.y0 = Math.min(...pts.map(p => p[1])); L.y1 = Math.max(...pts.map(p => p[1]));
    L.chains = CH[id].map(c => ({
      foot: f(c.foot),
      segs: c.segs.map(s => {
        const o = Object.assign({}, s, { P: s.P.map(f), w: s.w * K });
        if (s.type === 'lin') { o.A = f(s.A); o.B = f(s.B); o.len = Math.hypot(o.B[0] - o.A[0], o.B[1] - o.A[1]); }
        else { o.C = f(s.C); o.rc = s.rc * K; o.len = Math.abs(s.a1 - s.a0) * o.rc; }
        return o;
      })
    }));
    L.chains.forEach(c => { c.len = c.segs.reduce((a, s) => a + s.len, 0); });
    L.len = Math.max(...L.chains.map(c => c.len));
    letters[id] = L;
  });

  // ---------- 2026 LAB: no vector in the deliverables, traced from ref/logo-2026-two-min-lab_artboard-3x.jpg
  // (1404 px, 22.4 px per square), snapped: L left -18.5 (gap 1/2 after N), top 29 (drop 9 1/2), cap 19.
  const LAB = [[[-5.267, 29.0], [-5.267, 48.0], [-1.422, 48.0], [-0.975, 47.911], [-0.126, 47.555], [0.142, 47.377], [0.724, 46.799], [1.126, 46.087], [1.35, 45.241], [1.35, 39.724], [1.126, 38.878], [0.947, 38.566], [1.215, 37.899], [1.35, 37.321], [1.35, 31.758], [1.126, 30.913], [0.679, 30.157], [0.053, 29.578], [-0.618, 29.222], [-1.556, 29.0]], [[-2.272, 39.946], [-1.646, 39.946], [-1.601, 39.991], [-1.601, 44.886], [-1.646, 44.929], [-2.272, 44.929], [-2.316, 44.886], [-2.316, 39.991]], [[-2.272, 32.114], [-1.646, 32.114], [-1.601, 32.159], [-1.601, 37.053], [-1.646, 37.098], [-2.272, 37.098], [-2.316, 37.053], [-2.316, 32.159]], [[-12.152, 29.0], [-13.135, 48.0], [-10.319, 48.0], [-10.14, 43.328], [-10.05, 43.239], [-8.888, 43.239], [-8.843, 43.283], [-8.62, 48.0], [-5.803, 48.0], [-6.25, 39.101], [-6.295, 39.056], [-6.295, 38.256], [-6.34, 38.211], [-6.34, 37.41], [-6.385, 37.365], [-6.385, 36.565], [-6.429, 36.52], [-6.429, 35.719], [-6.474, 35.675], [-6.474, 34.873], [-6.519, 34.829], [-6.519, 34.027], [-6.563, 33.984], [-6.563, 33.182], [-6.608, 33.138], [-6.608, 32.337], [-6.653, 32.293], [-6.653, 31.491], [-6.698, 31.448], [-6.698, 30.646], [-6.787, 29.8], [-6.787, 29.0]], [[-9.559, 31.981], [-9.335, 32.026], [-9.29, 32.337], [-9.29, 33.316], [-9.246, 33.361], [-9.246, 34.339], [-9.201, 34.384], [-9.201, 35.363], [-9.156, 35.407], [-9.156, 36.386], [-9.112, 36.431], [-9.112, 37.41], [-9.067, 37.454], [-9.067, 38.433], [-9.022, 38.478], [-9.022, 39.457], [-8.978, 39.501], [-8.978, 40.079], [-9.022, 40.124], [-9.916, 40.124], [-9.961, 40.079], [-9.648, 32.07]], [[-18.5, 29.0], [-18.5, 48.0], [-13.493, 48.0], [-13.493, 44.929], [-15.505, 44.929], [-15.549, 44.886], [-15.549, 29.0]]];

  // ---------- 2016 / 2020 mark at stroke scale: bar 38 px on the original = 3 squares
  // v8.6 (Daniel: the II' exactly on the notebook grid): every edge on a whole square. The gaps go from 1 1/2 to 1
  // (the original's 19 px gaps are half a bar; 1 keeps the mark's compact width and proportion closest to the file),
  // the tick from 2 x 4 1/2 to 2 x 4 (the file's 22 x 54 px is 1.74 x 4.26 squares)
  const OX = -41, OY = 14;
  const old = {
    b1: { x0: OX, x1: OX + 3, y0: OY, y1: OY + 15 },
    b2: { x0: OX + 4, x1: OX + 7, y0: OY, y1: OY + 15 },
    tick: { x0: OX + 8, x1: OX + 10, y0: OY, y1: OY + 4 },            // 2016: 2 x 4  (22 x 54 px)
    square: { x0: OX + 8, x1: OX + 11, y0: OY, y1: OY + 3 },          // 2020: 3 x 3
    line1: { x0: OX - 5.5, x1: OX + 14, base: OY + 19.5, cap: 2.5 },  // TWO MINUTES, regular
    line2: { x0: OX - 5.5, x1: OX + 14, base: OY + 22, cap: 2 }       // COFFEE SHOP, light, tracked
  };

  // ---------- end frame mark, as the reference: bar 5 1/2, gap 2, square 5 1/2 x 5 1/2, height cap + 1/2 + cap
  const mark = [{ id: 'b1', x0: 0, x1: 5.5, y0: 0, y1: 38.5 }, { id: 'b2', x0: 7.5, x1: 13, y0: 0, y1: 38.5 }, { id: 'sq', x0: 15, x1: 20.5, y0: 0, y1: 5.5 }];

  window.LOGO = { letters, order, LAB, old, mark, K, CAP, TOP_BASE, BOT_TOP, OX, OY };
})();

// ---- genesis.js
// Two Min, the story of the mark 2016 to now. Deterministic renderer: renderFrame(t) draws time t (seconds).
// World unit = one square of the math notebook. Module: stroke = bar = 3 squares.
// v6: one engine for the film (mode 'film', 1920 x 1080, fixed camera holds) and the page header
// (mode 'page', any size, camera holds fitted to the viewport, a short cut through a time map).
(function () {
 function create(opts) {
  const CFG = window.CFG, LOGO = window.LOGO, HAND = window.HAND;
  const MODE = opts.mode || 'film', PAGE = MODE === 'page';
  // v8.9: the 4:5 film (Instagram) is laid out as the page is on a phone (one lattice, a square per hold fitted to the
  // frame, notes left out where they do not fit or read), on the film's own timing
  const FIT = PAGE || !!opts.fit, SOC = FIT && !PAGE;
  // v9.3: opts.safe {x0, y0, x1, y1} (device px), only for the phone video's reference frame: the holds are fitted
  // inside this rect, the frame round it is bleed (paper and grid), so one video covers phones of several proportions
  const SAFE = opts.safe || null;
  // v9.3: the strength of the paper's fine grain (1; the phone video's reference render may set it lower, see web/video)
  const FINE = opts.fine == null ? 1 : opts.fine;
  let W = Math.round(opts.width || 1920), H = Math.round(opts.height || 1080), DPR = opts.dpr || 1, INSET = 0, BINS = 0, DYNB = 0, RESERVE = 0, TOPMAX = 0;   // device px: top inset now, bottom inset, top reserve for fitting
  const COL = CFG.colors, GR = COL.graphite, INK = COL.ink;
  const FONT = CFG.font.family, CAPH = CFG.font.capHeight;
  const BP = CFG.blueprint;
  // v8.3: the timeline labels are typed in Mom's Typewriter (the face printed on the card). The face has no 1 or 0,
  // like the machines it was scanned from: the typist's way is a lowercase l and a capital O. Advances in font units.
  const TWB = CFG.cardFonts.body, NOW = String(opts.lang || 'en').slice(0, 2).toLowerCase() === 'ro' ? 'acum' : 'now';
  // v8.5 (Daniel: smaller again): the body is 1.08 x-height units, digits .8 em = .864 (0.8x v8.4), never under an 11.25
  // css px body (9 px digits). wordBold: the typist's second strike on words too (the face's lowercase is heavier than its digits)
  const TW = { on: !!Object.assign({}, CFG.fontUrls || {}, opts.fonts || {}).typewriter, em: 1.08, min: 11.25, wordBold: false,
    adv: { 2: 585, 3: 516, 5: 495, 6: 602, O: 620, l: 650, n: 727, o: 590, w: 763, a: 692, c: 644, u: 748, m: 736 }, us: 885 };
  const twStr = s => s.replace(/0/g, 'O').replace(/1/g, 'l');
  const twPx = (Sl, k) => Math.max(TW.em * Sl, TW.min * k);                               // font size, px (css or device)
  const twAdv = c => (TW.adv[c] || 640) / 1000;                                             // in em
  const twW = s => [...twStr(s)].reduce((w, c) => w + twAdv(c), 0);                         // in em

  const cv = opts.canvas; cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const pcv = mk(), pc = pcv.getContext('2d');      // pencil
  const ecv = mk(), ec = ecv.getContext('2d');      // erasable ink (2016 type)
  const fcv = mk(), fc = fcv.getContext('2d');      // flap source (end peel, unused since v5)
  // v9.3 (audit, point 2): on the page the paper (fill, grain, grid, margin, board) is drawn into its own canvas and
  // only redrawn when something in it changes (camera, inset, grid ruling or letting go, clean beat, board); the warm
  // falloff is a gradient drawn once per size and laid on with its strength. The film draws as before.
  const bgv = PAGE ? mk() : null, bgc = bgv && bgv.getContext('2d'), lgv = PAGE ? mk() : null, lgc = lgv && lgv.getContext('2d');
  const tcv = PAGE ? mk() : null, tc = tcv && tcv.getContext('2d');
  let bgKey = '', lgKey = '', toothKey = '', szGen = 0; const STAT = { bg: 0, tooth: 0 };

  // ---------- utils
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const prog = (t, t0, t1) => clamp((t - t0) / (t1 - t0));
  const mj = p => { p = clamp(p); return p * p * p * (10 - 15 * p + 6 * p * p); };
  const handEase = p => { p = clamp(p); return 0.45 * p + 0.55 * mj(p); };
  function bez(x1, y1, x2, y2) { // css-style cubic bezier, solved by bisection (deterministic)
    const cx = (t, a, b) => 3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t;
    return p => {
      p = clamp(p); let lo = 0, hi = 1, m = p;
      for (let i = 0; i < 28; i++) { m = (lo + hi) / 2; if (cx(m, x1, x2) < p) lo = m; else hi = m; }
      return cx(m, y1, y2);
    };
  }
  const E = {
    extrude: bez(.5, 0, .12, 1),     // material pushed out: pressure builds, long settle into the guide
    slide: bez(.3, 0, .1, 1),        // hand-placed slide, quick off, long friction tail
    reach: bez(.45, 0, .2, 1),
    press: bez(.6, 0, .9, .4)        // stamp coming down (accelerating into contact)
  };
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function noise1(x, seed) {
    const r = s => { const v = Math.sin(s * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); };
    const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    return lerp(r(i), r(i + 1), u) * 2 - 1;
  }
  function spring(t, f, z) {
    if (t <= 0) return 0; const w = 2 * Math.PI * f, wd = w * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + z * w / wd * Math.sin(wd * t));
  }
  const washburn = p => Math.sqrt(clamp(p));

  // ---------- physics tables (fixed sub-step integration, baked once)
  function bake(dur, dt, init, step) { const n = Math.ceil(dur / dt), out = new Float32Array(n + 1); let s = init(); out[0] = s.x; for (let i = 1; i <= n; i++) { s = step(s, dt); out[i] = s.x; } return t => { if (t <= 0) return out[0]; const f = t / dt; const i = Math.floor(f); if (i >= n) return out[n]; return lerp(out[i], out[i + 1], f - i); }; }
  // topple: a plank tips over its edge, theta'' = k sin(theta + eps), floor at 90 deg, restitution e
  const topple = bake(1.4, 1 / 960, () => ({ x: 0, v: 0 }), (s, dt) => {
    const k = 30, eps = .1, e = .16, top = Math.PI / 2;
    if (s.stuck) return s;
    let v = s.v + k * Math.sin(s.x + eps) * dt, x = s.x + v * dt;
    if (x > top) { x = top - (x - top) * e; v = -v * e; if (Math.abs(v) < .25) return { x: top, v: 0, stuck: 1 }; }
    return { x, v };
  });
  // drop: free fall with constant acceleration onto a floor, restitution e. x = fraction of the fall.
  const dropFall = (L, a, e) => bake(1.0, 1 / 960, () => ({ x: 0, v: 0 }), (s, dt) => {
    if (s.stuck) return s;
    let v = s.v + a * dt, x = s.x + v * dt;
    if (x > L) { x = L - (x - L) * e; v = -v * e; if (Math.abs(v) < 1.5) return { x: L, v: 0, stuck: 1 }; }
    return { x, v };
  });
  const squareDrop = dropFall(2, 110, .14);   // the square settles 2 squares onto the axis
  // flap: elevation phi from the paper, phi'' = -k cos(phi), released near the top, bounces on the paper
  const LIFT = { dur: .5, to: .62, ease: bez(.42, 0, .62, .72) };
  const LIFTV = (() => { const h = 1e-4; return Math.PI * LIFT.to * (LIFT.ease(1) - LIFT.ease(1 - h)) / h / LIFT.dur; })();
  const flapFall = bake(1.4, 1 / 960, () => ({ x: Math.PI * (1 - LIFT.to), v: -LIFTV }), (s, dt) => {
    const k = 26, e = .22;
    if (s.stuck) return s;
    let v = s.v - k * Math.cos(s.x) * dt, x = s.x + v * dt;
    if (x < 0) { x = -x * e; v = -v * e; if (Math.abs(v) < .3) return { x: 0, v: 0, stuck: 1 }; }
    return { x, v };
  });
  // train of boxes: a push, then a constant friction deceleration to rest
  const pushSlide = (() => { const n = 400, a = new Float32Array(n + 1); let s = 0; const v = u => u < .16 ? mj(u / .16) : 1 - (u - .16) / .84; for (let i = 1; i <= n; i++) { s += (v((i - .5) / n)) / n; a[i] = s; } for (let i = 0; i <= n; i++) a[i] /= s; return p => { p = clamp(p); const f = p * n, i = Math.floor(f); return i >= n ? 1 : lerp(a[i], a[i + 1], f - i); }; })();

  const mixHex = (a, b, p) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), c = s => Math.round(lerp((A >> s) & 255, (B >> s) & 255, p));
    return `rgb(${c(16)},${c(8)},${c(0)})`; };
  const letGo = bez(.5, 0, .9, .55);   // a line that lets go: it gathers speed and leaves, it does not settle

  // ---------- timeline (seconds, film time; the page cut plays a map of it, see PAGE_MAP)
  const T = {
    grid: [.15, 1.3], margin: [1.05, 1.5],
    tl: [1.3, 1.95], tlTicks: [1.45, 2.15], years: [2.0, 2.18, 2.36],
    mark: { show: 2.55, moves: [[6.4, 7.0], [14.2, 14.8], [23.15, 23.7]] },
    y2026: [23.2, .35],
    lock: { bars: [2.85, 2.95, 3.12], barDur: .55, l1: [3.45, 3.95], l2: [3.8, 4.3] },
    m16: 4.3,
    sq: { target: 7.15, notes: 7.5, squash: 8.15, erase: [8.85, 9.6] },
    cam1: [9.4, 10.4], cam2: [13.95, 14.95],
    // 2020: the side marks pop out of the black mark, land, then snap back into it
    trio: { anti: 10.46, pop: 10.58, snap: 12.95, pull: .14, fall: .28 }, trioNotes: 11.05,
    // 2025: the bars are cut at the axis, the halves slide along the grid into the stem columns, the stems grow
    // to cap height (TWO up, MIN down); then the parts that are not vertical are built between them, pencil first
    gen: { guides: 14.9, cols: 15.3, cut: [15.62, 15.98], drop: 16.0,
      slide: { sq: 16.3, b2t: 16.44, b1t: 16.36, b2b: 16.4, b1b: 16.52 }, dupGap: .05,
      grow: { T: 17.48, Ol: 17.54, Or: 17.6, I: 17.62, Nl: 17.68, Nr: 17.9 }, growDur: .72,
      build: 18.2, compass: 18.62,
      ink: { T: 19.1, Otop: 19.26, Obot: 19.42, W: 19.36, M: 19.5, N: 19.64 }, inkEnd: 20.42, widths: 22.0 },   // v7: the finished wordmark holds 1.58 s (was .33)
    // v7: everything from here on runs 1.25 s later (the hold after the wordmark inks)
    lab: { red: [23.7, 24.5], guides: 24.65, grow: [24.8, 26.0], out: [26.8, 27.3], black: [26.85, 27.65] },
    // v6 box colours: each one whips in and hits ("pam-pam"), the next slams in over it, then the stack whips out
    box: { t0: 27.7, hits: [27.87, 28.29, 28.71], travel: .17, out: [29.23, 29.47] },
    camLab: [24.1, 24.9], camBox: [26.85, 27.65], cam3: [29.5, 30.2],
    end: { guides: 32.1, flip: 32.45, dims: 33.45, fade: [1e9, 1e9 + 1] },
    // v8: TWO MIN on its own. As the box colours whip out the notebook lets go of everything it was holding: the
    // grid un-rules itself (the columns lift first, then the rows run off, the reverse of how it was ruled in), the
    // margin line and the timeline go, the paper clears to white. TWO MIN, black, alone, for a second. The board
    // then pushes in over the clean page and the timeline is printed back with it
    clean: { out: [29.38, 30.08], hold: 31.1 },
    // v7 ending: now on the timeline, the page becomes the Blueprint board, and TWO MIN itself turns into the
    // title. The wordmark rewinds to its six stems; the stems slide along the rows and print copies of themselves
    // into the title's columns (same stem, same cap: 3 and 19); MIN rises into TWO's row; the letters grow their
    // arms and bowls out of the stems, ink black, and the title settles to the head of the card.
    // v8: everything from the board on runs .35 s later; "now" is written once the board has printed the timeline
    now: { label: 31.5, move: 31.66 },
    board: [31.1, 31.85],
    mt: { u: [31.95, 32.45], s0: 32.45, lift: [33.27, 33.69], cam: [32.65, 33.85], ink: 33.85, settle: [34.8, 35.5] },
    body: [35.4, 36.95],
    card: { rule: 36.95, flood: [37.07, 37.57], fold: [37.25, 38.0] }
  };
  T.endT = T.card.fold[1];                         // the card is complete
  // v8.7: the film skips the 1.4 s the box colours took. 27.98 and 29.38 are the same frame without them (TWO MIN
  // black on the notebook, back on the wordmark hold), so the film plays t up to 27.98 and t + 1.4 after it
  const FWARP = { at: 27.98, d: 1.4 };
  const filmT = t => t < FWARP.at ? t : t + FWARP.d;
  T.mark.moves.push([T.now.move, T.now.move + .55]);
  // the page cut: page time -> film time, piecewise linear. Holds and notes run fast, the physical moments
  // (bars, squash, pop, snap, stems) close to real time; LAB and the box colours are left out (one cut, at 23.15,
  // where the frame is the same: the black wordmark on the end camera hold, the 2025 pencil already gone).
  // v7: the page plays the morph close to real time.
  // v8: the clean TWO MIN beat plays at real time on the page (its hold .85 s), so the rest gives a little back:
  // the snap-back hold -.15 s, the hold on the inked wordmark .64 s (was 1.14; its notes fade at 21.3 on the page and
  // the widths are not written, so the cut from 21.8 to 23.15 is the same frame), the box colours at 1.17x, the
  // morph at 1.79x (was 1.6x), the settle .45 s. The cut is 15.97 s (v7: 15.83)
  // v8.7: LAB is in (Daniel): from the inked wordmark (23.15, the same frame as 21.8 on the page) the marker moves to
  // 2026, TWO MIN turns red and LAB grows (1.2x), the short hold on TWO MIN LAB (2x), it goes back to black (1.2x), a
  // breath, then the cut over the box colours (27.98 to 29.38, the same frame without them) into the clean beat.
  // The cut is 18.0 s (v8.6: 15.97)
  const PAGE_MAP = [[0, 0], [.7, 2.15], [1.6, 4.3], [2.1, 6.4], [2.6, 7.15], [3.05, 8.1], [3.65, 8.85], [3.95, 9.6],
    [4.3, 10.46], [5.15, 11.6], [5.5, 12.95], [6.0, 13.6], [6.35, 14.95], [8.71, 20.42], [9.05, 21.3], [9.35, 21.8],
    [9.35, 23.15], [9.8, 23.7], [11.7, 26.0], [12.1, 26.8], [12.8, 27.65], [12.98, 27.98], [12.98, 29.38],
    [13.43, 30.08], [14.28, 31.1], [14.78, 31.85], [16.43, 34.8], [16.88, 35.5], [17.4, 36.95], [18.1, T.endT]];
  const PAGE_END = PAGE_MAP[PAGE_MAP.length - 1][0];
  function pageTime(tau) {
    if (tau <= 0) return 0;
    for (let i = 1; i < PAGE_MAP.length; i++) {
      const [a0, b0] = PAGE_MAP[i - 1], [a1, b1] = PAGE_MAP[i];
      if (tau <= a1 && a1 > a0) return b0 + (b1 - b0) * (tau - a0) / (a1 - a0);
    }
    return T.endT + (tau - PAGE_END);
  }

  // ---------- frame layout. v8.5: one notebook grid per size, and everything on it.
  // G.L is the base square in device px. Every camera hold uses a square of L / 2^k and a centre on a whole square,
  // and the stage centre (Xc, gy) is a grid line crossing, so every hold's grid holds the lines of the L lattice through
  // (Xc, gy). The margin column (red line, timeline rule, ticks, label baselines, marker) is built on that lattice.
  // The film is one square (18 px) throughout. On the page the content is centred on the stage centre.
  const LAY = {}, G = { L: 18, Y: 4, k: {} };
  const HC = { h16: [-37, 25], trio: [-35, 25], snap: [-35, 22], gen: [-36, 19], lab: [-26, 24], box: [-36, 19], end: [-36, 19], title: [-36, 10] };
  const HOLD = {};
  // page: what has to fit in each hold (world), around its centre, clear of the margin column
  const BOXW = {
    h16: [-46.5, -27, 11, 39], trio: [-81, 7, 9, 41], trioP: [-62, -12.5, 9, 37], snap: [-41, -30, 14, 29],
    gen: [-56, -16, -3, 42], title: [-78, 6.5, -1.5, 20.7], lab: [-54, 2, -2, 49]
  };
  const SMAX = { h16: 20, trio: 20, gen: 11.5, lab: 11.5, title: 18 }, WGT = { h16: 1.5, trio: 2, gen: 5, title: 1 }, WSOC = { h16: 1.5, trio: 3, gen: 4, lab: 3, title: 1 }, PADF = { h16: .07, trio: .05, gen: .07, lab: .04, title: .05 };
  // v9.0: the timeline has a mode per format. col: the film's margin column (labels | red line | rule), unchanged.
  // small: the page on wide screens, a short quiet axis in the margin, the marker left of it, the years typed right of it.
  // none: the page on phones, no timeline (the red margin line stays, nothing is fitted round it). bottom: the 4:5, a
  // ruler along the foot of the frame, the years under it, the marker above, the content centred over it.
  let TLM = 'col';
  function column(L, Sl, cw, k) {
    const pad = Math.min(28, Math.max(8, cw * .016));
    const chh = (H - BINS - RESERVE) / k;
    const xmAt = x => LAY.gx - Math.floor((LAY.gx - x) / L) * L;            // the first lattice line at or right of x
    if (TLM === 'small') {
      // the axis about 40% of the stage height (v8.8: 88%), one tick a grid line, the years at 11.5 to 13 css px
      // the red line a square further out, the axis two squares in: the marker rides between them, clear of both
      const xm = xmAt(Math.max(8 * k, pad * k - L)), xr = xm + 2 * L, U = 4 * k, px = Math.max(11.5, Math.min(13, cw * .0085)) * k;
      const wm = TW.on ? Math.max(...['2016', '2020', '2025', '2026', NOW].map(twW)) * px : 3.5 * px;
      const Y = Math.max(1, Math.min(4, Math.floor(chh * .4 * k / L / 11))), St = Y * L / 8;
      const xLab = Math.round(xr + 1.15 * U + 5 * k);
      return { xm, xr, xLab, Y, St, U, px, m: 7 * k, colR: Math.round(xLab + wm * 1.14 + 4 * k) };
    }
    if (TLM === 'none') { const xm = xmAt(pad * k + (SAFE ? SAFE.x0 : 0)); return { xm, xr: 0, xLab: 0, Y: 1, St: L / 8, U: 4 * k, px: 0, colR: xm }; }
    if (TLM === 'bottom') {
      // squares a year: as many as fit the frame's width with a label's half and a square to spare each side
      // (11 years and a square for the arrow, 12k px to spare each side: 3 at 1080). The years at 31 px (11.5 css px
      // when the frame is seen 400 px wide), so 2025 and 2026, a year apart, keep a clear gap
      const px = 31 / 3 * k, X = Math.max(1, Math.floor((W - 24 * k) / (12 * L))), St = X * L / 8;
      const U = 5 * k, m = 9 * k;
      // the content centre: the middle of the band between the top reserve and the strip (whole squares under the title)
      const dq = TOPMAX > 0 ? Math.round(TOPMAX / 2 / L) * L : 0;
      const stripH = 2 * L + 8 * k + .35 * U + 1.6 * m + 6 * k;                 // underline to marker top, about
      const cy0 = Math.round((RESERVE + (H - BINS - stripH)) / 2);
      const gy = cy0 - dq, yc0 = gy + dq;
      const R = yc0 + Math.floor((H - BINS - 2 * L - 8 * k - yc0) / L) * L;   // the rule on a lattice line, the baseline two under
      const top = Math.round(R - .35 * U - 1.6 * m - 6 * k);
      return { xm: xmAt(pad * k), xr: 0, xLab: 0, Y: X, St, U, px, m, colR: 0, gy, R, top, bot: top };
    }
    // col (the film): labels | red line | rule, one square apart
    const wm = TW.on ? Math.max(...['2016', '2020', '2025', NOW].map(twW)) * twPx(Sl, 1) : 3.5 * Sl;
    const gap = Math.round(Math.max(4.5, .5 * Sl) * k), xLabMin = (pad + wm * 1.08) * k;
    const xm = LAY.gx - Math.floor((LAY.gx - xLabMin - gap) / L) * L;
    const Y = Math.max(1, Math.min(8, Math.floor((chh * .88 * k / L - 2) / 11)));
    const St = Y * L / 8;
    return { xm, xr: xm + L, xLab: xm - gap, Y, St, U: St, px: twPx(Sl, k), m: 9 * k, colR: Math.round(xm + L + 3.4 * St) };
  }
  function fitS(b, c, col, L, Xc, padF) {
    const X1 = SAFE ? SAFE.x1 : W, Y0 = SAFE ? SAFE.y0 : 0, Y1 = SAFE ? SAFE.y1 : H - BINS;
    const pf = padF * (SAFE ? Math.min(X1 - SAFE.x0, Y1 - Y0) : Math.min(W, H)), gx = 6 * DPR + pf, top = Y0 + RESERVE + 6 * DPR + pf, bot = (col.bot != null ? col.bot : Y1) - 6 * DPR - pf;
    const cy = (col.gy != null ? col.gy : LAY.gy) + (TOPMAX > 0 ? Math.round(TOPMAX / 2 / L) * L : 0);
    const sx = Math.min((Xc - col.colR - gx) / Math.max(1e-6, c[0] - b[0]), (X1 - gx - Xc) / Math.max(1e-6, b[1] - c[0]));
    const sy = Math.min((cy - top) / Math.max(1e-6, c[1] - b[2]), (bot - cy) / Math.max(1e-6, b[3] - c[1]));
    return Math.min(sx, sy);
  }
  function layout() {
    const cw = W / DPR, k = DPR;
    const Sl = Math.min(15, Math.max(9, cw * .011));                         // year label: px per x-height
    LAY.Sl = Sl * k;
    LAY.gx = Math.round(W / 2); LAY.gy = Math.round((H - BINS) / 2);          // the grid's origin: the stage centre
    if (SAFE) { LAY.gx = Math.round((SAFE.x0 + SAFE.x1) / 2); LAY.gy = Math.round((SAFE.y0 + SAFE.y1) / 2); }
    const narrow = FIT && cw < 700;
    // v9.2: the film takes the page's small axis when its harness asks (Daniel: „Yes, align it”); col stays available
    TLM = !FIT ? (opts.tlm === 'small' ? 'small' : 'col') : SOC ? 'bottom' : narrow ? 'none' : 'small';
    let best = null;
    const trial = L => {
      const col = column(L, Sl, cw, k);
      // the content centre: the stage centre; on narrow screens a lattice line near the middle of the area right of the
      // margin column (the column takes a fifth of a phone's width), with tighter padding
      // v9.0: no column on phones or in the 4:5, so the content centre is the stage centre everywhere
      const Xc = LAY.gx;
      const kk = (b, h) => {
        const sf = Math.min(fitS(b, HC[h], col, L, Xc, PADF[h] * (narrow ? .6 : 1)) * 1.04, SMAX[h] * k);
        let q = 0; while ((L / 2 ** q > sf || (L / 2 ** q) % 1) && q < 5) q++;
        return (L / 2 ** q) % 1 ? 99 : q;                                     // every hold's square a whole device px
      };
      const ks = { h16: kk(BOXW.h16, 'h16'), gen: kk(BOXW.gen, 'gen'), title: kk(BOXW.title, 'title') };
      // v8.7: the trio keeps one arrangement everywhere, fixed in squares (houses 5 squares off the black mark), so on
      // wide screens it stays grouped round the centre
      const portrait = true; ks.trio = kk(BOXW.trioP, 'trio');
      // the 2020 snap (the black mark alone) comes in as close as the wordmark that follows it, never wider than the trio
      ks.snap = Math.min(ks.trio, Math.max(ks.gen, kk(BOXW.snap, 'trio')));
      // v8.7: TWO MIN LAB (on the page again) as close as the wordmark, or a step back where it is wider than the stage
      ks.lab = Math.max(ks.gen, kk(BOXW.lab, 'lab'));
      const S = h => ks[h] > 50 ? 0 : L / 2 ** ks[h];
      // scored: log size, the wordmark, box and card weigh most (5), then the trio (2), the 2016 lockup (1.5), the title (1)
      const bad = (TLM === 'col' && col.Y < 2) || Object.values(ks).some(q => q > 50);
      // and each extra square size (a zoom between holds) costs .6: one grid throughout wins when it costs little
      // v8.9, the 4:5: TWO MIN LAB is scored too, and the trio and LAB weigh nearly as much as the wordmark, so they are not
      // left a zoom level smaller than it (the brief: fitted to the width, not tiny)
      const HS = SOC ? ['gen', 'trio', 'h16', 'title', 'lab'] : ['gen', 'trio', 'h16', 'title'], WG = SOC ? WSOC : WGT;
      const nS = new Set(HS.map(S)).size;
      // v9.0: the page's smaller axis frees about 16 css px, which tipped 1440 and 1536 into a two-grid layout by .3;
      // on wide screens a second square size now has to buy a full point (the v8.8 composition stays)
      const key = bad ? [-1e9] : [HS.reduce((a, h) => a + WG[h] * Math.log2(S(h)), 0) - (TLM === 'small' ? 1 : .6) * (nS - 1), -L];
      return { L, col, ks, key, portrait, Xc };
    };
    const better = (a, b) => a[0] > b[0] + 1e-9 || (Math.abs(a[0] - b[0]) <= 1e-9 && (a[1] || 0) > (b[1] || 0));
    if (!FIT) best = Object.assign(trial(18 * k), { ks: { h16: 0, trio: 0, snap: 0, gen: 0, lab: 0, title: 0 }, portrait: true });
    // v9.0: the 4:5 keeps its 28/14/7 grid (v8.9); without the column the score alone would take 32 (16 px squares), off the brief's grid
    else if (SOC && W === 1080) best = trial(28);
    else for (let L = 8 * k; L <= 30 * k; L++) {
      const r = trial(L, 0); if (opts.trials) opts.trials.push([L, r.key[0], JSON.stringify(r.ks)]); if (!best || better(r.key, best.key)) best = r;
    }
    G.L = best.L; G.k = best.ks; const C = best.col;
    G.Y = C.Y; LAY.St = C.St; LAY.xm = C.xm; LAY.xr = C.xr; LAY.xLab = C.xLab; LAY.colR = C.colR; LAY.Xc = best.Xc;
    LAY.tlm = TLM; LAY.U = C.U; LAY.px = C.px; LAY.m = C.m; LAY.R = C.R; LAY.top = C.top;
    if (C.gy != null) LAY.gy = C.gy;
    LAY.n0 = -Math.round(11 * C.Y / 2);                                       // the 2016 line, in squares from gy
    LAY.lite = narrow;                                                      // phones: a lighter grid
    LAY.portrait = FIT && best.portrait;
    const Sh = h => G.L / 2 ** (G.k[h] || 0);
    ['h16', 'trio', 'snap', 'gen', 'lab', 'box', 'end', 'title'].forEach(h => {
      const kh = (h === 'box' || h === 'end') ? 'gen' : h;
      HOLD[h] = { c: HC[h], S: Sh(kh) };
    });
  }
  // the title's top inset moves the content down by whole squares (interpolated while it changes), so at rest the
  // grid is on the lattice with the title and without it
  const dyQ = () => TOPMAX > 0 ? Math.round(clamp(INSET / TOPMAX) * Math.round(TOPMAX / 2 / G.L) * G.L) : 0;
  const yc = () => LAY.gy + dyQ() - Math.round(DYNB / 2);
  const tlY0 = () => yc() + LAY.n0 * G.L - LAY.St;                    // timeline unit 0 (2016 is unit 1, on a line)

  // ---------- camera (S = px per square, c = world point at the stage centre). Holds land on whole squares.
  const CK = (t, h) => ({ t, h });
  const camKeys = early => [
    CK(0, 'h16'), CK(T.cam1[0], 'h16'), CK(T.cam1[1], 'trio'), CK(12.72, 'trio'), CK(13.2, 'snap'), CK(T.cam2[0], 'snap'), CK(T.cam2[1], 'gen'),
    CK(T.camLab[0], 'gen'), CK(T.camLab[1], 'lab'), CK(T.camBox[0], 'lab'), CK(T.camBox[1], 'box'),
    CK(T.cam3[0], 'box'), CK(T.cam3[1], 'end'),
    // v8.9, the 4:5: the title is twice as wide as the frame holds at the wordmark's square, so the camera steps back
    // while TWO MIN rewinds to its stems, and the stems lay the title columns inside the frame
    ...(early ? [CK(T.mt.u[0], 'end'), CK(T.mt.u[0] + .8, 'title')] : [CK(T.mt.cam[0], 'end'), CK(T.mt.cam[1], 'title')]),
    CK(T.mt.settle[0], 'title'), CK(T.mt.settle[1], 'end')
  ];
  // v9.0: the page on phones (no column now, so the title morph ran past both edges) steps back early too, like the 4:5
  const CAM_A = camKeys(SOC), CAM_B = camKeys(true);
  // v9.3: the phone video hands over to the canvas on the clean beat (TWO MIN black on white, nothing else drawn). The
  // canvas takes the video's pose for TWO MIN there (POSE: square and origin in device px) and holds it until the
  // camera steps back for the title, which then starts from it; from the title on the page is its own again
  let POSE = null;
  const holdAt = (CAM, i) => {
    if (POSE && CAM[i].h === 'end' && CAM.findIndex(q => q.h === 'title') > i)
      return { c: [(LAY.Xc - POSE.ox) / POSE.S, (yc() - POSE.oy) / POSE.S], S: POSE.S };
    return HOLD[CAM[i].h];
  };
  function camAt(t) {
    const CAM = TLM === 'none' ? CAM_B : CAM_A;
    for (let i = 0; i < CAM.length - 1; i++) {
      const a = holdAt(CAM, i), b = holdAt(CAM, i + 1), ta = CAM[i].t, tb = CAM[i + 1].t;
      if (t <= tb) {
        const p = t <= ta ? 0 : mj((t - ta) / (tb - ta));
        if (p <= 0) return { c: a.c, S: a.S };
        if (p >= 1) return { c: b.c, S: b.S };
        // log-zoom; the centre moves so that the world point under the stage centre travels on a straight screen path
        const S = Math.exp(lerp(Math.log(a.S), Math.log(b.S), p));
        return { c: [lerp(a.c[0], b.c[0], p), lerp(a.c[1], b.c[1], p)], S };
      }
    }
    const h = HOLD[CAM[CAM.length - 1].h]; return { c: h.c, S: h.S };
  }
  let CUR = null;
  const TF = () => ({ S: CUR.S, ox: LAY.Xc - CUR.c[0] * CUR.S, oy: yc() - CUR.c[1] * CUR.S });
  function setTF(g, tf) { g.setTransform(tf.S, 0, 0, tf.S, tf.ox, tf.oy); }
  function setWorld(g) { setTF(g, TF()); }
  function view() { const tf = TF(); return { x0: -tf.ox / tf.S, x1: (W - tf.ox) / tf.S, y0: -tf.oy / tf.S, y1: (H - tf.oy) / tf.S }; }
  const scaled = (tf, cx, cy, k) => ({ S: tf.S * k, ox: tf.ox + cx * (1 - k) * tf.S, oy: tf.oy + cy * (1 - k) * tf.S });

  // ---------- textures
  function noiseCanvas(n, seed, fn) {
    const c = document.createElement('canvas'); c.width = c.height = n;
    const g = c.getContext('2d'), id = g.createImageData(n, n), r = rng(seed);
    for (let i = 0; i < n * n; i++) { const [v, a] = fn(r()); id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = a; }
    g.putImageData(id, 0, 0); return c;
  }
  const texFine = noiseCanvas(256, 11, r => [r > .5 ? 255 : 0, Math.floor(Math.abs(r - .5) * 2 * 255)]);
  const texMottle = noiseCanvas(64, 23, r => [r > .5 ? 255 : 30, Math.floor(Math.abs(r - .5) * 2 * 255)]);
  const texTooth = noiseCanvas(256, 37, r => [0, r < .42 ? 0 : Math.floor(Math.min(1, (r - .42) * 1.9) * 255)]);
  const PATS = new Map();   // one pattern per (context, texture), its matrix set per use
  function pat(g, tex, texel, ox = 0, oy = 0) {
    let m = PATS.get(g); if (!m) PATS.set(g, m = new Map());
    let p = m.get(tex); if (!p) m.set(tex, p = g.createPattern(tex, 'repeat'));
    p.setTransform(new DOMMatrix().translateSelf(ox, oy).scaleSelf(texel, texel)); return p;
  }

  // ---------- pencil groups: each beat's construction fades to a ghost when the story moves on
  const GROUPS = {
    tl: [], g16: [[6.35, 6.95, .14], [9.2, 9.7, 0]], g20: [[9.2, 9.7, 0]], trio: [[12.85, 13.2, 0]],
    // page: the 2025 pencil is gone before the cut at 23.15 (the film keeps a ghost of it under LAB)
    gen: PAGE ? [[21.3, 21.8, 0]] : [[23.1, 23.65, .1], [26.75, 27.45, 0]], lab: [[26.7, 27.2, 0]], box: [], end: []
  };
  let GA = 1;
  function groupAlpha(g, t) {
    let a = 1; GROUPS[g].forEach(([t0, t1, to]) => { const p = mj(prog(t, t0, t1)); if (p > 0) a = lerp(a, to, p); });
    return a * (1 - mj(prog(t, T.end.fade[0], T.end.fade[1])));
  }

  // ---------- pencil primitives (world units)
  const PW = .07;   // pencil line width in squares (about 1.3 px at 18 px per square)
  function rule(x0, y0, x1, y1, p, o = {}) {
    if (p <= 0 || GA <= 0) return;
    const a = Math.min(1, (o.a == null ? .62 : o.a) * 1.15) * GA, w = o.w || PW, seed = o.seed || 1;
    const len = Math.hypot(x1 - x0, y1 - y0); if (len < 1e-6) return;
    const n = Math.max(2, Math.ceil(len / .5));
    pc.lineCap = 'butt'; pc.strokeStyle = o.color || GR; pc.lineWidth = w;
    for (let i = 0; i < n; i++) {
      const s0 = i / n; if (s0 >= p) break;
      const s1 = Math.min((i + 1) / n, p), sm = (s0 + s1) / 2;
      const press = (0.55 + 0.45 * Math.pow(Math.sin(Math.PI * clamp(sm)), 0.3)) * (1 + .12 * noise1(i * .7, seed));
      pc.globalAlpha = clamp(a * press);
      pc.beginPath(); pc.moveTo(x0 + (x1 - x0) * s0, y0 + (y1 - y0) * s0); pc.lineTo(x0 + (x1 - x0) * s1, y0 + (y1 - y0) * s1); pc.stroke();
    }
    pc.globalAlpha = 1;
  }
  function partialPoly(g, pts, p) {
    if (p <= 0 || pts.length < 2) return;
    let tot = 0; const seg = [];
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); tot += l; }
    let rem = tot * clamp(p);
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      if (rem >= seg[i - 1]) { g.lineTo(pts[i][0], pts[i][1]); rem -= seg[i - 1]; }
      else { const f = rem / seg[i - 1]; g.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)); break; }
    }
    g.stroke();
  }
  function freehand(pts, p, o = {}) {
    if (p <= 0 || GA <= 0) return;
    pc.strokeStyle = GR; pc.globalAlpha = (o.a == null ? .7 : o.a) * GA; pc.lineWidth = o.w || PW;
    pc.lineCap = 'round'; pc.lineJoin = 'round'; partialPoly(pc, pts, p); pc.globalAlpha = 1;
  }
  function ellPts(cx, cy, rx, ry, a0, a1, n = 48) { const o = []; for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); } return o; }
  function arcPts(cx, cy, r, a0, a1, n = 48) { const o = []; for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; o.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return o; }
  function prick(x, y, a = .7) { if (GA <= 0) return; pc.globalAlpha = a * GA; pc.fillStyle = GR; pc.beginPath(); pc.arc(x, y, .07, 0, Math.PI * 2); pc.fill(); pc.globalAlpha = 1; }
  function cross(x, y, p, s = .55) { rule(x - s, y, x + s, y, p, { a: .6, seed: x * 3 + y }); rule(x, y - s, x, y + s, p, { a: .6, seed: x * 5 + y }); }
  function slash(x, y, p, a = .75) { if (p <= 0) return; const s = .24; rule(x - s, y + s, x - s + 2 * s * p, y + s - 2 * s * p, 1, { a, w: PW * 1.1, seed: x * 9 + y }); }
  function arrowHead(x, y, ang, a = .75, s = .42) { if (GA <= 0) return; pc.globalAlpha = a * GA; pc.fillStyle = GR; pc.beginPath(); pc.moveTo(x, y); pc.lineTo(x - s * Math.cos(ang - .3), y - s * Math.sin(ang - .3)); pc.lineTo(x - s * Math.cos(ang + .3), y - s * Math.sin(ang + .3)); pc.closePath(); pc.fill(); pc.globalAlpha = 1; }
  function check(x, y, p, s = .7) { freehand([[x, y - .45 * s], [x + .32 * s, y], [x + .95 * s, y - 1.05 * s]], handEase(p), { a: .78, w: PW * 1.2 }); }
  function hatch(x0, y0, x1, y1, sp, a, w, seed, reveal = 1) {
    pc.strokeStyle = GR; pc.lineWidth = w; pc.lineCap = 'round';
    const c0 = x0 - y1, c1 = x1 - y0, n = Math.ceil((c1 - c0) / sp);
    for (let i = 0; i <= n; i++) {
      const q = clamp(reveal * (n + 4) - i, 0, 1); if (q <= 0) break;
      const c = c0 + i * sp + .03 * noise1(i * 1.3, seed);
      const ya = Math.max(y0, x0 - c), yb = Math.min(y1, x1 - c); if (yb <= ya) continue;
      const xa = c + ya, xb = c + yb;
      pc.globalAlpha = a * GA * (.8 + .2 * noise1(i * .9, seed + 3));
      pc.beginPath(); pc.moveTo(xb, yb); pc.lineTo(lerp(xb, xa, q), lerp(yb, ya, q)); pc.stroke();
    }
    pc.globalAlpha = 1;
  }
  // seismic ring: rectangle k squares out from a box (edges on grid lines), drawn as a tremor that decays into
  // the grid line while it fades. Rings leave one after another, like the waves of a quake.
  function ripple(t, t0, box, n, amp, seed, unitPx) {
    for (let k = 1; k <= n; k++) {
      const age = t - (t0 + (k - 1) * .045), L = .62; if (age < 0 || age > L) continue;
      const f = age / L, a = amp * Math.pow(1 - f, 1.5) * (1 - .45 * (k - 1) / n) * clamp(age / .04);
      if (a <= .01) continue;
      const x0 = box[0] - k, y0 = box[1] - k, x1 = box[2] + k, y1 = box[3] + k, w = .34 * Math.pow(1 - f, 2.2);
      const pts = [], per = 2 * (x1 - x0 + y1 - y0), N = Math.ceil(per / .2);
      for (let i = 0; i <= N; i++) {
        let d = per * i / N, x, y, nx, ny;
        if (d < x1 - x0) { x = x0 + d; y = y0; nx = 0; ny = -1; }
        else if ((d -= x1 - x0) < y1 - y0) { x = x1; y = y0 + d; nx = 1; ny = 0; }
        else if ((d -= y1 - y0) < x1 - x0) { x = x1 - d; y = y1; nx = 0; ny = 1; }
        else { d -= x1 - x0; x = x0; y = y1 - d; nx = -1; ny = 0; }
        const tr = w * Math.sin(per * i / N * 3.1 - age * 46 + seed * 1.7 + k) * (.75 + .25 * noise1(i * .37, seed + k));
        pts.push([x + nx * tr, y + ny * tr]);
      }
      pc.strokeStyle = GR; pc.globalAlpha = a; pc.lineWidth = unitPx ? 1.7 * DPR / unitPx * (1.5 - .5 * f) : PW * (1.5 - .5 * f); pc.lineJoin = 'round'; pc.lineCap = 'round';
      pc.beginPath(); pts.forEach(([x, y], i) => i ? pc.lineTo(x, y) : pc.moveTo(x, y)); pc.stroke(); pc.globalAlpha = 1;
    }
  }
  // a dimension: extension lines, the line, slashes at the ends, the label (on a grid line)
  function dimH(x0, x1, y, t0, o = {}) {
    const e0 = o.e0 == null ? y + 1.4 : o.e0, sp = .35;
    rule(x0, e0, x0, y - .35, mj(prog(t0, 0, .18)), { a: .42, seed: x0 * 7 + 1 });
    rule(x1, o.e1 == null ? e0 : o.e1, x1, y - .35, mj(prog(t0, .04, .22)), { a: .42, seed: x1 * 7 + 2 });
    rule(x0 - sp, y, x1 + sp, y, mj(prog(t0, .08, .08 + Math.min(.45, .12 + (x1 - x0) * .02))), { a: .64, seed: x0 + x1 });
    slash(x0, y, mj(prog(t0, .3, .38))); slash(x1, y, mj(prog(t0, .33, .41)));
  }
  function dimV(x, y0, y1, t0, o = {}) {
    const e0 = o.e0 == null ? x - 1.4 : o.e0, sp = .35, d = Math.sign(x - e0) || 1;
    rule(e0, y0, x + d * .35, y0, mj(prog(t0, 0, .18)), { a: .42, seed: y0 * 7 + 3 });
    rule(o.e1 == null ? e0 : o.e1, y1, x + d * .35, y1, mj(prog(t0, .04, .22)), { a: .42, seed: y1 * 7 + 4 });
    rule(x, y0 - sp, x, y1 + sp, mj(prog(t0, .08, .08 + Math.min(.45, .12 + (y1 - y0) * .02))), { a: .64, seed: y0 + y1 + x });
    slash(x, y0, mj(prog(t0, .3, .38))); slash(x, y1, mj(prog(t0, .33, .41)));
  }

  // ---------- handwriting: annotations are baked once, written stroke by stroke
  const XS = .75;
  const annos = [];
  function anno(text, x, y, t0, o = {}) {
    const size = o.size || XS;
    const lay = HAND.layout(text, x, y, size, o.seed || (annos.length * 13 + 5), { align: o.align, slant: o.slant, track: o.track });
    const A = { lay, size, t0, dur: o.dur || Math.max(.22, .055 * text.length + .08), a: o.a || .95, g: o.g, w: o.w || PW * 1.4, color: o.color, keep: o.keep };
    const lift = .22 * lay.total / Math.max(1, lay.strokes.length);
    let acc = 0; const sl = lay.strokes.map(s => { const st = acc; acc += s.l + lift; return [st, st + s.l]; });
    A.alloc = sl.map(([s0, s1]) => [s0 / acc, s1 / acc]);
    A.right = o.align === 'center' ? x + lay.width / 2 : o.align === 'right' ? x : x + lay.width;
    annos.push(A); return A;
  }
  function drawAnno(g, A, t, alpha = 1) {
    A.hid = false;
    const p = prog(t, A.t0, A.t0 + A.dur); if (p <= 0 || alpha <= 0) return;
    // page: a note too small to read on this screen is left out (x-height under 6 css px); the timeline keeps its own scale
    if (FIT && !A.keep && A.size * CUR.S < 6 * DPR) { A.hid = true; return; }
    // page: a note is only written where it fits on the stage, right of the timeline column (narrow screens)
    if (FIT && !A.keep) {
      if (!A.bb) { let x0 = 1e9, x1 = -1e9, y1 = -1e9; A.lay.strokes.forEach(st => st.p.forEach(q => { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); })); A.bb = [x0, x1, y1]; }
      const tf = TF(), sx0 = A.bb[0] * tf.S + tf.ox, sx1 = A.bb[1] * tf.S + tf.ox, m = 6 * DPR;
      if (sx0 < LAY.colR + m || sx1 > W - m) { A.hid = true; return; }
      // v9.0, the 4:5: nor over the timeline strip at the foot of the frame
      if (TLM === 'bottom' && A.bb[2] * tf.S + tf.oy > LAY.top - m) { A.hid = true; return; }
    }
    g.strokeStyle = A.color || GR; g.lineWidth = A.w; g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha = A.a * alpha;
    A.lay.strokes.forEach((s, i) => { const [a0, a1] = A.alloc[i]; const q = (p - a0) / (a1 - a0); if (q > 0) partialPoly(g, s.p, handEase(q)); });
    g.globalAlpha = 1;
  }

  // a leader is drawn only with its note: the note whose first stroke starts nearest the leader's start
  function noteHid(list, x, y) {
    let best = null, d = 1e9; list.forEach(a => { const q = a.lay.strokes[0].p[0], dd = Math.hypot(q[0] - x, q[1] - y); if (dd < d) { d = dd; best = a; } });
    return FIT && best && best.hid;
  }
  // ---------- geometry
  const L_ = LOGO.letters, O16 = LOGO.old;
  function letterPath(g, L) {
    g.beginPath();
    L.segs.forEach(s => {
      if (s[0] === 'M') g.moveTo(s[1][0], s[1][1]);
      else if (s[0] === 'L') g.lineTo(s[1][0], s[1][1]);
      else if (s[0] === 'C') g.bezierCurveTo(s[1][0], s[1][1], s[2][0], s[2][1], s[3][0], s[3][1]);
      else g.closePath();
    });
  }
  function wordPath(g) { LOGO.order.forEach(id => { const L = L_[id]; L.segs.forEach((s, i) => { if (s[0] === 'M') g.moveTo(s[1][0], s[1][1]); else if (s[0] === 'L') g.lineTo(s[1][0], s[1][1]); else if (s[0] === 'C') g.bezierCurveTo(s[1][0], s[1][1], s[2][0], s[2][1], s[3][0], s[3][1]); else g.closePath(); }); }); }
  function labPath(g) { LOGO.LAB.forEach(p => { g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); g.closePath(); }); }
  function polyLen(P, closed = true) { let l = 0; for (let i = 1; i < P.length; i++) l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (closed) l += Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]); return l; }
  function clipHalf(P, A, u, s) { // keep points with (p - A).u <= s (Sutherland-Hodgman, one plane)
    const out = [], d = p => (p[0] - A[0]) * u[0] + (p[1] - A[1]) * u[1] - s;
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length], da = d(a), db = d(b);
      if (da <= 0) out.push(a);
      if ((da < 0 && db > 0) || (da > 0 && db < 0)) { const f = da / (da - db); out.push([lerp(a[0], b[0], f), lerp(a[1], b[1], f)]); }
    }
    return out;
  }
  function polyFill(g, P) { if (P.length < 3) return; g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) g.lineTo(P[i][0], P[i][1]); g.closePath(); g.fill(); }
  // the line becomes the letter: every stroke is pushed out of the axis along its own path, at constant width
  function extrudeLetter(g, L, s, only) {
    if (s <= 0) return;
    if (s >= L.len + .01 && only == null) { letterPath(g, L); g.fill('evenodd'); return; }
    g.save(); letterPath(g, L); g.clip('evenodd'); g.strokeStyle = g.fillStyle; g.lineWidth = 1.2 / CUR.S; g.lineJoin = 'miter';
    L.chains.forEach((c, ci) => {
      if (only != null && ci !== only) return;
      let acc = 0;
      c.segs.forEach(sg => {
        const sl = clamp(s - acc, 0, sg.len); acc += sg.len; if (sl <= 0) return;
        if (sg.type === 'lin') {
          const u = [(sg.B[0] - sg.A[0]) / sg.len, (sg.B[1] - sg.A[1]) / sg.len];
          const Q = sl >= sg.len ? sg.P : clipHalf(sg.P, sg.A, u, sl); polyFill(g, Q); if (Q.length > 2) g.stroke();
        } else {
          g.save(); g.beginPath(); g.moveTo(sg.P[0][0], sg.P[0][1]); sg.P.slice(1).forEach(p => g.lineTo(p[0], p[1])); g.closePath(); g.clip();
          const a = sg.a0 + Math.sign(sg.a1 - sg.a0) * sl / sg.rc;
          g.beginPath(); g.moveTo(sg.C[0], sg.C[1]); g.arc(sg.C[0], sg.C[1], 12, sg.a0, a, sg.a1 < sg.a0); g.closePath(); g.fill(); g.stroke();
          g.restore();
        }
      });
    });
    g.restore();
  }

  // ---------- text (Roboto Condensed), set to exact widths on the grid
  const fitCache = new Map();
  function fitText(g, str, weight, x0, x1, base, cap, tf, color, alpha = 1, family = FONT) {
    const px = cap / CAPH * tf.S;
    const key = str + weight + family + px.toFixed(3) + (x1 - x0);
    let f = fitCache.get(key);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    g.font = `${weight} ${px}px ${family}`;
    if (!f) {
      const target = (x1 - x0) * tf.S, n = [...str].length;
      let sp = 0;
      for (let k = 0; k < 3; k++) { g.letterSpacing = sp + 'px'; const m = g.measureText(str); const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight; sp += (target - w) / Math.max(1, n - 1); }
      g.letterSpacing = sp + 'px'; const m = g.measureText(str);
      f = { sp, left: m.actualBoundingBoxLeft }; fitCache.set(key, f); if (fitCache.size > 4000) fitCache.clear();
    }
    g.letterSpacing = f.sp + 'px'; g.fillStyle = color; g.globalAlpha = alpha; g.textBaseline = 'alphabetic';
    g.fillText(str, x0 * tf.S + tf.ox + f.left, base * tf.S + tf.oy);
    g.restore();
  }

  // ---------- annotations, declared once
  const G16 = 'g16', G20 = 'g20', GT = 'trio', GG = 'gen', GLB = 'lab', GE = 'end';
  const M16 = T.m16;
  const A16 = [
    anno('3', -39.5, 11, M16 + .45, { align: 'center', g: G16 }), anno('1', -37.5, 11, M16 + .55, { align: 'center', g: G16 }),
    anno('3', -35.5, 11, M16 + .65, { align: 'center', g: G16 }), anno('1', -33.5, 11, M16 + .75, { align: 'center', g: G16 }),
    anno('2', -32, 11, M16 + .85, { align: 'center', g: G16 }),
    anno('15', -43.6, 22, M16 + 1.1, { align: 'right', g: G16 }),
    anno('4', -28.4, 16.6, M16 + 1.45, { g: G16 }),
    anno('2', -32, 22, M16 + 1.6, { align: 'center', g: G16 }),
    anno('tick 22 × 54 px', -25.5, 21, M16 + 1.75, { g: G16 }),
    anno('= 2 × 4 squares', -25.5, 23, M16 + 2.3, { g: G16 }),
    anno('19½', -36.75, 40, M16 + 1.25, { align: 'center', g: G16 }),
    anno('roboto condensed 400', -47.6, 33, M16 + 1.55, { align: 'right', g: G16 }),
    anno('300, tracked', -47.6, 36, M16 + 2.05, { align: 'right', g: G16 })
  ];
  const S20 = T.sq;
  const A20 = [
    anno('3', -31.5, 9, S20.target + .55, { align: 'center', g: G20 }),
    anno('3', -26.4, 16, S20.target + .7, { g: G20 }),
    anno('tick 2 × 4 → square 3 × 3', -25.5, 25, S20.notes, { g: G20 }),
    anno('every edge on a line', -25.5, 27, S20.notes + .75, { g: G20 })
  ];
  const XT = 1.35;
  const TR = T.trio;
  const ATR = [
    anno('2020 · two by two', -35, 9, T.trioNotes, { align: 'center', size: XT, g: GT, dur: .7 }),
    anno('espresso bar · orange', -53, 39, T.trioNotes + .25, { align: 'center', size: XT * .85, g: GT, dur: .75 }),
    anno('coffee and vintage · sage', -22, 39, T.trioNotes + .45, { align: 'center', size: XT * .85, g: GT, dur: .8 }),
    anno('same mark, new houses', -35.5, 43, T.trioNotes + .7, { align: 'center', size: XT, g: GT, dur: .75 }),
    anno('same bars, same height', -35.5, 45.5, T.trioNotes + .95, { align: 'center', size: XT * .85, g: GT, dur: .75 })
  ];
  const GN = T.gen;
  const AGEN = {
    axis: anno('axis', -14, 20, GN.guides + .3, { g: GG }),
    cap1: anno('19', -54.6, 10, GN.guides + .6, { align: 'right', g: GG }),
    cap2: anno('19', -54.6, 30, GN.guides + .7, { align: 'right', g: GG }),
    cut: anno('cut at the axis = row gap ½', -14, 23, GN.cut[0] + .12, { g: GG }),
    sqo: anno('square → o', -14, 14, GN.slide.sq - .1, { g: GG }),
    nn: anno('one bar, two stems: n', -14, 16, GN.slide.b2b + .55, { g: GG }),
    itb: anno('i = t = bar = 3', -14, 25, GN.grow.I + .3, { g: GG, dur: .46 }),  // written as the stems land
    every: anno('every stem ≈ 3', -14, 27, GN.grow.Nr + .5, { g: GG }),
    s3: [['3', -49.5, -3], ['3', -30.5, -3], ['3', -30.5, 42]].map(([s, x, y], i) => anno(s, x, y, GN.grow.T + .78 + i * .12, { align: 'center', g: GG })),
    legs: anno('legs lean 3.2°', -56.5, 4, GN.compass + .95, { align: 'right', g: GG }),
    r: anno('r ≈ 3.3', -22, 3, GN.compass + .5, { g: GG }),
    wang: anno('3.2°', -46.2, 6, GN.compass + .7, { align: 'right', size: .6, g: GG }),
    mang: anno('3.2°', -46.4, 35, GN.compass + .85, { align: 'right', size: .6, g: GG }),
    widths: [
      ['t 6.35', -49.48, -3], ['w 13.3', -39.15, -3], ['o 6.6', -28.69, -3],
      ['m 13.3', -39.15, 42], ['i 3', -30.5, 42], ['n 9½', -23.75, 42]
    ].map(([s, x, y], i) => anno(s, x, y, GN.widths + .25 + i * .16, { align: 'center', g: GG }))
  };
  const LB = T.lab;
  const ALAB = [
    anno('9½', 3.6, 25, LB.guides + .45, { g: GLB }),
    anno('19', 5.6, 39, LB.guides + .6, { g: GLB }),
    anno('gap ½', 7, 33, LB.guides + .8, { g: GLB }),
    anno('2026 · lab', 7, 46, LB.grow[1] - .1, { g: GLB }),
    anno('lab red', 7, 44, LB.red[0] + .3, { g: GLB })
  ];
  const BOXES = CFG.boxBeat.map(n => CFG.boxes.find(b => b.name === n));
  const EN = T.end;
  const AEND = [
    ...['5½', '2', '5½', '2', '5½'].map((s, i) => anno(s, [2.75, 6.5, 10.25, 14, 17.75][i], -3, EN.dims + .3 + i * .1, { align: 'center', g: GE })),
    anno('19', -9.5, 42, EN.dims + .25, { align: 'center', g: GE }),
    anno('bar = 5½', 24, 4, EN.dims + .45, { g: GE }),
    anno('h = 19 + ½ + 19', 24, 21, EN.dims + .95, { g: GE })
  ];
  // timeline (v6: vertical, in the margin): 8 units a year, top to bottom, 2016 down to now. Year labels are laid out
  // at their own origin (x-height 1, right-aligned) and drawn at LAY.Sl px per unit next to their tick.
  const YEARS = [['2016', 1, T.years[0]], ['2020', 33, T.years[1]], ['2025', 73, T.years[2]]]
    .concat([['2026', 81, T.y2026[0]]]).concat([[NOW, 89, T.now.label]])
    .map(([s, y, t0]) => ({ s, y, A: anno(s, 0, 0, t0, { align: 'right', size: 1, g: 'tl', keep: true, dur: s === '2026' ? T.y2026[1] : undefined }) }));


  // letter construction lines (long edges extended) for the genesis build
  const RULES = [];
  LOGO.order.forEach(id => {
    const L = L_[id]; if (!L.poly) return;
    const P = L.poly;
    for (let j = 0; j < P.length; j++) {
      const a = P[j], b = P[(j + 1) % P.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < 4) continue;
      const ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len, ov = 1;
      RULES.push({ x0: a[0] - ux * ov, y0: a[1] - uy * ov, x1: b[0] + ux * ov, y1: b[1] + uy * ov, i: RULES.length });
    }
  });
  L_.O.walls.forEach(([a, b]) => RULES.push({ x0: a[0], y0: a[1] - 1, x1: b[0], y1: b[1] + 1, i: RULES.length }));
  const OUTLEN = {}; LOGO.order.forEach(id => { const L = L_[id]; OUTLEN[id] = L.poly ? polyLen(L.poly) : 2 * (L.y1 - L.y0) + 2 * (L.x1 - L.x0); });

  // ---------- paper and grid
  function boardX(t) {
    // the Blueprint board is pushed in from the left over the whole page: its leading edge, in device px
    const p = prog(t, T.board[0], T.board[1]); if (p <= 0) return -1;
    return p >= 1 ? W + 2 : lerp(-2, W + 2, pushSlide(p));
  }
  // v8: the clean beat. cleanGrid: the grid un-ruling (0..1); cleanP: the pencil and the margin gone; cleanW: the
  // paper cleared to white. Left of the board's edge the board brings its own print back.
  const CL = T.clean;
  const cleanGrid = t => prog(t, CL.out[0], CL.out[0] + .6);
  const cleanP = t => mj(prog(t, CL.out[0] + .08, CL.out[0] + .5));
  const cleanW = t => mj(prog(t, CL.out[0] + .2, CL.out[1]));
  function drawPaper(t) {
    if (!PAGE) return drawPaperInto(ctx, t);
    const tf = TF(), gp = prog(t, T.grid[0], T.grid[1]), cg = cleanGrid(t), cw = cleanW(t);
    const mp = prog(t, T.margin[0], T.margin[1]), mq = prog(t, CL.out[0] + .04, CL.out[0] + .42), bx = boardX(t);
    const st = x => x <= 0 ? 0 : x >= 1 ? 1 : 't' + t;
    const key = [szGen, tf.S, tf.ox, tf.oy, cw, st(gp), st(cg), st(mp), st(mq), bx].join(',');
    if (key !== bgKey) { drawPaperInto(bgc, t); bgKey = key; STAT.bg++; }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(bgv, 0, 0);
  }
  function drawPaperInto(ctx, t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const cw = cleanW(t);
    ctx.fillStyle = cw > 0 ? mixHex(COL.paper, COL.white, cw) : COL.paper; ctx.fillRect(0, 0, W, H);
    setWorld(ctx);
    const v = view(), lite = LAY.lite ? .55 : 1;
    if (cw < 1) {
      ctx.globalAlpha = .022 * (1 - cw); ctx.fillStyle = pat(ctx, texMottle, 1.6, 3.3, 1.7); ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
      ctx.globalAlpha = .05 * FINE * (1 - cw); ctx.fillStyle = pat(ctx, texFine, .045); ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
    }
    ctx.globalAlpha = lite;
    ctx.strokeStyle = COL.grid; ctx.lineWidth = Math.max(.03, 1.15 * Math.min(1.4, DPR) / CUR.S);
    const cg = cleanGrid(t);
    if (cg <= 0) gridLines(ctx, t, v); else if (cg < 1) gridLetGo(ctx, cg, v);
    // the margin: a red line down the page, by the timeline (screen-anchored, like the timeline). v8: it lets go
    // upwards with the grid's columns
    const mp = E.reach(prog(t, T.margin[0], T.margin[1])), mq = letGo(prog(t, CL.out[0] + .04, CL.out[0] + .42));
    if (mp > 0 && mq < 1) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.strokeStyle = COL.margin; ctx.lineWidth = 1.6 * DPR; ctx.beginPath(); ctx.moveTo(LAY.xm, 0); ctx.lineTo(LAY.xm, lerp(0, H, mp) * (1 - mq)); ctx.stroke(); }
    ctx.globalAlpha = 1;
    // v6: the Blueprint board, printed: the grid shows faintly through it in white
    const bx = boardX(t);
    if (bx > 0) {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, bx, H); ctx.clip();
      ctx.fillStyle = BP.board; ctx.fillRect(0, 0, bx, H);
      setWorld(ctx);
      ctx.globalAlpha = .07; ctx.fillStyle = pat(ctx, texFine, .045); ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
      ctx.globalAlpha = .16 * lite; ctx.strokeStyle = '#ffffff'; gridLines(ctx, 9, v);
      ctx.restore(); ctx.globalAlpha = 1;
    }
  }
  function gridLetGo(g, q, v) {
    // the reverse of the ruling-in: the columns let go first (each one lifts off the top, left to right), then the
    // rows run off to the right, top to bottom; each line gathers speed as it goes
    const rows = [], cols = [];
    for (let y = Math.floor(v.y0); y <= v.y1; y++) rows.push(y);
    for (let x = Math.floor(v.x0); x <= v.x1; x++) cols.push(x);
    g.beginPath();
    cols.forEach((x, i) => { const s = .4 * i / cols.length, p = letGo(prog(q, s, s + .38)); if (p < 1) { g.moveTo(x, v.y0); g.lineTo(x, lerp(v.y1, v.y0, p)); } });
    rows.forEach((y, i) => { const s = .22 + .4 * i / rows.length, p = letGo(prog(q, s, s + .38)); if (p < 1) { g.moveTo(lerp(v.x0, v.x1, p), y); g.lineTo(v.x1, y); } });
    g.stroke();
  }
  function gridLines(g, t, v) {
    const gp = prog(t, T.grid[0], T.grid[1]);
    if (gp >= 1) {
      g.beginPath();
      for (let x = Math.floor(v.x0); x <= v.x1; x++) { g.moveTo(x, v.y0); g.lineTo(x, v.y1); }
      for (let y = Math.floor(v.y0); y <= v.y1; y++) { g.moveTo(v.x0, y); g.lineTo(v.x1, y); }
      g.stroke();
    } else if (gp > 0) {
      // ruled in quickly: rows sweep left to right top to bottom, then the columns fall
      const rows = [], cols = [];
      for (let y = Math.floor(v.y0); y <= v.y1; y++) rows.push(y);
      for (let x = Math.floor(v.x0); x <= v.x1; x++) cols.push(x);
      const d = T.grid[1] - T.grid[0];
      g.beginPath();
      rows.forEach((y, i) => { const s = T.grid[0] + .45 * d * i / rows.length, p = E.reach(prog(t, s, s + .42 * d)); if (p > 0) { g.moveTo(v.x0, y); g.lineTo(lerp(v.x0, v.x1, p), y); } });
      cols.forEach((x, i) => { const s = T.grid[0] + .3 * d + .45 * d * i / cols.length, p = E.reach(prog(t, s, s + .4 * d)); if (p > 0) { g.moveTo(x, v.y0); g.lineTo(x, lerp(v.y0, v.y1, p)); } });
      g.stroke();
    }
  }

  // ---------- state of the black mark through 2016 and 2020
  function tickRect(t) {
    const tk = O16.tick, sq = O16.square, t0 = T.sq.squash;
    if (t < t0) return [tk.x0, tk.y0, tk.x1, tk.y1];
    // v8.6: 2 x 4 to 3 x 3. A short stretch up (area kept), then the squash on a damped spring: the ink spreads
    // from 8 squares to 9 as it lands
    const u = t - t0, h0 = tk.y1 - tk.y0, a0 = (tk.x1 - tk.x0) * h0, a1 = 9;
    const pre = .06 * Math.sin(Math.PI * clamp(u / .18)) * (u < .18 ? 1 : 0);
    const s = spring(u - .12, 1.9, .62);
    const h = (u < .12 ? h0 + pre * h0 : lerp(h0, 3, s));
    const w = (u < .12 ? a0 : lerp(a0, a1, s)) / h;
    return [sq.x0, sq.y0, sq.x0 + w, sq.y0 + h];
  }

  // ---------- genesis state
  // every vertical stroke of the wordmark is the bar. The 2020 bars are cut at the axis, the halves slide along
  // the grid into the stem columns, then grow to cap height: TWO up from the axis, MIN down from it.
  const AXT = LOGO.TOP_BASE, AXB = LOGO.BOT_TOP;  // 19 and 19.5
  const NP = L_.N.poly, OW = L_.O.walls;
  // id: piece it comes from, start x (on the grid), column it slides to (on the grid), true stem it trues up to
  const STEMS = {
    T: { from: 'b1t', top: true, x0: -41, to: -51, tx: [L_.T.poly[0][0], L_.T.poly[5][0]] },
    Ol: { from: 'b2t', top: true, x0: -37, to: -32, tx: [OW[0][0][0], OW[2][0][0]] },
    Or: { from: 'sq', top: true, x0: -33, to: -28.5, tx: [OW[3][0][0], OW[1][0][0]] },
    I: { from: 'b1b', top: false, x0: -41, to: -32, tx: [L_.I.x0, L_.I.x1] },
    Nl: { from: 'b2b', top: false, x0: -37, to: -28.5, tx: [NP[0][0], NP[10][0]] },
    Nr: { from: 'dup', top: false, x0: -28.5, to: -22, tx: [NP[4][0], NP[5][0]] }
  };
  const slideDur = d => .32 + .046 * Math.abs(d);
  const SLIDE = {}; // start time and duration of each slide
  Object.entries(STEMS).forEach(([id, s]) => { if (s.from !== 'dup') SLIDE[id] = { t0: GN.slide[s.from], d: slideDur(s.to - s.x0) }; });
  SLIDE.Nr = { t0: SLIDE.Nl.t0 + SLIDE.Nl.d + GN.dupGap, d: slideDur(6.5) };
  const SQ_TC = Math.sqrt(2 * 2 / 110); // the square's first contact with the axis
  function knifeX(t) { return lerp(-41.6, -33.9, E.reach(prog(t, GN.cut[0], GN.cut[1]))); }
  function stemRect(id, t) {
    // the piece slides on the grid, then the stem grows to cap height and trues up to the letter's own width
    const s = STEMS[id], sl = SLIDE[id];
    const x = lerp(s.x0, s.to, pushSlide(prog(t, sl.t0, sl.t0 + sl.d)));
    const g = E.extrude(prog(t, GN.grow[id], GN.grow[id] + GN.growDur * (s.top ? 1 : .86)));
    const x0 = lerp(x, s.tx[0], g), x1 = lerp(x + 3, s.tx[1], g);
    if (s.top) {
      let y0 = 14;
      if (id === 'Or') {
        const u = t - GN.drop; y0 = 14 + squareDrop(u);
        // a small squash on contact, the ink keeps its area
        const q = u > SQ_TC ? .09 * Math.exp(-(u - SQ_TC) * 14) * Math.sin((u - SQ_TC) * 38) : 0;
        if (q !== 0 && g <= 0) { const h = 3 * (1 - q), w = 9 / h, cx = x + 1.5; return [cx - w / 2, AXT - h, cx + w / 2, AXT]; }
      }
      return [x0, lerp(y0, 0, g), x1, id === 'Or' ? y0 + 3 : AXT];
    }
    return [x0, AXB, x1, lerp(29, 38.5, g)];
  }
  function inkP(id, dur) { const t0 = GN.ink[id]; return t => { const p = prog(t, t0, t0 + dur); return p <= 0 ? 0 : p >= 1 ? 1 : E.extrude(p); }; }
  const INKP = { T: inkP('T', .42), Otop: inkP('Otop', .4), Obot: inkP('Obot', .4), W: inkP('W', .86), M: inkP('M', .86), N: inkP('N', .7) };

  // the year marker: each move is a spring step (quick off, a little overshoot, settles on the year)
  function markerState(t) {
    if (t < T.mark.show) return null;
    let x = YEARS[0].y, idx = 0, since = T.mark.show, v = 0; const arrivals = [];
    T.mark.moves.forEach(([a], i) => {
      if (t < a) return;
      const u = t - a, x0 = YEARS[i].y, x1 = YEARS[i + 1].y, f = 2.4, z = .6;
      x = lerp(x0, x1, spring(u, f, z)); v = (x1 - x0) * (spring(u + .004, f, z) - spring(u - .004, f, z)) / .008;
      const ta = a + SPR_CROSS; arrivals.push(ta); if (t >= ta) { idx = i + 1; since = ta; }
    });
    return { x, v, idx, since, arrivals };
  }
  // a year typed in the margin: struck left to right at the card's cadence (each strike lands at .55 and inks in over the
  // next one). The current year: a size up (scaled about its centre), full ink, a second strike a hair to the right
  // (the typist's bold) and an underline typed under it, one underscore per letter; it lifts when the marker leaves.
  function typedYear(Y, t, px, xa, al, ys, s0, alpha, wgt, up, ua) {
    const A = Y.A, str = [...twStr(Y.s)], n = str.length, p = prog(t, A.t0, A.t0 + A.dur);
    if (p <= 0 || alpha <= 0) return;
    const base = ys;                                                                         // v8.5: the baseline on the year's line
    // v9.0: anchored at xa, right-aligned (film), left-aligned (page, right of the axis) or centred (4:5, under its tick)
    const w = twW(Y.s) * px, x0 = al < 0 ? xa - w : al > 0 ? xa : xa - w / 2, cx = x0 + w / 2, cy = ys - .4 * px;
    if (!TW.wordBold && !/\d/.test(Y.s)) wgt = 0;                                           // words: size, ink and underline only
    const xs = []; str.reduce((x, c) => { xs.push(x); return x + twAdv(c) * px; }, x0);
    pc.save(); pc.setTransform(s0, 0, 0, s0, cx * (1 - s0), cy * (1 - s0));
    pc.font = `${px}px ${TWB}`; pc.letterSpacing = '0px'; pc.textAlign = 'left'; pc.textBaseline = 'alphabetic'; pc.fillStyle = GR;
    const k = p >= 1 ? n + 2 : p * n + .55, ink = i => clamp(.55 + (k - i) * .45);
    const dx = Math.max(.6 * DPR, .045 * px);
    str.forEach((c, i) => {
      if (k <= i) return;
      pc.globalAlpha = alpha * ink(i); pc.fillText(c, xs[i], base);
      if (wgt > 0) { pc.globalAlpha = alpha * ink(i) * wgt * .85; pc.fillText(c, xs[i] + dx, base); }
    });
    if (up > 0) {
      const ku = up * n + .55;
      str.forEach((c, i) => {
        if (ku <= i) return;
        pc.globalAlpha = alpha * ua * .9 * clamp(.55 + (ku - i) * .45);
        const aw = twAdv(c) * px, sx = aw * 1.06 / (.855 * px);   // the underscore's ink (855 units) a little over its letter: one rule, typed
        pc.save(); pc.translate(xs[i] - aw * .03, base + .035 * px); pc.scale(sx, 1); pc.fillText('_', -.019 * px, 0); pc.restore();
      });
    }
    pc.restore();
  }
  const SPR_CROSS = (() => { for (let u = 0; u < 1; u += 1 / 960) if (spring(u, 2.4, .6) >= 1) return u; return .25; })();

  // ---------- pencil
  function drawPencil(t) {
    pc.setTransform(1, 0, 0, 1, 0, 0); pc.clearRect(0, 0, W, H); setWorld(pc);
    const v = view();

    // timeline, vertical in the margin: the rule, the ticks ruled on, time already passed inked heavier, the marker.
    // Screen-anchored (it is the page's margin column): drawn in timeline units of LAY.St px, rule at x = 0.
    GA = groupAlpha('tl', t);
    if (GA > 0 && TLM !== 'none') {
      // v8.5: on the lattice. 8 units a year, Y squares a year: a tick on every grid line, 2016 to now, the rule from
      // a square above 2016 to a square below now (the arrow's tip on that line)
      // v9.0: drawn in units of U px across the axis; time runs along it at f = St / U drawing units per timeline unit
      // (the film: U = St, f = 1, as before). The 4:5 lays the same drawing on its side (x and y swapped): time runs left
      // to right, the ticks hang down, the marker rides above. The page's small axis keeps the marker left of the rule.
      const St = LAY.St, U = LAY.U, f = St / U, u = 1 / U, Yq = G.Y, du = 8 / Yq, nT = 11 * Yq, HZ = TLM === 'bottom', COLM = TLM === 'col';
      const sd = COLM ? 1 : -1, wk = TLM === 'small' ? .72 : 1;
      // 4:5: the rule from 2016 to the arrow's tip, centred on the frame, or a square right where 2016 would touch the red line
      let x16 = HZ ? LAY.gx - Math.round((11 * Yq + 1) / 2) * G.L : 0;
      if (HZ && x16 - twW('2016') * LAY.px / 2 < LAY.xm + 8 * DPR) x16 += G.L;
      if (HZ) pc.setTransform(0, U, U, 0, x16 - St, LAY.R); else pc.setTransform(U, 0, 0, U, LAY.xr, tlY0());
      const rp = E.reach(prog(t, T.tl[0], T.tl[1])), yEnd = 89 + du;
      rule(0, (HZ ? 1 : 1 - du) * f, 0, yEnd * f, rp, { a: .9, w: 1.7 * wk * DPR * u, seed: 5 });
      const tp = prog(t, T.tlTicks[0], T.tlTicks[1]);
      for (let j = 0; j <= nT; j++) {
        const y = 1 + j * du, q = clamp(tp * (nT + 7) - j, 0, 1); if (q <= 0) break;
        const yr = j % Yq === 0, half = Yq % 2 === 0 && j % (Yq / 2) === 0;
        const h = yr ? 1.15 : half ? .65 : HZ ? .55 : .38;
        rule(0, y * f, h * E.reach(q), y * f, 1, { a: yr ? .9 : .6, w: (yr ? 1.5 : 1.1) * wk * DPR * u, seed: 40 + j });
      }
      if (rp >= 1) arrowHead(0, yEnd * f, Math.PI / 2, .9, 4.2 * (TLM === 'small' ? .8 : 1) * DPR * u);
      const mk = markerState(t);
      if (mk) {
        // time passed: inked down the rule behind the marker
        if (mk.x > 1) rule(0, f, 0, mk.x * f, 1, { a: .85, w: 3.2 * (TLM === 'small' ? .75 : HZ ? .7 : 1) * DPR * u, seed: 7 });
        const k = mj(prog(t, T.mark.show, T.mark.show + .25)), m = LAY.m * u;   // the marker: a triangle pointing at the rule
        pc.save(); pc.translate(sd * (.35 + 1.15), mk.x * f); pc.rotate(sd * clamp(-mk.v * f * .012, -.35, .35)); pc.translate(-sd * 1.15, 0); // leans into the move
        const mx = sd * (m * 1.6 - (1 - k) * m * .5);
        pc.globalAlpha = .95 * GA * k; pc.fillStyle = GR; pc.beginPath(); pc.moveTo(0, 0); pc.lineTo(mx, -m * .78); pc.lineTo(mx, m * .78); pc.closePath(); pc.fill(); pc.restore();
        pc.globalAlpha = 1;
        mk.arrivals.forEach((ta, i) => ripple(t, ta, [-.6, YEARS[i + 1].y * f - 1.2, 2.6, YEARS[i + 1].y * f + 1.2], 2, .75 * GA, 20 + i, U));
      }
      // the years: film, typed in the margin left of the red line; page, right of the axis; 4:5, under their ticks.
      // No ovals: the current one is marked by ink weight, a size up, the marker and a short typed underline; the others
      // step back to .9
      const cur = mk ? mk.idx : -1, Sl = LAY.Sl, px = COLM ? twPx(Sl, DPR) : LAY.px, up1 = HZ ? .08 : .14;
      const yOn = i => i === 0 ? T.mark.show : T.mark.moves[i - 1][0] + SPR_CROSS;            // when each year becomes current
      const yOff = i => i < T.mark.moves.length ? T.mark.moves[i][0] + SPR_CROSS : 1e6;         // when the marker lands on the next
      YEARS.forEach((Y, i) => {
        const a = Y.A, wgt = mk ? mj(prog(t, yOn(i), yOn(i) + .22)) * (1 - mj(prog(t, yOff(i), yOff(i) + .22))) : 0;
        const s0 = 1 + up1 * (mk && i === cur ? spring(t - mk.since, 2.6, .5) : wgt);
        const lo = TW.on ? .9 : .78, alpha = GA * (cur >= 0 ? lo + (1 - lo) * wgt : 1);    // typed: .9 keeps AA on the blue board at 10 px digits
        const ys = HZ ? LAY.R + 2 * G.L : tlY0() + Y.y * St, base = ys + .68 * Sl;      // v8.5: the year's line (typed: the baseline on it)
        const t0 = yOn(i) + .05, ua = 1 - mj(prog(t, yOff(i), yOff(i) + .2));
        const xa = HZ ? x16 + (Y.y - 1) * St : LAY.xLab, al = COLM ? -1 : HZ ? 0 : 1;
        if (TW.on || !COLM) { typedYear(Y, t, px, xa, al, ys, s0, alpha, wgt, mk && ua > 0 ? prog(t, t0, t0 + .26) : 0, ua); return; }
        const half = a.lay.width / 2;
        pc.setTransform(Sl * s0, 0, 0, Sl * s0, LAY.xLab + half * Sl * (s0 - 1), base + .675 * Sl * (s0 - 1));
        drawAnno(pc, Object.assign({}, a, { w: 1.5 * DPR / Sl * (1 + .6 * wgt), a: 1 }), t, alpha);
        // underline: ruled in left to right as the year becomes current, lifted when the marker leaves
        pc.setTransform(Sl, 0, 0, Sl, LAY.xLab, base);
        const up = handEase(prog(t, t0, t0 + .26));
        if (mk && up > 0 && ua > 0) rule(-a.lay.width - .1, .42, .1, .38, up, { a: .9 * ua, w: 2.2 * DPR / Sl, seed: 60 + i });
      });
      setWorld(pc);
    }

    // 2016: the lockup measured
    GA = groupAlpha(G16, t);
    if (GA > 0 && t > M16) {
      const xs = [-41, -38, -37, -34, -33, -31];
      xs.forEach((x, i) => rule(x, 13.6, x, 11.6, mj(prog(t, M16 + i * .04, M16 + .18 + i * .04)), { a: .42, seed: 3 + i }));
      rule(-41.4, 12, -30.6, 12, E.reach(prog(t, M16 + .08, M16 + .5)), { a: .64, seed: 9 });
      xs.forEach((x, i) => slash(x, 12, mj(prog(t, M16 + .35 + i * .05, M16 + .45 + i * .05))));
      dimV(-43, 14, 29, t - (M16 + .8), { e0: -41.4 });
      dimV(-29, 14, 18, t - (M16 + 1.2), { e0: -30.6 });
      dimH(-33, -31, 20, t - (M16 + 1.35), { e0: 18.4 });
      dimH(-46.5, -27, 38, t - (M16 + 1.0), { e0: 36.6 });
      A16.forEach(a => drawAnno(pc, a, t, GA));
      const lp = noteHid(A16, -25.8, 20.5) ? 0 : mj(prog(t, M16 + 2.05, M16 + 2.3)); freehand([[-25.8, 20.5], [-28.4, 19.2], [-30.7, 18.25]], lp, { a: .6 }); if (lp >= 1) arrowHead(-30.75, 18.22, Math.atan2(18.22 - 19.2, -30.75 + 28.4), .7);
    }

    // 2016 to 2020: the tick becomes the square
    GA = groupAlpha(G20, t);
    if (GA > 0 && t > S20.target) {
      const s = O16.square, t0 = S20.target, ov = .5;
      rule(s.x0 - ov, s.y0, s.x1 + ov, s.y0, mj(prog(t, t0, t0 + .16)), { a: .58, seed: 201 });
      rule(s.x1, s.y0 - ov, s.x1, s.y1 + ov, mj(prog(t, t0 + .08, t0 + .24)), { a: .58, seed: 202 });
      rule(s.x1 + ov, s.y1, s.x0 - ov, s.y1, mj(prog(t, t0 + .16, t0 + .32)), { a: .58, seed: 203 });
      rule(s.x0, s.y1 + ov, s.x0, s.y0 - ov, mj(prog(t, t0 + .2, t0 + .36)), { a: .58, seed: 204 });
      const hp = prog(t, t0 + .3, t0 + .75);
      if (hp > 0) { pc.save(); pc.beginPath(); pc.rect(s.x0, s.y0, 3, 3); pc.clip(); hatch(s.x0, s.y0, s.x1, s.y1, .3, .4, PW * .8, 205, hp); pc.restore(); }
      dimH(-33, -30, 10, t - (t0 + .35), { e0: 13.6 });
      dimV(-27, 14, 17, t - (t0 + .5), { e0: -29.6 });
      A20.forEach(a => drawAnno(pc, a, t, GA));
      const lp = noteHid(A20, -25.8, 24.4) ? 0 : mj(prog(t, S20.notes + .3, S20.notes + .55)); freehand([[-25.8, 24.4], [-28.2, 21], [-29.8, 17.5]], lp, { a: .6 }); if (lp >= 1) arrowHead(-29.85, 17.4, Math.atan2(17.4 - 21, -29.85 + 28.2), .7);
    }

    // 2020: two by two, same mark
    GA = groupAlpha(GT, t);
    if (GA > 0 && t > T.trioNotes) {
      rule(-66, 14, -5, 14, E.reach(prog(t, T.trioNotes + 1.3, T.trioNotes + 1.8)), { a: .45, seed: 301 });
      rule(-66, 29, -5, 29, E.reach(prog(t, T.trioNotes + 1.4, T.trioNotes + 1.9)), { a: .45, seed: 302 });
      (PAGE ? ATR.slice(0, 1) : ATR).forEach(a => drawAnno(pc, a, t, GA));
    }
    // the shock waves of the 2020 beat: square rings stepping out over the grid, a tremor that settles onto the lines
    GA = 1;
    if (t > TR.pop - .05 && t < SNAP.impact + 1.2) {
      ripple(t, TR.pop, MARKBOX, 5, .9, 1);
      SIDES.forEach((sd, i) => ripple(t, TR.pop + SIDE_LAND, [sd.ax, 14, sd.ax + 10, 29], 3, .7, 2 + i));
      ripple(t, SNAP.impact, MARKBOX, 7, 1, 5);
    }

    // 2025: the genesis
    GA = groupAlpha(GG, t);
    if (GA > 0 && t > GN.guides) {
      const g0 = GN.guides;
      rule(-57, AXT, -15, AXT, E.reach(prog(t, g0, g0 + .45)), { a: .75, seed: 401 });
      rule(-57, AXB, -15, AXB, E.reach(prog(t, g0 + .06, g0 + .5)), { a: .75, seed: 402 });
      rule(-57, 0, -15, 0, E.reach(prog(t, g0 + .15, g0 + .6)), { a: .5, seed: 403 });
      rule(-57, 38.5, -15, 38.5, E.reach(prog(t, g0 + .2, g0 + .65)), { a: .5, seed: 404 });
      dimV(-54, 0, 19, t - (g0 + .3), { e0: -52.3 }); dimV(-54, 19.5, 38.5, t - (g0 + .4), { e0: -52.3 });
      [AGEN.axis, AGEN.cap1, AGEN.cap2].forEach(a => drawAnno(pc, a, t, GA));
      // the stem columns, ruled out of the axis: on whole squares, the o / n column on a half
      [-51, -48, -32, -29, -28.5, -25.5].forEach((x, i) => { const s = GN.cols + i * .035; rule(x, AXT, x, -1, E.reach(prog(t, s, s + .3)), { a: .3, seed: 420 + i }); });
      [-32, -29, -28.5, -25.5, -22, -19].forEach((x, i) => { const s = GN.cols + .05 + i * .035; rule(x, AXB, x, 39.5, E.reach(prog(t, s, s + .3)), { a: .3, seed: 430 + i }); });
      // the knife along the axis
      const kx = knifeX(t); if (t > GN.cut[0]) rule(-42, 19.25, kx, 19.25, 1, { a: .78, w: PW * 1.25, seed: 405 });
      drawAnno(pc, AGEN.cut, t, GA);
      // travel, noted just before each piece moves
      const trav = (x0, x1, y, id, seed) => { const t0 = SLIDE[id].t0, p = mj(prog(t, t0 - .16, t0 + .1)), k = 1 - mj(prog(t, t0 + SLIDE[id].d, t0 + SLIDE[id].d + .35)); if (p <= 0 || k <= 0) return; const ga = GA; GA *= k; rule(x0, y, x1, y, p, { a: .5, seed }); if (p >= 1) arrowHead(x1, y, x1 > x0 ? 0 : Math.PI, .6); GA = ga; };
      trav(-31.5, -27.3, 12.5, 'Or', 441); trav(-35.5, -30.8, 12.5, 'Ol', 442); trav(-39.5, -49.2, 12.5, 'T', 443);
      trav(-39.5, -30.8, 30.5, 'I', 444); trav(-35.5, -27.3, 31.5, 'Nl', 445); trav(-27, -20.8, 31.5, 'Nr', 446);
      drawAnno(pc, AGEN.sqo, t, GA);
      const lq = FIT && AGEN.sqo.hid ? 0 : mj(prog(t, AGEN.sqo.t0 + .42, AGEN.sqo.t0 + .7)); freehand([[-14.4, 13.6], [-20, 13.7], [-24.9, 15.4]], lq, { a: .55 }); if (lq >= 1) arrowHead(-25, 15.45, Math.atan2(15.45 - 13.7, -25 + 20), .7);
      drawAnno(pc, AGEN.nn, t, GA);
      const ln = FIT && AGEN.nn.hid ? 0 : mj(prog(t, AGEN.nn.t0 + .55, AGEN.nn.t0 + .8)); freehand([[-14.4, 16.5], [-17.2, 17.4], [-19.3, 20.0]], ln, { a: .55 }); if (ln >= 1) arrowHead(-19.35, 20.05, Math.atan2(20.05 - 17.4, -19.35 + 17.2), .7);
      // the stems measured: the same 3 as the bar. These give way to the letter widths.
      { const ga = GA; GA = ga * (1 - mj(prog(t, GN.inkEnd - .27, GN.inkEnd + .18)));
        dimH(-51, -48, -2, t - (GN.grow.T + .62), { e0: -.4 }); dimH(-32, -29, -2, t - (GN.grow.Ol + .68), { e0: -.4 }); dimH(-32, -29, 40, t - (GN.grow.I + .7), { e0: 38.9 });
        AGEN.s3.forEach(a => drawAnno(pc, a, t, GA)); GA = ga; }
      drawAnno(pc, AGEN.itb, t, GA); drawAnno(pc, AGEN.every, t, GA);
      // construction of the parts that are not vertical: edges extended, outlines, hatching
      const b0 = GN.build;
      RULES.forEach(r => { const s = b0 + .9 * r.i / RULES.length; rule(r.x0, r.y0, r.x1, r.y1, mj(prog(t, s, s + .22)), { a: .3, w: PW * .85, seed: 500 + r.i }); });
      ['T', 'W', 'O', 'M', 'N'].forEach((id, n) => {
        const L = L_[id], s = b0 + .2 + n * .12, p = E.reach(prog(t, s, s + .55));
        if (p <= 0) return;
        pc.save(); pc.globalAlpha = .62 * GA; pc.strokeStyle = GR; pc.lineWidth = PW; pc.lineJoin = 'miter';
        pc.setLineDash([OUTLEN[id] * p * 1.4, 1e3]); letterPath(pc, L); pc.stroke(); pc.restore();
        const hp = prog(t, s + .3, s + 1.0);
        if (hp > 0) { pc.save(); letterPath(pc, L); pc.clip('evenodd'); hatch(L.x0 - .2, L.y0 - .3, L.x1 + .2, L.y1 + .3, .34, .36, PW * .75, 600 + n, hp); pc.restore(); }
      });
      // compass on the O: centre crosses, both arcs, radius note
      const O = L_.O, c0 = GN.compass;
      [[O.arcTop, 160, 380, 0], [O.arcBot, -20, 200, .3]].forEach(([a, s0, s1, d]) => {
        const p0 = mj(prog(t, c0 + d, c0 + d + .15)), p1 = mj(prog(t, c0 + d + .12, c0 + d + .42));
        if (p0 > 0) { cross(a.c[0], a.c[1], p0); prick(a.c[0], a.c[1], .7); }
        if (p1 > 0) freehand(arcPts(a.c[0], a.c[1], a.r, s0, s1, 64), p1, { a: .55 });
      });
      drawAnno(pc, AGEN.r, t, GA);
      const rx = O.arcTop.c[0] + O.arcTop.r * Math.SQRT1_2, ry = O.arcTop.c[1] - O.arcTop.r * Math.SQRT1_2;
      const rl = FIT && AGEN.r.hid ? 0 : mj(prog(t, AGEN.r.t0 + .4, AGEN.r.t0 + .6)); freehand([[-22.2, 2.6], [-24, 1.6], [rx + .12, ry + .05]], rl, { a: .6 }); if (rl >= 1) arrowHead(rx + .08, ry + .04, Math.atan2(ry - 1.6, rx + 24), .7);
      // angle marks on the W and M diagonals (3.2 deg off vertical)
      const ea = Math.atan2(19, 5.138 * LOGO.K) * 180 / Math.PI; // edge direction, degrees from +x (down is 90)
      const ap = mj(prog(t, c0 + .5, c0 + .85));
      rule(-45.8, 0, -45.8, 6.5, ap, { a: .5, seed: 701 });
      if (ap > 0) freehand(arcPts(-45.8, 0, 5.5, 90, ea, 10), ap, { a: .6 });
      rule(-45.8, 38.5, -45.8, 32, ap, { a: .5, seed: 702 });
      if (ap > 0) freehand(arcPts(-45.8, 38.5, 5.5, 270, 360 - ea, 10), ap, { a: .6 });
      drawAnno(pc, AGEN.wang, t, GA); drawAnno(pc, AGEN.mang, t, GA); drawAnno(pc, AGEN.legs, t, GA);
      // after the ink: widths and check ticks
      const wd = GN.widths;
      [[-52.656, -46.304, -2, 0], [-45.8, -32.5, -2, 0], [-32, -25.377, -2, -.2], [-45.8, -32.5, 40, 38.5], [-32, -29.014, 40, 38.5], [-28.5, -19, 40, 38.5]].forEach(([x0, x1, y, e], i) => dimH(x0, x1, y, t - (wd + i * .14), { e0: y < 0 ? -.4 : 38.9 }));
      AGEN.widths.forEach((a, i) => { drawAnno(pc, a, t, GA); check(a.right + .55, a.lay.strokes.length ? (i < 3 ? -3 : 42) : 0, prog(t, a.t0 + a.dur + .05, a.t0 + a.dur + .3)); });
    }

    // 2026: lab
    GA = groupAlpha(GLB, t);
    if (GA > 0 && t > LB.guides) {
      const g0 = LB.guides;
      rule(-20, 29, 4, 29, E.reach(prog(t, g0, g0 + .4)), { a: .55, seed: 801 });
      rule(-20, 48, 4, 48, E.reach(prog(t, g0 + .08, g0 + .48)), { a: .55, seed: 802 });
      rule(-18.5, 28, -18.5, 49, E.reach(prog(t, g0 + .12, g0 + .45)), { a: .4, seed: 803 });
      // v8.9: in the 4:5 the notes go first, so a dimension is left out with its note when the note does not fit the
      // frame (the 16:9 film and the page draw as before)
      if (SOC) ALAB.forEach(a => drawAnno(pc, a, t, GA));
      if (!(SOC && ALAB[0].hid)) dimV(3, 19.5, 29, t - (g0 + .2), { e0: -18.6, e1: 1.6 });
      if (!(SOC && ALAB[1].hid)) dimV(5, 29, 48, t - (g0 + .35), { e0: 1.8 });
      if (!SOC) ALAB.forEach(a => drawAnno(pc, a, t, GA));
      const lq = mj(prog(t, ALAB[2].t0 + .35, ALAB[2].t0 + .6)); freehand([[6.6, 32.6], [-6, 31], [-18.6, 30.2]], lq, { a: .5 }); if (lq >= 1) arrowHead(-18.7, 30.2, Math.atan2(30.2 - 31, -18.7 + 6), .7);
      check(ALAB[3].right + .55, 46, prog(t, ALAB[3].t0 + ALAB[3].dur + .1, ALAB[3].t0 + ALAB[3].dur + .35));
    }


    // end: guides carried across, the measured step
    GA = groupAlpha(GE, t);
    if (END_MARK && GA > 0 && t > EN.guides) {
      rule(-19, 0, 24, 0, E.reach(prog(t, EN.guides, EN.guides + .5)), { a: .5, seed: 901 });
      rule(-19, 38.5, 24, 38.5, E.reach(prog(t, EN.guides + .08, EN.guides + .58)), { a: .5, seed: 902 });
      const xs = [0, 5.5, 7.5, 13, 15, 20.5];
      xs.forEach((x, i) => rule(x, -.4, x, -2.4, mj(prog(t, EN.dims + i * .04, EN.dims + .16 + i * .04)), { a: .42, seed: 910 + i }));
      rule(-.4, -2, 20.9, -2, E.reach(prog(t, EN.dims + .1, EN.dims + .5)), { a: .64, seed: 920 });
      xs.forEach((x, i) => slash(x, -2, mj(prog(t, EN.dims + .35 + i * .04, EN.dims + .45 + i * .04))));
      dimH(-19, 0, 40, t - EN.dims, { e0: 38.9 });
      AEND.forEach(a => drawAnno(pc, a, t, GA));
    }
    GA = 1;

    // pencil tooth: graphite sits only on the paper's peaks
    if (PAGE) {
      // v9.3: on the page the tooth is drawn once per camera into its own canvas and taken out of the pencil with one
      // copy (the full-screen pattern was the heaviest call of the opening; the same erase, the same texture)
      const M = pc.getTransform(), tk = [szGen, M.a, M.b, M.c, M.d, M.e, M.f, v.x0, v.y0].join(',');
      if (tk !== toothKey) {
        tc.setTransform(1, 0, 0, 1, 0, 0); tc.clearRect(0, 0, W, H); tc.setTransform(M);
        tc.fillStyle = pat(tc, texTooth, .045, .37, .11); tc.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0); toothKey = tk; STAT.tooth++;
      }
      pc.save(); pc.setTransform(1, 0, 0, 1, 0, 0); pc.globalCompositeOperation = 'destination-out'; pc.globalAlpha = .34; pc.drawImage(tcv, 0, 0); pc.restore();
    } else {
      pc.globalCompositeOperation = 'destination-out';
      pc.globalAlpha = .34; pc.fillStyle = pat(pc, texTooth, .045, .37, .11); pc.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
    }
    pc.globalAlpha = 1; pc.globalCompositeOperation = 'source-over';
  }

  // ---------- 2016 type (erasable)
  function drawErasable(t) {
    ec.setTransform(1, 0, 0, 1, 0, 0); ec.clearRect(0, 0, W, H);
    if (t > T.sq.erase[1] + .05) return;
    const tf = TF();
    const l1 = O16.line1, l2 = O16.line2;
    typeOn(ec, 'TWO MINUTES', 400, l1, tf, t, T.lock.l1);
    typeOn(ec, 'COFFEE SHOP', 300, l2, tf, t, T.lock.l2);
    const ep = prog(t, T.sq.erase[0], T.sq.erase[1]);
    if (ep > 0) {
      setWorld(ec);
      const pts = [], r = rng(77);
      for (let i = 0; i <= 26; i++) { const x = -47.4 + i * .8 + (r() - .5) * .15; pts.push([x, i % 2 ? 36.9 + (r() - .5) * .3 : 30.2 + (r() - .5) * .3]); }
      ec.globalCompositeOperation = 'destination-out'; ec.strokeStyle = 'rgba(0,0,0,0.985)'; ec.lineWidth = 2.2; ec.lineCap = 'round'; ec.lineJoin = 'round';
      partialPoly(ec, pts, mj(ep)); ec.globalCompositeOperation = 'source-over';
    }
  }
  function typeOn(g, str, weight, ln, tf, t, [t0, t1]) {
    if (t < t0) return;
    const chars = [...str], n = chars.length, p = prog(t, t0, t1);
    if (p >= 1) { fitText(g, str, weight, ln.x0, ln.x1, ln.base, ln.cap, tf, INK); return; }
    // typed: each letter is pressed in, in reading order
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    const px = ln.cap / CAPH * tf.S; g.font = `${weight} ${px}px ${FONT}`;
    fitText(g, str, weight, ln.x0, ln.x1, ln.base, ln.cap, tf, 'rgba(0,0,0,0)', 0);
    const f = [...fitCache.entries()].find(([k]) => k.startsWith(str + weight + FONT + px.toFixed(3)))[1];
    g.letterSpacing = f.sp + 'px'; g.textBaseline = 'alphabetic';
    let x = ln.x0 * tf.S + tf.ox + f.left; const y = ln.base * tf.S + tf.oy;
    chars.forEach((ch, i) => {
      const q = clamp(p * (n + 3) - i, 0, 1) / 1;
      const a = clamp(q * 2.5);
      if (a > 0) { g.globalAlpha = a; g.fillStyle = INK; g.fillText(ch, x, y + (1 - mj(q)) * -.12 * px); }
      x += g.measureText(ch).width;
    });
    g.restore();
  }

  // ---------- 2020: Two by Two. The two houses pop out of the black mark in their own colour, straight on the paper,
  // land with a shock, then snap back into it hard.
  const MARKBOX = [-41, 14, -30, 29];
  // symmetric about the mark (-35). Page in portrait: they land closer (gap 4 squares) so the three fit the width
  const SIDES = [{ kind: 'espresso', ax: -75, dir: -1 }, { kind: 'vintage', ax: -6, dir: 1 }];
  function sidesFor() { SIDES[0].ax = -56; SIDES[1].ax = -25; }   // v8.7: film and page, every width: 5 squares apart
  const POPF = 2.1, POPZ = .58; // launch: an underdamped spring, about 10 % overshoot
  const SIDE_LAND = (() => { for (let u = 0; u < 1; u += 1 / 960) if (spring(u, POPF, POPZ) >= 1) return u; return .2; })();
  const SNAP = { t0: TR.snap, impact: TR.snap + TR.pull + TR.fall };
  function sideX(sd, t) {
    const u = t - TR.pop; if (u <= 0) return -41;
    if (t < SNAP.t0) return lerp(-41, sd.ax, spring(u, POPF, POPZ));
    // wind up a square outward, then fall in with constant acceleration (impact at full speed)
    const v = t - SNAP.t0;
    if (v < TR.pull) return sd.ax + sd.dir * mj(v / TR.pull);
    const q = clamp((v - TR.pull) / TR.fall); return lerp(sd.ax + sd.dir, -41, q * q);
  }
  function markJolt(t) {
    // horizontal scale of the black mark: gathers before the pop, rings after it; struck at the impact
    let d = 0;
    if (t > TR.anti && t < TR.pop) d = -.04 * mj((t - TR.anti) / (TR.pop - TR.anti));
    else if (t >= TR.pop) d = -.04 * Math.cos((t - TR.pop) * 2 * Math.PI * 6) * Math.exp(-(t - TR.pop) * 9);
    if (t >= SNAP.impact) d += -.075 * Math.cos((t - SNAP.impact) * 2 * Math.PI * 5.5) * Math.exp(-(t - SNAP.impact) * 8);
    return d;
  }
  function drawSide(g, sd, ax, typeA) {
    const b = LOGO.OY, cd = CFG.twoByTwo[sd.kind], tf = TF(); setTF(g, tf);
    const o = LOGO.old, dx = ax - o.b1.x0; g.fillStyle = cd.mark;                     // the same mark as the black one
    [o.b1, o.b2, o.tick].forEach(r => g.fillRect(r.x0 + dx, r.y0, r.x1 - r.x0, r.y1 - r.y0));
    if (typeA <= 0) return;
    if (sd.kind === 'espresso') {
      const a1 = clamp(typeA * 2), a2 = clamp(typeA * 2 - 1);
      fitText(g, 'TWO', 700, ax - 3, ax + 2.5, b + 18, 1.75, tf, cd.mark, a1);
      fitText(g, 'TWO', 700, ax + 4.5, ax + 10, b + 18, 1.75, tf, cd.mark, a1);
      if (!PAGE) {
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a1; g.fillStyle = cd.mark;
        g.font = `${2.6 * tf.S}px ${CFG.script}`; g.textAlign = 'center'; g.letterSpacing = '0px';
        g.fillText('by', (ax + 3.5) * tf.S + tf.ox, (b + 18.6) * tf.S + tf.oy); g.restore();
      } else {
        // the page has no system script face: the small 'by' is written by hand, in the same colour
        const L = HAND.layout('by', ax + 3.5, b + 18.5, 1.05, 31, { align: 'center', slant: .32, track: .02 });
        g.save(); setTF(g, tf); g.globalAlpha = a1; g.strokeStyle = cd.mark; g.lineWidth = .2; g.lineCap = 'round'; g.lineJoin = 'round';
        L.strokes.forEach(st => partialPoly(g, st.p, 1)); g.restore();
      }
      fitText(g, 'ESPRESSO BAR', 400, ax - 6, ax + 12, b + 20.5, 1.4, tf, cd.mark, a2);
    } else {
      const a1 = clamp(typeA * 2), a2 = clamp(typeA * 2 - 1);
      fitText(g, 'TWO BY TWO', 400, ax - 6.5, ax + 12.5, b + 19.75, 2.5, tf, cd.mark, a1);
      fitText(g, 'COFFEE AND VINTAGE', 300, ax - 5, ax + 12.5, b + 22.25, 1.5, tf, cd.mark, a2);
    }
    g.globalAlpha = 1;
  }
  function drawCards(t) {
    if (t <= TR.pop || t >= SNAP.impact) return;  // at the impact the houses are taken into the black mark
    SIDES.forEach(sd => {
      const ax = sideX(sd, t);
      // the type is set once the mark has landed, and lets go just before the snap
      const typeA = mj(prog(t, TR.pop + SIDE_LAND + .08, TR.pop + SIDE_LAND + .5)) * (1 - mj(prog(t, SNAP.t0 - .16, SNAP.t0 + .02)));
      drawSide(ctx, sd, ax, typeA);
    });
  }

  // ---------- boxes
  const BW = 40, BX0 = -56, BY0 = -3, BH = 45;
  // each box: in from its side with a hard ease-in (constant acceleration from rest, hits at full speed), a short
  // squash against the stop on contact (anchored at the leading edge), a quick settle. The camera takes a small jolt.
  const BDIR = [-1, 1, -1];
  function boxState(i, t) {
    const B = T.box, h = B.hits[i], t0 = h - B.travel, D = 46;
    if (t < t0) return null;
    if (i < 2 && t >= B.hits[i + 1]) return null;       // fully covered by the next face from its hit on
    const out = prog(t, B.out[0], B.out[1]);
    if (out >= 1) return null;
    let off = 0, ext = 0, vel = 0;
    // in: constant acceleration from rest, so it arrives at full speed (no ease-out: the stop does the braking)
    if (t < h) { const q = (t - t0) / B.travel; off = BDIR[i] * D * (1 - q * q); vel = -BDIR[i] * 2 * D * q / B.travel; }
    // contact: the trailing edge is stopped, the leading edge runs on by inertia and comes back (a critically damped
    // bump, never below the stop, so the face under it never peeks out)
    else { const u = (t - h) / .028; ext = .55 * u * Math.exp(1 - u); }
    // out: the stack leaves the way the last one came, constant acceleration again
    if (out > 0) { const d = -BDIR[2]; off += d * 70 * out * out; vel = d * 140 * out / (B.out[1] - B.out[0]); }
    return { off, ext, vel, dir: BDIR[i] };
  }
  function boxJolt(t) {
    // the hits shake the frame a little along the hit (world units), damped fast
    let j = 0; T.box.hits.forEach((h, i) => { const u = t - h; if (u > 0 && u < .5) j += -BDIR[i] * .32 * Math.exp(-u * 15) * Math.sin(u * 2 * Math.PI * 6.5); });
    return j;
  }
  // v8.7: the box colours are out (Daniel): TWO MIN, TWO MIN LAB, back to TWO MIN black, the clean beat, the Blueprint
  const BOX_BEAT = false;
  function boxActive(t) { return BOX_BEAT && t > T.box.hits[0] - T.box.travel && t < T.box.out[1]; }

  // ---------- ink
  function drawInk(t) {
    setWorld(ctx); ctx.fillStyle = INK;
    // 2016 / 2020 mark, until the knife reaches the axis
    if (t >= T.lock.bars[0] && t < GN.cut[0]) {
      // the black mark takes the shock of the 2020 beat about its own centre
      const j = markJolt(t);
      if (j !== 0) { const cx = (MARKBOX[0] + MARKBOX[2]) / 2, cy = (MARKBOX[1] + MARKBOX[3]) / 2; ctx.translate(cx, cy); ctx.scale(1 + j, 1 - .5 * j); ctx.translate(-cx, -cy); }
      [O16.b1, O16.b2].forEach((b, i) => {
        const p = prog(t, T.lock.bars[i], T.lock.bars[i] + T.lock.barDur); if (p <= 0) return;
        floodRect(b.x0, b.y0, b.x1, b.y1, p, 1, 30 + i);
      });
      const tr = tickRect(t);
      const p = prog(t, T.lock.bars[2], T.lock.bars[2] + T.lock.barDur * .7);
      if (p > 0) floodRect(tr[0], tr[1], tr[2], tr[3], p, 1, 33);
    }
    if (t >= GN.cut[0]) drawGenesis(t);
  }
  function floodRect(x0, y0, x1, y1, p, dir, seed) {
    // ink wicks in from the bottom edge, front ~ sqrt(t)
    if (p >= 1) { ctx.fillRect(x0, y0, x1 - x0, y1 - y0); return; }
    const fy = lerp(y1, y0 - .05, washburn(p)), amp = .14 * (1 - p) * (1 - p) + .012;
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
    ctx.beginPath(); ctx.moveTo(x0 - .1, y1 + .1);
    for (let x = x0 - .1; x <= x1 + .1001; x += .1) ctx.lineTo(x, fy - amp * (noise1(x * 1.3, seed) * .75 + noise1(x * 3.7, seed + 4) * .25));
    ctx.lineTo(x1 + .1, y1 + .1); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function wordColorAt(t) { return INK; }
  function drawWordFull(t, color) { ctx.fillStyle = color; ctx.beginPath(); wordPath(ctx); ctx.fill('evenodd'); }

  function drawGenesis(t, color) {
    if (t >= GN.inkEnd) { drawWordmark(t); return; }
    ctx.fillStyle = color || INK;
    if (t < GN.cut[1] + .01) {
      // the knife runs along the axis: the band between 19 and 19.5 leaves both bars (the row gap)
      const kx = knifeX(t);
      [O16.b1, O16.b2].forEach(b => {
        ctx.fillRect(b.x0, b.y0, 3, AXT - b.y0); ctx.fillRect(b.x0, AXB, 3, b.y1 - AXB);
        const c0 = Math.max(b.x0, kx); if (c0 < b.x1) ctx.fillRect(c0, AXT, b.x1 - c0, AXB - AXT);
      });
      const q = O16.square; ctx.fillRect(q.x0, q.y0, 3, 3);
      return;
    }
    // stems: slid into their columns, then grown
    const R = {}; Object.keys(STEMS).forEach(id => { R[id] = stemRect(id, t); });
    // the duplicate leaves the N stem only when the N stem has arrived
    const showNr = t >= SLIDE.Nr.t0;
    ['T', 'I', 'Nl'].concat(showNr ? ['Nr'] : []).forEach(id => { const r = R[id]; ctx.fillRect(r[0], r[1], r[2] - r[0], r[3] - r[1]); });
    // the o: two stems, then the compass carves the round ends and closes the counter
    drawOCarve(t, R.Ol, R.Or);
    // t: the arms run out of the stem along the cap line
    const pt = INKP.T(t);
    if (pt > 0) {
      const L = L_.T, a = L.poly;
      ctx.save(); letterPath(ctx, L); ctx.clip('evenodd'); ctx.beginPath();
      ctx.rect(a[1][0] + (-49.5 - a[1][0]) * (1 - pt), -.5, (-49.5 - a[1][0]) * pt, 3.5);
      ctx.rect(-49.5, -.5, (a[4][0] + 49.5) * pt, 3.5);
      ctx.fill(); ctx.restore();
    }
    // w, m: four legs each, the bar leaned 3.2 deg, pushed out of the axis; n: its leaned leg
    const pw = INKP.W(t), pm = INKP.M(t), pn = INKP.N(t);
    if (pw > 0) inkLegs(L_.W, pw);
    if (pm > 0) inkLegs(L_.M, pm);
    if (pn > 0) extrudeLetter(ctx, L_.N, pn * (L_.N.chains[1].segs[0].len + .02), 1);
  }
  // w, m: four leaning strokes each, inked from the far line (cap for w, base for m) toward the axis along their
  // own 3.2 deg lean, a hair of stagger left to right; the joins on the axis close last
  function inkLegs(L, p) {
    const n = L.chains.length, st = .12;
    if (p >= 1) { ctx.beginPath(); letterPath(ctx, L); ctx.fill('evenodd'); return; }
    ctx.save(); letterPath(ctx, L); ctx.clip('evenodd'); ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 1.2 / CUR.S; ctx.lineJoin = 'miter';
    L.chains.forEach((c, ci) => {
      const sg = c.segs[0], q = clamp((p * (1 + st * (n - 1)) - st * ci));
      if (q <= 0) return;
      const u = [(sg.A[0] - sg.B[0]) / sg.len, (sg.A[1] - sg.B[1]) / sg.len]; // from the cap line toward the axis
      const Q = q >= 1 ? sg.P : clipHalf(sg.P, sg.B, u, q * (sg.len + .02)); polyFill(ctx, Q); if (Q.length > 2) ctx.stroke();
    });
    ctx.restore();
  }
  // o: the compass trims the stem ends to the arc (no corner is ever left standing out) while two sweeps,
  // one from each wall, carry the round end over the counter and meet at the apex
  function drawOCarve(t, Ol, Or) {
    const O = L_.O, ct = O.arcTop.c, cb = O.arcBot.c, RO = O.arcTop.r, R = 9, H = Math.PI / 2;
    const pt = INKP.Otop(t), pb = INKP.Obot(t);
    const r0 = Math.hypot(RO, ct[1]) + .02; // reaches the stem corners exactly: nothing changes at the start
    const rt = lerp(r0, RO, E.reach(clamp(pt / .5))), rb = lerp(r0, RO, E.reach(clamp(pb / .5)));
    const W4 = (d = 0) => [ // [centre, from, to, anticlockwise]
      [ct, Math.PI - d, Math.PI + H * pt + d, false], [ct, 2 * Math.PI + d, 2 * Math.PI - H * pt - d, true],
      [cb, Math.PI + d, Math.PI - H * pb - d, true], [cb, -d, H * pb + d, false]
    ].filter((w, i) => (i < 2 ? pt : pb) > 0);
    // every wedge wound the same way, so where two overlap at the apex they still add up (nonzero)
    const wedges = (g, d) => W4(d).forEach(([c, a0, a1, ac]) => { g.moveTo(c[0], c[1]); if (ac) g.arc(c[0], c[1], R, a1, a0, false); else g.arc(c[0], c[1], R, a0, a1, false); g.closePath(); });
    const rects = g => { [Ol, Or].forEach(r => g.rect(r[0], r[1], r[2] - r[0], r[3] - r[1])); };
    if (pt <= 0 && pb <= 0) { ctx.beginPath(); rects(ctx); ctx.fill(); return; }
    // outside the sweeps: the stems, their ends trimmed by the closing compass circle
    ctx.save(); ctx.beginPath(); ctx.rect(-40, -6, 24, 32); wedges(ctx, 0); ctx.clip('evenodd');
    ctx.beginPath(); ctx.rect(-40, ct[1], 24, cb[1] - ct[1]); ctx.moveTo(ct[0] + rt, ct[1]); ctx.arc(ct[0], ct[1], rt, 0, Math.PI * 2); ctx.moveTo(cb[0] + rb, cb[1]); ctx.arc(cb[0], cb[1], rb, 0, Math.PI * 2); ctx.clip();
    ctx.beginPath(); rects(ctx); ctx.fill(); ctx.restore();
    // inside the sweeps: the o itself
    ctx.save(); ctx.beginPath(); wedges(ctx, .04); ctx.clip();
    ctx.beginPath(); letterPath(ctx, O); ctx.fill('evenodd'); ctx.restore();
    // close the seams along the compass legs where stem and o are both ink
    ctx.save(); letterPath(ctx, O); ctx.clip('evenodd'); ctx.beginPath(); rects(ctx); ctx.clip();
    ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 1.3 / CUR.S; ctx.beginPath();
    W4(0).forEach(([c, a0, a1]) => { ctx.moveTo(c[0] + R * Math.cos(a0), c[1] + R * Math.sin(a0)); ctx.lineTo(c[0], c[1]); ctx.lineTo(c[0] + R * Math.cos(a1), c[1] + R * Math.sin(a1)); });
    ctx.stroke(); ctx.restore();
  }


  function drawWordmark(t) {
    if (t >= T.mt.u[0]) { drawMorph(t); return; }
    // after the genesis: black, then red with lab, then black, then the box colours
    const red = prog(t, LB.red[0], LB.red[1]), back = prog(t, LB.black[0], LB.black[1]);
    // the black word is only drawn where nothing covers it (a box face, the board, the full red): a colour printed
    // over it with the same path would leave the black antialiased edge as a hairline outline
    const live = boxActive(t) ? [0, 1, 2].map(i => boxState(i, t)) : [], bx = boardX(t);
    ctx.save();
    if (bx > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.beginPath(); ctx.rect(bx, 0, W + 4, H); ctx.clip(); setWorld(ctx); }
    const faces = live.filter(Boolean).map(faceRect);
    if (faces.length) {
      const x0 = Math.min(...faces.map(f => f[0])), x1 = Math.max(...faces.map(f => f[0] + f[2])), y0 = Math.min(...faces.map(f => f[1])), y1 = Math.max(...faces.map(f => f[1] + f[3]));
      ctx.beginPath(); ctx.rect(-400, -400, 800, 800); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip('evenodd');
    }
    const fullRed = red >= 1 && back <= 0;
    if (!fullRed && bx < W + 1) { ctx.fillStyle = INK; ctx.beginPath(); wordPath(ctx); ctx.fill('evenodd'); }
    if (red > 0 && back < 1) {
      if (fullRed) { ctx.fillStyle = COL.lab; ctx.beginPath(); wordPath(ctx); ctx.fill('evenodd'); }
      else floodWord(t, red, COL.lab, 1100);
      if (back > 0) { ctx.fillStyle = INK; floodWord(t, back, INK, 1200); }
    }
    ctx.restore();
    // lab
    const gp = E.extrude(prog(t, LB.grow[0], LB.grow[1])), op = E.reach(prog(t, LB.out[0], LB.out[1]));
    if (gp > 0 && op < 1 && t < LB.out[1]) {   // v8: not past its exit (a .1-square red sliver stayed under the grid)
      const y = 29 + 19.2 * gp * (1 - op);
      ctx.save(); ctx.beginPath(); ctx.rect(-19, 28.9, 22, y - 28.9); ctx.clip(); ctx.fillStyle = COL.lab; ctx.beginPath(); labPath(ctx); ctx.fill('evenodd'); ctx.restore();
    }
    // boxes: each face slams in over the one before; the incoming edge is smeared over the frame's exposure
    if (boxActive(t)) {
      const live = [0, 1, 2].map(i => boxState(i, t));
      live.forEach((st, i) => {
        if (!st) return;
        // a face is only drawn where the faces above it leave it showing (no logo edge under another logo)
        const above = live.slice(i + 1).filter(Boolean).map(faceRect);
        ctx.save();
        if (above.length) {
          const x0 = Math.min(...above.map(f => f[0])), x1 = Math.max(...above.map(f => f[0] + f[2])), y0 = Math.min(...above.map(f => f[1])), y1 = Math.max(...above.map(f => f[1] + f[3]));
          ctx.beginPath(); ctx.rect(-400, -400, 800, 800); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip('evenodd');
        }
        const [x0, y0, w, h] = faceRect(st), L = Math.abs(st.vel) / 120;   // half-frame shutter: the trail it leaves
        if (L > .05) {
          const tx0 = st.vel > 0 ? x0 - L : x0 + w, g = ctx.createLinearGradient(st.vel > 0 ? tx0 : tx0 + L, 0, st.vel > 0 ? x0 : x0 + w, 0);
          g.addColorStop(0, hexA(BOXES[i].fill, 0)); g.addColorStop(1, hexA(BOXES[i].fill, 1));
          ctx.fillStyle = g; ctx.fillRect(tx0, y0, L, h);
        }
        drawBoxFace(BOXES[i], st);
        ctx.restore();
      });
    }
    // v6: on the Blueprint board the wordmark is printed in butter, as the board's edge passes under it
    if (bx > 0) {
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.beginPath(); ctx.rect(0, 0, bx, H); ctx.clip(); setWorld(ctx);
      ctx.fillStyle = BP.logo; ctx.beginPath(); wordPath(ctx); ctx.fill('evenodd'); ctx.restore();
    }
  }
  function faceRect(st) {
    let x0 = BX0 + st.off, w = BW + st.ext;
    if (st.dir > 0 && st.ext) x0 -= st.ext;
    return [x0, BY0, w, BH];
  }
  function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
  function drawBoxFace(b, st, logo = true) {
    const [x0, y0, w, h] = faceRect(st);
    ctx.fillStyle = b.fill; ctx.fillRect(x0, y0, w, h);
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
    const ga = ctx.globalAlpha;
    ctx.globalAlpha = ga * .06; ctx.fillStyle = pat(ctx, texFine, .045); ctx.fillRect(x0, y0, w, h);
    ctx.globalAlpha = ga * .1; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(.03, 1.1 / CUR.S); ctx.beginPath();
    for (let x = Math.ceil(x0); x <= x0 + w; x++) { ctx.moveTo(x, y0); ctx.lineTo(x, y0 + h); }
    for (let y = Math.ceil(y0); y <= y0 + h; y++) { ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); }
    ctx.stroke(); ctx.globalAlpha = ga;
    // the logo is printed on the box: it travels with the face (the run-on at contact stretches the sheet, not the print)
    if (logo) { ctx.translate(st.off, 0); ctx.fillStyle = b.logo; ctx.beginPath(); wordPath(ctx); ctx.fill('evenodd'); }
    ctx.restore();
  }
  function floodWord(t, p, color, seed) {
    // colour wicks out of the axis through each letter
    LOGO.order.forEach((id, n) => {
      const L = L_[id], q = clamp(p * 1.25 - n * .05); if (q <= 0) return;
      ctx.save(); letterPath(ctx, L); ctx.clip('evenodd'); ctx.fillStyle = color;
      if (q >= 1) { ctx.fillRect(L.x0 - 1, L.y0 - 1, L.x1 - L.x0 + 2, L.y1 - L.y0 + 2); ctx.restore(); return; }
      const up = L.row === 'top', ax = up ? AXT : AXB, far = up ? L.y0 - .1 : L.y1 + .1;
      const fy = lerp(ax, far, washburn(q)), amp = .25 * (1 - q) * (1 - q) + .02;
      ctx.beginPath(); ctx.moveTo(L.x0 - .2, ax);
      for (let x = L.x0 - .2; x <= L.x1 + .2001; x += .1) ctx.lineTo(x, fy + (up ? -1 : 1) * amp * (noise1(x * 1.3, seed + n) * .75 + noise1(x * 3.7, seed + n + 9) * .25));
      ctx.lineTo(L.x1 + .2, ax); ctx.closePath(); ctx.fill(); ctx.restore();
    });
  }

  // ---------- end: the II' peels off the wordmark to the right, a flap on a hinge
  // v5: Daniel dropped the peel. The film ends on the wordmark alone; the II' end mark stays in the code, switched off here.
  const END_MARK = false;
  const HINGE = -9.5;
  function flapAngle(t) {
    const t0 = EN.flip, lift = LIFT.dur;
    if (t < t0) return 0;
    if (t < t0 + lift) return Math.PI * LIFT.to * LIFT.ease((t - t0) / lift);
    return Math.PI - flapFall(t - t0 - lift);
  }
  function drawFlap(t) {
    const th = flapAngle(t); if (th <= 0 || th >= Math.PI - 1e-4) return; // landed: the mark is drawn as plain ink
    const tf = TF(), hx = HINGE * tf.S + tf.ox, cy = 19.25 * tf.S + tf.oy;
    fc.setTransform(1, 0, 0, 1, 0, 0); fc.clearRect(0, 0, W, H); setTF(fc, tf);
    { const l = Math.round(18 + 70 * Math.pow(Math.sin(th), 1.5)); fc.fillStyle = `rgb(${l},${l},${l})`; } // the lifted face catches the light
    const back = th > Math.PI / 2;
    if (!back) {
      // only the strokes that become the II' lift: the wordmark inside the mark's rects mirrored about the hinge
      fc.save(); fc.beginPath(); LOGO.mark.forEach(m => fc.rect(2 * HINGE - m.x1, m.y0, m.x1 - m.x0, m.y1 - m.y0)); fc.clip();
      fc.beginPath(); wordPath(fc); fc.fill('evenodd'); fc.restore();
    }
    else LOGO.mark.forEach(m => fc.fillRect(m.x0, m.y0, m.x1 - m.x0, m.y1 - m.y0));
    const c = Math.abs(Math.cos(th)), s = Math.sin(th), span = 26 * tf.S, P = .1;
    const u0 = back ? Math.floor(hx) : Math.floor(-52.8 * tf.S + tf.ox), u1 = back ? Math.ceil(22.2 * tf.S + tf.ox) : Math.ceil(hx);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let u = u0; u < u1; u += 2) {
      const d = Math.abs(u + 1 - hx), f = 1 + P * s * d / span;
      const dx = hx + (u - hx) * c, dw = 2 * c + .6;
      ctx.drawImage(fcv, u, 0, 2, H, back ? dx : dx - .3, cy - cy * f, dw, H * f);
    }
  }
  function drawEndMark(t) {
    if (flapAngle(t) < Math.PI - .0001 || t < EN.flip + .3) return;
    setWorld(ctx); ctx.fillStyle = INK; LOGO.mark.forEach(m => ctx.fillRect(m.x0, m.y0, m.x1 - m.x0, m.y1 - m.y0));
  }

  function drawLight(t) {
    // v8: the clean page has no warm falloff; it comes back with the board
    const k = (1 - mj(prog(t, T.end.fade[0], T.end.fade[1]))) * (1 - cleanW(t) * (1 - pushSlide(prog(t, T.board[0], T.board[1]))));
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (PAGE) {
      if (k <= 0) return;
      const lk = W + 'x' + H; if (lk !== lgKey) { lgc.setTransform(1, 0, 0, 1, 0, 0); lgc.clearRect(0, 0, W, H); lgc.fillStyle = lightGrad(lgc, 1); lgc.fillRect(0, 0, W, H); lgKey = lk; }
      ctx.globalAlpha = k; ctx.drawImage(lgv, 0, 0); ctx.globalAlpha = 1; return;
    }
    ctx.fillStyle = lightGrad(ctx, k); ctx.fillRect(0, 0, W, H);
  }
  function lightGrad(g0, k) {
    const g = g0.createRadialGradient(W * .4, H * .32, Math.min(W, H) * .25, W * .5, H * .5, Math.max(W, H) * .85);
    g.addColorStop(0, 'rgba(60,44,24,0)'); g.addColorStop(1, `rgba(60,44,24,${.06 * k})`); return g;
  }

  // ---------- the Blueprint card. Layout measured from the live card print (960 x 1028 px); the card itself is
  // 402 : 431, as the card in the shelf. v7: it takes the wordmark's place, as wide as it and on its centre.
  // v8.5: on the grid. 45 squares high, the box face's rows (-3 to 42), centred on column -36, the end hold's centre.
  // 402 : 431 makes it 41.97 wide: its sides are .015 square off their lines (under a fifth of a css px at 12 px squares)
  const CARD = { y0: -3, y1: 42, h: 45 }; CARD.w = 45 * 402 / 431; CARD.x0 = -36 - CARD.w / 2; CARD.x1 = -36 + CARD.w / 2;
  const CU = 960, CVH = CU * 431 / 402;
  const CT = {
    title: 'THE BLUEPRINT', tx0: 274, tx1: 690, ttop: 283, tbase: 380,
    lines: [[0, "The exact intersection where coffee's history"], [1, 'and human origin began.'],
      [3, 'Ethiopia is the absolute biological blueprint'], [4, 'from which all coffee on Earth descended.'],
      [6, 'While global agriculture spent centuries'], [7, 'cross-breeding and changing coffee, these'],
      [8, 'Ethiopian heirloom trees remained exactly as'], [9, 'nature intended.'],
      [11, 'You are drinking a Yirgacheffe from'], [12, 'Ethiopia, a living fossil in a cup, the'], [13, 'blueprint of the original flavor.']],
    bx: 275, b0: 409.3, step: 20.15, ref: 'Ethiopia is the absolute biological blueprint', refW: 405,
    // written at K x the card size, then gathered into the card about (cx, cy). v7: K is set so the title's cap is
    // 9.5 squares (half of TWO's 19, stem 1.5), cy so the title's top sits on TWO's cap line (y 0); the written
    // block then spans y 0 to 38, the wordmark's own height (both set in cardMetrics)
    cx: 482, cy: 478, K: 2.12
  };
  const CM = {};                   // font metrics, measured once the faces are loaded
  function cardMetrics() {
    const g = document.createElement('canvas').getContext('2d'), F = CFG.cardFonts;
    g.font = `100px ${F.title}`; g.letterSpacing = '0px';
    const cap = g.measureText('H').actualBoundingBoxAscent;
    CM.tSize = (CT.tbase - CT.ttop) / cap * 100;
    g.font = `${CM.tSize}px ${F.title}`;
    const m0 = g.measureText(CT.title), w0 = m0.actualBoundingBoxLeft + m0.actualBoundingBoxRight, n = CT.title.length;
    CM.tLs = ((CT.tx1 - CT.tx0) - w0) / (n - 1); CM.tLeft = m0.actualBoundingBoxLeft;
    g.letterSpacing = CM.tLs + 'px';
    CM.tAdv = [...CT.title].map((c, i) => { const m = g.measureText(CT.title.slice(0, i)); return i ? m.width : 0; });
    morphLayout();
    g.font = `100px ${F.body}`; g.letterSpacing = '0px';
    const mr = g.measureText(CT.ref); CM.bSize = CT.refW / (mr.actualBoundingBoxLeft + mr.actualBoundingBoxRight) * 100;
    g.font = `${CM.bSize}px ${F.body}`;
    CM.bLeft = g.measureText('E').actualBoundingBoxLeft;
    CM.bAdv = CT.lines.map(([, str]) => [...str].map((c, i) => g.measureText(str.slice(0, i)).width));
    // typing schedule: a steady cadence, a short carriage return at each line
    const chars = CT.lines.reduce((a, [, str]) => a + str.length, 0), cr = .045, dur = T.body[1] - T.body[0] - cr * (CT.lines.length - 1);
    CM.cps = chars / dur; let tt = T.body[0];
    CM.lineT = CT.lines.map(([, str]) => { const t0 = tt; tt += str.length / CM.cps + cr; return t0; });
  }
  // one element of the print, at its card-local anchor, gathered from K x to 1 x about the block centre
  function cardEl(t, idx) {
    const f = T.card.fold, d = (f[1] - f[0]) * .55, s0 = f[0] + idx * (f[1] - f[0] - d) / CT.lines.length;
    return lerp(CT.K, 1, E.slide(prog(t, s0, s0 + d)));
  }
  // draws the card's print and sheet into g. map: card-local (u, v) -> device px (x = ox + u * k, y = oy + v * k)
  function drawCardInto(g, t, ox, oy, k, o = {}) {
    const P = o.paper !== false, F = CFG.cardFonts;
    const fl = prog(t, T.card.flood[0], T.card.flood[1]);
    if (P && fl > 0) {
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
      const x0 = ox, y0 = oy, w = CU * k, h = CVH * k;
      if (fl >= 1) { g.fillStyle = BP.paper; g.fillRect(x0, y0, w, h); }
      else {
        // the sheet wicks in from its bottom edge (the same ink physics as everywhere in the film), front ~ sqrt(t)
        const fy = lerp(y0 + h, y0 - 2, washburn(fl)), amp = h * .012 * (1 - fl) * (1 - fl) + .5;
        g.beginPath(); g.rect(x0, y0, w, h); g.clip();
        g.fillStyle = BP.paper; g.beginPath(); g.moveTo(x0 - 2, y0 + h + 2);
        for (let x = x0 - 2; x <= x0 + w + 2.01; x += Math.max(1, w / 120)) g.lineTo(x, fy - amp * (noise1(x / w * 13, 77) * .75 + noise1(x / w * 37, 81) * .25));
        g.lineTo(x0 + w + 2, y0 + h + 2); g.closePath(); g.fill();
      }
      g.restore();
      if (fl >= 1) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = 'rgba(0,0,0,.08)'; g.lineWidth = Math.max(1, DPR * .8); g.strokeRect(ox + .5, oy + .5, CU * k - 1, CVH * k - 1); g.restore(); }
    }
    if (o.print === false) return;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.textBaseline = 'alphabetic'; g.fillStyle = o.color || (fl > .5 ? BP.print : BP.text);
    const at = (u, v, kk) => [ox + (CT.cx + (u - CT.cx) * kk) * k, oy + (CT.cy + (v - CT.cy) * kk) * k];
    // title: v7, it arrives from the morph (drawMorph) and is drawn from here once it has settled, as glyph paths of
    // the title face at the same advances, so the hand-over frame is the same pixels
    if (o.final || t >= T.mt.settle[1]) {
      const kt = o.final ? 1 : cardEl(t, 0), sc = CM.sz * kt * k;
      [...CT.title].forEach((ch, i) => {
        const G = TG[ch]; if (!G) return;
        const [x, y] = at(CT.tx0 + CM.tLeft + CM.tAdv[i], CT.tbase, kt);
        g.setTransform(sc, 0, 0, sc, x, y); g.fill(G.path, 'evenodd');
      });
      g.setTransform(1, 0, 0, 1, 0, 0);
    }
    // body: typed, a steady cadence; each strike lands dark and settles
    CT.lines.forEach(([slot, str], li) => {
      const t0 = CM.lineT[li], n = o.final ? str.length + 2 : (t - t0) * CM.cps; if (n <= 0) return;
      const kb = o.final ? 1 : cardEl(t, li + 1), [x, y] = at(CT.bx + CM.bLeft, CT.b0 + CT.step * slot, kb);
      g.font = `${CM.bSize * kb * k}px ${F.body}`; g.letterSpacing = '0px';
      if (n >= str.length + 1) { g.fillText(str, x, y); return; }
      const sk = CM.bSize * kb * k / CM.bSize;
      [...str].forEach((ch, i) => { if (i >= n) return; g.globalAlpha = clamp(.55 + (n - i) * .45); g.fillText(ch, x + CM.bAdv[li][i] * sk * (CU / CU), y); });
      g.globalAlpha = 1;
    });
    g.restore();
  }
  // ---------- v7: TWO MIN turns into the title
  // The card's title face (Round 8 One) is built like the wordmark: 110-unit stems, 24-unit slits, cap 700. Set at
  // cap 19 squares its stem is 2.99, TWO MIN's 3. Glyphs in font units, y down, baseline 0, cap -700; cols are the
  // full-height stems each letter grows from; c: the round corners the compass carves (centre, r 122), notch: the
  // waist of b and r.
  const TG = {
    T: { d: 'M73 0H183V-593H246V-700H12V-593H73Z', ink: [12, 246], cols: [[73, 183]] },
    H: { d: 'M146 0H256V-700H146V-406H122V-700H12V0H122V-291H146Z', ink: [12, 256], cols: [[12, 122], [146, 256]] },
    E: { d: 'M12 0H176V-115H122V-291H176V-406H122V-585H176V-700H12Z', ink: [12, 176], cols: [[12, 122]] },
    B: { d: 'M12 -700V0H134C201 0 256 -45 256 -122V-286C256 -311 250 -332 240 -350C250 -367 256 -388 256 -413V-578C256 -655 201 -700 134 -700ZM122 -115V-297H146V-115ZM122 -402V-585H146V-402Z',
      ink: [12, 256], cols: [[12, 122], [146, 256, { c: [[134, -122], [134, -578]], notch: [-286, -350, -413] }]] },
    L: { d: 'M12 0H196V-115H122V-700H12Z', ink: [12, 196], cols: [[12, 122]] },
    U: { d: 'M146 -700V-108H122V-700H12V-115C12 -38 67 7 134 7C202 7 256 -38 256 -115V-700Z',
      ink: [12, 256], cols: [[12, 122, { c: [[134, -115]] }], [146, 256, { c: [[134, -115]] }]] },
    P: { d: 'M12 -700V0H122V-291H134C201 -291 256 -336 256 -413V-578C256 -655 201 -700 134 -700ZM122 -406V-585H146V-406Z', ink: [12, 256], cols: [[12, 122]] },
    R: { d: 'M134 -700H12V0H122V-292H146V0H256V-285C256 -310 250 -332 240 -350C250 -367 256 -389 256 -414V-578C256 -655 201 -700 134 -700ZM122 -407V-585H146V-407Z',
      ink: [12, 256], cols: [[12, 122], [146, 256, { c: [[134, -578]], notch: [-285, -350, -414] }]] },
    I: { d: 'M12 0H122V-700H12Z', ink: [12, 122], cols: [[12, 122]] },
    N: { d: 'M12 0H117V-585H127L159 0H362V-700H257V-111H247L216 -700H12Z', ink: [12, 362], cols: [[12, 117], [257, 362]] }
  };
  Object.values(TG).forEach(G => { G.path = new Path2D(G.d); });
  // where each title column comes from: the six stems the wordmark rewinds to slide along their rows and leave a copy
  // in every column they pass (columns in reading order: t h h e b b l u u e | p r r i n n t). TWO's stems lay
  // THE BLUE to the left in its own row, MIN's lay PRINT to the right in its row, then MIN rises into TWO's row.
  const RUNS = [
    { id: 'T', cols: [5, 4, 3, 2, 1, 0], d0: 0 },     // the t leads to the head of the line, printing b b e h h
    { id: 'Ol', cols: [8, 7, 6], d0: .05 },           // u u, then l
    { id: 'Or', cols: [9], d0: .17 },                 // e
    { id: 'Nr', cols: [13, 14, 15, 16], d0: 0 },      // i n n, then the last t
    { id: 'Nl', cols: [11, 12], d0: .1 },             // r r
    { id: 'I', cols: [10], d0: .2 }                   // p
  ];
  const MT = { cols: [], letters: [] };
  const mslide = d => .26 + .024 * Math.abs(d);
  function morphLayout() {
    // runs once the title face is measured: the title at cap 19 (K19) and at the written size (CT.K, cap 9.5)
    const uW = CARD.w / CU, sz = CM.tSize / 1000; CM.sz = sz;
    MT.uW = uW; MT.K19 = 19 / (700 * sz * uW); MT.ax = CARD.x0 + CT.cx * uW;
    MT.ay19 = 19 - (CT.tbase - CT.ttop) * MT.K19 * uW;                // baseline exactly on the axis
    CT.K = MT.K19 / 2;
    CT.cy = (CARD.y0 / uW + CT.ttop * CT.K) / (CT.K - 1);              // title top on y 0 at K
    MT.cols = []; MT.letters = [];
    const X = (i, u) => MT.ax + (CT.tx0 + CM.tLeft + CM.tAdv[i] + u * sz - CT.cx) * MT.K19 * uW;
    [...CT.title].forEach((ch, i) => {
      const G = TG[ch]; if (!G) return;
      const L = { ch, i, G, cols: [] }; MT.letters.push(L);
      G.cols.forEach(c => { const col = { L, x0: X(i, c[0]), x1: X(i, c[1]), top: MT.cols.length < 10 }; L.cols.push(MT.cols.length); MT.cols.push(col); });
    });
    // the slides: each source stem, where it starts (the wordmark's trued stem) and when it crosses each column
    RUNS.forEach(r => {
      const src = stemRect(r.id, GN.ink.T - .01), last = MT.cols[r.cols[r.cols.length - 1]];
      r.src = src; r.x0 = src[0]; r.w0 = src[2] - src[0]; r.x1 = last.x0; r.w1 = last.x1 - last.x0;
      r.t0 = T.mt.s0 + r.d0; r.dur = mslide(r.x1 - r.x0); r.dir = Math.sign(r.x1 - r.x0);
      r.cols.forEach((ci, k) => {
        const col = MT.cols[ci]; col.run = r;
        if (k === r.cols.length - 1) { col.tArr = r.t0 + r.dur; return; }
        let tc = r.t0; for (; tc < r.t0 + r.dur; tc += 1 / 480) if ((runX(r, tc) - col.x0) * r.dir >= 0) break;
        col.tCopy = tc; col.tArr = tc;
      });
    });
    // MIN's row rises into TWO's: a ripple left to right
    MT.cols.forEach((c, ci) => { if (c.top) return; const j = ci - 10; c.l0 = T.mt.lift[0] + j * .018; c.l1 = c.l0 + .3; c.tArr = c.l1; });
    // each letter grows its arms and bowls out of its columns once they are all in place; then it is inked
    MT.letters.forEach((L, li) => {
      L.b0 = Math.max(...L.cols.map(ci => MT.cols[ci].tArr)) + .03; L.b1 = L.b0 + .3;
      L.k0 = T.mt.ink + li * .03; L.k1 = L.k0 + .3;
    });
  }
  function runX(r, t) { return lerp(r.x0, r.x1, pushSlide(prog(t, r.t0, r.t0 + r.dur))); }
  function liftY(c, t) { return c.top ? 0 : -19.5 * pushSlide(prog(t, c.l0, c.l1)); }
  // the corner the compass carves, as a sliver to cut away (radius r from the column's corner in to 122)
  function carveSliver(g, col, cc, r) {
    const [cx, cy] = cc, sx = (col[0] + col[1]) / 2 > cx ? 1 : -1, sy = cy > -350 ? 1 : -1;
    const Xe = sx > 0 ? col[1] : col[0], Ye = sy > 0 ? 0 : -700;
    const ax = Math.abs(Xe - cx), ay = Math.abs(Ye - cy); if (r >= Math.hypot(ax, ay)) return;
    const pA = [Xe, cy + sy * Math.sqrt(Math.max(0, r * r - ax * ax))], pB = [cx + sx * Math.sqrt(Math.max(0, r * r - ay * ay)), Ye];
    const aA = Math.atan2(pA[1] - cy, pA[0] - cx), aB = Math.atan2(pB[1] - cy, pB[0] - cx);
    let dd = aA - aB; while (dd > Math.PI) dd -= 2 * Math.PI; while (dd < -Math.PI) dd += 2 * Math.PI;
    // the sliver reaches 4 units past the column's edges, so the clip never shares an edge with the fill (no hairline)
    const ex = Xe + sx * 4, ey = Ye + sy * 4;
    g.moveTo(ex, pA[1]); g.lineTo(ex, ey); g.lineTo(pB[0], ey); g.lineTo(pB[0], pB[1]); g.arc(cx, cy, r, aB, aA, dd < 0); g.closePath();
  }
  // one letter in its own frame (font units): columns, carved as p grows, and the glyph revealed out of them
  function buildLetter(g, L, p) {
    const G = L.G, q = E.extrude(clamp(p));
    if (q >= 1) { g.fill(G.path, 'evenodd'); return; }
    G.cols.forEach(c => {
      const o = c[2];
      g.save();
      if (o) {
        g.beginPath(); g.rect(-1e4, -1e4, 2e4, 2e4);
        (o.c || []).forEach(cc => carveSliver(g, c, cc, lerp(Math.hypot(122, 122) + 1, 122, q)));
        if (o.notch) { const [n0, n1, n2] = o.notch; g.moveTo(c[1] + 1, n0); g.lineTo(c[1] - 16 * q, n1); g.lineTo(c[1] + 1, n2); g.closePath(); }
        g.clip('evenodd');
      }
      g.fillRect(c[0], -700, c[1] - c[0], 700); g.restore();
    });
    if (q <= 0) return;
    g.save(); g.beginPath();
    G.cols.forEach(c => { const a = lerp(c[0], G.ink[0], q), b = lerp(c[1], G.ink[1], q); g.rect(a, -720, b - a, 740); });
    g.clip(); g.fill(G.path, 'evenodd'); g.restore();
  }
  // the title's frame at scale K (card px -> world squares), anchored on the card's title centre
  function letterTF(L, K, ay) {
    const sc = CM.sz * K * MT.uW;
    return [sc, MT.ax + (CT.tx0 + CM.tLeft + CM.tAdv[L.i] - CT.cx) * K * MT.uW, ay + (CT.tbase - CT.ttop) * K * MT.uW];
  }
  function drawMorph(t) {
    const M = T.mt, butter = BP.logo, ink = BP.text;
    // 1. the wordmark rewinds to its six stems (the 2025 genesis, played back)
    if (t < M.s0) {
      const p = mj(prog(t, M.u[0], M.u[1]));
      drawGenesis(lerp(GN.inkEnd - 1e-4, GN.ink.T - .01, p), butter); return;
    }
    const base = ctx.getTransform();
    // 2. settle: the finished title scales from cap 19 to the written size, its top held on TWO's cap line
    const sp = prog(t, M.settle[0], M.settle[1]), se = MT.ease(sp);
    const K = Math.exp(lerp(Math.log(MT.K19), Math.log(CT.K), se)), ay = lerp(MT.ay19, 0, se);
    if (sp >= 1) return;   // the card draws it from here
    // 3. columns not yet in a letter that is building: the sliding stems and the copies they leave
    ctx.fillStyle = butter;
    const building = new Set();
    MT.letters.forEach(L => { if (t >= L.b0) L.cols.forEach(ci => building.add(ci)); });
    MT.cols.forEach((c, ci) => {
      if (building.has(ci) || !c.run) return;
      const r = c.run, last = r.cols[r.cols.length - 1] === ci;
      if (last ? t < r.t0 + r.dur : t < c.tCopy) return;
      const yo = liftY(c, t), y0 = (c.top ? 0 : 19.5) + yo;
      ctx.fillRect(c.x0, y0, c.x1 - c.x0, 19);
    });
    RUNS.forEach(r => {
      if (t >= r.t0 + r.dur) return;     // arrived: it is its last column now
      const u = pushSlide(prog(t, r.t0, r.t0 + r.dur)), x = lerp(r.x0, r.x1, u), w = lerp(r.w0, r.w1, u);
      ctx.fillRect(x, r.src[1], w, r.src[3] - r.src[1]);
    });
    // 4. letters: grown out of their columns, then inked from the cap line down
    MT.letters.forEach(L => {
      if (t < L.b0) return;
      const [sc, ox, oy] = letterTF(L, K, ay);
      ctx.setTransform(base); ctx.translate(ox, oy); ctx.scale(sc, sc);
      const bp = prog(t, L.b0, L.b1), kp = prog(t, L.k0, L.k1);
      if (kp >= 1) { ctx.fillStyle = ink; buildLetter(ctx, L, bp); return; }
      // the ink front runs down the letter, front ~ sqrt(t); butter below it (overlapping the front a little)
      const fy = lerp(-712, 12, washburn(kp)), amp = 14 * (1 - kp) + 2, wob = x => fy - amp * (noise1(x / 60 + L.i * 3.1, 700 + L.i) * .75 + noise1(x / 21, 760 + L.i) * .25);
      const front = (g, dy, below) => { g.beginPath(); g.moveTo(-20, below ? 800 : -800); for (let x = -20; x <= 400; x += 12) g.lineTo(x, wob(x) + dy); g.lineTo(400, below ? 800 : -800); g.closePath(); };
      ctx.save(); if (kp > 0) { front(ctx, -8, true); ctx.clip(); } ctx.fillStyle = butter; buildLetter(ctx, L, bp); ctx.restore();
      if (kp > 0) { ctx.save(); front(ctx, 0, false); ctx.clip(); ctx.fillStyle = ink; buildLetter(ctx, L, bp); ctx.restore(); }
    });
    ctx.setTransform(base);
  }
  MT.ease = bez(.42, 0, .14, 1);   // the settle: a slow start (the title has mass), a long arrival
  function cardScreen() {
    // the card's top-left corner and card-local px scale on the current frame
    const tf = TF(); return { ox: CARD.x0 * tf.S + tf.ox, oy: CARD.y0 * tf.S + tf.oy, k: CARD.w * tf.S / CU };
  }
  function drawCard(t, o) {
    if (t < Math.min(T.body[0], T.mt.settle[1]) || o.card === false) return;
    const c = cardScreen();
    // the card's edges are ruled in pencil on the board first, the sheet wicks in under the written text
    const rp = prog(t, T.card.rule, T.card.rule + .3), ra = 1 - mj(prog(t, T.card.flood[1], T.card.flood[1] + .3));
    if (rp > 0 && ra > 0) {
      setWorld(ctx); const ov = .6, r = CARD; GA = ra;
      const ed = [[r.x0 - ov, r.y0, r.x1 + ov, r.y0], [r.x1, r.y0 - ov, r.x1, r.y1 + ov], [r.x1 + ov, r.y1, r.x0 - ov, r.y1], [r.x0, r.y1 + ov, r.x0, r.y0 - ov]];
      ed.forEach((e, i) => { const q = mj(prog(rp, i * .18, i * .18 + .4)); if (q <= 0) return;
        ctx.strokeStyle = GR; ctx.globalAlpha = .7 * ra; ctx.lineWidth = 1.4 * DPR / CUR.S; ctx.beginPath(); ctx.moveTo(e[0], e[1]); ctx.lineTo(lerp(e[0], e[2], q), lerp(e[1], e[3], q)); ctx.stroke(); });
      ctx.globalAlpha = 1; GA = 1;
    }
    drawCardInto(ctx, t, c.ox, c.oy, c.k);
  }

  function renderFrame(t, o = {}) {
    CUR = camAt(t);
    if (boxActive(t)) CUR = { c: [CUR.c[0] + boxJolt(t), CUR.c[1]], S: CUR.S };
    drawPaper(t);
    // v8: the pencil (the timeline) goes with the grid, and is printed back with the board as its edge passes
    const cp = cleanP(t), bx = boardX(t);
    // v9.3: on the page the pencil is not drawn while nothing of it is shown (the clean beat, before the board)
    if (!PAGE || cp < 1 || bx > 0) drawPencil(t);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (cp <= 0 || bx > W) ctx.drawImage(pcv, 0, 0);
    else {
      if (cp < 1) { ctx.globalAlpha = 1 - cp; ctx.drawImage(pcv, 0, 0); ctx.globalAlpha = 1; }
      if (bx > 0) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, bx, H); ctx.clip(); ctx.drawImage(pcv, 0, 0); ctx.restore(); }
    }
    drawCards(t);
    drawInk(t);
    if (!PAGE || (t >= T.lock.l1[0] && t <= T.sq.erase[1] + .05)) { drawErasable(t); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(ecv, 0, 0); }
    if (END_MARK) { drawEndMark(t); if (t > EN.flip && t < EN.flip + 3) drawFlap(t); }
    drawCard(t, o);
    drawLight(t);
  }
  function resize(w, h, dpr) {
    W = Math.round(w); H = Math.round(h); DPR = dpr || 1;
    [cv, pcv, ecv, fcv, bgv, lgv, tcv].forEach(c => { if (c) { c.width = W; c.height = H; } }); szGen++; bgKey = lgKey = toothKey = '';
    PATS.clear(); fitCache.clear(); layout(); sidesFor();
  }
  async function loadFonts() {
    const f = CFG.font, F = CFG.cardFonts, U = Object.assign({ roboto: f.url }, CFG.fontUrls || {}, opts.fonts || {});
    const faces = [new FontFace(f.family, `url("${U.roboto}")`, { weight: '100 900' })];
    if (U.round8) faces.push(new FontFace(F.title, `url("${U.round8}")`));
    if (U.typewriter) faces.push(new FontFace(F.body, `url("${U.typewriter}")`));
    await Promise.all(faces.map(x => x.load().then(y => document.fonts.add(y))));
    await Promise.all([`300 20px ${f.family}`, `400 20px ${f.family}`, `700 20px ${f.family}`, `20px ${F.title}`, `20px ${F.body}`].map(x => document.fonts.load(x)));
    if (!PAGE) await document.fonts.load(`20px ${CFG.script}`);
  }
  layout(); sidesFor();
  return loadFonts().then(() => {
    cardMetrics();
    return {
      renderFrame: PAGE ? renderFrame : (t, o) => renderFrame(filmT(t), o), resize, camAt: PAGE ? camAt : t => camAt(filmT(t)), T, BOXES, filmT, FWARP,
      // top: the title's space now (moves the centre), bottom: the part of the canvas under the phone's toolbar,
      // reserve: the space kept for the title when fitting the holds (so the card fits under the title too)
      setInsets(o) { if (o.top != null) INSET = o.top; if (o.topMax != null && o.topMax !== TOPMAX) { TOPMAX = o.topMax; layout(); sidesFor(); } if (o.dyn != null) DYNB = o.dyn; let re = false; if (o.bottom != null && o.bottom !== BINS) { BINS = o.bottom; re = true; } if (o.reserve != null && o.reserve !== RESERVE) { RESERVE = o.reserve; re = true; } if (re) { layout(); sidesFor(); } },
      duration: PAGE ? PAGE_END : CFG.duration, endT: T.endT, pageTime, pageEnd: PAGE_END,
      renderPage(tau, o) { renderFrame(pageTime(tau), o); },
      // v9.3: TWO MIN's pose at page time tau (square S and origin ox, oy in device px), and the override from the video
      poseAt(tau) { CUR = camAt(pageTime(tau)); const tf = TF(); return { S: tf.S, ox: tf.ox, oy: tf.oy }; },
      setPose(p) { POSE = p || null; },
      // the card at the end state: its rect in device px on this canvas, given the end camera
      cardRect() { CUR = camAt(T.endT); const c = cardScreen(); return { x: c.ox, y: c.oy, w: CU * c.k, h: CVH * c.k }; },
      // paints the finished card (sheet and print) into any canvas at width wpx
      paintCard(canvas, wpx, o = {}) { const k = wpx / CU; canvas.width = Math.round(wpx); canvas.height = Math.round(CVH * k); const g = canvas.getContext('2d'); g.clearRect(0, 0, canvas.width, canvas.height); drawCardInto(g, 1e6, 0, 0, k, Object.assign({ final: true }, o)); return canvas; },
      layout: LAY, grid: G,
      _dbg: () => ({ STAT, G, HOLD, LAY, DPR, W, H, CARD: Object.assign({}, CARD), cols: MT.cols.map(c => [c.x0, c.x1]), yc: yc(), tlY0: tlY0(), stems: Object.fromEntries(Object.entries(STEMS).map(([k, s]) => [k, s.tx])), sides: SIDES.map(s => s.ax), years: YEARS.map(Y => ({ s: Y.s, y: Y.y, w: twW(Y.s) * twPx(LAY.Sl, DPR) * 1.14 })), du: 8 / G.Y })
    };
  });
 }
 window.GenesisEngine = { create };
})();

// ---- player.js
// Two Min, the genesis header for /work/two-minutes/ and /ro/proiecte/two-minutes/.
// The page cut of the film plays on a canvas in a sticky stage. Scroll never stops: it only fast-forwards the
// animation. When the stage releases, the finished Blueprint card leaves the stage as a fixed overlay and is put
// into the Blueprint box on the shelf below, then the shelf's own card takes over (one way).
//
// v8.2: fast scroll fast-forwards to the finished card before the drop; the replay shows after every hand-off.
// TMGenesis.mount({ root, shelf, lang }) ; root = the .tg section, shelf = window.TMShelf (wait / align / land), optional.
// v8: the stage is one screen tall with the site bar showing (the section's start is measured into --tg-y0), and a
// quiet replay button (made here, no markup needed) plays it again from the top and puts the shelf back to waiting.
// v9.3 (audit 17.12): on phones the opening is a video (o.video), the canvas takes over on the clean beat (TWO MIN
// black on white, page tau 13.7) with the video's pose for TWO MIN, and the page is the canvas's from there on.
(function () {
  'use strict';
  var D = document, W = window;
  var clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  // scroll-space easing of the drop: holds a moment, goes, then is placed (asymmetric, the landing is the long part)
  function bez(x1, y1, x2, y2) {
    var cx = function (t, a, b) { return 3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t; };
    return function (p) { p = clamp(p, 0, 1); var lo = 0, hi = 1, m = p; for (var i = 0; i < 24; i++) { m = (lo + hi) / 2; if (cx(m, x1, x2) < p) lo = m; else hi = m; } return cx(m, y1, y2); };
  }
  var dropY = bez(.55, 0, .2, 1), dropX = bez(.4, 0, .25, 1);
  // v9.3: the phone video's frame (css px), the rect the holds were fitted in, the stage proportions it covers, the
  // seam (page tau of its last frame) and TWO MIN's pose on it (square and origin, css px of the frame)
  var VREF = { w: 434, h: 796, sw: 358, sh: 617, a0: .45, a1: .70, seam: 13.7, fps: 60, pose: { S: 7, ox: 469, oy: 279 } };

  function mount(o) {
    var root = o.root, stage = root.querySelector('.tg-stage'), cv = root.querySelector('.tg-cv'), title = root.querySelector('.tg-title');
    var RM = W.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var shelf = o.shelf || W.TMShelf || null, shelfCard = function () { return D.querySelector(o.cardSelector || '.slot[data-k="blueprint"] .card'); };
    var fly = D.createElement('canvas'); fly.className = 'tg-fly'; fly.setAttribute('aria-hidden', 'true'); D.body.appendChild(fly);
    var flyG = fly.getContext('2d');
    var E = null, dpr = 1, cssW = 0, cssH = 0, botIn = 0, titleH = 0;
    var tau = 0, lastT = 0, raf = 0, inView = true, dirty = true, insetNow = 0, insetV = 0;
    var landed = false, S = null, F = null, flyOn = false, flyW = 0, card = null, fadeTo = 0;
    var m = { pinEnd: 1, r1: 1, ffEnd: 1, dropLen: 1, pin0: 1 };
    // v8.7: once the card is finished, the stage lets go a short scroll later (pinCut, px), not at the end of the full
    // pin: the section is shortened below the screen, so nothing that is seen moves. Put back when a replay is at the top
    var pinCut = 0;
    var LOG = W.__tgLog = { frames: [], stages: {} };
    // v9.3: the video. vid: the element (made once, kept for a replay), vOn: the opening is the video's now, vFit: its
    // place on the stage, vT0: when play was asked for (to give up on a video that never starts)
    var vid = null, vOn = false, vFit = null, vT0 = 0, vRate = 1, vFade = 0, vLast = -1, vLastAt = 0;
    // v8: replay. A pencil turn drawn like the timeline (open circle, the same filled head as the "now" marker) and a word
    var rewind = 0, shelfBack = false;
    var lang = (o.lang || D.documentElement.lang || 'en').slice(0, 2).toLowerCase();
    var RL = lang === 'ro' ? { t: 'Din nou', a: 'Reia animația de la început', h: ['Dă scroll ca să pui cardul', 'înapoi în\u00a0cutie'] } : { t: 'Replay', a: 'Play the animation again from the start', h: ['Scroll to put the card', 'back in the\u00a0box'] };
    var rb = D.createElement('button'); rb.type = 'button'; rb.className = 'tg-replay'; rb.setAttribute('aria-label', RL.a); rb.tabIndex = -1;
    rb.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M15.6 6.1C14.2 3.9 11.9 2.7 9.5 2.9 5.6 3.2 2.8 6.6 3.1 10.4c.3 3.8 3.7 6.7 7.5 6.4 3-.2 5.3-2.3 6.1-5"/>' +
      '<path d="M17.2 2.3 16.6 7.4 11.9 6.2Z" style="fill:currentColor;stroke-width:.9"/></svg><span>' + RL.t + '</span>';
    stage.appendChild(rb);
    // v8: the scroll prompt, under the finished card. A polite live region: the words are put in when it shows (read
    // once) and taken out once it has gone. A pencil arrow, drawn once, points down to the box.
    var hint = D.createElement('p'); hint.className = 'tg-hint'; hint.setAttribute('aria-live', 'polite');
    var hintT = D.createElement('span'); hint.appendChild(hintT);
    hint.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 14 22" aria-hidden="true" focusable="false"><path d="M7.2 1.5C6.8 6 7.3 10.5 6.9 15.2"/><path d="M2.6 13.6 7 20.6 11.3 13.4Z" class="tg-hh"/></svg>');
    stage.appendChild(hint);
    var hintState = 0, hintY = 0, hintTm = 0;   // 0 not yet, 1 on screen, 2 done (until a replay)
    function showHint() {
      if (hintState || landed) return;
      hintState = 1; hintY = W.scrollY; clearTimeout(hintTm);
      var cr = E.cardRect(); root.style.setProperty('--tg-cb', ((cr.y + cr.h) / dpr).toFixed(1) + 'px');
      // v9.1: two phrases, each kept whole, so a narrow stage breaks between them and nowhere else
      hintT.textContent = ''; RL.h.forEach(function (s, i) { if (i) hintT.appendChild(D.createTextNode(' ')); var e = D.createElement('span'); e.className = 'tg-hp'; e.textContent = s; hintT.appendChild(e); });
      root.classList.add('tg-hint-on');
    }
    function hideHint(now) {
      if (hintState === 1) hintState = 2;
      root.classList.remove('tg-hint-on'); clearTimeout(hintTm);
      if (now) hintT.textContent = ''; else hintTm = setTimeout(function () { hintT.textContent = ''; }, 500);
    }

    // v9.3: the video is for phones (the page without the timeline, below 700 css px) whose stage is within the
    // proportions the frame covers, when motion is allowed and the data saver is off
    function vidFits() {
      var a = cssW / Math.max(1, cssH);
      return !!o.video && !RM && cssW < 700 && a >= VREF.a0 && a <= VREF.a1 && !(navigator.connection && navigator.connection.saveData);
    }
    function vidPlace() {
      // the safe rect seen whole, the frame covering the stage, centred
      var s = Math.min(cssW / VREF.sw, cssH / VREF.sh), w = VREF.w * s, h = VREF.h * s;
      vFit = { s: s, x: (cssW - w) / 2, y: (cssH - h) / 2, w: w, h: h };
      vid.style.width = w.toFixed(2) + 'px'; vid.style.height = h.toFixed(2) + 'px';
      vid.style.transform = 'translate(' + vFit.x.toFixed(2) + 'px,' + vFit.y.toFixed(2) + 'px)';
      if (E) {
        var P = VREF.pose;
        E.setPose({ S: P.S * s * dpr, ox: (vFit.x + P.ox * s) * dpr, oy: (vFit.y + P.oy * s) * dpr });
        // the seam frame waits under the video, drawn now, so the hand-over draws nothing new
        if (vOn) { E.setInsets({ top: Math.round(insetNow * dpr), dyn: 0 }); E.renderPage(VREF.seam, { card: true }); }
      }
    }
    function vidMake() {
      vid = D.createElement('video'); vid.className = 'tg-vid';
      vid.muted = true; vid.defaultMuted = true; vid.playsInline = true; vid.preload = 'auto'; vid.loop = false;
      ['muted', 'playsinline', 'disablepictureinpicture', 'disableremoteplayback'].forEach(function (a) { vid.setAttribute(a, ''); });
      vid.setAttribute('aria-hidden', 'true'); vid.tabIndex = -1;
      // the 2x files where the frame is drawn wider than 1.25 device px per css px of the frame, else 1x
      var hi = vFitScale() * Math.min(2, W.devicePixelRatio || 1) > 1.25, set = o.video[hi ? '2x' : '1x'] || o.video['2x'];
      if (set.poster) vid.poster = set.poster;
      set.sources.forEach(function (x) { var e = D.createElement('source'); e.src = x.src; e.type = x.type; vid.appendChild(e); });
      vid.addEventListener('error', function () { vidGiveUp('error'); }, true);
      vid.addEventListener('ended', function () { if (vOn) wake(); });
      stage.insertBefore(vid, cv.nextSibling);
      LOG.video = { used: true, density: hi ? '2x' : '1x' };
    }
    function vFitScale() { return Math.min(cssW / VREF.sw, cssH / VREF.sh); }
    function vidPlay() {
      vT0 = performance.now();
      var pr = vid.play(); if (pr && pr.catch) pr.catch(function (e) { if (vOn && vid.currentTime < .05) vidGiveUp(e && e.name || 'play'); });
    }
    function vidStart() {
      // from the top: the video in front, the canvas under it (hidden until the seam)
      vOn = true; vRate = 1; vid.playbackRate = 1; clearTimeout(vFade); vLast = -1; vLastAt = performance.now();
      vid.style.transition = 'none'; vid.style.opacity = '1'; vid.style.display = 'block';
      root.classList.add('tg-vid-on');
      try { vid.currentTime = 0; } catch (e) {}
      if (vFit) vidPlace();
    }
    // the canvas takes over: on the seam (identical frames, the video fades out over them), or where the video cannot
    // play (from the first frame, the paper)
    function vidHand(at) {
      if (!vOn) return;
      vOn = false; root.classList.remove('tg-vid-on'); dirty = true;
      var slow = tau < VREF.seam - .01;
      vid.style.transition = 'opacity ' + (slow ? '.45s' : '.16s') + ' linear'; vid.style.opacity = '0';
      vFade = setTimeout(function () { vid.style.display = 'none'; try { vid.pause(); } catch (e) {} }, slow ? 500 : 200);
      LOG.video.handAt = +at.toFixed(3); LOG.video.handY = Math.round(W.scrollY);
    }
    function vidGiveUp(why) {
      if (!vOn) return;
      LOG.video.gaveUp = why;
      // before anything was drawn the two are the same paper: the canvas starts from where the clock is
      tau = vid.currentTime > .05 ? vid.currentTime : 0; if (E) E.setPose(null);
      vidHand(tau); wake();
    }

    function measure() {
      // v8: where the section starts on the page (the site bar and the gutter above it): the stage is a screen less that
      var y0 = Math.round(root.getBoundingClientRect().top + W.scrollY), sv0 = W.innerHeight;
      root.style.setProperty('--tg-y0', clamp(y0, 0, Math.round(sv0 * .22)) + 'px');
      var r = stage.getBoundingClientRect();
      cssW = Math.round(r.width); cssH = Math.round(r.height);
      dpr = Math.min(2, W.devicePixelRatio || 1);
      // the part of the stage under the phone's toolbar: stage is 100lvh, what is always visible is 100svh
      var pr = D.createElement('div'); pr.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:100svh;visibility:hidden;pointer-events:none';
      D.body.appendChild(pr); var sv = pr.getBoundingClientRect().height; pr.style.height = '100lvh'; var lv = pr.getBoundingClientRect().height; pr.remove();
      botIn = Math.max(0, Math.round(lv - sv)) && cssH > sv ? Math.round(lv - sv) : 0;
      titleH = title ? Math.round(title.offsetTop + title.offsetHeight + parseFloat(getComputedStyle(title).marginBottom || 0)) : 0;
      var top = root.getBoundingClientRect().top + W.scrollY;
      // the stage is released after this. v8.8: the sticky stage lets go when its margin box (its top offset above, its
      // margin below) reaches the section's end, so both come off the free height; 0 when the page sets neither
      var scs = getComputedStyle(stage);
      m.stk = (parseFloat(scs.top) || 0) + (parseFloat(scs.marginBottom) || 0);
      m.pinEnd = Math.max(1, root.offsetHeight - stage.offsetHeight - m.stk);
      if (!pinCut) m.pin0 = m.pinEnd;                                           // the full pin: it sets the fast-forward
      m.r1 = Math.min(m.pin0 * .2, Math.max(60, sv * .16));                    // the title goes, the stage settles
      m.ffEnd = m.pin0 * .82;                                                   // the card is complete by here
      m.rel = Math.round(clamp(sv * .2, 150, 220));                             // v8.7: from the finished card to the release
      // the drop: until the shelf's card sits where it waits, at the middle of the screen
      var c = shelfCard(), cy = c ? c.getBoundingClientRect().top + W.scrollY + c.getBoundingClientRect().height / 2 : top + root.offsetHeight + sv * .5;
      m.dropLen = Math.max(sv * .35, cy - sv * .5 - (top + m.pinEnd));
      m.top = top; m.over0 = Math.max(0, Math.round(top + stage.offsetHeight - W.innerHeight - botIn));
      LOG.stages = { pinCut: pinCut ? Math.round(top + pinCut) : null, stagePinned: Math.round(top - (parseFloat(scs.top) || 0)), sectionTop: Math.round(top), titleGone: Math.round(top + m.r1), cardDoneBy: Math.round(top + m.ffEnd), pinEnd: Math.round(top + m.pinEnd), handoff: Math.round(top + m.pinEnd + m.dropLen) };
    }
    function size() {
      measure();
      cv.style.width = cssW + 'px'; cv.style.height = cssH + 'px';
      if (E) { E.resize(cssW * dpr, cssH * dpr, dpr); E.setInsets({ bottom: botIn * dpr, reserve: (titleH + m.over0) * dpr, topMax: titleH * dpr, top: insetNow * dpr }); root.style.setProperty('--tg-xc', (E.layout.Xc / dpr).toFixed(1) + 'px');
        // v7: the shelf holds the Blueprint box right under the stage card, so the card drops straight down into it
        if (shelf && shelf.align && !landed) { var cr = E.cardRect(); shelf.align(stage.getBoundingClientRect().left + (cr.x + cr.w / 2) / dpr); } }
      if (vid) { if (vOn && !vidFits()) { E && E.setPose(null); vidHand(tau); } else vidPlace(); }
      dirty = true; S = null;
    }
    function scrollPos() { return -root.getBoundingClientRect().top; }
    // v8.7: the card is finished and the stage still holds it: the release comes m.rel px of scroll from here. The pin
    // is shortened to that (the content below the section moves up off screen; the stage, sticky, does not move)
    function cutPin(y) {
      var px = Math.round(Math.max(y + m.rel, m.r1));                         // never before the title has gone
      if (px >= m.pinEnd - 2) return;
      // v8.8: the section's own pin (its height less the stage's) is set so the stage lets go at px, its top offset and
      // margin included (the same as px + top + margin-bottom while the section is the stage plus the pin)
      pinCut = px; root.style.setProperty('--tg-pin', Math.round(root.offsetHeight - stage.offsetHeight + px - m.pinEnd) + 'px'); measure(); LOG.cutAt = Math.round(W.scrollY);
    }
    function uncutPin() { if (!pinCut) return; pinCut = 0; root.style.removeProperty('--tg-pin'); measure(); }

    // ---------- the card overlay: painted once from the engine (the same drawing as the canvas card)
    function paintFly(wcss) {
      var wpx = Math.round(wcss * dpr);
      if (Math.abs(wpx - flyW) < 2) return;
      E.paintCard(fly, wpx); flyW = wpx;
      fly.style.width = (wpx / dpr) + 'px'; fly.style.height = (fly.height / dpr) + 'px';
    }
    function cardStart() {
      // where the card is on the screen when the stage is released (the stage top is at the screen top then)
      var r = E.cardRect(), sr = stage.getBoundingClientRect(), top = sr.top + (scrollPos() - m.pinEnd);
      return { x: sr.left + r.x / dpr, y: top + r.y / dpr, w: r.w / dpr, h: r.h / dpr };
    }

    function showReplay(on) { root.classList.toggle('tg-end', on); rb.tabIndex = on ? 0 : -1; }
    // v8: from the top. The page goes back to the start (smoothly, unless reduced motion), the clock is held at zero on
    // the way so the scroll does not fast-forward it, the card is the stage's again and the shelf waits for it again.
    function replay() {
      if (!E || rewind) return;
      var wasLanded = landed;
      landed = false; S = null; F = null; flyOn = false; fadeTo = 0;
      fly.style.transition = 'none'; fly.style.display = 'none'; fly.style.opacity = '1'; fly.style.clipPath = 'none'; fly.style.transform = '';
      tau = 0; root.classList.remove('tg-done', 'tg-board'); showReplay(false);
      if (vid && vidFits()) { vidStart(); vid.pause(); }
      hideHint(true); hintState = 0;
      shelfBack = wasLanded; if (!wasLanded) putShelfBack();
      rewind = performance.now(); LOG.replays = (LOG.replays || 0) + 1; LOG.landedAt = null;
      try { W.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { W.scrollTo(0, 0); }
      // the button hides while it plays: the focus goes to the section's title, so the keyboard keeps its place
      // v8.1: the ring is suppressed for this programmatic focus only (the class goes on blur); the site's own focus
      // ring would draw a pill round the heading. Screen readers still land on it.
      if (title) {
        if (!title.hasAttribute('tabindex')) title.setAttribute('tabindex', '-1');
        title.classList.add('tg-h1-focus');
        try { title.focus({ preventScroll: true }); } catch (e) {}
      }
      dirty = true; lastT = 0; wake();
    }
    function putShelfBack() {
      shelfBack = false;
      if (shelf && shelf.wait) shelf.wait('blueprint');
      var c = shelfCard(); if (c) c.closest('.slot').classList.add('tg-wait');
      if (shelf && shelf.align && E) { var cr = E.cardRect(); shelf.align(stage.getBoundingClientRect().left + (cr.x + cr.w / 2) / dpr); }
    }
    rb.addEventListener('click', replay);
    if (title) title.addEventListener('blur', function () { title.classList.remove('tg-h1-focus'); });

    function land() {
      if (landed) return; landed = true;
      var c = shelfCard(); if (c) c.closest('.slot').classList.remove('tg-wait');
      fly.style.transition = 'opacity .16s linear'; fly.style.opacity = '0';
      // v9.4: the overlay rides with its box while it fades (frame()), so a page still scrolling at the hand-off does
      // not leave it behind: before, it stopped where it was put in and the card it hands over to moved on under it,
      // two titles for 0.16 s (as far apart as the page scrolled in that time) and its unclipped foot over the box
      fadeTo = flyOn && F ? performance.now() + 200 : 0;
      setTimeout(function () { fly.style.display = 'none'; fadeTo = 0; }, 200);
      if (shelf && shelf.land) shelf.land();
      LOG.landedAt = Math.round(W.scrollY); LOG.landedTau = tau;
      // v8.2: the hand-off always shows the replay, however fast it came (the card may never have been still on the
      // stage, so the end-of-animation path that shows it did not run)
      root.classList.add('tg-done'); showReplay(true); if (hintState === 1) hideHint(); hintState = 2;
      dirty = true;
    }

    // ---------- one loop
    var dropK = 0, lastOver = -1;
    function frame(now) {
      raf = 0;
      var dt = lastT ? Math.min(.1, (now - lastT) / 1000) : 1 / 60; lastT = now;
      var y = scrollPos();
      // v8: the prompt goes the moment the page is scrolled
      if (hintState === 1 && Math.abs(W.scrollY - hintY) > 6) hideHint();
      // v8: on the way back up after a replay the clock waits at zero; the shelf is put back once it is off the screen
      if (rewind) {
        if (shelfBack) { var sc0 = shelfCard(), sr0 = sc0 && sc0.closest('.slot').getBoundingClientRect(); if (!sr0 || sr0.top > W.innerHeight || y + m.top < 2) putShelfBack(); }
        if (y + m.top < 2 || now - rewind > 2500) { if (shelfBack) putShelfBack(); if (y < m.pinEnd) uncutPin(); rewind = 0; lastT = 0; dt = 1 / 60; }
      }
      // title out, stage centred (a spring follows the scroll so the settle has weight, never a jump)
      // the part of the stage still below the screen (before it has reached its sticky place): the centre is kept in what is seen
      var sr = stage.getBoundingClientRect(), vhv = W.innerHeight, overhang = clamp(sr.bottom - vhv - botIn, 0, titleH * 3);
      if (overhang !== lastOver) { dirty = true; lastOver = overhang; }
      var p1 = clamp((y + m.top) / (m.top + m.r1), 0, 1), tgt = (1 - p1) * titleH;   // from the first pixel of scroll
      var k = 260, c = 2 * Math.sqrt(k) * .92;
      for (var si = 0, sn = Math.ceil(dt * 240); si < sn; si++) { insetV += (-(insetNow - tgt) * k - insetV * c) * (dt / sn); insetNow += insetV * (dt / sn); }
      if (Math.abs(insetNow - tgt) < .05 && Math.abs(insetV) < .05) { insetNow = tgt; insetV = 0; }
      if (title) { var q = clamp(p1 * 1.15, 0, 1); title.style.opacity = (1 - q * q).toFixed(3); title.style.transform = 'translate3d(0,' + (-q * titleH * .45).toFixed(2) + 'px,0)'; }
      // the clock: real time, or faster when the scroll asks for more (chased, so it is a fast-forward, not a cut)
      var end = E.pageEnd, before = tau;
      if (rewind) { tau = 0; if (vOn && !vid.paused) vid.pause(); }
      else if (vOn) {
        // v9.3: the video is the clock. Scroll asks for more the same way: the video plays faster (at most 14x)
        if (vid.paused && !vid.ended && (inView || y >= m.pinEnd - 2) && !D.hidden) vidPlay();
        tau = Math.min(vid.currentTime, VREF.seam);
        var wantV = clamp((y - m.r1) / (m.ffEnd - m.r1), 0, 1) * end, r = 1;
        if (wantV > tau) { r = 1 + 7 * (wantV - tau); if (y >= m.pinEnd) r = Math.max(r, 7); r = Math.min(r, 14); }
        if (Math.abs(r - vRate) > .2 || (r === 1 && vRate !== 1)) { vRate = r; vid.playbackRate = r; }
        if (vid.ended || vid.currentTime >= VREF.seam - .5 / VREF.fps) { tau = VREF.seam; vidHand(tau); }
        // released and scrolled away before the seam: the canvas goes on from here (unseen), so the drop never waits
        // on a video the browser may hold while it is off screen
        else if (!inView && y >= m.pinEnd - 2) vidHand(tau);
        else if (vid.currentTime < .05 && performance.now() - vT0 > 3000 && vT0) vidGiveUp('stalled');
        // a video that stops mid-way for more than 2.5 s (network, decoder) gives way to the canvas, which goes on from
        // the same moment (a slower cross-fade: before the seam the two frames are not the same)
        else if (!vid.paused) { if (vid.currentTime !== vLast) { vLast = vid.currentTime; vLastAt = now; } else if (now - vLastAt > 2500) vidGiveUp('stopped'); }
      }
      else if (tau < end + .5) {
        var want = clamp((y - m.r1) / (m.ffEnd - m.r1), 0, 1) * end;
        tau += dt;
        // v8.2: past the release the clock no longer jumps to the end (that cut from a mid-state straight to the
        // finished card, and the drop could start from it). It fast-forwards through the beats left: the same chase,
        // at least 7x real time once the stage is released so it always arrives, at most 15x so no beat is skipped
        // in one frame. At normal scroll speed neither bound is reached, so nothing changes there.
        if (want > tau) {
          var ch = (want - tau) * (1 - Math.exp(-dt * 7));
          if (y >= m.pinEnd) ch = Math.max(ch, dt * 6);
          ch = Math.min(ch, dt * 14, .25);
          tau = Math.min(want, tau + ch);
        }
      }
      // the drop
      // v8.2: the card only leaves the stage once the animation has reached the finished card
      var dropping = !landed && !rewind && y > m.pinEnd - .5 && tau >= end;
      if (dropping) {
        if (!S) { S = cardStart(); F = { x: S.x, y: S.y, w: S.w, vx: 0, vy: 0, vw: 0 }; }
        var cEl = shelfCard(), R = cEl ? cEl.getBoundingClientRect() : null;
        var p = clamp((y - m.pinEnd) / m.dropLen, 0, 1);
        if (!R || R.bottom < -50) { land(); }
        else {
          var gx = lerp(S.x, R.left, dropX(p)), gy = lerp(S.y, R.top, dropY(p)), gw = lerp(S.w, R.width, dropY(p));
          // v8.7: once it is placed (p = 1) the card rides with its box: the page's own movement is carried straight
          // over, so it settles in while the page still scrolls (before, the spring trailed a moving box and the
          // hand-off waited for the scroll to stop)
          if (p >= 1 && F.R) { F.x += R.left - F.R[0]; F.y += R.top - F.R[1]; }
          F.R = [R.left, R.top];
          // the overlay follows its scroll-given place on a stiff spring: wheel steps become motion with mass
          var ks = 520, cs = 2 * Math.sqrt(ks) * .95, sub = Math.ceil(dt / (1 / 240));
          for (var i = 0; i < sub; i++) {
            var h = dt / sub;
            F.vx += (-(F.x - gx) * ks - F.vx * cs) * h; F.x += F.vx * h;
            F.vy += (-(F.y - gy) * ks - F.vy * cs) * h; F.y += F.vy * h;
            F.vw += (-(F.w - gw) * ks - F.vw * cs) * h; F.w += F.vw * h;
          }
          if (!flyOn) { paintFly(Math.max(S.w, R.width)); fly.style.display = 'block'; fly.style.opacity = '1'; fly.style.transition = 'none'; flyOn = true; dirty = true; }
          // it leans into its sideways motion, as a card carried down by hand does (a few degrees at most)
          var rot = clamp(F.vx * .006 + (gx - F.x) * .02, -5, 5) * (1 - p * p);
          var sc = F.w / (flyW / dpr);
          fly.style.transform = 'translate3d(' + F.x.toFixed(2) + 'px,' + F.y.toFixed(2) + 'px,0) rotate(' + rot.toFixed(3) + 'deg) scale(' + sc.toFixed(4) + ')';
          // it goes into the box: the part below the box's top edge is behind the face we see
          var face = cEl.closest('.slot').querySelector('.face.back') || cEl.closest('.box'), ft = face ? face.getBoundingClientRect().top : 1e9;
          var hid = clamp((F.y + F.w * (fly.height / fly.width) - ft) / sc, 0, fly.height / dpr);
          fly.style.clipPath = hid > .5 ? 'inset(0 0 ' + hid.toFixed(2) + 'px 0)' : 'none';
          if (p >= 1 && Math.abs(F.x - R.left) < 1 && Math.abs(F.y - R.top) < 1 && Math.abs(F.w - R.width) < 1) land();
        }
      } else if (landed && fadeTo && F) {
        // v9.4: the fade after the hand-off, on the card it handed over to (same place, same size, no lean)
        var cE = shelfCard(), RR = cE ? cE.getBoundingClientRect() : null;
        if (RR && RR.bottom > -50) {
          F.x = RR.left; F.y = RR.top; F.w = RR.width;
          var sc2 = F.w / (flyW / dpr);
          fly.style.transform = 'translate3d(' + F.x.toFixed(2) + 'px,' + F.y.toFixed(2) + 'px,0) scale(' + sc2.toFixed(4) + ')';
          var fc = cE.closest('.slot').querySelector('.face.back') || cE.closest('.box'), ft2 = fc ? fc.getBoundingClientRect().top : 1e9;
          var hid2 = clamp((F.y + F.w * (fly.height / fly.width) - ft2) / sc2, 0, fly.height / dpr);
          fly.style.clipPath = hid2 > .5 ? 'inset(0 0 ' + hid2.toFixed(2) + 'px 0)' : 'none';
        }
      } else if (flyOn && !landed && !rewind) {
        // scrolled back up before the card was put in: the overlay goes back and the canvas draws the card again
        fly.style.display = 'none'; flyOn = false; S = null; dirty = true;
      }
      // render the stage only when something changed
      var o = { card: !(flyOn || landed) };
      var need = dirty || tau !== before || insetV !== 0 || Math.abs(insetNow - tgt) > 0;
      if (vOn) need = false;                             // v9.3: the video draws the opening
      if (need && !inView && !flyOn) dirty = true;      // v8.2: off screen it is drawn when it is back in view
      else if (need) {
        var t0 = performance.now();
        E.setInsets({ top: Math.round(insetNow * dpr), dyn: Math.round(overhang * dpr) });
        E.renderPage(tau, o);
        LOG.frames.push(performance.now() - t0); if (LOG.frames.length > 600) LOG.frames.shift();
        dirty = false;
      }
      if (tau >= end && o.card && !root.classList.contains('tg-done')) {
        root.classList.add('tg-done'); showReplay(true);
        if (y < m.pinEnd - 40) { showHint(); cutPin(y); } else hintState = 2;
        // paint the overlay card now, while nothing moves, so the drop starts without a long frame
        var c1 = shelfCard(), r1 = E.cardRect(); paintFly(Math.max(r1.w / dpr, c1 ? c1.getBoundingClientRect().width : 0));
      }
      root.classList.toggle('tg-board', E.pageTime(tau) > E.T.board[0] + .3);
      if (needLoop()) raf = requestAnimationFrame(frame); else lastT = 0;
    }
    function needLoop() {
      if (D.hidden) return false;
      if (rewind || (flyOn && !landed)) return true;
      if (fadeTo && performance.now() < fadeTo) return true;   // v9.4: the overlay's fade rides with the box
      if (vOn) { if (!inView && scrollPos() <= m.pinEnd - 2) { if (!vid.paused) vid.pause(); return false; } return true; }
      // v8.2: past the release and not yet handed off, it runs on even off screen (a jump far down the page): the
      // clock reaches the finished card, then the hand-off happens and the loop sleeps
      if (!landed && scrollPos() > m.pinEnd - 2) return true;
      if (!inView) return false;
      return tau < E.pageEnd + .5 || insetV !== 0 || insetNow !== (1 - clamp((scrollPos() + m.top) / (m.top + m.r1), 0, 1)) * titleH || (!landed && scrollPos() > m.pinEnd - 2);
    }
    function wake() { if (!raf && E) raf = requestAnimationFrame(frame); }

    // ---------- reduced motion: the title, the finished card, no pin, the card already in its box
    function still() {
      root.classList.add('tg-rm', 'tg-done', 'tg-board');
      measure(); cv.style.width = cssW + 'px'; cv.style.height = cssH + 'px';
      E.resize(cssW * dpr, cssH * dpr, dpr); E.setInsets({ reserve: titleH * dpr, topMax: titleH * dpr, top: titleH * dpr }); root.style.setProperty('--tg-xc', (E.layout.Xc / dpr).toFixed(1) + 'px');
      E.renderPage(E.pageEnd + 1, { card: true });
    }

    // the shelf waits from the first moment (before the fonts are in), its card hidden until ours arrives
    if (!RM) { if (shelf && shelf.wait) shelf.wait('blueprint'); var c0 = shelfCard(); if (c0) c0.closest('.slot').classList.add('tg-wait'); }
    var opts = { canvas: cv, mode: 'page', width: 2, height: 2, dpr: 1, fonts: o.fonts || {}, lang: lang };
    measure(); opts.width = cssW * dpr; opts.height = cssH * dpr; opts.dpr = dpr;
    // v9.3: the phone opening as video, asked for at once (not after a reload further down the page)
    if (vidFits() && -root.getBoundingClientRect().top < m.pinEnd) {
      vidMake(); vidStart(); vidPlace(); vidPlay();
    }
    return W.GenesisEngine.create(opts).then(function (eng) {
      E = eng; W.__tg = { E: E, m: m, get tau() { return tau; }, land: land };
      if (RM) { still(); var rz0 = 0; W.addEventListener('resize', function () { cancelAnimationFrame(rz0); rz0 = requestAnimationFrame(still); }); return eng; }
      size();
      insetNow = (1 - clamp((scrollPos() + m.top) / (m.top + m.r1), 0, 1)) * titleH;
      // a reload further down the page: everything is already done
      if (scrollPos() > m.pinEnd + m.dropLen) { tau = E.pageEnd + 1; land(); showReplay(true); hintState = 2; }
      root.classList.add('tg-on');
      if ('IntersectionObserver' in W) new IntersectionObserver(function (es) { inView = es[0].isIntersecting; if (inView) wake(); }, { rootMargin: '200px 0px' }).observe(root);
      W.addEventListener('scroll', wake, { passive: true });
      D.addEventListener('visibilitychange', function () { if (vOn && D.hidden) vid.pause(); if (!D.hidden) { lastT = 0; wake(); } });
      var rz = 0; W.addEventListener('resize', function () { cancelAnimationFrame(rz); rz = requestAnimationFrame(function () { var w0 = cssW, h0 = cssH; measure(); if (w0 !== cssW || Math.abs(h0 - cssH) > 1) size(); flyW = 0; if (flyOn) paintFly(Math.max(S ? S.w : 0, 1)); wake(); }); });
      wake();
      return eng;
    });
  }
  W.TMGenesis = { mount: mount };
})();
