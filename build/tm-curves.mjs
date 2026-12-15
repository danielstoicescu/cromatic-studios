// node build/tm-curves.mjs (r549, Luca): prints the linear() easings of the Two Minutes shelf (site/tm-case.css, .tm-stage)
// linear() easings from simulated motion (semi-implicit Euler, 1 kHz), simplified to the fewest stops within tol
const H = 1 / 1000;
function spring(f, z, tol = .0015) {
  const w = 2 * Math.PI * f; let x = 0, v = 0, t = 0; const pts = [[0, 0]]; let still = 0;
  while (t < 6) { const a = -w * w * (x - 1) - 2 * z * w * v; v += a * H; x += v * H; t += H; pts.push([t, x]);
    if (Math.abs(x - 1) < tol && Math.abs(v) < tol * 4) { if ((still += H) > .02) break; } else still = 0; }
  return pts;
}
// a fall from rest under gravity onto a stop at 1, bouncing with restitution e (a card dropped into its box, a flap shut)
function drop(e, tol = .002) {
  const g = 2; let x = 0, v = 0, t = 0; const pts = [[0, 0]];
  while (t < 6) { v += g * H; x += v * H; t += H; if (x >= 1) { x = 1 - (x - 1); v = -v * e; if (Math.abs(v) < .05) { pts.push([t, 1]); break; } } pts.push([t, x]); }
  return pts;
}
function simplify(pts, tol) { // Ramer-Douglas-Peucker on (t normalised, x)
  const T = pts[pts.length - 1][0], P = pts.map(([t, x]) => [t / T, x]);
  const keep = new Set([0, P.length - 1]);
  (function rdp(a, b) { let md = 0, mi = -1; const [x1, y1] = P[a], [x2, y2] = P[b];
    for (let i = a + 1; i < b; i++) { const y = y1 + (y2 - y1) * (P[i][0] - x1) / (x2 - x1), d = Math.abs(P[i][1] - y); if (d > md) { md = d; mi = i; } }
    if (md > tol) { keep.add(mi); rdp(a, mi); rdp(mi, b); } })(0, P.length - 1);
  return { T, s: 'linear(' + [...keep].sort((a, b) => a - b).map((i) => { const [t, x] = P[i]; return i === 0 ? '0' : i === P.length - 1 ? '1' : `${+x.toFixed(4)} ${+(t * 100).toFixed(2)}%`; }).join(', ') + ')' };
}
const out = {};
const add = (k, pts, tol = .002) => { const r = simplify(pts, tol); const mx = Math.max(...pts.map((p) => p[1])); out[k] = r; console.log(`/* ${k}: ${r.T.toFixed(2)} s, peak ${((mx - 1) * 100).toFixed(1)} % */ --${k}: ${r.s};`); };
add('tm-pan', spring(1.0, .82));     // the row: a camera following, the faintest overshoot
add('tm-lid', spring(1.35, .6));     // a scored flap swung open on its crease: it springs past and back
add('tm-flap', spring(1.8, .55));    // the light dust flaps
add('tm-pull', spring(1.15, .74));   // the card pulled up by hand
add('tm-shut', drop(.22));            // a flap pushed shut onto the box, a small rebound
add('tm-fall', drop(.18));            // the card let go: falls back into the box and comes to rest
