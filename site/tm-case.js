// tm-case (Daniel, 5 Dec 2026): the Two Minutes case page only. The shelf (Anne's two-min-boxes.html, ported: real
// buttons, keyboard, a pause, no autoplay under reduced motion), the hero taking the open box's colours, the product
// tint, the chocolate box folding out of its dieline, and the fast-forward down to the film from ten years ago.
(function () {
  "use strict";
  var D = document, H = D.documentElement;
  var RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 200); };

  // ---------- textures (Anne): the board's grain and specks, the rice-paper bag; drawn once, on idle ----------
  function makeTexture(size, draw) { var c = D.createElement("canvas"); c.width = c.height = size; draw(c.getContext("2d"), size); return c.toDataURL("image/png"); }
  function rand(seed) { return function () { return (seed = (seed * 16807) % 2147483647) / 2147483647; }; }
  function paperTex() {
    return makeTexture(220, function (g, n) {
      var r = rand(7), img = g.createImageData(n, n), T = Math.PI * 2 / n;
      for (var i = 0; i < n * n; i++) {
        var x = i % n, y = (i / n) | 0;
        var mott = Math.sin(x * T * 2 + Math.sin(y * T) * 2) * 6 + Math.cos(y * T * 3 + x * T) * 6;
        var v = 128 + (r() - .5) * 38 + mott * .7;
        img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255;
      }
      g.putImageData(img, 0, 0);
      for (var k = 0; k < 340; k++) {
        var x0 = r() * n, y0 = r() * n, a = r() * Math.PI, l = 2 + r() * 6;
        g.strokeStyle = r() < .55 ? "rgba(255,255,255," + (.18 + r() * .25) + ")" : "rgba(0,0,0," + (.12 + r() * .2) + ")";
        g.lineWidth = .3 + r() * .4; g.beginPath(); g.moveTo(x0, y0);
        g.quadraticCurveTo(x0 + Math.cos(a) * l / 2 + (r() - .5) * 3, y0 + Math.sin(a) * l / 2 + (r() - .5) * 3, x0 + Math.cos(a) * l, y0 + Math.sin(a) * l);
        g.stroke();
      }
    });
  }
  function speckTex() {
    return makeTexture(300, function (g, n) {
      var r = rand(42);
      for (var k = 0; k < 170; k++) {
        var x = r() * n, y = r() * n, s = .3 + r() * .7;
        g.fillStyle = "rgba(" + (40 + r() * 40) + "," + (30 + r() * 30) + "," + (30 + r() * 30) + "," + (.15 + r() * .3) + ")";
        g.beginPath(); g.ellipse(x, y, s, s * (.5 + r() * .8), r() * 3, 0, 7); g.fill();
      }
    });
  }
  function bagTex() {
    return makeTexture(600, function (g, n) {
      var r = rand(311), k, x, y;
      var beans = D.createElement("canvas"); beans.width = beans.height = n;
      var b = beans.getContext("2d"), fillTop = n * .22;
      for (k = 0; k < 300; k++) {
        x = r() * n; y = fillTop + Math.pow(r(), .8) * (n - fillTop) + 10;
        var rx = 17 + r() * 6, ry = rx * (.7 + r() * .1), a = r() * Math.PI;
        b.save(); b.translate(x, y); b.rotate(a);
        var grd = b.createRadialGradient(-rx * .3, -ry * .3, 2, 0, 0, rx), tone = r() * 25;
        grd.addColorStop(0, "rgb(" + (150 + tone) + "," + (92 + tone) + "," + (52 + tone) + ")");
        grd.addColorStop(.6, "rgb(" + (105 + tone) + "," + (60 + tone) + "," + (32 + tone) + ")");
        grd.addColorStop(1, "rgb(" + (62 + tone) + "," + (34 + tone) + "," + (18 + tone) + ")");
        b.fillStyle = grd; b.beginPath(); b.ellipse(0, 0, rx, ry, 0, 0, 7); b.fill();
        b.strokeStyle = "rgba(35,18,8,.85)"; b.lineWidth = 2.6; b.beginPath();
        b.moveTo(-rx * .8, 0); b.bezierCurveTo(-rx * .3, -ry * .35, rx * .3, ry * .35, rx * .8, 0); b.stroke();
        b.restore();
      }
      g.filter = "blur(4px)"; g.globalAlpha = .1; g.drawImage(beans, 0, 0);
      g.filter = "none"; g.globalAlpha = 1;
      g.globalCompositeOperation = "destination-over"; g.fillStyle = "#ece2cf"; g.fillRect(0, 0, n, n);
      g.globalCompositeOperation = "source-over"; g.fillStyle = "rgba(246,240,228,.5)"; g.fillRect(0, 0, n, n);
      for (k = 0; k < 140; k++) {
        x = r() * n; y = r() * n; var rad = 10 + r() * 45, light = r() < .55;
        var cg = g.createRadialGradient(x, y, 0, x, y, rad);
        cg.addColorStop(0, light ? "rgba(255,252,244," + (.25 + r() * .25) + ")" : "rgba(160,135,100," + (.05 + r() * .07) + ")");
        cg.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = cg; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
      var grain = g.getImageData(0, 0, n, n);
      for (var i = 0; i < grain.data.length; i += 4) { var v = (r() - .5) * 16; grain.data[i] += v; grain.data[i + 1] += v; grain.data[i + 2] += v; }
      g.putImageData(grain, 0, 0);
      for (k = 0; k < 120; k++) {
        g.fillStyle = "rgba(" + (110 + r() * 50) + "," + (85 + r() * 40) + "," + (55 + r() * 30) + "," + (.25 + r() * .35) + ")";
        g.beginPath(); g.ellipse(r() * n, r() * n, .6 + r() * 1.4, .4 + r() * .8, r() * 3, 0, 7); g.fill();
      }
      for (k = 0; k < 1500; k++) {
        x = r() * n; y = r() * n; var a2 = r() * Math.PI, l = 6 + r() * 26;
        g.strokeStyle = r() < .7 ? "rgba(255,252,245," + (.25 + r() * .35) + ")" : "rgba(120,100,70," + (.08 + r() * .1) + ")";
        g.lineWidth = .4 + r() * .8; g.beginPath(); g.moveTo(x, y);
        g.quadraticCurveTo(x + Math.cos(a2) * l / 2 + (r() - .5) * 6, y + Math.sin(a2) * l / 2 + (r() - .5) * 6, x + Math.cos(a2) * l, y + Math.sin(a2) * l);
        g.stroke();
      }
      for (k = 0; k < 9; k++) {
        x = r() * n; y = n * .15 + r() * n * .8; var a3 = (r() - .5) * 1.2 + Math.PI / 2, l2 = 80 + r() * 160, gx = Math.cos(a3) * l2, gy = Math.sin(a3) * l2;
        g.strokeStyle = "rgba(255,255,255,.2)"; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + gx, y + gy); g.stroke();
        g.strokeStyle = "rgba(90,70,45,.12)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 3, y + 1); g.lineTo(x + gx + 3, y + gy + 1); g.stroke();
      }
      var band = n * .085;
      g.fillStyle = "rgba(236,226,208,.95)"; g.fillRect(0, 0, n, band);
      for (x = 0; x < n; x += 5) { g.fillStyle = "rgba(150,125,90,.18)"; g.fillRect(x, band * .2, 2, band * .6); }
      g.fillStyle = "rgba(120,95,60,.22)"; g.fillRect(0, band, n, 2);
      var side = g.createLinearGradient(0, 0, n, 0);
      side.addColorStop(0, "rgba(70,50,30,.22)"); side.addColorStop(.15, "rgba(70,50,30,0)");
      side.addColorStop(.85, "rgba(70,50,30,0)"); side.addColorStop(1, "rgba(70,50,30,.22)");
      g.fillStyle = side; g.fillRect(0, 0, n, n);
    });
  }

  // ---------- the shelf ----------
  var hero = D.querySelector(".tm-hero"), stage = D.querySelector("[data-tm-shelf]");
  var meta = D.querySelector('meta[name="theme-color"]');
  if (stage) (function () {
    var row = stage.querySelector(".tm-row"), slots = [].slice.call(row.querySelectorAll(".slot"));
    var ctxEl = D.querySelector("[data-tm-ctx]"), metaPaper = meta && meta.getAttribute("content");
    var nameEl = D.querySelector("[data-tm-name]"), countEl = D.querySelector("[data-tm-count]"), live = D.querySelector("[data-tm-live]");
    var pauseBtn = D.querySelector("[data-tm-pause]"), pauseLbl = pauseBtn && pauseBtn.querySelector("[data-tm-pl]");
    var N = slots.length, active = Math.max(0, slots.findIndex(function (s) { return s.classList.contains("open"); }));
    var STEP = 2600, CARD_HOLD = 10200, USER_HOLD = 6000;
    var timer = 0, cardTimers = [], paused = false, hover = false, focusIn = false, inView = true, bagDone = false;
    var pad2 = function (n) { return (n < 10 ? "0" : "") + n; };

    function layout() {
      var sw = stage.clientWidth, W = slots[0].querySelector(".box").offsetWidth, Dp = W / 3, gap = 4, openExtra = W * .24;
      var total = N * (Dp + gap) + (W - Dp) + openExtra, x;
      if (total <= sw - 32) x = (sw - total) / 2;
      else { x = sw / 2 - (active * (Dp + gap) + openExtra / 2 + W / 2 + gap / 2); x = Math.min(16, Math.max(sw - total - 16, x)); }
      row.style.transform = "translateX(" + x + "px)";
    }
    function colours(i) {
      // Daniel, 14 Dec: reversed, the ground in the box's print colour, the words in the box's colour
      var s = slots[i], c = s.getAttribute("data-c"), t = s.getAttribute("data-t");
      hero.style.setProperty("--hb", t); hero.style.setProperty("--hf", c); hero.style.setProperty("--hfs", c);
      if (meta && inView) meta.setAttribute("content", t);
      if (nameEl) nameEl.textContent = s.getAttribute("data-label");
      if (ctxEl) ctxEl.textContent = s.getAttribute("data-title") || "";
      if (countEl) countEl.textContent = pad2(i + 1) + " / " + N;
    }
    function holdFor(i) { return slots[i].classList.contains("reverse") ? CARD_HOLD : STEP; }
    function select(i, user) {
      i = (i + N) % N;
      if (i !== active) {
        cardTimers.forEach(clearTimeout); cardTimers = [];
        var prev = slots[active];
        prev.classList.remove("open", "flip", "card-out", "flaps-open"); prev.setAttribute("aria-pressed", "false"); prev.tabIndex = -1;
        active = i;
        var s = slots[i];
        s.classList.add("open"); s.setAttribute("aria-pressed", "true"); s.tabIndex = 0;
        colours(i); layout();
        // the window box: its front, then it turns round, opens and the card slides up out of it, then back in
        if (s.classList.contains("reverse") && !RM) {
          if (!bagDone) { bagDone = true; stage.style.setProperty("--bag", "url(" + bagTex() + ")"); }
          cardTimers.push(setTimeout(function () { s.classList.add("flip"); }, 2200));
          cardTimers.push(setTimeout(function () { s.classList.add("flaps-open"); }, 3600));
          cardTimers.push(setTimeout(function () { s.classList.add("card-out"); }, 4700));
          cardTimers.push(setTimeout(function () { s.classList.remove("card-out"); }, CARD_HOLD - 2500));
          cardTimers.push(setTimeout(function () { s.classList.remove("flaps-open"); }, CARD_HOLD - 1350));
        }
      }
      if (user && live) live.textContent = slots[i].getAttribute("data-label") + ", " + (slots[i].getAttribute("data-title") || "");
      schedule(holdFor(i) + (user ? USER_HOLD : 0));
    }
    // autoplay: one box after another; it waits while the pointer or the focus is on the shelf, the shelf is off
    // screen, the tab is hidden or the visitor pressed pause. Never under reduced motion.
    function blocked() { return paused || hover || focusIn || !inView || D.hidden; }
    function schedule(ms) { if (RM) return; clearTimeout(timer); timer = setTimeout(tick, ms); }
    function tick() { if (blocked()) { timer = setTimeout(tick, 400); return; } select(active + 1, false); }

    slots.forEach(function (s, i) { s.addEventListener("click", function () { select(i, true); }); });
    row.addEventListener("keydown", function (e) {
      var k = e.key, to = null;
      if (k === "ArrowRight" || k === "ArrowDown") to = active + 1; else if (k === "ArrowLeft" || k === "ArrowUp") to = active - 1;
      else if (k === "Home") to = 0; else if (k === "End") to = N - 1;
      if (to === null) return;
      e.preventDefault(); select(to, true); slots[active].focus({ preventScroll: true });
    });
    row.addEventListener("focusin", function () { focusIn = true; });
    row.addEventListener("focusout", function (e) { if (!row.contains(e.relatedTarget)) focusIn = false; });
    stage.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") hover = true; });
    stage.addEventListener("pointerleave", function () { hover = false; });
    // a swipe along the shelf on a phone steps through it
    var sx = 0, sy = 0, st = false;
    stage.addEventListener("pointerdown", function (e) { if (e.pointerType === "mouse") return; st = true; sx = e.clientX; sy = e.clientY; }, { passive: true });
    stage.addEventListener("pointerup", function (e) {
      if (!st) return; st = false;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) select(active + (dx < 0 ? 1 : -1), true);
    }, { passive: true });
    stage.addEventListener("pointercancel", function () { st = false; });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
      inView = es[0].isIntersecting;
      // the browser's bar takes the box colour only while the shelf is on screen (Daniel: the colour belongs to the hero)
      if (meta) meta.setAttribute("content", inView ? slots[active].getAttribute("data-t") : metaPaper);
    }, { threshold: .25 }).observe(stage);
    if (pauseBtn && !RM) {
      pauseBtn.hidden = false;
      var lP = pauseBtn.getAttribute("data-label"), lR = pauseBtn.getAttribute("data-title");
      pauseBtn.addEventListener("click", function () {
        paused = !paused; pauseBtn.setAttribute("aria-pressed", paused ? "true" : "false");
        if (pauseLbl) pauseLbl.textContent = paused ? lR : lP;
        if (!paused) schedule(600);
      });
    }
    var rz = 0; addEventListener("resize", function () { cancelAnimationFrame(rz); rz = requestAnimationFrame(layout); });

    // the special edition's foil: the light bands slide across it while the box turns (only while it turns)
    var foil = row.querySelector(".slot.foil");
    if (foil) {
      var fbox = foil.querySelector(".box"), gF = D.getElementById("tm-holoF"), gS = D.getElementById("tm-holoS"), running = 0, raf = 0;
      var follow = function () {
        var t = getComputedStyle(fbox).transform, deg = 0;
        if (t && t !== "none") { var m = t.match(/matrix(3d)?\(([^)]+)\)/); if (m && m[1]) { var v = m[2].split(",").map(Number); deg = Math.atan2(-v[2], v[0]) * 180 / Math.PI; } }
        var k = deg / 90;
        if (gF) gF.setAttribute("gradientTransform", "translate(" + (k * 9 - 1.5).toFixed(3) + " " + (k * 6 - 1).toFixed(3) + ")");
        if (gS) gS.setAttribute("gradientTransform", "translate(" + (k * 2.4 - 2).toFixed(3) + " " + (k * 3 - 2.4).toFixed(3) + ")");
        raf = running > 0 ? requestAnimationFrame(follow) : 0;
      };
      fbox.addEventListener("transitionrun", function (e) { if (e.target !== fbox) return; running++; if (!raf) raf = requestAnimationFrame(follow); });
      var done = function (e) { if (e.target !== fbox) return; running = Math.max(0, running - 1); if (!running) requestAnimationFrame(follow); };
      fbox.addEventListener("transitionend", done); fbox.addEventListener("transitioncancel", done);
      follow();
    }

    // the grain, the cards and the labels, once the page has painted
    idle(function () {
      stage.style.setProperty("--paper", "url(" + paperTex() + ")");
      stage.style.setProperty("--specks", "url(" + speckTex() + ")");
      slots.forEach(function (s) { var c = s.getAttribute("data-card"), l = s.getAttribute("data-lab"); if (c) s.style.setProperty("--card", "url(" + c + ")"); if (l) s.style.setProperty("--lab", "url(" + l + ")"); });
    });
    layout();
    schedule(STEP);
  })();

  // ---------- the chocolate box: flat dieline, folding into the box when it comes into view ----------
  var cs = D.querySelector("[data-tm-choc]");
  if (cs) (function () {
    var btn = D.querySelector("[data-tm-fold]"), lbl = btn && btn.querySelector("[data-tm-fl]");
    var lF = btn && btn.getAttribute("data-label"), lU = btn && btn.getAttribute("data-title");
    var ry = 0, touched = false;
    function size() { var r = cs.getBoundingClientRect(); cs.style.setProperty("--u", Math.max(1, Math.min(r.width / 236, r.height / 256)).toFixed(3) + "px"); }
    function turn(deg) {
      ry = deg; cs.style.setProperty("--ry", ry.toFixed(1) + "deg");
      // the copper catches the light as the box turns
      cs.style.setProperty("--sh", (50 + Math.sin(ry * Math.PI / 180) * 45).toFixed(1) + "%");
    }
    function fold(on) {
      cs.classList.toggle("folded", on);
      if (on && !touched) turn(-32); else if (!on && !touched) turn(0);
      if (btn) { btn.setAttribute("aria-pressed", on ? "true" : "false"); if (lbl) lbl.textContent = on ? lU : lF; }
    }
    size(); addEventListener("resize", size);
    if (btn) { btn.hidden = false; btn.addEventListener("click", function () { fold(!cs.classList.contains("folded")); }); }
    if (RM || !("IntersectionObserver" in window)) fold(true);
    else {
      var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); setTimeout(function () { fold(true); }, 250); } }, { threshold: .55 });
      io.observe(cs);
    }
    // drag (or the arrow keys) to turn it
    var dx0 = 0, ry0 = 0, drag = false, pid = 0;
    cs.addEventListener("pointerdown", function (e) { drag = true; pid = e.pointerId; dx0 = e.clientX; ry0 = ry; touched = true; });
    cs.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== pid) return;
      var dx = e.clientX - dx0;
      if (!cs.classList.contains("drag") && Math.abs(dx) > 4) { cs.classList.add("drag"); try { cs.setPointerCapture(pid); } catch (er) {} }
      if (cs.classList.contains("drag")) turn(ry0 + dx * .45);
    });
    var end = function () { drag = false; cs.classList.remove("drag"); };
    cs.addEventListener("pointerup", end); cs.addEventListener("pointercancel", end);
    cs.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault(); touched = true; turn(ry + (e.key === "ArrowLeft" ? -20 : 20));
    });
  })();

  // ---------- The product: pointing at a box tints the chapter with its colour; pressing its name keeps it ----------
  (function () {
    var sec = D.querySelector("[data-tm-prod]"); if (!sec) return;
    var groups = [].slice.call(sec.querySelectorAll("[data-pg]")), pinned = null;
    function tint(g) {
      if (!g) { sec.classList.remove("tinted"); return; }
      sec.style.setProperty("--pb", g.getAttribute("data-c")); sec.style.setProperty("--pf", g.getAttribute("data-fg")); sec.style.setProperty("--pfs", g.getAttribute("data-fgs"));
      sec.classList.add("tinted");
    }
    groups.forEach(function (g) {
      var h = g.querySelector(".tm-pg-h");
      g.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") tint(g); });
      g.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") tint(pinned); });
      h.addEventListener("click", function () {
        pinned = pinned === g ? null : g;
        groups.forEach(function (x) { x.querySelector(".tm-pg-h").setAttribute("aria-pressed", x === pinned ? "true" : "false"); });
        tint(pinned);
      });
    });
  })();

  // ---------- "See how it all started": the page fast-forwards to the film (Daniel, 5 Dec) ----------
  // r493g: the link is a tab docked on the right edge of the screen, all the way down, with a preview of the film; it slides
  // away once the film is on screen (or passed) and comes back above it. A click: a few seconds, eased, the chapters flying
  // past, the year in the tab running back to the film's; it stops on the film, which starts muted (its sound button is
  // right there) and takes the focus. Any wheel, touch or key of the visitor stops it where it is. Under reduced motion it
  // is a plain jump. #film works as a direct link too.
  var ffBtn = D.querySelector("[data-tm-ff]"), film = D.getElementById("film");
  if (ffBtn && film) (function () {
    var yearEl = ffBtn.querySelector("[data-tm-year]");
    var box = film.querySelector("[data-tm-film]") || film, NOW = new Date().getFullYear(), BACK = 10, run = 0;
    var FILM_Y = NOW - BACK;
    // the tab: off while the film (or what comes after it) is on screen; inert then, so it leaves the tab order too
    function show(on) { ffBtn.classList.toggle("off", !on); if (on) ffBtn.removeAttribute("tabindex"); else ffBtn.setAttribute("tabindex", "-1"); ffBtn.setAttribute("aria-hidden", on ? "false" : "true"); }
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
      var e = es[0]; if (run) return;
      show(!(e.isIntersecting || e.boundingClientRect.top < 0));
    }, { rootMargin: "0px 0px -25% 0px" }).observe(film);
    function target() {
      var r = box.getBoundingClientRect(), y = scrollY + r.top - Math.max(16, (innerHeight - r.height) / 2);
      return Math.max(0, Math.min(y, H.scrollHeight - innerHeight));
    }
    function arrive() {
      try { history.replaceState(null, "", "#film"); } catch (e) {}
      show(false);
      box.focus({ preventScroll: true });
      var f = film.querySelector(".yt");
      if (f && window.__ytPlay && f.hasAttribute("data-yt")) window.__ytPlay(f, true);
    }
    var stopEv = ["wheel", "touchstart", "keydown", "mousedown"];
    function stop() { if (!run) return; cancelAnimationFrame(run); run = 0; clean(); }
    function clean() {
      H.style.scrollBehavior = "";
      ffBtn.classList.remove("run");
      if (yearEl) yearEl.textContent = FILM_Y;
      stopEv.forEach(function (t) { removeEventListener(t, stop, { passive: true }); });
    }
    var ease = function (p) { return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
    ffBtn.addEventListener("click", function (e) {
      e.preventDefault();
      if (RM) { H.style.scrollBehavior = "auto"; scrollTo(0, target()); H.style.scrollBehavior = ""; arrive(); return; }
      stop();
      var y0 = scrollY, dist = Math.abs(target() - y0), dur = Math.min(3600, Math.max(1800, dist * .32)), t0 = 0;
      H.style.scrollBehavior = "auto";
      ffBtn.classList.add("run"); if (yearEl) yearEl.textContent = NOW;
      // the click itself (mousedown already passed) must not stop it; the listeners go on after this tick
      setTimeout(function () { if (run) stopEv.forEach(function (t) { addEventListener(t, stop, { passive: true }); }); }, 0);
      var step = function (t) {
        if (!t0) t0 = t;
        var p = Math.min(1, (t - t0) / dur), k = ease(p);
        scrollTo(0, y0 + (target() - y0) * k);
        if (yearEl) yearEl.textContent = NOW - Math.round(BACK * k);
        if (p < 1) run = requestAnimationFrame(step);
        else { run = 0; clean(); arrive(); }
      };
      run = requestAnimationFrame(step);
    });
    if (location.hash === "#film") addEventListener("load", function () { box.focus({ preventScroll: true }); });
  })();
})();
