/* Two Minutes · tower scene (Luca)
   The six labels print themselves, bottom to top. Scroll queues the next box; a printer with its own
   cadence works through the queue: the name is stamped (it lands, presses the box 1 px, settles), then the
   typewriter lines run left to right one character at a time, with a carriage-return pause between lines.
   A camera with mass rides up the tower to the box being printed and pulls back when the tower is done.
   Ink layers are mapped onto each sticker with the exact canvas-to-quad homography (matrix3d) and multiply.
   One IntersectionObserver, one rAF loop that sleeps off-screen. Transforms, opacity and one clip at a time. */
(() => {
  const root = document.querySelector('[data-tmt]');
  if (!root) return;
  const cam = root.querySelector('.tmt-cam');
  const host = root.closest('.tm-tower') || root.closest('section') || root;
  // fb3 (Daniel, 15 Dec): the frame is the whole card now. At rest the photo stands at the right, as large as the title
  // beside it allows, so the words sit close to the boxes; as the camera goes in, the title slides out to the left and
  // only the photo is left, the edge where it melts into the navy (the veil) fading with it
  const pin = host.querySelector('.tm-tower-pin') || root, txt = host.querySelector('.tm-tower-txt');
  const NAVY = '#263850', BOX_L = 204, BOX_R = 1404, BOX_T = 427, BOX_B = 1716; // the tower's own extent in the photo
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const SIDE = matchMedia('(min-width: 901px)');
  const IMG = { w: 1598, h: 2000 }, CAN = { w: 1840, h: 500 };
  const OV_T = 420, OV_N = 3; // overscan above the photo (phones): its backdrop band, rows 0..420, three times

  /* ink layers, cropped from the 1840 x 500 sticker canvas: [file, x, y, w, h], lines: [top, bottom, left, right, chars] */
  const INK = {
    // Daniel 14 Dec ("prima blueprint, apoi silent punch si mosto pe cutii, apoi de la capat in ordinea asta"): The
    // Blueprint's own title, line and origin. tm-genesis (15 Dec): the two layers named ink-silent-desc / -origin always
    // carried The Blueprint's words ("The exact intersection...", "Ethiopia Heirloom"), so they are The Blueprint's now
    blueprint: {
      title: ['blueprint-title', 696, 58, 415, 95],
      text: [
        { f: ['blueprint-desc', 430, 181, 980, 99], lines: [[187, 223, 436, 1403, 45], [236, 272, 627, 1132, 22]] },
        { f: ['blueprint-origin', 469, 396, 844, 45], lines: [[403, 434, 475, 1306, 40]] },
      ],
    },
    // Silent Punch: its card's own first sentence, set in Mom's Typewriter at the live layers' size and leading, and no
    // origin line (Silent Punch states none). The same words as its sticker on the shelf (m:tm3/label-silent-punch)
    silent: {
      title: ['silent-title', 713, 59, 336, 92],
      text: [
        { f: ['silent-desc', 299, 181, 1240, 98], lines: [[187, 222, 375, 1462, 50], [236, 271, 305, 1531, 57]] },
      ],
    },
    mosto: {
      title: ['mosto-title', 753, 59, 299, 96],
      text: [
        { f: ['mosto-desc', 258, 196, 1324, 50], lines: [[203, 239, 264, 1575, 69]] },
        { f: ['mosto-origin', 331, 360, 1171, 81], lines: [[367, 395, 338, 1494, 56], [403, 434, 694, 1138, 21]] },
      ],
    },
  };
  /* sticker quads in tower-blank pixels, tl tr br bl, bottom (navy) to top (lime) */
  const Q = [
    ['blueprint', [[607.75, 1588.48], [1022.3, 1526.3], [1020.78, 1635.59], [606.6, 1705.35]]],
    ['silent', [[675.45, 1372.02], [1085.38, 1325.81], [1085.17, 1434.11], [675.45, 1488.14]]],
    ['mosto', [[749.57, 1158.47], [1155.1, 1127.05], [1153.6, 1236.02], [749.41, 1275.86]]],
    ['blueprint', [[820.1, 945.33], [1222.35, 929.32], [1220.73, 1040.21], [819.99, 1063.86]]],
    ['silent', [[893.25, 730.33], [1291.6, 728.77], [1290.23, 842.14], [893.15, 852.0]]],
    ['mosto', [[966.71, 514.78], [1360.35, 530.2], [1360.06, 645.35], [966.59, 638.18]]],
  ];
  const N = Q.length;
  /* site integration: the ink layers as hashed media (build/build.mjs fills each %%m: key in) */
  const INK_SRC = { 'silent-title': '%%m:tm3/ink-silent-title%%', 'silent-desc': '%%m:tm3/ink-silent-desc-v2%%',
    'blueprint-desc': '%%m:tm3/ink-silent-desc%%', 'blueprint-origin': '%%m:tm3/ink-silent-origin%%',
    'blueprint-title': '%%m:tm3/ink-blueprint-title%%', 'mosto-title': '%%m:tm3/ink-mosto-title%%', 'mosto-desc': '%%m:tm3/ink-mosto-desc%%', 'mosto-origin': '%%m:tm3/ink-mosto-origin%%' };

  /* timing, seconds at printer speed 1 */
  const T_STAMP = 0.14, T_AFTER_STAMP = 0.16, T_CHAR = 1 / 82, T_CR = 0.12, T_BLOCK = 0.1;
  const jitter = (i) => 0.7 + 0.6 * (((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1); // typewriter rhythm

  /* ---------- homography: canvas rect -> quad ---------- */
  function solve(A, b) {
    const n = b.length;
    for (let i = 0; i < n; i++) {
      let m = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r;
      [A[i], A[m]] = [A[m], A[i]]; [b[i], b[m]] = [b[m], b[i]];
      for (let r = i + 1; r < n; r++) { const f = A[r][i] / A[i][i]; for (let c = i; c < n; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i]; }
    }
    const x = new Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c]; x[i] = s / A[i][i]; }
    return x;
  }
  function homography(src, dst) {
    const A = [], b = [];
    for (let i = 0; i < 4; i++) {
      const [x, y] = src[i], [u, v] = dst[i];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
    }
    const h = solve(A, b); h.push(1); return h; // row-major 3x3
  }
  const mul = (a, b) => [
    a[0] * b[0] + a[1] * b[3] + a[2] * b[6], a[0] * b[1] + a[1] * b[4] + a[2] * b[7], a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
    a[3] * b[0] + a[4] * b[3] + a[5] * b[6], a[3] * b[1] + a[4] * b[4] + a[5] * b[7], a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
    a[6] * b[0] + a[7] * b[3] + a[8] * b[6], a[6] * b[1] + a[7] * b[4] + a[8] * b[7], a[6] * b[2] + a[7] * b[5] + a[8] * b[8]];
  const css3 = (M) => { const n = M[8], f = (x) => (x / n).toFixed(7);
    return `matrix3d(${f(M[0])},${f(M[3])},0,${f(M[6])},${f(M[1])},${f(M[4])},0,${f(M[7])},0,0,1,0,${f(M[2])},${f(M[5])},0,1)`; };

  /* ---------- build ---------- */
  let base, veil, over, stickers = [], built = false;
  function el(src, w, h, cls) {
    const i = new Image(); i.src = src; i.width = w; i.height = h; i.alt = ''; i.decoding = 'async'; i.className = cls;
    i.style.width = w + 'px'; i.style.height = h + 'px'; cam.appendChild(i); return i;
  }
  function build() {
    if (built) return; built = true;
    base = el('%%m:tm3/tower-blank%%', IMG.w, IMG.h, 'tmt-base');
    // r622 (phones): the plate overscans upward. Above the photo, its own backdrop band (rows 0..OV_T, nothing but the
    // navy sweep above the tower) is laid again, mirrored in turn so every join is continuous; the top of it melts into
    // the stage. It fades in exactly as the veil fades out, so across the photo's top edge both sides always carry the
    // same mix of photo and navy: the edge never reads, at any zoom or scroll position
    over = document.createElement('div'); over.className = 'tmt-over'; over.setAttribute('aria-hidden', 'true');
    over.style.cssText = `width:${IMG.w}px;height:${OV_T * OV_N}px`;
    for (let i = OV_N - 1; i >= 0; i--) {
      const t = document.createElement('div');
      t.style.cssText = `height:${OV_T}px;background:url("${base.src}") 0 0/${IMG.w}px ${IMG.h}px no-repeat${i % 2 ? '' : ';transform:scaleY(-1)'}`;
      over.appendChild(t);
    }
    const melt = document.createElement('div'); melt.className = 'tmt-over-melt'; melt.style.height = `${OV_T * 1.2}px`;
    melt.style.background = `linear-gradient(${NAVY} 15%,rgba(38,56,80,.5) 55%,rgba(38,56,80,0))`; over.appendChild(melt);
    cam.appendChild(over);
    const rect = [[0, 0], [CAN.w, 0], [CAN.w, CAN.h], [0, CAN.h]];
    stickers = Q.map(([kind, quad], si) => {
      const ink = INK[kind], Hq = homography(rect, quad);
      const mk = (f) => ({ f, img: el(INK_SRC[f[0]], f[3], f[4], 'tmt-ink'), T: [1, 0, f[1], 0, 1, f[2], 0, 0, 1] });
      const title = mk(ink.title);
      const text = ink.text.map((t) => Object.assign(mk(t.f), { lines: t.lines }));
      // schedule
      let t = T_STAMP + T_AFTER_STAMP, k = 0;
      text.forEach((L, bi) => {
        if (bi) t += T_BLOCK;
        L.sched = L.lines.map((ln) => { const s = t; let d = 0; for (let c = 0; c < ln[4]; c++) d += T_CHAR * jitter(si * 997 + k++); t += d + T_CR; return [s, d]; });
      });
      const cx = (quad[0][0] + quad[1][0] + quad[2][0] + quad[3][0]) / 4, cy = (quad[0][1] + quad[1][1] + quad[2][1] + quad[3][1]) / 4;
      const sw = Math.hypot(quad[1][0] - quad[0][0], quad[1][1] - quad[0][1]);
      return { Hq, title, text, total: t, cx, cy, sw, tau: 0, si };
    });
    veil = document.createElement('div'); veil.className = 'tmt-veil'; cam.appendChild(veil);
  }

  /* ---------- state ---------- */
  let Fw = 0, Fh = 0, fit = 1, live = false, running = false, visible = false, side = true, txR = 0, txB = 0, txOut = -1, vOp = '', oOp = '';
  const C = { x: IMG.w / 2, y: IMG.h / 2, z: 0, vx: 0, vy: 0, vz: 0 }; // z = ln(zoom)
  let printed = 0, queued = 0, printing = -1, pt = 0, wait = 0, stampAt = -9, lastPush = 0;

  // full height: the photo always spans the frame top to bottom; the sides crop if the frame is narrow
  function layout() {
    Fw = root.clientWidth; Fh = root.clientHeight; fit = Fh / IMG.h;
    side = SIDE.matches; // the title beside the photo, or above it (phones, narrow tablets: tm3.css, max-width 900px)
    txR = txt ? txt.offsetLeft + txt.offsetWidth : 0; txB = txt ? txt.offsetTop + txt.offsetHeight : 0;
    if (veil) {
      const F = side ? 190 : 260, g = `${NAVY},rgba(38,56,80,.74) 30%,rgba(38,56,80,.3) 62%,rgba(38,56,80,0)`; // image px: inside the photo's own margin round the tower, never on a box
      veil.style.cssText = side ? `width:${F}px;height:${IMG.h}px;background:linear-gradient(90deg,${g})` : `width:${IMG.w}px;height:${F}px;background:linear-gradient(${g})`;
    }
    if (over) { over.style.display = side ? 'none' : ''; oOp = ''; }
  }
  function wideT() {
    if (side) {
      // the photo's right edge on the card's right edge; its scale such that the tower starts a clear gap after the
      // title, never so large that the tower loses its air above and below
      const gap = Math.max(48, Fw * 0.06);
      const k0 = Math.max(fit, Math.min(fit * 1.32, (Fw - txR - gap) / (IMG.w - BOX_L)));
      const half = Fw / (2 * k0), halfY = Fh / (2 * k0);
      const x = half * 2 >= IMG.w ? IMG.w - half : Math.min(IMG.w - half, Math.max(half, 905));
      const y = Math.min(IMG.h - halfY, Math.max(halfY, (BOX_T + BOX_B) / 2));
      return { x, y, z: Math.log(k0 / fit) };
    }
    // under the title: the photo fills the height left below it, centred on the tower (905). r622: never narrower than
    // the stage (on a short, wide phone it was, a navy strip down each side), and it bleeds BLEED px past the stage's
    // sides and foot, so the camera's settle (its spring dips ~0.5 % under the wide zoom) never lifts an edge into view;
    // the extra height goes up behind the title, where the veil melts it
    const BLEED = 4, top = Math.min(Fh * 0.5, txB + 12);
    const k0 = Math.max((Fh + BLEED - top) / IMG.h, (Fw + 2 * BLEED) / IMG.w), half = Fw / (2 * k0);
    const x = IMG.w * k0 - Fw < 4 * BLEED ? IMG.w / 2 : Math.min(IMG.w - half - BLEED / k0, Math.max(half + BLEED / k0, 905));
    return { x, y: IMG.h - (Fh + 2 * BLEED) / (2 * k0), z: Math.log(k0 / fit) };
  }
  // the zoom at which the photo covers the whole frame: the title is gone by then
  const coverZ = () => Math.max(1, Fw / (IMG.w * fit));
  function target(p) {
    const wide = wideT();
    if (p < 0.035) return wide;
    if (p > 0.86 && printing < 0 && printed >= N) return wide;
    const i = printing >= 0 ? printing : Math.max(0, Math.min(N - 1, printed - 1));
    if (printing < 0 && printed === 0) return wide;
    const s = stickers[i];
    const want = (Fw < 600 ? 0.8 : 0.72) * Math.min(Fw, IMG.w * fit) / (s.sw * fit); // the label as large as before, in the photo's old frame
    const Z = Math.max(coverZ(), want), half = Fw / (2 * fit * Z), halfY = Fh / (2 * fit * Z);
    return { x: Math.min(IMG.w - half, Math.max(half, s.cx)), y: Math.min(IMG.h - halfY, Math.max(halfY, s.cy + 40)), z: Math.log(Z) };
  }
  function progress() {
    const r = host.getBoundingClientRect(), room = r.height - innerHeight;
    return room > 0 ? Math.min(1, Math.max(0, -r.top / room)) : (r.top < innerHeight / 2 ? 1 : 0);
  }

  function setLayer(L, M, clip, op) {
    L.img.style.transform = css3(mul(M, L.T));
    if (clip !== L.clip) { L.img.style.clipPath = clip; L.clip = clip; }
    const o = op.toFixed(3); if (o !== L.op) { L.img.style.opacity = o; L.op = o; }
  }
  function paintSticker(s, A, tau) {
    const M = mul(A, s.Hq);
    // stamp: lands in 40 ms, oversize 3.5 %, settles like a pressed rubber stamp
    const ts = tau;
    let op = 0, sc = 1;
    if (ts > 0) { op = Math.min(1, ts / 0.04); const u = Math.max(0, ts - 0.04); sc = 1 + 0.035 * Math.exp(-u * 32) * Math.cos(u * 48); }
    const f = s.title.f, cxl = f[3] / 2, cyl = f[4] / 2;
    const Sm = [sc, 0, cxl * (1 - sc), 0, sc, cyl * (1 - sc), 0, 0, 1];
    s.title.img.style.transform = css3(mul(mul(M, s.title.T), Sm));
    const o = op.toFixed(3); if (o !== s.title.op) { s.title.img.style.opacity = o; s.title.op = o; }
    s.text.forEach((L) => {
      const ox = L.f[1], oy = L.f[2];
      let clip = 'inset(0 100% 100% 0)', anyOn = 0;
      for (let li = 0; li < L.lines.length; li++) {
        const [st, d] = L.sched[li], ln = L.lines[li];
        if (tau < st) break;
        anyOn = 1;
        const k = Math.min(ln[4], Math.floor(((tau - st) / d) * ln[4] + 1e-6) + 1);
        const done = k >= ln[4] && tau >= st + d;
        const pitch = (ln[3] - ln[2]) / ln[4];
        const x = done ? L.f[3] : Math.min(L.f[3], ln[2] - ox + pitch * k + 2);
        const yT = Math.max(0, ln[0] - oy - 3), yB = Math.min(L.f[4], ln[1] - oy + 4);
        clip = done && li === L.lines.length - 1 ? 'none'
          : `polygon(0 0,${L.f[3]}px 0,${L.f[3]}px ${yT}px,${x.toFixed(1)}px ${yT}px,${x.toFixed(1)}px ${yB}px,0 ${yB}px)`;
        if (!done) break;
      }
      setLayer(L, M, clip, anyOn);
    });
  }

  function render(dyPress) {
    const Z = Math.exp(C.z), k = fit * Z;
    const A = [k, 0, Fw / 2 - k * C.x, 0, k, Fh / 2 - k * C.y + dyPress, 0, 0, 1];
    const m = `matrix(${k.toFixed(6)},0,0,${k.toFixed(6)},${A[2].toFixed(3)},${A[5].toFixed(3)})`;
    base.style.transform = m; veil.style.transform = m;
    stickers.forEach((s) => paintSticker(s, A, s.tau));
    // out: 0 at rest, 1 once the photo covers the frame. The title slides out by its own right edge, the veil fades
    const z0 = wideT().z, z1 = Math.log(coverZ());
    let out = z1 - z0 > 0.01 ? Math.min(1, Math.max(0, (C.z - z0) / (z1 - z0))) : (C.z > z0 + 0.01 ? 1 : 0);
    out = out * out * (3 - 2 * out);
    const o = (1 - out).toFixed(3); if (o !== vOp) { veil.style.opacity = o; vOp = o; }
    if (!side) {
      over.style.transform = `${m} translate(0,${2 - OV_T * OV_N}px)`; // 2 image px over the photo's top row: no hairline
      const oo = (1 - +o).toFixed(3); // the veil's complement, so the photo's top row and the overscan's first row always match
      if (oo !== oOp) { over.style.opacity = oo; over.style.visibility = +oo ? '' : 'hidden'; oOp = oo; }
    }
    if (txt && Math.abs(out - txOut) > 0.0005) { txOut = out; txt.style.transform = out ? `translate3d(${(-out * (txR + 40)).toFixed(1)}px,0,0)` : ''; }
  }

  function setAll(done) {
    stickers.forEach((s) => { s.tau = done ? s.total + 1 : 0; });
    printed = queued = done ? N : 0; printing = -1; pt = 0;
    const t = wideT();
    Object.assign(C, t, { vx: 0, vy: 0, vz: 0 });
  }

  let last = 0;
  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    const p = progress();
    queued = Math.max(queued, Math.min(N, p < 0.04 ? 0 : 1 + Math.floor((p - 0.04) / 0.12)));
    // printer
    if (printing < 0 && printed < queued) { printing = printed; pt = 0; wait = 0; }
    const tg = target(p);
    const SUB = Math.max(1, Math.ceil(dt * 240)), h = dt / SUB;
    const wn = 7.2, z = 0.86, kk = wn * wn, cc = 2 * z * wn;
    for (let s = 0; s < SUB; s++) {
      C.vx += (kk * (tg.x - C.x) - cc * C.vx) * h; C.x += C.vx * h;
      C.vy += (kk * (tg.y - C.y) - cc * C.vy) * h; C.y += C.vy * h;
      C.vz += (kk * (tg.z - C.z) - cc * C.vz) * h; C.z += C.vz * h;
    }
    if (printing >= 0) {
      const s = stickers[printing];
      const near = Math.hypot(tg.x - C.x, tg.y - C.y) * fit < 18 && Math.abs(tg.z - C.z) < 0.06;
      wait += dt;
      if (near || wait > 0.9 || pt > 0) {
        const backlog = queued - printing - 1;
        const speed = (1 + 1.4 * backlog) * (p > 0.86 ? 3 : 1);
        if (pt === 0) stampAt = now;
        pt += dt * speed; s.tau = pt;
        if (pt >= s.total) { s.tau = s.total + 1; printed = printing + 1; printing = -1; }
      }
    }
    // the stamp presses the box: 1.2 px down, sprung back
    const u = (now - stampAt) / 1000;
    const dy = u >= 0 && u < 0.5 ? 1.2 * Math.exp(-u * 18) * Math.sin(u * 52) : 0;
    render(dy);
  }

  function start() { if (!running && live && visible) { running = true; last = 0; requestAnimationFrame(frame); } }
  function goLive() {
    live = true; build(); root.classList.add('is-live'); host.classList.add('tmt-live'); layout();
    const r = host.getBoundingClientRect();
    setAll(r.bottom < innerHeight * 0.5 || progress() > 0.86); render(0); start();
  }
  function still() { live = false; running = false; root.classList.remove('is-live'); host.classList.remove('tmt-live'); if (txt) txt.style.transform = ''; txOut = -1; }
  const mode = () => (RM.matches ? still() : goLive());

  new IntersectionObserver((es) => {
    visible = es[0].isIntersecting;
    if (visible) start();
    else {
      running = false;
      if (live) { const r = host.getBoundingClientRect(); setAll(r.top < 0); render(0); } // below: blank again, above: printed
    }
  }, { rootMargin: '10% 0px' }).observe(host);
  addEventListener('resize', () => { if (live) { layout(); if (!running) Object.assign(C, wideT()); render(0); } });
  RM.addEventListener ? RM.addEventListener('change', mode) : RM.addListener(mode);
  mode();
})();
