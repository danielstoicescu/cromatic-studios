/* Two Minutes · domino scene (Luca)
   A pinned 2.5D camera on the domino photograph. The photo is cut into three planes:
   plate (backdrop, inverse depth .50), title (.60) and the line of boxes. The line's depth is read
   from the apparent box heights (inverse depth 1.0 at the blush box, .717 at the special edition)
   and is taken at the box in focus, but the line itself is drawn as one rigid image: the boxes are
   solid objects, so they never shear, stretch or keystone. The parallax is between the planes.
   At rest the planes reproduce the photograph.
   Scroll drives a critically damped camera, never the other way round: native scroll is untouched.
   One IntersectionObserver wakes one rAF loop. Transforms and opacity only. */
(() => {
  const sec = document.getElementById('tm-domino-scene');
  const root = sec && sec.querySelector('[data-tmd]');
  if (!root) return;
  const $ = (s) => root.querySelector(s);
  const stage = $('.tmd-stage'), plate = $('.tmd-plate'), line = $('.tmd-line'), title = $('.tmd-title');
  const tip = $('.tmd-tip'), stop = $('.tmd-stop');
  const hud = $('.tmd-hud'), slab = $('.tmd-slab'), nEl = $('.tmd-n b'), descEl = $('.tmd-desc');
  const words = root.querySelectorAll('.tmd-w');
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  /* site integration: the line's three densities, hashed media (build/build.mjs fills each %%m: key in) */
  // r568 (the audit §8): the same three lines in AVIF (q65, full colour, alpha kept): 100 / 162 / 220 KB instead of
  // 256 / 427 / 648 KB; a browser that cannot show AVIF gets the WebP of the same density (the error handler below)
  const LINE_A = { 1: '%%m:tm3/domino-line-v2.avif%%', 1.5: '%%m:tm3/domino-line-15-v2.avif%%', 2: '%%m:tm3/domino-line-2x-v2.avif%%' };
  let lineAvif = true;
  const LINE_1 = '%%m:tm3/domino-line-v2%%', LINE_15 = '%%m:tm3/domino-line-15-v2%%', LINE_2X = '%%m:tm3/domino-line-2x-v2%%'; // r546c: the v2 line, the navy box with the right Silent Punch sticker
  const TS_MAX = 1.05; // the title may grow 5 % as the camera pushes in, never more

  /* world = photo pixels of the 2688 x 1512 master */
  const PHOTO = { w: 2688, h: 1512 };
  const L_PLATE = { ox: -460, oy: -3100 }, L_LINE = { ox: 4, oy: 322 };
  const W_PLATE = 0.5, W_TITLE = 0.6;
  const ALPHA = -1.791e-4, X_REF = 780; // line plane: w(x) = 1 + ALPHA (x - X_REF)
  const wLine = (x) => 1 + ALPHA * (x - X_REF);

  /* focus point (front face) and visible height of each box, in world px, front to back */
  const BOX = [
    ['navy', '#242d4a', '#efe6cf', 'Altitude', 'the night sky over high-grown farms', 470, 1000, 620],
    ['blush', '#e8b9aa', '#0d0c09', 'Cascara', 'the dried coffee cherry skin', 770, 925, 600],
    ['forest', '#235633', '#efe6cf', 'Shade Grown', 'coffee grown under the canopy', 950, 885, 590],
    ['orange', '#d44b12', '#f6dcc3', 'First Crack', 'the moment the roast pops', 1135, 845, 565],
    ['mosto', '#553d50', '#e3a6ec', 'Mosto', 'grape must, like the coffee inside', 1320, 805, 550],
    ['blueprint', '#9fc0e3', '#0d0c09', 'Blueprint', 'where it all began', 1495, 765, 530],
    ['red', '#b2191a', '#f2b8c6', 'Ripe Cherry', 'picked only when red', 1670, 730, 510],
    ['lime', '#d2cd52', '#262626', 'Yellow Bourbon', 'the variety that ripens yellow', 1820, 692, 495],
    ['burgundy', '#901b36', '#f1e6c8', 'Carbonic', 'the winey fermentation', 1965, 655, 470],
    ['blue', '#347ad9', '#fad6ec', 'Washed', 'the clean, water-led process', 2100, 612, 455],
    ['pink', '#e43987', '#f6e9d4', 'Pink Bourbon', 'the rare Colombian variety', 2230, 578, 445],
    ['special', '#4a2232', '#d8d4cf', 'Special Edition', 'holographic foil, one of a kind', 2345, 540, 430],
  ].map(([k, c, fg, label, desc, x, y, h]) => ({ k, c, fg, label, desc, x, y, h }));
  /* site integration: on /ro/ the box names and lines come from the page (the list's data-label / data-title,
     translated with the rest of the page); in English they are the same words as above */
  root.querySelectorAll('.tmd-sr li').forEach((li, i) => { const b = BOX[i]; if (b && li.dataset.label) { b.label = li.dataset.label; b.desc = li.dataset.title || b.desc; } });
  const N = BOX.length;

  /* timeline, in viewport heights of scroll while pinned */
  const SEG = [['hold', 0.32], ['push', 0.8]];
  for (let i = 0; i < N - 1; i++) SEG.push(['step', 0.27]);
  SEG.push(['dwell', 0.22], ['pull', 0.85], ['end', 0.3]);
  const RUN = SEG.reduce((s, x) => s + x[1], 0); // r566: 5.46, also reserved in tm-domino.css (change both together)
  const TIP_AT = 0.1 / RUN, TIP_BACK = 0.04 / RUN; // the push that tips the l, with hysteresis

  /* eases with zero velocity at both ends; q < 1 leaves fast and lands slow (mass) */
  const ease = (t, q) => (1 - Math.cos(Math.PI * Math.pow(Math.min(1, Math.max(0, t)), q))) / 2;
  const stepEase = (t) => (t < 0.3 ? 0 : ease((t - 0.3) / 0.7, 0.72));

  let W = 0, H = 0, portrait = false, S0 = 1, u0 = { x: 0, y: 0 }, Cs = { x: 0, y: 0 };
  let titleRest = { x: 0, y: 0 }, live = false, running = false, visible = false, lineDens = 0;
  let rest, focus = [];

  function layout() {
    W = stage.clientWidth; H = stage.clientHeight;
    portrait = W / H < 1.05;
    root.classList.toggle('is-portrait', portrait);
    if (portrait) {
      S0 = W / 2440; u0 = { x: 1340, y: 830 }; Cs = { x: W / 2, y: H * 0.66 };
    } else {
      S0 = Math.max(W / PHOTO.w, H / PHOTO.h); u0 = { x: 1344, y: 756 }; Cs = { x: W / 2, y: H / 2 };
    }
    rest = { fx: u0.x, fy: u0.y, gx: Cs.x, gy: Cs.y, K: 1, cz: 0 };
    focus = BOX.map((b, i) => {
      // the navy gets a wider frame so the leaning l and the leaning box share it
      const K = (portrait ? 0.42 * H : (i ? 0.6 : 0.5) * H) / (b.h * S0);
      return { fx: b.x, fy: b.y, gx: portrait ? W * 0.5 : W * (i ? 0.56 : 0.5), gy: portrait ? H * 0.43 : H * (i ? 0.49 : 0.56), K, cz: 0.28 + 0.4 * (i / (N - 1)) };
    });
    /* title: locked to the screen inside a safe gutter, so no camera state can push it past an edge.
       The camera moves the world behind it and the boxes still pass in front of it (layer order). */
    const g = W < 600 ? 22 : Math.min(72, Math.max(24, W * 0.045));
    let fs, tx, ty;
    if (portrait) { fs = Math.min(W * 0.15, 96); tx = g; ty = Math.max(g, H * 0.11); }
    else { fs = Math.min(150, 210 * S0); tx = Math.max(g, Cs.x + S0 * (230 - u0.x)); ty = Math.max(g, Cs.y + S0 * (150 - u0.y)); }
    title.style.transform = 'none';
    title.style.fontSize = fs.toFixed(2) + 'px';
    const room = W - g - tx, tw = title.offsetWidth * TS_MAX;
    if (tw > room) { fs *= room / tw; title.style.fontSize = fs.toFixed(2) + 'px'; }
    title.style.left = tx.toFixed(1) + 'px'; title.style.top = ty.toFixed(1) + 'px';
    titleRest = { x: tx, y: ty };
    sec.style.height = `calc(100svh + ${RUN * 100}svh)`;
    pickDensity();
    measureTip(fs);
  }

  /* image density for the tightest framing: device px per world px at the closest box, never downgraded */
  function pickDensity() {
    const w = W || innerWidth, h = H || innerHeight, por = w / h < 1.05;
    const s0 = por ? w / 2440 : Math.max(w / PHOTO.w, h / PHOTO.h);
    const need = (devicePixelRatio || 1) * Math.max(...BOX.map((b, i) => (por ? 0.42 : i ? 0.6 : 0.5) * h / b.h));
    const dens = need > 1.6 ? 2 : need > 1.1 ? 1.5 : 1;
    if (dens > lineDens) {
      lineDens = dens;
      line.src = lineAvif && LINE_A[dens] ? LINE_A[dens] : dens === 2 ? LINE_2X : dens === 1.5 ? LINE_15 : LINE_1;
    }
    return s0;
  }
  /* a failed sharper line retries once, then falls back to the base image, never a broken frame */
  let lineRetry = 0;
  line.addEventListener('error', () => {
    const src = line.getAttribute('src');
    if (lineAvif && /\.avif(\?|$)/.test(src)) { lineAvif = false; line.src = lineDens === 2 ? LINE_2X : lineDens === 1.5 ? LINE_15 : LINE_1; return; }
    if (src === LINE_1) return;
    if (lineRetry++ < 1) setTimeout(() => { line.src = src + '?r=1'; }, 400);
    else line.src = LINE_1;
  });
  if (!RM.matches) pickDensity();

  /* ---------- camera ---------- */
  function lerpState(a, b, e) {
    return { fx: a.fx + (b.fx - a.fx) * e, fy: a.fy + (b.fy - a.fy) * e, gx: a.gx + (b.gx - a.gx) * e, gy: a.gy + (b.gy - a.gy) * e,
      K: Math.exp(Math.log(a.K) + (Math.log(b.K) - Math.log(a.K)) * e), cz: a.cz + (b.cz - a.cz) * e };
  }
  /* returns camera state plus the continuous box index tau (or -1 outside the track) */
  function stateAt(p) {
    let d = p * RUN, i = 0, step = 0;
    for (const [name, len] of SEG) {
      if (d <= len || i === SEG.length - 1) {
        const t = Math.min(1, d / len);
        if (name === 'hold') return { s: rest, tau: -1, tOn: 1 };
        if (name === 'push') return { s: lerpState(rest, focus[0], ease(t, 0.86)), tau: t > 0.82 ? 0 : -1, tOn: 1 };
        if (name === 'step') { const e = stepEase(t); return { s: lerpState(focus[step], focus[step + 1], e), tau: step + e, tOn: step ? 0 : 1 - e }; }
        if (name === 'dwell') return { s: focus[N - 1], tau: N - 1, tOn: 0 };
        if (name === 'pull') { const e = ease(t, 0.9); return { s: lerpState(focus[N - 1], rest, e), tau: t < 0.12 ? N - 1 : -1, tOn: Math.max(0, (e - 0.88) / 0.12) }; }
        return { s: rest, tau: -1, tOn: 1 };
      }
      d -= len; i++; if (name === 'step') step++;
    }
    return { s: rest, tau: -1, tOn: 1 };
  }
  /* pinhole camera: screen = Cs + S0*zf*(v - A w)/(1 - cz w), v = world - u0, w = inverse depth plane */
  function camera(s) {
    const wF = wLine(s.fx);
    const vx = s.fx - u0.x, vy = s.fy - u0.y;
    const zf = s.K * (1 - s.cz * wF);
    const Ax = (vx - (s.gx - Cs.x) / (S0 * s.K)) / wF, Ay = (vy - (s.gy - Cs.y) / (S0 * s.K)) / wF;
    return { zf, Ax, Ay, cz: s.cz };
  }
  /* 3x3 homography for plane w = al*vx + be*vy + ga, layer-local -> screen, then CSS matrix3d */
  function H3(c, al, be, ga, sc, ox, oy) {
    const { zf, Ax, Ay, cz } = c;
    const h = [
      zf * (1 - Ax * al), -zf * Ax * be, -zf * Ax * ga,
      -zf * Ay * al, zf * (1 - Ay * be), -zf * Ay * ga,
      -cz * al, -cz * be, 1 - cz * ga,
    ];
    // left: screen scale + translate; right: local -> v
    const P = [S0 * h[0] + Cs.x * h[6], S0 * h[1] + Cs.x * h[7], S0 * h[2] + Cs.x * h[8],
      S0 * h[3] + Cs.y * h[6], S0 * h[4] + Cs.y * h[7], S0 * h[5] + Cs.y * h[8],
      h[6], h[7], h[8]];
    const tx = ox, ty = oy;
    const M = [P[0] * sc, P[1] * sc, P[0] * tx + P[1] * ty + P[2],
      P[3] * sc, P[4] * sc, P[3] * tx + P[4] * ty + P[5],
      P[6] * sc, P[7] * sc, P[6] * tx + P[7] * ty + P[8]];
    const n = M[8];
    const f = (x) => (x / n).toFixed(7);
    return `matrix3d(${f(M[0])},${f(M[3])},0,${f(M[6])},${f(M[1])},${f(M[4])},0,${f(M[7])},0,0,1,0,${f(M[2])},${f(M[5])},0,1)`;
  }
  function render(st) {
    const c = camera(st);
    /* the boxes are a photograph of solid objects: the line stays a rigid image (scale and shift only).
       Its depth is the depth of the box in focus, so the parallax lives between the layers, never inside a box. */
    plate.style.transform = H3(c, 0, 0, W_PLATE, 1, L_PLATE.ox - u0.x, L_PLATE.oy - u0.y);
    line.style.transform = H3(c, 0, 0, wLine(st.fx), 1, L_LINE.ox - u0.x, L_LINE.oy - u0.y);
    // title: a 5 % breath with the push, anchored at its top-left corner inside the gutter
    const kt = c.zf / (1 - c.cz * W_TITLE);
    const ts = 1 + (TS_MAX - 1) * Math.min(1, Math.max(0, Math.log(kt) / Math.log(2.5)));
    title.style.transform = `scale(${ts.toFixed(4)})`;
  }

  /* ---------- the l that falls (rigid body about its bottom-right corner) ---------- */
  const tipS = { th: 0, om: 0, mode: 'up', thc: 0.4, h: 1, w: 0.2, g: 1, ph: 0, pv: 0 };
  const fS = { th: 0, om: 0 };
  let ctx2d;
  function measureTip(fs) {
    ctx2d = ctx2d || document.createElement('canvas').getContext('2d');
    const fam = getComputedStyle(title).fontFamily;
    ctx2d.font = `650 ${fs}px ${fam}`;
    // site integration: the letters as set on the page (l and f in English; /ro/ tips the l of "fel" onto the d of "de")
    const tl = tip.textContent || 'l', sl = stop.textContent || 'f';
    const ml = ctx2d.measureText(tl), mf = ctx2d.measureText(sl);
    tip.style.transform = 'none'; stop.style.transform = 'none';
    const rt = tip.getBoundingClientRect(), rs = stop.getBoundingClientRect();
    const asc = ml.actualBoundingBoxAscent, inkL = -ml.actualBoundingBoxLeft, inkR = ml.actualBoundingBoxRight;
    const fA = ml.fontBoundingBoxAscent || fs * 0.95, fD = ml.fontBoundingBoxDescent || fs * 0.25;
    const base = (rt.height - (fA + fD)) / 2 + fA; // baseline inside the inline-block
    const scale = 1; // title transform is cleared before measuring
    tipS.h = asc; tipS.w = Math.max(1, inkR - inkL);
    tipS.ph = inkR; tipS.pv = base;
    tip.style.transformOrigin = `${inkR.toFixed(2)}px ${base.toFixed(2)}px`;
    // contact: scan the real f outline, row by row, for the first thing the l's right edge meets
    const fx0 = (rs.left - rt.left) / scale; // f origin, relative to the l span
    const prof = inkProfile(sl, fs, fam);
    let thc = 1.2;
    for (let r = 0; r < prof.length; r++) {
      const hh = r + 1; if (hh > asc) break;
      if (prof[r] == null) continue;
      thc = Math.min(thc, Math.atan2(fx0 + prof[r] - inkR, hh));
    }
    tipS.thc = Math.max(0.05, thc);
    stop.style.transformOrigin = `${mf.actualBoundingBoxRight.toFixed(2)}px ${base.toFixed(2)}px`;
    tipS.g = 9.81 * (asc / 0.14); // the letter stands as tall as a box: 14 cm
  }
  /* leftmost ink of a glyph for each row above the baseline (row 0 = 1 px above) */
  function inkProfile(ch, fs, fam) {
    const cw = Math.ceil(fs * 1.6), chh = Math.ceil(fs * 1.4), by = Math.ceil(fs * 1.1);
    const cv = document.createElement('canvas'); cv.width = cw; cv.height = chh;
    const c = cv.getContext('2d'); c.font = `650 ${fs}px ${fam}`; c.fillStyle = '#000'; c.fillText(ch, fs * 0.3, by);
    const d = c.getImageData(0, 0, cw, chh).data, out = [];
    for (let y = by - 1; y >= 0; y--) {
      let x = -1; for (let i = 0; i < cw; i++) if (d[(y * cw + i) * 4 + 3] > 110) { x = i; break; }
      out.push(x < 0 ? null : x - fs * 0.3);
    }
    return out;
  }
  function tipPush() {
    if (tipS.mode === 'fall' || tipS.mode === 'rest') return;
    const { h, w, g } = tipS;
    const r = Math.hypot(w, h) / 2, I = (h * h + w * w) / 3;
    const need = Math.sqrt((2 * g * (r - h / 2)) / I);
    tipS.mode = 'fall'; tipS.om = Math.max(tipS.om, need * 1.18);
  }
  function tipStep(dt) {
    const { h, w, g } = tipS;
    if (tipS.mode === 'fall') {
      const xc = -w / 2 * Math.cos(tipS.th) + h / 2 * Math.sin(tipS.th);
      tipS.om += (g * xc / ((h * h + w * w) / 3)) * dt;
      tipS.th += tipS.om * dt;
      if (tipS.th >= tipS.thc) {
        const vin = tipS.om;
        tipS.th = tipS.thc; tipS.om = -0.16 * vin;
        fS.om += 0.11 * vin; // the f takes the hit
        if (Math.abs(tipS.om) < 0.35) { tipS.mode = 'rest'; tipS.om = 0; }
      }
      if (tipS.th < 0) { tipS.th = 0; tipS.om = 0; tipS.mode = 'up'; }
    } else if (tipS.mode === 'lift') {
      // a hand stands it back up: critically damped return
      const k = 210, c = 2 * Math.sqrt(k) * 0.95;
      tipS.om += (-k * tipS.th - c * tipS.om) * dt; tipS.th += tipS.om * dt;
      if (Math.abs(tipS.th) < 1e-4 && Math.abs(tipS.om) < 1e-3) { tipS.th = 0; tipS.om = 0; tipS.mode = 'up'; }
    }
    // the f: stiff rotational spring, it rocks and settles
    const kf = 900, cf = 2 * Math.sqrt(kf) * 0.32;
    fS.om += (-kf * fS.th - cf * fS.om) * dt; fS.th += fS.om * dt;
  }

  /* ---------- HUD ---------- */
  const hudS = { x: 0, v: 0, on: 0 };
  const wS = [{ y: 0, v: 0, t: 0 }, { y: 1, v: 0, t: 1 }];
  let cur = -1, front = 0;
  function setBox(i, dir) {
    if (i === cur) return;
    const b = BOX[i];
    slab.style.setProperty('--c', b.c); slab.style.setProperty('--fg', b.fg);
    nEl.textContent = String(i + 1).padStart(2, '0');
    descEl.textContent = b.desc;
    if (cur < 0) { words[front].textContent = b.label; wS[front].y = 0; wS[front].t = 0; cur = i; return; }
    const back = 1 - front;
    words[back].textContent = b.label;
    wS[back].y = dir; wS[back].v = 0; wS[back].t = 0;
    wS[front].t = -dir;
    front = back; cur = i;
  }

  /* ---------- loop ---------- */
  const cam = { p: 0, v: 0 };
  let last = 0, lastDir = 1, settled = false;
  function progress() {
    const r = sec.getBoundingClientRect();
    const run = r.height - H;
    return run > 0 ? Math.min(1, Math.max(0, -r.top / run)) : 0;
  }
  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    const target = progress();
    if (target !== cam.p) lastDir = target > cam.p ? 1 : -1;
    // camera mass: critically damped follower, w_n = 11 rad/s
    const SUB = Math.max(1, Math.ceil(dt * 240)), h = dt / SUB;
    const k = 121, c = 22;
    for (let s = 0; s < SUB; s++) {
      cam.v += (k * (target - cam.p) - c * cam.v) * h; cam.p += cam.v * h;
      tipStep(h);
      for (const w of wS) { const kk = 260, cc = 2 * Math.sqrt(kk) * 0.82; w.v += (kk * (w.t - w.y) - cc * w.v) * h; w.y += w.v * h; }
    }
    if (target > TIP_AT && (tipS.mode === 'up' || tipS.mode === 'lift')) tipPush();
    if (target < TIP_BACK && (tipS.mode === 'rest' || tipS.mode === 'fall')) tipS.mode = 'lift';

    const { s, tau, tOn } = stateAt(cam.p);
    render(s);
    title.style.opacity = (tOn * tOn * (3 - 2 * tOn)).toFixed(3);
    tip.style.transform = `rotate(${tipS.th.toFixed(5)}rad)`;
    stop.style.transform = `rotate(${fS.th.toFixed(5)}rad)`;

    const on = tau >= 0 ? 1 : 0;
    hudS.v += (180 * (on - hudS.on) - 2 * Math.sqrt(180) * 0.9 * hudS.v) * dt; hudS.on += hudS.v * dt;
    const o = Math.min(1, Math.max(0, hudS.on));
    hud.style.opacity = o.toFixed(3);
    hud.style.transform = `translate3d(0,${((1 - hudS.on) * 24).toFixed(2)}px,0)`;
    if (tau >= 0) setBox(Math.min(N - 1, Math.round(tau)), lastDir);
    words.forEach((el, i) => { el.style.transform = `translate3d(0,${(wS[i].y * 105).toFixed(2)}%,0)`; });
  }

  function start() { if (!running && live && visible) { running = true; last = 0; requestAnimationFrame(frame); } }
  function stopLoop() { running = false; }

  function still() {
    // designed still: the photograph with the title, the l already leaning like the navy box
    live = false; stopLoop();
    root.classList.remove('is-live', 'is-portrait');
    sec.style.height = '';
    [plate, line, title, tip, stop].forEach((el) => { el.style.transform = ''; });
    title.style.fontSize = ''; title.style.left = ''; title.style.top = '';
    requestAnimationFrame(() => {
      const fs = parseFloat(getComputedStyle(title).fontSize);
      measureTip(fs);
      tip.style.transform = `rotate(${tipS.thc.toFixed(4)}rad)`;
    });
  }
  function goLive() {
    live = true; root.classList.add('is-live');
    layout();
    const p = progress(); cam.p = p; cam.v = 0;
    if (p > TIP_AT) { tipS.mode = 'rest'; tipS.th = tipS.thc; }
    render(stateAt(p).s);
    start();
  }
  function mode() { (RM.matches ? still : goLive)(); }

  new IntersectionObserver((es) => { visible = es[0].isIntersecting; visible ? start() : stopLoop(); }, { rootMargin: '25% 0px' }).observe(sec);
  let rz;
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => (live ? (layout(), render(stateAt(cam.p).s)) : still()), 120); });
  RM.addEventListener ? RM.addEventListener('change', mode) : RM.addListener(mode);
  const boot = () => { mode(); };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(boot);
})();
