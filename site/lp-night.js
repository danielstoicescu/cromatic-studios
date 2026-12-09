/* lp-night.js: GENERATED, do not edit. The "Noaptea cuptoarelor" scene from lapterra.ro (Cromatic's own code for the client),
   lib/nightScene.ts + the star paths from components/Stea.tsx, Lapterra repo origin/main, copied to
   ~/cromatic-ops/refs/lapterra-case/site-assets/night/ and transpiled with esbuild (TS -> one IIFE, window.LpNight).
   Same canvas drawing as on lapterra.ro; the Lapterra page loads it only when the night fold is near (lp-case.js). */
var LpNight = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
  var stdin_exports = {};
  __export(stdin_exports, {
    createNightScene: () => createNightScene,
    grainTile: () => grainTile,
    readTokens: () => readTokens,
    ss: () => ss
  });
  const STEA_DOTS_PATH = "M158.95 150.68C155.16 150.68 152.09 147.60 152.09 143.81C152.09 140.02 155.16 136.95 158.95 136.95C162.74 136.95 165.81 140.02 165.81 143.81C165.81 147.60 162.74 150.68 158.95 150.68 M127.96 150.68C124.17 150.68 121.10 147.60 121.10 143.81C121.10 140.02 124.17 136.95 127.96 136.95C131.75 136.95 134.82 140.02 134.82 143.81C134.82 147.60 131.75 150.68 127.96 150.68 M143.46 167.31C139.67 167.31 136.59 164.24 136.59 160.45C136.59 156.66 139.67 153.59 143.46 153.59C147.25 153.59 150.32 156.66 150.32 160.45C150.32 164.24 147.25 167.31 143.46 167.31 M143.46 135.70C139.67 135.70 136.59 132.63 136.59 128.84C136.59 125.05 139.67 121.98 143.46 121.98C147.25 121.98 150.32 125.05 150.32 128.84C150.32 132.63 147.25 135.70 143.46 135.70";
  const STEA_PATH = "M231.47 128.37L285.88 73.97C289.04 70.81 286.80 65.41 282.34 65.41L230.62 65.41C229.29 65.41 228.02 65.94 227.08 66.88L172.42 121.54C169.24 124.72 171.53 130.16 176.03 130.09C192.39 129.85 220.05 129.50 227.73 129.84C229.13 129.90 230.49 129.36 231.47 128.37 M158.51 56.17L212.65 1.50C215.79 -1.68 221.20 0.53 221.22 5.00L221.48 56.71C221.48 58.04 220.96 59.32 220.03 60.26L165.64 115.19C162.47 118.39 157.02 116.12 157.07 111.62C157.23 95.26 157.44 67.60 157.07 59.92C157.00 58.53 157.53 57.17 158.51 56.17 M128.64 56.16L74.23 1.75C71.07 -1.41 65.68 0.83 65.68 5.29L65.68 57.01C65.68 58.34 66.20 59.61 67.14 60.55L121.81 115.21C124.99 118.40 130.43 116.10 130.36 111.60C130.11 95.24 129.76 67.58 130.10 59.90C130.16 58.50 129.63 57.15 128.64 56.16 M56.44 129.12L1.76 74.98C-1.41 71.84 0.80 66.43 5.26 66.41L56.98 66.15C58.30 66.15 59.58 66.67 60.53 67.60L115.46 121.99C118.66 125.16 116.39 130.61 111.89 130.57C95.53 130.40 67.87 130.19 60.19 130.56C58.79 130.63 57.43 130.10 56.44 129.12 M55.88 160.36L1.48 214.77C-1.68 217.92 0.56 223.32 5.02 223.32L56.74 223.32C58.07 223.32 59.34 222.79 60.28 221.85L114.94 167.19C118.12 164.01 115.83 158.57 111.33 158.64C94.97 158.89 67.31 159.24 59.63 158.90C58.23 158.84 56.87 159.37 55.88 160.36 M128.85 232.56L74.71 287.24C71.57 290.41 66.16 288.20 66.14 283.74L65.88 232.02C65.88 230.69 66.40 229.42 67.33 228.47L121.72 173.54C124.89 170.34 130.34 172.61 130.29 177.11C130.13 193.47 129.91 221.13 130.29 228.81C130.36 230.21 129.83 231.57 128.85 232.56 M158.72 231.43L213.13 285.84C216.29 289.00 221.68 286.76 221.68 282.30L221.68 230.58C221.68 229.25 221.16 227.98 220.22 227.04L165.55 172.38C162.37 169.20 156.93 171.49 157.00 175.99C157.25 192.35 157.60 220.01 157.26 227.69C157.20 229.09 157.73 230.45 158.72 231.43 M230.92 158.47L285.60 212.61C288.77 215.75 286.56 221.16 282.10 221.18L230.38 221.44C229.06 221.44 227.78 220.92 226.83 219.99L171.90 165.60C168.70 162.43 170.97 156.98 175.47 157.03C191.83 157.19 219.49 157.40 227.17 157.03C228.57 156.96 229.93 157.49 230.92 158.47";
  const STEA_SIZE = 288.73;
  const clamp01 = (x) => Math.min(1, Math.max(0, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ss = (a, b, x) => {
    const t = clamp01((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const rgba = (c, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
  function seg(p, s) {
    if (p <= s[0][0])
      return [s[0][1], s[0][1], 0];
    for (let i = 1; i < s.length; i++)
      if (p <= s[i][0])
        return [s[i - 1][1], s[i][1], (p - s[i - 1][0]) / Math.max(1e-6, s[i][0] - s[i - 1][0])];
    const last = s[s.length - 1][1];
    return [last, last, 0];
  }
  const rampN = (p, s) => {
    const [a, b, t] = seg(p, s);
    return lerp(a, b, t);
  };
  const rampC = (p, s) => {
    const [a, b, t] = seg(p, s);
    return mix(a, b, t);
  };
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  const parse = (v) => {
    const s = v.trim();
    const m = /^#([0-9a-f]{6})$/i.exec(s);
    if (m) {
      const n = parseInt(m[1], 16);
      return [n >> 16 & 255, n >> 8 & 255, n & 255];
    }
    const t = s.split(/[\s,]+/).map(Number);
    return t.length === 3 && t.every((x) => Number.isFinite(x)) ? [t[0], t[1], t[2]] : null;
  };
  function readTokens(el) {
    const cs = getComputedStyle(el);
    const get = (name, fb) => {
      var _a;
      return (_a = parse(cs.getPropertyValue(name))) != null ? _a : fb;
    };
    const K = [0, 0, 0], W = [255, 255, 255];
    return {
      paper: get("--paper", W),
      soft: get("--auriu-soft", W),
      field: get("--field", W),
      gold: get("--auriu", W),
      goldV: get("--auriu-viu", W),
      goldD: get("--auriu-inchis", K),
      gold2: get("--gold-2", K),
      bordo: get("--bordo", K),
      deep: get("--bordo-deep", K),
      night: get("--night-rgb", K),
      ink: get("--ink", K)
    };
  }
  function palette(T) {
    const { paper: P, soft: S, field: F, gold: G, goldV: V, goldD: D, gold2: G2, bordo: B, deep: BD, night: N, ink: K } = T;
    const NN = mix(N, K, 0.3);
    const terra = mix(V, B, 0.55);
    return {
      T,
      skyTop: [[0, P], [0.18, mix(P, S, 0.7)], [0.25, mix(S, V, 0.25)], [0.31, B], [0.4, BD], [0.47, N], [0.56, NN], [0.82, NN], [0.86, N], [0.89, terra], [0.93, S], [1, P]],
      skyMid: [[0, mix(P, S, 0.85)], [0.18, mix(S, V, 0.45)], [0.25, mix(V, G, 0.3)], [0.31, mix(V, B, 0.42)], [0.4, mix(B, V, 0.32)], [0.47, mix(N, B, 0.55)], [0.56, N], [0.82, N], [0.86, mix(N, B, 0.7)], [0.89, mix(V, B, 0.22)], [0.93, mix(S, V, 0.3)], [1, mix(P, S, 0.5)]],
      skyLow: [[0, mix(S, V, 0.5)], [0.18, V], [0.31, mix(V, P, 0.12)], [0.4, mix(V, B, 0.16)], [0.47, mix(B, V, 0.34)], [0.56, mix(N, B, 0.4)], [0.82, mix(N, B, 0.4)], [0.86, mix(B, V, 0.5)], [0.89, V], [0.93, mix(S, V, 0.6)], [1, mix(S, V, 0.32)]],
      /* cel mai apropiat deal; cele din spate se topesc spre culoarea cerului de la orizont */
      ground: [[0, mix(D, G, 0.38)], [0.22, mix(D, G, 0.2)], [0.31, mix(B, D, 0.26)], [0.4, BD], [0.47, mix(N, BD, 0.3)], [0.56, mix(N, K, 0.5)], [0.82, mix(N, K, 0.5)], [0.86, mix(N, B, 0.3)], [0.89, mix(B, D, 0.5)], [0.93, mix(D, S, 0.3)], [1, mix(G, S, 0.22)]],
      /* linia de creastă: bordo ziua, auriu stins noaptea */
      line: [[0, B], [0.31, BD], [0.42, mix(BD, D, 0.5)], [0.5, D], [0.84, D], [0.9, B], [1, B]],
      lineA: [[0, 0.5], [0.3, 0.45], [0.42, 0.25], [0.5, 0.3], [0.84, 0.3], [0.9, 0.35], [1, 0.46]],
      sun: [[0, mix(V, P, 0.12)], [0.16, V], [0.3, G2], [0.4, mix(G2, B, 0.22)], [0.46, mix(G2, B, 0.4)]],
      tableTop: [[0, F], [0.2, mix(F, V, 0.22)], [0.31, mix(D, B, 0.32)], [0.4, mix(BD, N, 0.4)], [0.47, mix(N, K, 0.25)], [0.56, mix(N, K, 0.38)], [0.82, mix(N, K, 0.38)], [0.86, mix(N, B, 0.3)], [0.89, mix(B, D, 0.55)], [0.92, mix(F, V, 0.25)], [0.96, F], [1, F]],
      tableLow: [[0, P], [0.2, mix(P, S, 0.6)], [0.31, mix(D, B, 0.45)], [0.4, mix(BD, N, 0.6)], [0.47, mix(N, K, 0.5)], [0.56, mix(N, K, 0.7)], [0.82, mix(N, K, 0.7)], [0.86, mix(N, B, 0.2)], [0.89, mix(B, D, 0.7)], [0.92, mix(P, S, 0.6)], [0.96, P], [1, P]],
      /* cât de luminat e blatul de lumina zilei: 1 ziua, puțin noaptea */
      light: [[0, 1], [0.28, 1], [0.36, 0.78], [0.44, 0.46], [0.5, 0.3], [0.84, 0.3], [0.9, 0.7], [0.94, 1], [1, 1]],
      /* coaja: aluat, auriu deschis, auriu, castaniu; vârful e mereu cu o treaptă mai copt decât poala */
      crustTop: [[0, mix(P, S, 0.5)], [0.3, mix(S, V, 0.55)], [0.55, mix(V, D, 0.6)], [0.8, mix(D, BD, 0.42)], [1, mix(D, BD, 0.62)]],
      crustLow: [[0, mix(S, G, 0.12)], [0.3, mix(S, V, 0.7)], [0.55, V], [0.8, mix(V, D, 0.45)], [1, mix(V, D, 0.8)]],
      P,
      S,
      F,
      G,
      V,
      D,
      G2,
      B,
      BD,
      N,
      NN,
      K,
      terra
    };
  }
  function curve(pts) {
    const n = pts.length, m = [];
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      m.push((b[1] - a[1]) / Math.max(1e-6, b[0] - a[0]));
    }
    return (x) => {
      if (x <= pts[0][0])
        return pts[0][1];
      if (x >= pts[n - 1][0])
        return pts[n - 1][1];
      let i = 0;
      while (x > pts[i + 1][0])
        i++;
      const x0 = pts[i][0], x1 = pts[i + 1][0], d = x1 - x0, t = (x - x0) / d, t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * pts[i][1] + (t3 - 2 * t2 + t) * d * m[i] + (-2 * t3 + 3 * t2) * pts[i + 1][1] + (t3 - t2) * d * m[i + 1];
    };
  }
  const RIDGES = [
    { t: 0.26, wob: 35e-4, pts: [[-0.06, 0.548], [0.09, 0.5], [0.23, 0.482], [0.37, 0.535], [0.5, 0.588], [0.63, 0.542], [0.77, 0.468], [0.91, 0.492], [1.06, 0.535]] },
    { t: 0.5, wob: 3e-3, pts: [[-0.06, 0.562], [0.12, 0.578], [0.28, 0.612], [0.44, 0.656], [0.56, 0.664], [0.7, 0.632], [0.86, 0.584], [1.06, 0.556]] },
    { t: 0.76, wob: 25e-4, pts: [[-0.06, 0.672], [0.15, 0.664], [0.33, 0.7], [0.5, 0.726], [0.68, 0.702], [0.85, 0.668], [1.06, 0.684]] },
    { t: 1, wob: 2e-3, pts: [[-0.06, 0.702], [0.1, 0.728], [0.3, 0.764], [0.5, 0.776], [0.72, 0.762], [0.9, 0.722], [1.06, 0.696]] }
  ];
  const SADDLE = 0.588;
  const TABLE = 0.8;
  function fir(path, x, y, hgt) {
    const wid = hgt * 0.36, tiers = 4;
    path.moveTo(x, y - hgt);
    for (let i = 1; i <= tiers; i++) {
      const yy = y - hgt + hgt * 0.94 * i / tiers, hw = wid * i / tiers;
      path.lineTo(x + hw, yy);
      if (i < tiers)
        path.lineTo(x + hw * 0.42, yy - hgt * 0.03);
    }
    path.lineTo(x + wid * 0.1, y - hgt * 0.06);
    path.lineTo(x + wid * 0.1, y + 4);
    path.lineTo(x - wid * 0.1, y + 4);
    path.lineTo(x - wid * 0.1, y - hgt * 0.06);
    for (let i = tiers; i >= 1; i--) {
      const yy = y - hgt + hgt * 0.94 * i / tiers, hw = wid * i / tiers;
      if (i < tiers)
        path.lineTo(x - hw * 0.42, yy - hgt * 0.03);
      path.lineTo(x - hw, yy);
    }
    path.closePath();
  }
  function build(w, h, clearTop, low) {
    const u = Math.min(1.5, Math.max(0.8, Math.min(w, h) / 760));
    const wide = Math.min(4, w / Math.max(1, h)); // r503f: a 0-high box made this Infinity and the fir loops never ended
    const drop = low ? 0.075 : 0;
    const cx = w / 2, saddleY = (SADDLE + drop) * h, tableY = Math.round((low ? 0.9 : wide < 0.8 ? TABLE + 0.035 : TABLE) * h);
    const R = rng(20261220);
    const fns = RIDGES.map((rd, k) => {
      const base = curve(rd.pts), ph = k * 1.7;
      return (x) => (base(x / w) + drop + Math.sin(x / w * (9 + k * 3) + ph) * rd.wob) * h;
    });
    const lowest = fns.map((f) => {
      let m = 0;
      for (let x = -70; x <= w + 70; x += 12)
        m = Math.max(m, f(x));
      return m;
    });
    const hills = RIDGES.map((rd, k) => {
      const f = fns[k], floor = Math.min(tableY, k < fns.length - 1 ? lowest[k + 1] : tableY) + 6;
      const fill = new Path2D(), ridge = new Path2D(), hatch = new Path2D(), firs = new Path2D();
      const step = Math.max(6, w / 120);
      const pad = 70;
      fill.moveTo(-pad, floor);
      fill.lineTo(-pad, f(-pad));
      ridge.moveTo(-pad, f(-pad));
      for (let x = -pad + step; x <= w + pad; x += step) {
        const y = f(x);
        fill.lineTo(x, y);
        ridge.lineTo(x, y);
      }
      fill.lineTo(w + pad, f(w + pad));
      fill.lineTo(w + pad, floor);
      fill.closePath();
      const gap = 7 * u;
      for (let x = -pad; x < w + pad; x += gap) {
        const y = f(x), slope = f(x + 6) - f(x - 6), away = x < cx ? slope < -0.6 : slope > 0.6;
        if (!away && R() > 0.16)
          continue;
        const len = (10 + R() * 26) * u, y0 = y + (5 + R() * 5) * u, dir = x < cx ? -1 : 1;
        hatch.moveTo(x, y0);
        hatch.lineTo(x + dir * len * 0.55, y0 + len);
      }
      if (k > 0) {
        const count = Math.round((k === 3 ? 7 : 9) * Math.max(1, wide * 0.9));
        for (let i = 0; i < count; i++) {
          const side = R() < 0.5 ? -1 : 1, d = k === 3 ? 0.3 + R() * 0.22 : 0.2 + R() * 0.32;
          const x = (0.5 + side * d) * w + (R() - 0.5) * 8, hg = (k === 3 ? 0.07 + R() * 0.05 : k === 2 ? 0.04 + R() * 0.03 : 0.026 + R() * 0.022) * h;
          fir(firs, x, f(x) + 3, hg);
        }
      }
      return { f, fill, ridge, hatch, firs, t: rd.t };
    });
    const hs = Math.max(11, Math.min(w, h) * 0.024);
    const spots = wide > 1.2 ? [[0.13, 0.9, false], [0.165, 1.25, true], [0.205, 0.85, false], [0.25, 1, false], [0.79, 1, false], [0.835, 0.85, false], [0.885, 1.05, false]] : [[0.1, 0.9, false], [0.18, 1.3, true], [0.27, 0.9, false], [0.84, 1, false], [0.92, 0.85, false]];
    const houses = spots.map(([fx, sc, lab], i) => ({ x: fx * w, y: hills[1].f(fx * w) + 2, s: hs * sc, lab, on: 0.325 + i * 37 % 9 * 0.011, off: 0.5 + i * 53 % 8 * 0.011 }));
    const sunR = Math.max(34, Math.min(w * 0.2, h * 0.16, (saddleY - clearTop) * 0.46));
    const sunY0 = Math.min(saddleY - sunR * 0.5, Math.max(h * 0.26, clearTop + h * 0.025 + sunR));
    const sunY1 = saddleY + sunR * 1.12;
    const loafW = Math.min(w * 0.48, h * 0.4, 400);
    const Ri = loafW * 0.72, Ro = Ri * 1.2;
    const stars = [];
    const capHalf = Math.min(w * 0.46, 400), top = Math.min(h * 0.1, 70);
    const free = (x, y) => !(Math.abs(x - cx) < capHalf && y < clearTop + 10) && y < hills[0].f(x) - 14 && Math.hypot(x - cx, y - tableY) > Ro * 1.14;
    const want = [Math.round(5 * Math.max(1, wide * 0.8)), Math.round(9 * Math.max(1, wide * 0.9)), Math.round(46 * Math.max(1, wide * 0.8))];
    [0, 1, 2].forEach((kind) => {
      let made = 0, guard = 0;
      while (made < want[kind] && guard++ < 900) {
        const x = (made % 2 ? 0.5 + R() * 0.5 : R() * 0.5) * w, y = top + R() * (saddleY - top), r = kind === 0 ? (9 + R() * 6) * u : kind === 1 ? (3.6 + R() * 2.2) * u : (0.5 + R() * 0.7) * u;
        if (!free(x, y + r))
          continue;
        if (kind < 2 && stars.some((s) => s.kind < 2 && Math.hypot(s.x - x, s.y - y) < (s.r + r) * 3.2))
          continue;
        stars.push({ x, y, r, kind, ph: R() * 6.28, at: R() });
        made++;
      }
    });
    const flour = [];
    for (let i = 0; i < 26; i++) {
      const side = R() < 0.5 ? -1 : 1;
      flour.push([side * loafW * (0.32 + R() * 0.34), 3 + R() * Math.min(26, (h - tableY) * 0.18), 0.7 + R() * 1.3]);
    }
    const clouds = [[-0.36, 0.16, 0.3], [0.3, 0.46, 0.24], [-0.16, 0.8, 0.2]];
    return { w, h, u, cx, saddleY, tableY, skyH: lowest[0] + 4, sunR, sunY0, sunY1, loafW, Ri, Ro, hills, houses, stars, flour, clouds };
  }
  function grainTile() {
    const n = 160, c = document.createElement("canvas");
    c.width = c.height = n;
    const g = c.getContext("2d"), im = g.createImageData(n, n), R = rng(7);
    for (let i = 0; i < n * n; i++) {
      const v = R(), lightSpeck = v > 0.5;
      im.data[i * 4] = lightSpeck ? 255 : 60;
      im.data[i * 4 + 1] = lightSpeck ? 244 : 30;
      im.data[i * 4 + 2] = lightSpeck ? 220 : 24;
      im.data[i * 4 + 3] = Math.round(Math.pow(Math.abs(v - 0.5) * 2, 2.2) * 38);
    }
    g.putImageData(im, 0, 0);
    return c.toDataURL("image/png");
  }
  function createNightScene(canvas, tokens) {
    const ctx = canvas.getContext("2d", { alpha: false });
    const C = palette(tokens);
    const STAR = new Path2D(STEA_PATH), DOTS = new Path2D(STEA_DOTS_PATH);
    let L = null, dpr = 1;
    let sprite = null, spriteR = 1;
    let quality = 1;
    function degrade() {
      if (dpr <= 1.01)
        return false;
      quality *= 0.7;
      return true;
    }
    function resize(w, h, clearTop, low = false) {
      const budget = (window.matchMedia("(pointer: coarse)").matches ? 1e6 : 34e5) * quality;
      dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(budget / Math.max(1, w * h))));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      L = build(w, h, clearTop, low);
      spriteR = Math.ceil(16 * L.u * dpr);
      const S = spriteR * 2 + 8, sc = document.createElement("canvas");
      sc.width = S * 2;
      sc.height = S;
      const g = sc.getContext("2d"), k = 2 * spriteR / STEA_SIZE;
      g.save();
      g.translate(4, 4);
      g.scale(k, k);
      g.strokeStyle = rgba(C.V);
      g.lineWidth = 1.25 * L.u * dpr * (spriteR / (12 * L.u * dpr)) / k;
      g.lineJoin = "round";
      g.stroke(STAR);
      g.stroke(DOTS);
      g.restore();
      g.save();
      g.translate(S + 4, 4);
      g.scale(k, k);
      g.fillStyle = rgba(C.G);
      g.fill(STAR);
      g.fill(DOTS);
      g.restore();
      sprite = sc;
    }
    function starAt(x, y, r, kind, a) {
      if (!sprite)
        return;
      const S = spriteR * 2 + 8, pad = 4 / spriteR * r;
      ctx.globalAlpha = a;
      ctx.drawImage(sprite, kind * S, 0, S, S, x - r - pad, y - r - pad, (r + pad) * 2, (r + pad) * 2);
      ctx.globalAlpha = 1;
    }
    function star(x, y, r, fill, stroke, lw = 1) {
      const k = 2 * r / STEA_SIZE;
      ctx.save();
      ctx.translate(x - r, y - r);
      ctx.scale(k, k);
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill(STAR);
        ctx.fill(DOTS);
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lw / k;
        ctx.lineJoin = "round";
        ctx.stroke(STAR);
        ctx.stroke(DOTS);
      }
      ctx.restore();
    }
    const halo = document.createElement("canvas");
    halo.width = halo.height = 128;
    {
      const g = halo.getContext("2d"), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, rgba(C.V, 1));
      gr.addColorStop(0.4, rgba(C.V, 0.42));
      gr.addColorStop(1, rgba(C.V, 0));
      g.fillStyle = gr;
      g.fillRect(0, 0, 128, 128);
    }
    function glow(x, y, r, c, a, sx = 1, sy = 1) {
      if (a <= 3e-3)
        return;
      if (c === C.V) {
        ctx.globalAlpha = Math.min(1, a);
        ctx.drawImage(halo, x - r * sx, y - r * sy, r * 2 * sx, r * 2 * sy);
        ctx.globalAlpha = 1;
        return;
      }
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(sx, sy);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, rgba(c, a));
      g.addColorStop(0.4, rgba(c, a * 0.42));
      g.addColorStop(1, rgba(c, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    function loaf(x, y, W, r, b, k, dark, warm, rim, lineC, t, steam, steamC) {
      const u = L.u, hw = W * (0.5 + 0.3 * r + 0.2 * b) / 2, H = W * (0.16 + 0.16 * r + 0.1 * b + 0.06 * k);
      const n = 2 + 1.5 * b + 0.2 * r, N = 96, amp = 0.16 * b;
      const hump = (v) => Math.pow(Math.abs(Math.cos(1.5 * Math.PI * v)), 0.6);
      const base = (v) => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v), n)), 1 / n);
      const top = (v) => H * base(v) * (1 - amp + amp * 1.36 * hump(v));
      const out = new Path2D(), rc = Math.min(H * 0.14, W * 0.035) * b, px = (v, yy) => x + v * hw * (1 - 0.04 * b * (1 - Math.min(1, yy / (H * 0.5))));
      out.moveTo(px(-1, rc), y - rc);
      for (let i = 1; i < N; i++) {
        const v = -1 + 2 * i / N, yy = top(v);
        if (yy < rc)
          continue;
        out.lineTo(px(v, yy), y - yy);
      }
      out.lineTo(px(1, rc), y - rc);
      out.quadraticCurveTo(px(1, 0), y, px(1, 0) - rc, y);
      out.lineTo(px(-1, 0) + rc, y);
      out.quadraticCurveTo(px(-1, 0), y, px(-1, rc), y - rc);
      out.closePath();
      const yR = H * 0.46;
      glow(x, y + 3 * u, hw * 1.25, C.N, 0.24 + 0.1 * (1 - dark), 1, 0.1);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      if (b > 0.02) {
        ctx.strokeStyle = rgba(lineC, 0.9 * ss(0.02, 0.3, b));
        ctx.lineWidth = 2.4 * u;
        ctx.beginPath();
        ctx.moveTo(x - hw * 1.16, y + 1.5 * u);
        ctx.lineTo(x + hw * 1.16, y + 1.5 * u);
        ctx.stroke();
      }
      const cTop = rampC(k, C.crustTop), cLow = rampC(k, C.crustLow);
      const g = ctx.createLinearGradient(0, y - H * 1.07, 0, y);
      g.addColorStop(0, rgba(cTop));
      g.addColorStop(0.44, rgba(mix(cTop, cLow, 0.38)));
      g.addColorStop(0.6, rgba(cLow));
      g.addColorStop(1, rgba(mix(cLow, cTop, 0.3 * k)));
      ctx.fillStyle = g;
      ctx.fill(out);
      ctx.save();
      ctx.clip(out);
      if (b > 0.3) {
        const tb = ctx.createLinearGradient(0, y - yR - H * 0.02, 0, y - yR + H * 0.16);
        tb.addColorStop(0, rgba(mix(cLow, C.P, 0.5), 0));
        tb.addColorStop(0.35, rgba(mix(cLow, C.P, 0.5), 0.5 * ss(0.3, 1, b) * (0.4 + 0.6 * k)));
        tb.addColorStop(1, rgba(mix(cLow, C.P, 0.5), 0));
        ctx.fillStyle = tb;
        ctx.fillRect(x - hw, y - yR - H * 0.02, hw * 2, H * 0.18);
      }
      const sh = ctx.createLinearGradient(x - hw, 0, x + hw, 0);
      sh.addColorStop(0, rgba(C.N, 0));
      sh.addColorStop(0.6, rgba(C.N, 0));
      sh.addColorStop(1, rgba(C.N, 0.14 + 0.1 * k));
      ctx.fillStyle = sh;
      ctx.fillRect(x - hw, y - H * 1.3, hw * 2, H * 1.3);
      ctx.strokeStyle = rgba(mix(lineC, C.N, 0.3), 0.2 + 0.08 * k);
      ctx.lineWidth = 1.1 * u;
      ctx.beginPath();
      for (let i = 0; i < 13; i++) {
        const hx = x + hw * (0.5 + i * 0.045);
        ctx.moveTo(hx, y - H * 0.03);
        ctx.lineTo(hx + H * 0.26, y - H * 0.4);
      }
      ctx.stroke();
      if (b > 0.2) {
        ctx.lineWidth = Math.max(2, W * 0.015);
        ctx.lineCap = "round";
        for (let i = -1; i <= 1; i++) {
          const v0 = i * (2 / 3) - 0.2, v1 = i * (2 / 3) - 0.03;
          ctx.strokeStyle = rgba(C.P, ss(0.2, 0.8, b) * (0.26 + 0.4 * k));
          ctx.beginPath();
          for (let j = 0; j <= 8; j++) {
            const v = lerp(v0, v1, j / 8), px2 = x + v * hw, py = y - top(v) + H * 0.07;
            if (j)
              ctx.lineTo(px2, py);
            else
              ctx.moveTo(px2, py);
          }
          ctx.stroke();
        }
      }
      if (dark > 0.01) {
        ctx.fillStyle = rgba(mix(C.terra, C.BD, 0.2 + 0.3 * dark), dark * 0.6);
        ctx.fillRect(x - hw - 2, y - H * 1.3, hw * 2 + 4, H * 1.3 + 2);
      }
      if (warm > 0.01) {
        const wg = ctx.createRadialGradient(x, y, 0, x, y, hw * 1.25);
        wg.addColorStop(0, rgba(C.V, 0.04 * warm));
        wg.addColorStop(0.7, rgba(C.V, 0.12 * warm));
        wg.addColorStop(1, rgba(C.V, 0.26 * warm));
        ctx.fillStyle = wg;
        ctx.fillRect(x - hw - 2, y - H * 1.3, hw * 2 + 4, H * 1.3 + 2);
      }
      if (rim > 0.01) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(x - hw - 4, y - H * 1.3, hw * 2 + 8, H * 1.3 - H * 0.12);
        ctx.clip();
        ctx.strokeStyle = rgba(mix(C.V, C.P, 0.25), 0.5 * rim);
        ctx.lineWidth = 9 * u;
        ctx.stroke(out);
        ctx.strokeStyle = rgba(mix(C.V, C.P, 0.5), 0.5 * rim);
        ctx.lineWidth = 4 * u;
        ctx.stroke(out);
        ctx.restore();
      }
      ctx.restore();
      if (b > 0.01) {
        const d = ss(0, 0.8, b), d2 = ss(0.25, 1, b), fillC = mix(C.BD, C.N, 0.3 + 0.35 * k);
        const cutX = [-1 / 3, 1 / 3].map((v) => x + v * hw), endX = cutX.map((cxx) => cxx - hw * 0.1), endY = y - yR;
        cutX.forEach((x0, i) => {
          const v = i ? 1 / 3 : -1 / 3, y0 = y - top(v), x1 = endX[i], pth = new Path2D();
          pth.moveTo(x0, y0);
          for (let j = 1; j <= 14; j++) {
            const q = j / 14 * d, a = 1 - q;
            pth.lineTo(a * a * x0 + 2 * a * q * (x0 + hw * 0.05) + q * q * x1, a * a * y0 + 2 * a * q * (y0 + (endY - y0) * 0.6) + q * q * endY);
          }
          ctx.strokeStyle = rgba(fillC, 0.4 + 0.4 * d);
          ctx.lineWidth = Math.max(2.5, W * 0.016) * (0.5 + 0.5 * d);
          ctx.stroke(pth);
          ctx.strokeStyle = rgba(lineC, 0.92);
          ctx.lineWidth = 2.1 * u;
          ctx.stroke(pth);
        });
        const side = hw * base(yR / H * 0.98), xs = [x - side, endX[0], endX[1], x + side];
        ctx.strokeStyle = rgba(lineC, 0.7 * d2);
        ctx.lineWidth = 1.7 * u;
        for (let i = 0; i < 3; i++) {
          const xa = xs[i], xb = xs[i + 1], e = lerp(xa, xb, d2);
          ctx.beginPath();
          ctx.moveTo(xa, endY);
          for (let j = 1; j <= 12; j++) {
            const q = j / 12, px2 = lerp(xa, e, q), f = (px2 - xa) / Math.max(1, xb - xa);
            ctx.lineTo(px2, endY + Math.sin(f * Math.PI) * H * 0.07);
          }
          ctx.stroke();
        }
        ctx.strokeStyle = rgba(lineC, 0.6 * d2);
        ctx.lineWidth = 1.5 * u;
        for (let i = -1; i <= 1; i++)
          for (let j = 0; j < 2; j++) {
            const v = i * (2 / 3) + 0.1 + j * 0.12, x0 = x + v * hw, y0 = y - top(v) + H * 0.08, y1 = endY - H * 0.02 + j * H * 0.03;
            ctx.beginPath();
            ctx.moveTo(x0, y0);
            ctx.quadraticCurveTo(x0 + hw * 0.02, lerp(y0, y1, 0.55), x0 - hw * (0.12 + j * 0.03), y1);
            ctx.stroke();
          }
      }
      ctx.strokeStyle = rgba(lineC, 0.96);
      ctx.lineWidth = 2.6 * u;
      ctx.lineJoin = "round";
      ctx.stroke(out);
      if (k > 0.55) {
        const a = ss(0.55, 0.95, k), R2 = rng(11);
        ctx.fillStyle = rgba(mix(C.P, C.S, 0.4), 0.95 * a);
        for (let i = 0; i < 90; i++) {
          const v = (R2() * 2 - 1) * 0.92, dd = R2(), px2 = x + v * hw, py = y - top(v) + H * (0.035 + dd * dd * 0.2), sz = (1.3 + R2() * 1.7) * u;
          if (hump(v) < 0.5)
            continue;
          ctx.fillRect(px2 - sz / 2, py - sz / 2, sz, sz * 0.8);
        }
      }
      if (steam > 0.01) {
        const topY = y - H * 1.1, hgt = W * 0.5;
        ctx.lineWidth = 2 * u;
        ctx.lineCap = "round";
        for (let i = -1; i <= 1; i++) {
          const x0 = x + i * hw * 0.56, drift = (t * 0.09 + i * 0.37) % 1;
          const sg = ctx.createLinearGradient(0, topY, 0, topY - hgt);
          sg.addColorStop(0, rgba(steamC, 0));
          sg.addColorStop(0.25, rgba(steamC, 0.5 * steam));
          sg.addColorStop(1, rgba(steamC, 0));
          ctx.strokeStyle = sg;
          ctx.beginPath();
          for (let j = 0; j <= 26; j++) {
            const q = j / 26, yy = topY - q * hgt, xx = x0 + Math.sin(q * 5.2 + i * 1.9 - drift * 6.283) * W * 0.028 * (0.35 + q);
            if (j)
              ctx.lineTo(xx, yy);
            else
              ctx.moveTo(xx, yy);
          }
          ctx.stroke();
        }
      }
    }
    function draw(st) {
      var _a;
      if (!L)
        return;
      const { w, h, u, cx, saddleY, tableY, sunR, hills } = L, p = clamp01(st.sky), q = clamp01(st.loaf), t = st.t;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const top = rampC(p, C.skyTop), mid = rampC(p, C.skyMid), low = rampC(p, C.skyLow);
      const sky = ctx.createLinearGradient(0, 0, 0, saddleY + h * 0.03);
      sky.addColorStop(0, rgba(top));
      sky.addColorStop(0.52, rgba(mid));
      sky.addColorStop(1, rgba(low));
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, L.skyH);
      const sa = ss(0.41, 0.57, p) * (1 - ss(0.82, 0.895, p));
      if (sa > 4e-3) {
        for (const s2 of L.stars) {
          const a = clamp01((sa - s2.at * 0.45) / 0.55) * (0.82 + 0.18 * Math.sin(t * (0.5 + s2.at * 0.7) + s2.ph));
          if (a <= 0.01)
            continue;
          if (s2.kind === 2) {
            ctx.fillStyle = rgba(C.G, a * 0.7);
            ctx.fillRect(s2.x - s2.r, s2.y - s2.r, s2.r * 2, s2.r * 2);
          } else
            starAt(s2.x, s2.y, s2.r, s2.kind, s2.kind ? a * 0.9 : a);
        }
      }
      const su = clamp01(p / 0.44), sy = lerp(L.sunY0, L.sunY1, su), sunA = 1 - ss(0.43, 0.47, p);
      glow(cx, saddleY, Math.max(w * 0.55, h * 0.5), C.V, rampN(p, [[0, 0.22], [0.2, 0.34], [0.36, 0.52], [0.44, 0.34], [0.52, 0.08], [0.6, 0], [0.84, 0], [0.88, 0.3], [0.94, 0.26], [1, 0.2]]), 1, 0.42);
      if (sunA > 0.01) {
        const sc = rampC(p, C.sun);
        glow(cx, sy, sunR * 3.1, C.V, 0.46 * sunA * (1 - 0.4 * su));
        ctx.fillStyle = rgba(sc, sunA);
        ctx.beginPath();
        ctx.arc(cx, sy, sunR, 0, 6.283);
        ctx.fill();
        ctx.strokeStyle = rgba(C.P, 0.78 * sunA);
        ctx.lineWidth = Math.max(1, sunR * 0.013);
        ctx.beginPath();
        ctx.arc(cx, sy, sunR * 0.822, 0, 6.283);
        ctx.stroke();
        const ca = (1 - ss(0.36, 0.44, p)) * 0.5;
        if (ca > 0.01) {
          ctx.lineCap = "round";
          ctx.lineWidth = 1.6 * u;
          ctx.strokeStyle = rgba(rampC(p, C.line), ca);
          for (const [fx, fy, fl2] of L.clouds) {
            const y0 = lerp(L.sunY0 - sunR * 0.9, saddleY - sunR * 0.5, fy), x0 = cx + fx * Math.min(w * 0.5, sunR * 4.4) + p * 60 * (fx < 0 ? 1 : -1) * u, len = fl2 * Math.min(w * 0.9, sunR * 5);
            ctx.beginPath();
            ctx.moveTo(x0 - len / 2, y0);
            ctx.lineTo(x0 + len / 2, y0);
            ctx.moveTo(x0 - len * 0.22, y0 + 7 * u);
            ctx.lineTo(x0 + len * 0.34, y0 + 7 * u);
            ctx.stroke();
          }
        }
      }
      const ground = rampC(p, C.ground), lineC = rampC(p, C.line), lineA = rampN(p, C.lineA);
      const nightish = ss(0.33, 0.44, p) * (1 - ss(0.87, 0.93, p)), inkC = mix(C.B, C.K, nightish);
      hills.forEach((hl, k2) => {
        const col = mix(low, ground, hl.t), next = mix(low, ground, Math.min(1, hl.t + 0.3));
        ctx.save();
        ctx.translate((0.5 - p) * 44 * u * hl.t * hl.t, 0);
        if (k2 === 1) {
          for (const hs of L.houses) {
            const s2 = hs.s, bodyC = mix(mix(col, C.P, 0.5), mix(col, ground, 0.55), ss(0.28, 0.4, p) * (1 - ss(0.88, 0.95, p))), roofC = mix(mix(C.B, ground, 0.25 + 0.75 * ss(0.3, 0.42, p) * (1 - ss(0.88, 0.94, p))), col, 0.08);
            ctx.fillStyle = rgba(bodyC);
            ctx.fillRect(hs.x - s2 / 2, hs.y - s2 * 0.62, s2, s2 * 0.62 + 4);
            ctx.strokeStyle = rgba(lineC, lineA * 0.8);
            ctx.lineWidth = 1 * u;
            ctx.strokeRect(hs.x - s2 / 2, hs.y - s2 * 0.62, s2, s2 * 0.62 + 4);
            ctx.fillStyle = rgba(roofC);
            ctx.beginPath();
            ctx.moveTo(hs.x - s2 * 0.66, hs.y - s2 * 0.6);
            ctx.lineTo(hs.x, hs.y - s2 * 1.18);
            ctx.lineTo(hs.x + s2 * 0.66, hs.y - s2 * 0.6);
            ctx.closePath();
            ctx.fill();
            if (hs.lab)
              ctx.fillRect(hs.x + s2 * 0.22, hs.y - s2 * 1.2, s2 * 0.16, s2 * 0.4);
            const on = ss(hs.on, hs.on + 0.03, p) * (hs.lab ? 1 - ss(0.87, 0.92, p) : 1 - ss(hs.off, hs.off + 0.03, p));
            const ww = s2 * (hs.lab ? 0.3 : 0.24), wh = s2 * 0.28;
            if (on > 0.01)
              glow(hs.x, hs.y - s2 * 0.32, s2 * (hs.lab ? 2.6 : 1.5), C.V, (hs.lab ? 0.5 : 0.3) * on);
            ctx.fillStyle = rgba(mix(mix(bodyC, ground, 0.6), C.V, on));
            ctx.fillRect(hs.x - ww / 2, hs.y - s2 * 0.46, ww, wh);
          }
        }
        if (k2 > 0) {
          ctx.fillStyle = rgba(mix(mix(col, next, 0.6), inkC, 0.2));
          ctx.fill(hl.firs);
        }
        ctx.fillStyle = rgba(col);
        ctx.fill(hl.fill);
        ctx.strokeStyle = rgba(lineC, lineA * 0.42);
        ctx.lineWidth = 1 * u;
        ctx.lineCap = "round";
        ctx.stroke(hl.hatch);
        ctx.strokeStyle = rgba(lineC, lineA * (k2 === 0 ? 0.7 : 1));
        ctx.lineWidth = 1.4 * u;
        ctx.lineJoin = "round";
        ctx.stroke(hl.ridge);
        if (k2 === 1) {
          const lab = L.houses.find((x) => x.lab), sm = ss(0.48, 0.56, p) * (1 - ss(0.86, 0.92, p));
          if (lab && sm > 0.01) {
            const s2 = lab.s, x0 = lab.x + s2 * 0.3, y0 = lab.y - s2 * 1.24, hg = s2 * 3.2;
            const sg = ctx.createLinearGradient(0, y0, 0, y0 - hg);
            sg.addColorStop(0, rgba(C.G, 0.5 * sm));
            sg.addColorStop(1, rgba(C.G, 0));
            ctx.strokeStyle = sg;
            ctx.lineWidth = 1.3 * u;
            ctx.lineCap = "round";
            ctx.beginPath();
            for (let j = 0; j <= 18; j++) {
              const qq = j / 18, yy = y0 - qq * hg, xx = x0 + Math.sin(qq * 4.4 - t * 0.5) * s2 * 0.22 * (0.3 + qq) + qq * s2 * 0.5;
              if (j)
                ctx.lineTo(xx, yy);
              else
                ctx.moveTo(xx, yy);
            }
            ctx.stroke();
          }
        }
        ctx.restore();
      });
      const ovenOn = (_a = st.oven) != null ? _a : 1;
      const away = (1 - ss(0.865, 0.925, q)) * ovenOn, fade = Math.min(1, away * 4), s = ss(0.445, 0.56, q) * away, g = ss(0.5, 0.66, q) * away * (0.965 + 0.035 * Math.sin(t * 2.3) * Math.sin(t * 1.1 + 1));
      const { Ri, Ro } = L, oy = tableY;
      if (s > 3e-3 && fade > 3e-3)
        glow(cx, oy - Ri * 0.2, Ro * 2.5, C.V, 0.2 * g);
      const tg = ctx.createLinearGradient(0, tableY, 0, h);
      tg.addColorStop(0, rgba(rampC(p, C.tableTop)));
      tg.addColorStop(1, rgba(rampC(p, C.tableLow)));
      ctx.fillStyle = tg;
      ctx.fillRect(0, tableY, w, h - tableY);
      if (g > 0.01) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, tableY, w, h - tableY);
        ctx.clip();
        glow(cx, tableY, Ro * 1.7, C.V, 0.4 * g, 1, Math.min(1, (h - tableY) * 0.95 / (Ro * 1.7)));
        ctx.restore();
      }
      ctx.strokeStyle = rgba(lineC, Math.min(1, lineA * 1.9));
      ctx.lineWidth = 1.8 * u;
      ctx.beginPath();
      ctx.moveTo(0, tableY);
      ctx.lineTo(w, tableY);
      ctx.stroke();
      if (s > 3e-3 && fade > 3e-3) {
        const a = fade, sweep = Math.PI / 2 * s, PI = Math.PI;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx - Ri, oy);
        ctx.arc(cx, oy, Ri, PI, 0);
        ctx.closePath();
        ctx.clip();
        ctx.fillStyle = rgba(mix(C.N, C.K, 0.45), a * ss(0.3, 1, s));
        ctx.fillRect(cx - Ri, oy - Ri, Ri * 2, Ri);
        const eg = ctx.createRadialGradient(cx, oy - Ri * 0.06, 0, cx, oy - Ri * 0.06, Ri * 1.04);
        eg.addColorStop(0, rgba(mix(C.V, C.P, 0.3), 0.96 * g));
        eg.addColorStop(0.34, rgba(C.V, 0.86 * g));
        eg.addColorStop(0.62, rgba(mix(C.G2, C.B, 0.45), 0.7 * g));
        eg.addColorStop(0.86, rgba(C.B, 0.42 * g));
        eg.addColorStop(1, rgba(C.BD, 0.1 * g));
        ctx.fillStyle = eg;
        ctx.fillRect(cx - Ri, oy - Ri, Ri * 2, Ri);
        ctx.restore();
        const ring = (a0, a1) => {
          ctx.beginPath();
          ctx.arc(cx, oy, Ro, a0, a1);
          ctx.arc(cx, oy, Ri, a1, a0, true);
          ctx.closePath();
        };
        const brick = mix(mix(C.N, C.B, 0.3), C.K, 0.12);
        for (const [a0, a1] of [[PI, PI + sweep], [2 * PI - sweep, 2 * PI]]) {
          ring(a0, a1);
          ctx.fillStyle = rgba(brick, a);
          ctx.fill();
          ctx.save();
          ring(a0, a1);
          ctx.clip();
          const rg = ctx.createRadialGradient(cx, oy, Ri, cx, oy, Ro);
          rg.addColorStop(0, rgba(C.V, 0.42 * g));
          rg.addColorStop(0.5, rgba(C.G2, 0.1 * g));
          rg.addColorStop(1, rgba(C.G2, 0));
          ctx.fillStyle = rg;
          ctx.fillRect(cx - Ro, oy - Ro, Ro * 2, Ro);
          ctx.restore();
        }
        const joints = 15;
        ctx.lineCap = "round";
        for (let i = 1; i < joints; i++) {
          const th = PI + PI * i / joints, d = Math.min(th - PI, 2 * PI - th);
          if (d > sweep)
            continue;
          const ja = a * ss(0, 0.06, sweep - d), c0 = Math.cos(th), s0 = Math.sin(th);
          ctx.strokeStyle = rgba(C.D, 0.62 * ja);
          ctx.lineWidth = 1.3 * u;
          ctx.beginPath();
          ctx.moveTo(cx + c0 * (Ri + 1), oy + s0 * (Ri + 1));
          ctx.lineTo(cx + c0 * (Ro - 1), oy + s0 * (Ro - 1));
          ctx.stroke();
        }
        ctx.strokeStyle = rgba(mix(C.V, C.D, 0.2), 0.95 * a);
        ctx.lineWidth = 2 * u;
        for (const rr of [Ri, Ro]) {
          ctx.beginPath();
          ctx.arc(cx, oy, rr, PI, PI + sweep);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx, oy, rr, 2 * PI - sweep, 2 * PI);
          ctx.stroke();
        }
        const ka = a * ss(0.92, 1, s);
        if (ka > 0.01)
          star(cx, oy - (Ri + Ro) / 2, (Ro - Ri) * 0.3, rgba(C.V, ka), null);
      }
      const fl = 1 - ss(0.4, 0.5, q);
      if (fl > 0.01) {
        ctx.fillStyle = rgba(mix(C.P, lineC, 0.12), fl * 0.9 * rampN(p, C.light));
        for (const [dx, dy, r2] of L.flour) {
          ctx.beginPath();
          ctx.arc(cx + dx, tableY + dy, r2 * u, 0, 6.283);
          ctx.fill();
        }
      }
      const r = ss(0.2, 0.46, q), b = ss(0.47, 0.61, q), k = ss(0.63, 0.86, q);
      const light = rampN(p, C.light), dark = (1 - Math.max(light, g * 0.96)) * (st.oven === 0 ? 0.55 : 1);
      const loafLine = mix(C.B, mix(C.BD, C.N, 0.5), nightish * 0.8);
      const steam = (st.oven === 0 ? 1 : ss(0.875, 0.93, q)) * ss(0.74, 0.86, q), steamC = mix(C.B, C.P, nightish);
      const rim = Math.max(ss(0.2, 0.34, p) * (1 - ss(0.41, 0.46, p)) * (st.oven === 0 ? 0.45 : 0.9), g * 0.55);
      loaf(cx, tableY - 1, L.loafW, r, b, k, dark, g, rim, loafLine, t, steam, steamC);
    }
    return { resize, draw, degrade };
  }
  return __toCommonJS(stdin_exports);
})();
