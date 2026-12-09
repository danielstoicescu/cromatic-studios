// lapterra-case (Daniel, 8 Dec 2026): the Lapterra page's script (site/lp-case.mjs renders the markup, site/lp-case.css the
// look). Three parts, each on its own: the Christmas table (the walk along it, the dots that each tell one thing the
// platform does, the product in front), the night scene inside the account screen (lapterra.ro's canvas, loaded when near)
// and the system map under the hood. Without this script the strip scrolls sideways natively and the account is a still.
(function () {
  var sec = document.querySelector("[data-lt-masa]");
  if (!sec) return;
  var walk = sec.querySelector("[data-walk]"), view = sec.querySelector("[data-view]"), track = sec.querySelector("[data-track]"), strip = sec.querySelector("[data-strip]");
  var pc = sec.querySelector("[data-pc]"), pn = sec.querySelector("[data-pn]"), pf = sec.querySelector("[data-pf]"), th = sec.querySelector("[data-th]");
  var spots = [].slice.call(sec.querySelectorAll("[data-spot]")).map(function (el) {
    return { el: el, id: el.dataset.spot, x: +el.dataset.x, n: el.querySelector(".lt-cn").textContent, f: el.querySelector(".lt-cf").textContent, dot: el.querySelector(".lt-dot") };
  });
  var order = spots.slice().sort(function (a, b) { return a.x - b.x; });
  var thumbs = {}; // th-<id>.webp under their hashed names, from the section's data-thumbs (id=url|id=url)
  var START = "cozonac-traditional-nuca";
  var mqMotion = matchMedia("(prefers-reduced-motion: no-preference)"), mqWide = matchMedia("(min-width: 900px) and (hover: hover)");
  var tl = !!(window.CSS && CSS.supports && CSS.supports("animation-timeline: view()"));
  var pin = false, wide = false, prog = 0, sel = START, locked = false, open = null, raf = 0;
  (sec.getAttribute("data-thumbs") || "").split("|").forEach(function (kv) { var i = kv.indexOf("="); if (i > 0) thumbs[kv.slice(0, i)] = kv.slice(i + 1); });

  // the big tiles only once the section is a screen away; before that the strip shows the small preview
  var nearDone = false;
  function near() {
    if (nearDone) return; nearDone = true; sec.classList.add("near");
    [].forEach.call(sec.querySelectorAll(".lt-tile [data-srcset]"), function (e) { e.srcset = e.dataset.srcset; e.removeAttribute("data-srcset"); });
    // phones: the product card swaps its thumb as you walk; warm the 13 small thumbs (~11 KB each) so name and photo change together
    if (!mqWide.matches) Object.keys(thumbs).forEach(function (k) { var i = new Image(); i.decoding = "async"; i.src = thumbs[k]; });
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { near(); io.disconnect(); } }, { rootMargin: "100% 0px" });
    io.observe(sec);
  } else near();

  // the mode: walk (pinned) where motion is allowed and either a laptop, or a phone whose browser moves the strip on the
  // compositor (scroll-driven animations); lapterra.ro dropped the JS-driven walk on phones after it shook on an iPhone
  function mode() {
    var m = mqMotion.matches; wide = mqWide.matches;
    pin = m && (wide || tl);
    sec.classList.toggle("is-pin", pin); sec.classList.toggle("is-wide", wide); sec.classList.toggle("is-tl", tl);
    measure();
    if (!pin) { var s = spots.find(function (x) { return x.id === START; }); view.scrollLeft = Math.max(0, (view.scrollWidth - view.clientWidth) * (s ? s.x : 0.5) - 0); }
    update();
  }
  var geo = { sw: 1, vw: 1, top: 0, span: 1 };
  function measure() {
    if (pin) {
      sec.style.setProperty("--sh", "0px"); // the row's own height, not the strip's
      var h = view.clientHeight; sec.style.setProperty("--sh", h + "px");
    } else sec.style.removeProperty("--sh");
    geo.sw = strip.offsetWidth; geo.vw = pin ? innerWidth : view.clientWidth;
    var r = walk.getBoundingClientRect(); geo.top = r.top + scrollY; geo.span = Math.max(1, walk.offsetHeight - innerHeight);
    sec.style.setProperty("--fw", Math.min(100, geo.vw / Math.max(1, geo.sw) * 100).toFixed(2) + "%");
  }
  function read() {
    if (pin) return Math.min(1, Math.max(0, (scrollY - geo.top) / geo.span));
    var span = view.scrollWidth - view.clientWidth; return span > 0 ? view.scrollLeft / span : 0;
  }
  // the product in front: at progress p, the place p of the table is at the fraction p of the screen, so a walk from end to
  // end passes every product, the ones at the ends too (lapterra.ro's rule)
  function nearest(p) { return spots.reduce(function (b, s) { return Math.abs(s.x - p) < Math.abs(b.x - p) ? s : b; }, spots[0]).id; }
  function update() {
    raf = 0; prog = read();
    sec.style.setProperty("--p", prog.toFixed(4));
    sec.classList.toggle("walking", pin && prog > 0.06); // laptops: the paragraph over the wall steps aside once you walk
    if (!wide && !locked) choose(nearest(prog), false);
    arrows();
  }
  function arrows() { var a = sec.querySelector('[data-step="-1"]'), b = sec.querySelector('[data-step="1"]'); if (a) a.disabled = prog < 0.02; if (b) b.disabled = prog > 0.98; }
  function onScroll() { if (!raf) raf = requestAnimationFrame(update); }

  // phones: the product in front (or the one tapped) on the card under the strip
  function choose(id, say) {
    if (id === sel && !say) return; sel = id;
    var s = spots.find(function (x) { return x.id === id; }); if (!s) return;
    spots.forEach(function (x) { x.el.classList.toggle("on", !wide && x.id === id); x.dot.setAttribute("aria-pressed", String(!wide && x.id === id)); });
    if (pn) { pn.textContent = s.n; if (pf) pf.textContent = s.f; }
    if (th && thumbs[id]) th.src = thumbs[id];
    var i = order.indexOf(s);
    if (pc) pc.textContent = (i < 9 ? "0" : "") + (i + 1) + " / " + order.length;
    [].forEach.call(sec.querySelectorAll("[data-hop]"), function (h) { h.disabled = +h.dataset.hop < 0 ? i <= 0 : i >= order.length - 1; });
  }

  // go to a progress: with the page scroll (inside the section) or, without the walk, with the strip's own scroll
  function moveTo(p, smooth) {
    p = Math.min(1, Math.max(0, p));
    var b = smooth && mqMotion.matches ? "smooth" : "instant";
    if (pin) { measure(); scrollTo({ top: geo.top + geo.span * p, behavior: b }); }
    else view.scrollTo({ left: p * (view.scrollWidth - view.clientWidth), behavior: b });
  }
  // the progress that brings a place of the table to the middle of the screen (laptops, keyboard focus)
  function progFor(x) { var tr = Math.max(1, geo.sw - geo.vw); return Math.min(1, Math.max(0, (x * geo.sw - geo.vw / 2) / tr)); }

  // the dots
  spots.forEach(function (s) {
    s.dot.setAttribute("aria-pressed", "false");
    s.dot.addEventListener("click", function (e) {
      if (wide) {
        e.stopPropagation();
        var on = open === s.id; closeCard(); if (!on) { open = s.id; s.el.classList.add("on"); s.dot.setAttribute("aria-expanded", "true"); }
        return;
      }
      locked = true; choose(s.id, true); moveTo(s.x, true);
    });
    s.dot.addEventListener("focus", function () {
      if (!pin || !wide) return;
      var r = s.dot.getBoundingClientRect(); if (r.left > 80 && r.right < innerWidth - 80) return;
      measure(); moveTo(progFor(s.x), false);
    });
  });
  function closeCard() { if (!open) return; var s = spots.find(function (x) { return x.id === open; }); if (s) { s.el.classList.remove("on"); s.dot.setAttribute("aria-expanded", "false"); } open = null; }
  document.addEventListener("click", function (e) { if (open && !e.target.closest("[data-spot]")) closeCard(); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || !open) return;
    var s = spots.find(function (x) { return x.id === open; }); closeCard(); if (s) s.dot.focus();
  });
  // a human move (finger, wheel) frees the product chosen by a tap
  addEventListener("touchmove", function () { locked = false; }, { passive: true });
  addEventListener("wheel", function () { locked = false; }, { passive: true });

  // the arrow keys: laptops jump between four stops; phones (and the arrows on the card) go from product to product
  var STOPS = [0, 0.34, 0.67, 1];
  function step(d) { var p = prog; moveTo(d > 0 ? (STOPS.find(function (v) { return v > p + 0.04; }) ?? 1) : (STOPS.slice().reverse().find(function (v) { return v < p - 0.04; }) ?? 0), true); }
  function hop(d) { var i = order.findIndex(function (x) { return x.id === sel; }), to = order[Math.max(0, Math.min(order.length - 1, i + d))]; locked = true; choose(to.id, true); moveTo(to.x, true); }
  [].forEach.call(sec.querySelectorAll("[data-step]"), function (b) { b.addEventListener("click", function () { step(+b.dataset.step); }); });
  [].forEach.call(sec.querySelectorAll("[data-hop]"), function (b) { b.addEventListener("click", function () { hop(+b.dataset.hop); }); });
  sec.addEventListener("keydown", function (e) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    if (e.target.closest("input, textarea")) return;
    var d = e.key === "ArrowRight" ? 1 : -1;
    if (pin && (e.target === view || e.target.closest("[data-spot]"))) { e.preventDefault(); wide ? step(d) : hop(d); }
  });

  // laptops without scroll-driven animations: the strip follows --p, set on every frame the page scrolls
  addEventListener("scroll", onScroll, { passive: true });
  view.addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", function () { measure(); update(); });
  mqMotion.addEventListener && mqMotion.addEventListener("change", mode);
  mqWide.addEventListener && mqWide.addEventListener("change", mode);
  mode();
  setTimeout(function () { measure(); update(); }, 400);
  choose(START, true);
})();

// ---------- the night inside the account screen (r503d, Daniel, 8 Dec: "play the night animation live inside the laptop
// screen of Intră în cont") ----------
// The client's canvas scene (site/lp-night.js, window.LpNight), asked for only when the screen is a screen and a half away,
// drawn over the drawn panel of the lapterra.ro/cont capture and under the card, the way lapterra.ro's account draws it
// (low hills, the sun clear of the top tenth). The screen's way through the window is the evening: dusk as it comes up, the
// oven lit around the middle, morning as it leaves. While it is night the stars, the embers and the steam keep moving at
// about 25 frames a second. One requestAnimationFrame loop, only while the screen is on view; fewer pixels if frames come
// slow. Reduced motion (or no script): the scene never loads and the capture underneath is the still frame, at dusk.
(function () {
  var box = document.querySelector("[data-lt-live]"); if (!box) return;
  var sc = box.querySelector(".lt-lsc"), cv = sc.querySelector("canvas"), grain = box.querySelector("[data-lgrain]");
  var mq = matchMedia("(prefers-reduced-motion: no-preference)");
  var scene = null, P = -1, raf = 0, seen = false, near = false, asked = false, t0 = performance.now(), last = 0, dirty = true;
  // where the screen is: 0 when its top meets the bottom of the window, 1 when its bottom leaves the top. The whole evening
  // happens while most of it is on view: the sun still up as it comes in (.2), deep night with the oven lit in the middle
  // (.62), morning before it leaves (.97)
  var MAP = [[0, .16], [.15, .2], [.5, .62], [.82, .97], [1, 1]];
  function target() {
    var r = box.getBoundingClientRect(), vh = innerHeight, x = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
    for (var i = 1; i < MAP.length; i++) if (x <= MAP[i][0]) { var a = MAP[i - 1], b = MAP[i]; return a[1] + (x - a[0]) / (b[0] - a[0]) * (b[1] - a[1]); }
    return 1;
  }
  function draw(now) { if (!sized) return; last = now; dirty = false; scene.draw({ sky: P, loaf: P, t: (now - t0) / 1000 }); }
  // r503f: never build the scene in a box with no size (before the capture under it has laid out, its height is 0)
  var sized = false;
  function measure() { if (!scene || sc.clientWidth < 8 || sc.clientHeight < 8) return; scene.resize(sc.clientWidth, sc.clientHeight, sc.clientHeight * .1, true); sized = true; dirty = true; if (mq.matches) box.classList.add("is-live"); }
  var prev = 0, slow = 0, count = 0;
  function frame(now) {
    raf = 0; if (!seen || !scene || !mq.matches) return;
    var p = target(); if (Math.abs(p - P) > .0004) { P = p; dirty = true; }
    if (dirty) {
      if (prev && now - prev < 120) { slow += now - prev; if (++count >= 24) { if (slow / count > 28 && scene.degrade()) measure(); slow = count = 0; } }
      prev = now; draw(now);
    } else { prev = 0; if (P > .42 && P < .97 && now - last > 40) draw(now); }
    raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf && seen && scene && mq.matches) raf = requestAnimationFrame(frame); }
  function start() {
    if (!window.LpNight || scene) return;
    scene = window.LpNight.createNightScene(cv, window.LpNight.readTokens(sc));
    if (grain) grain.style.backgroundImage = "url(" + window.LpNight.grainTile() + ")";
    P = target(); measure(); draw(performance.now());
    if (sized) box.classList.add("is-live"); wake();
    if (window.ResizeObserver) new ResizeObserver(function () { measure(); wake(); }).observe(sc);
  }
  function ask() {
    if (asked || !mq.matches) return; asked = true;
    var s = document.createElement("script"); s.src = box.getAttribute("data-src"); s.async = true; s.onload = start; document.head.appendChild(s);
  }
  function setMode() {
    box.classList.toggle("is-live", !!scene && sized && mq.matches);
    if (mq.matches) { if (near) ask(); wake(); } else { cancelAnimationFrame(raf); raf = 0; }
  }
  if ("IntersectionObserver" in window) {
    var nio = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { nio.disconnect(); near = true; ask(); } }, { rootMargin: "150% 0px" });
    nio.observe(box);
    new IntersectionObserver(function (es) { seen = es[0].isIntersecting; wake(); }, { rootMargin: "80px 0px" }).observe(box);
  } else { near = seen = true; ask(); }
  mq.addEventListener && mq.addEventListener("change", setMode);
})();

// ---------- the system map under the hood (r503b): the hub from the Instagram carousel, rebuilt as HTML + SVG ----------
// The lines draw in as the map comes up (a scroll-driven animation where the browser has one; otherwise once, when it
// enters); the dots, orders on the move, run only while the map is on screen, never with reduced motion.
(function () {
  var hub = document.querySelector("[data-lt-hub]"); if (!hub) return;
  var svgs = [].slice.call(hub.querySelectorAll("svg.lt-hsvg"));
  var mq = matchMedia("(prefers-reduced-motion: no-preference)");
  var tl = !!(window.CSS && CSS.supports && CSS.supports("animation-timeline: view()"));
  hub.classList.add(tl ? "is-tl" : "is-io");
  function run(on) { svgs.forEach(function (s) { try { if (on) s.unpauseAnimations(); else s.pauseAnimations(); } catch (e) {} }); }
  run(false);
  if (!("IntersectionObserver" in window)) { hub.classList.add("on"); run(mq.matches); return; }
  new IntersectionObserver(function (es) {
    var v = es[0].isIntersecting; if (v) hub.classList.add("on");
    run(v && mq.matches);
  }, { threshold: 0.2 }).observe(hub);
})();
