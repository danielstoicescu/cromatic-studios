// r561b (the landing blueprint, cromatic-ops/seo/landing-ux-blueprint.md): the public street pages, site/render.mjs
// landingPublic. The build inlines this file, minified, at the end of those pages only; the ads landings under /lp/
// keep lp.js. No library. The page is whole without it (the asks are real links to #contact, the toys show all they
// have, the FAQ is <details>); this adds: the pass opening in place as a sheet, the dock, the stack, the two toys, the
// street's film, and the measurements by position (GA4 through the site's own window.czEvent, only after a yes on
// the cookie card). Nothing here moves with reduced motion, and nothing waits for an animation.
(function () {
  "use strict";
  var W = window, D = document, H = D.documentElement, main = D.querySelector("main.lpx");
  if (!main) return;
  W.__lpxOk = 1;
  var $ = function (s, r) { return (r || D).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || D).querySelectorAll(s)); };
  var on = function (el, t, f, o) { if (el) el.addEventListener(t, f, o); };
  var RM = matchMedia("(prefers-reduced-motion: reduce)"), PHONE = matchMedia("(max-width: 759px)"), COARSE = matchMedia("(pointer: coarse)");
  var LP = main.getAttribute("data-lp") || "", LANG = H.lang === "ro" ? "ro" : "en";
  var form = D.getElementById("czp-form"), dlg = D.getElementById("lpx-sheet"), dock = D.getElementById("lpx-dock"), contact = D.getElementById("contact");
  function sget(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function mod(e) { return e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey; }

  // ---- the studio's hours, in Bucharest time whatever the visitor's clock says (data-hours, data-days, data-closed on
  // <main>). "now" | "today" (opens later today) | "tomorrow" | "d1".."d5" (the weekday it opens next) | "" (unknown)
  var HRS = (main.getAttribute("data-hours") || "").split("-").map(function (t) { var a = t.split(":"); return +a[0] * 60 + (+a[1] || 0); });
  var DAYS = main.getAttribute("data-days") || "", SHUT = (main.getAttribute("data-closed") || "").split(","), FMT = null;
  try { FMT = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Bucharest", weekday: "short", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }); } catch (e) {}
  function buc(d) { var p = {}; FMT.formatToParts(d).forEach(function (x) { p[x.type] = x.value; }); return { wd: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday), ymd: p.year + "-" + p.month + "-" + p.day, min: +p.hour * 60 + +p.minute }; }
  function works(b) { return DAYS.indexOf(String(b.wd)) > -1 && SHUT.indexOf(b.ymd) < 0; }
  function studio() {
    if (!FMT || HRS.length < 2 || isNaN(HRS[0]) || isNaN(HRS[1])) return "";
    try {
      var b = buc(new Date());
      if (works(b)) { if (b.min >= HRS[0] && b.min < HRS[1]) return "now"; if (b.min < HRS[0]) return "today"; }
      var noon = Date.UTC(+b.ymd.slice(0, 4), +b.ymd.slice(5, 7) - 1, +b.ymd.slice(8, 10), 12);
      for (var i = 1; i < 15; i++) { var n = buc(new Date(noon + i * 864e5)); if (works(n)) return i === 1 ? "tomorrow" : "d" + n.wd; }
    } catch (e) {}
    return "";
  }

  // ---- measurement. Every event carries the page, the language and "ab" (both headlines are on the page now). The
  // site's own form_start and generate_lead (build/consent.mjs) gain the ask that opened the pass: gtag is wrapped once
  // it exists, and still pushes its own arguments object
  var pos = "", first = sget("lpx-first:" + LP) || "";
  function hook() {
    var g = W.gtag;
    if (!g || g.__lpx) return;
    var w = function () {
      try {
        var a = arguments, p = a[2];
        if (a[0] === "event" && (a[1] === "form_start" || a[1] === "generate_lead") && p && typeof p === "object") {
          p.lp = LP; p.lp_lang = LANG; p.position = pos || "pass"; p.first_position = first || pos || "pass";
          var s = studio(); if (s) p.studio_open = s === "now" ? 1 : 0;
        }
      } catch (e) {}
      return g.apply(this, arguments);
    };
    w.__lpx = 1; W.gtag = w;
  }
  function ev(n, p) { try { hook(); if (!W.czEvent) return; p = p || {}; p.lp = LP; p.lp_variant = "ab"; p.lp_lang = LANG; W.czEvent(n, p); } catch (e) {} }
  on(W, "focusin", hook, true); on(W, "cz-consent", hook); on(form, "submit", hook, true); hook();

  // the ad's utm_* into the pass, as on the ads landings; the ask that opened it (lp_pos) and the first one of the
  // session (lp_first_pos). An empty field is not sent, so a pass reached by scrolling posts exactly what it did before
  var utm = {};
  try { new URLSearchParams(location.search).forEach(function (v, k) { if (/^utm_[a-z]+$/.test(k)) utm[k] = v.slice(0, 120); }); } catch (e) {}
  function lead(n) { return form && form.querySelector('input[data-lead][name="' + n + '"]'); }
  $$("input[data-lead]").forEach(function (i) { if (i.name === "lp_v") i.value = "ab"; else if (utm[i.name]) i.value = utm[i.name]; });
  function setPos(p) {
    pos = p; if (!first) { first = p; sset("lpx-first:" + LP, p); }
    var a = lead("lp_pos"), b = lead("lp_first_pos"); if (a) a.value = pos; if (b) b.value = first;
  }
  var TARGET = { contact: "boarding_pass", work: "work", "case": "case", directions: "directions", copy: "copy_address", call: "call", mail: "email", service: "service", hub: "hub", later: "later" };
  function target(p) { return p === "google-hero" ? "proof" : p === "google-proof" ? "google_reviews" : TARGET[p.split("-")[0]] || p.split("-")[0]; }
  function click(p, a) { var o = { position: p, target: target(p) }, s = studio(); if (a && a.getAttribute("data-v")) o.value = a.getAttribute("data-v"); if (s) o.studio_open = s === "now" ? 1 : 0; ev("lp_cta_click", o); }
  on(D, "click", function (e) {
    var a = e.target.closest && e.target.closest("[data-lp-cta],[data-lp-drive]");
    if (!a) return;
    if (a.hasAttribute("data-lp-drive")) return ev("lp_drive_click", { position: a.getAttribute("data-lp-drive") });
    click(a.getAttribute("data-lp-cta"), a);
  }, true);
  on(main, "click", function (e) { var s = e.target.closest && e.target.closest(".lpx-qa summary"); if (s && !s.parentNode.open) ev("lp_faq_open", { q: +s.parentNode.getAttribute("data-q") + 1 }); });
  // a section counts as seen when half of it (or half a screen of it) has been in view for a second, once
  if ("IntersectionObserver" in W) {
    var seenT = {}, seenD = {};
    var sio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var k = e.target.getAttribute("data-sec") || e.target.id;
        if (seenD[k]) return;
        var vis = e.isIntersecting && (e.intersectionRatio >= .5 || e.intersectionRect.height >= W.innerHeight * .5);
        if (vis && !seenT[k]) seenT[k] = setTimeout(function () { seenD[k] = 1; sio.unobserve(e.target); ev("lp_section_view", { section: k }); }, 1000);
        else if (!vis && seenT[k]) { clearTimeout(seenT[k]); seenT[k] = 0; }
      });
    }, { threshold: [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1] });
    $$("[data-sec], section[id], div#visit", main).forEach(function (x) { sio.observe(x); });
  }

  // ---- the pass, in place. An ask is a link to #contact; here it opens the one boarding pass of the page in a native
  // dialog (a bottom sheet on a phone, a centred card on a desktop): the form node itself moves into the sheet and back,
  // so it posts exactly as it does in the page. Back, Esc, the cross and the backdrop close it, and focus returns to
  // the ask. Without <dialog>, or once a pass is sent, the ask jumps to the form at once and offers the way back
  var slot = dlg && $(".lpx-sheet-slot", dlg), home = D.getElementById("lpx-pass-home"), nextHome = D.getElementById("lpx-next-home"), nextBox = nextHome && $(".lpx-next", nextHome);
  var body = dlg && $(".lpx-sheet-body", dlg), foot = dlg && $(".lpx-sheet-foot .btn", dlg), back = $(".lpx-back", main);
  var canSheet = !!(dlg && form && slot && home && dlg.showModal);
  var opener = null, popping = false, lastStep = "", steps = {}, delivered = false, done = false, backY = 0, downOn = null;
  var prefilled = false, touched = false;
  function isSent() { return H.classList.contains("lpx-sent"); }
  function chip(name, v) { return form && form.querySelector('.czp-chips[data-name="' + name + '"] .czp-chip[data-v="' + String(v).replace(/["\\]/g, "\\$&") + '"]'); }
  function tick(name, v) { var b = chip(name, v); if (b && b.getAttribute("aria-pressed") !== "true") b.click(); }
  // flags.prefill (off by default): the page ticks "Branding" once, and says so in the lead (dreams_prefilled)
  function prefill() {
    if (prefilled || touched || !form || form.querySelector('.czp-chips[data-name="dreams"] [aria-pressed="true"]')) return;
    var b = chip("dreams", "Branding"), i = lead("dreams_prefilled");
    if (!b) return;
    prefilled = true; b.click(); if (i) i.value = "1";
  }
  function fit() {
    var vv = W.visualViewport;
    if (!vv || !dlg || !dlg.open) return;
    var k = Math.max(0, Math.round(W.innerHeight - vv.height - vv.offsetTop));
    dlg.style.setProperty("--kb", (k > 60 ? k : 0) + "px"); dlg.style.setProperty("--vvh", Math.round(vv.height) + "px");
  }
  function jump(a) {
    backY = W.scrollY;
    contact.scrollIntoView();
    if (back && a && !contact.contains(a)) back.hidden = false;
    var f = form && (form.querySelector(".czp-ok") || form.querySelector(".czp-chip"));
    if (f) f.focus({ preventScroll: true });
    ev("lp_pass_open", { position: pos || "pass", mode: "jump" });
  }
  function openPass(a, p, noPush) {
    if (!contact) return;
    if (a) opener = a;
    if (p) setPos(p);
    var ctx = (a && a.getAttribute("data-ctx")) || "", v = a && a.getAttribute("data-v");
    if (v) tick("when", v);
    if (main.getAttribute("data-prefill") === "1") prefill();
    if (!canSheet || isSent()) return jump(a);
    if (dlg.open) return;
    $$(".lpx-sheet-ctx", dlg).forEach(function (x) { x.hidden = x.getAttribute("data-ctx") !== ctx; });
    // the page under the sheet keeps its height while the form is away
    home.style.minHeight = home.offsetHeight + "px"; if (nextHome) nextHome.style.minHeight = nextHome.offsetHeight + "px";
    slot.appendChild(form); if (nextBox) slot.appendChild(nextBox);
    H.classList.add("lpx-lock");
    dlg.showModal(); fit();
    if (body) body.scrollTop = 0;
    if (!noPush) { try { history.pushState({ lpx: "pass" }, ""); } catch (e) {} }
    var f = COARSE.matches ? D.getElementById("lpx-sheet-h") : form.querySelector(".czp-chip") || form.querySelector(".czp-ok") || D.getElementById("lpx-sheet-h");
    if (f) f.focus({ preventScroll: true });
    ev("lp_pass_open", { position: pos || "pass", mode: "sheet" });
    dockState();
  }
  if (canSheet) {
    on(dlg, "close", function () {
      home.appendChild(form); if (nextBox) nextHome.appendChild(nextBox);
      home.style.minHeight = ""; if (nextHome) nextHome.style.minHeight = "";
      H.classList.remove("lpx-lock");
      if (!done) ev("lp_pass_close", { position: pos || "pass", last_step: lastStep || "none" });
      var st = null; try { st = history.state; } catch (e) {}
      if (!popping && st && st.lpx === "pass") history.back();
      popping = false;
      if (opener && D.contains(opener) && opener.focus) opener.focus({ preventScroll: true });
      dockState();
    });
    on($(".lpx-sheet-x", dlg), "click", function () { dlg.close(); });
    on(dlg, "pointerdown", function (e) { downOn = e.target; });
    on(dlg, "click", function (e) { if (e.target === dlg && downOn === dlg) dlg.close(); });
    on(W, "popstate", function (e) {
      var want = !!(e.state && e.state.lpx === "pass");
      if (dlg.open && !want) { popping = true; dlg.close(); }
      else if (!dlg.open && want && !isSent()) openPass(null, "", true);
    });
    if (W.visualViewport) { on(W.visualViewport, "resize", fit); on(W.visualViewport, "scroll", fit); }
    // a reload while the sheet was open leaves its entry behind: it is an ordinary entry again
    try { if (history.state && history.state.lpx === "pass") history.replaceState(null, ""); } catch (e) {}
  }
  on(D, "click", function (e) {
    if (mod(e) || !contact) return;
    var a = e.target.closest && e.target.closest('a[href$="#contact"]');
    if (!a || (a.target && a.target !== "_self")) return;
    var p = a.getAttribute("data-lp-cta");
    if (!p) {
      // the site's own "Contact" links (header, phone menu, footer) lead to the home page's pass: on a street page they
      // open this page's, so the lead keeps its street. The megamenu keeps its links as they are
      if (a.closest("#mm") || a.closest("dialog")) return;
      p = a.closest("footer") ? "contact-footer" : "contact-header"; click(p, a);
    }
    e.preventDefault(); openPass(a, p);
  });
  on(back, "click", function (e) {
    if (mod(e)) return;
    e.preventDefault(); back.hidden = true; W.scrollTo(0, backY);
    if (opener && D.contains(opener) && opener.focus) opener.focus({ preventScroll: true });
  });

  if (form) {
    // the steps of the pass, by the visitor's own hand only (a chip ticked by the page is not a step)
    var step = function (s) { lastStep = s; if (steps[s]) return; steps[s] = 1; ev("lp_pass_step", { step: s, position: pos || "pass" }); };
    on(form, "click", function (e) {
      var c = e.isTrusted && e.target.closest && e.target.closest(".czp-chip");
      if (!c) return;
      var n = c.parentNode.getAttribute("data-name");
      step(n === "dreams" ? "what" : n);
      if (n === "dreams") { touched = true; if (c.getAttribute("data-v") === "Branding") { prefilled = false; var i = lead("dreams_prefilled"); if (i) i.value = ""; } }
    });
    on(form, "input", function (e) { if (e.isTrusted && /^(name|email|phone|msg)$/.test(e.target.name || "")) step("contact"); });
    // a pass counts as sent once the server took it (the same test as the site's generate_lead)
    if (W.fetch) {
      var f0 = W.fetch;
      W.fetch = function (u, o) {
        var r = f0.apply(this, arguments);
        try { if (String(u).indexOf("/api/boarding") > -1 && o && o.method === "POST") r.then(function (x) { if (x && x.ok) delivered = true; }, function () {}); } catch (e) {}
        return r;
      };
    }
    if (W.MutationObserver) {
      var errs = {}, go = form.querySelector(".czp-go");
      new MutationObserver(function () {
        $$(".czp-err", form).forEach(function (x) { var m = /-([a-z]+)-e$/.exec(x.id || ""), f = m ? m[1] : "field"; if (x.textContent && !errs[f]) { errs[f] = 1; ev("lp_pass_error", { field: f, position: pos || "pass" }); } });
        if (foot && go) foot.disabled = go.disabled;
        if (!done && form.classList.contains("done")) {
          done = true; if (dlg) dlg.classList.add("is-done");
          if (delivered) { H.classList.add("lpx-sent"); sset("lpx-sent", "1"); }
          dockState();
        }
      }).observe(form, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["class", "disabled"] });
    }
    // the phone field: the right keyboard, what the number is for, and Enter going to the next field on a touch screen
    var order = ["name", "email", "phone", "msg"].map(function (n) { return form.elements[n]; }).filter(Boolean), ph = form.elements.phone, note = D.getElementById("lpx-phone-n");
    if (ph) {
      ph.setAttribute("inputmode", "tel");
      if (note && ph.parentNode) { ph.parentNode.appendChild(note); note.hidden = false; ph.setAttribute("aria-describedby", ((ph.getAttribute("aria-describedby") || "") + " lpx-phone-n").trim()); }
    }
    order.forEach(function (i, k) {
      if (i.tagName !== "INPUT" || !order[k + 1]) return;
      i.setAttribute("enterkeyhint", "next");
      on(i, "keydown", function (e) { if (e.key === "Enter" && COARSE.matches && !e.isComposing) { e.preventDefault(); order[k + 1].focus(); } });
    });
  }

  // ---- the dock: there once the hero's asks have gone, away while the pass or the footer is on screen, while the
  // sheet, the keyboard or the cookie card is up, and while an ask of the page itself, or its invitation to drive, is
  // in view (it fills the gaps between them: never two asks, or two yellow buttons, on one screen)
  var seen = { hero: true, contact: false, foot: false, ask: false }, typing = false, kb = false, ck = false;
  function dockState() {
    if (!dock) return;
    dock.classList.toggle("is-on", !seen.hero && !seen.contact && !seen.foot && !seen.ask && !typing && !kb && !ck && !(dlg && dlg.open));
  }
  if (dock && "IntersectionObserver" in W) {
    var zones = [[$(".lpx-asks", main), "hero"], [contact, "contact"], [$("footer"), "foot"]];
    var asksIn = $$('[data-lp-cta^="contact-"], .lpx-drive-go [data-lp-drive]', main).filter(function (a) { return !a.closest(".lpx-asks") && !(contact && contact.contains(a)); });
    var dio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        for (var i = 0; i < zones.length; i++) if (zones[i][0] === e.target) { seen[zones[i][1]] = e.isIntersecting; return; }
        e.target.__in = e.isIntersecting;
      });
      seen.ask = asksIn.some(function (a) { return a.__in; });
      dockState();
    }, { rootMargin: "0px 0px -72px 0px" });
    zones.forEach(function (z) { if (z[0]) dio.observe(z[0]); });
    asksIn.forEach(function (a) { dio.observe(a); });
    var isField = function (x) { return !!x && (x.tagName === "TEXTAREA" || x.tagName === "SELECT" || (x.tagName === "INPUT" && !/^(hidden|checkbox|radio|button|submit)$/.test(x.type))); };
    on(D, "focusin", function (e) { typing = isField(e.target); dockState(); });
    on(D, "focusout", function () { setTimeout(function () { typing = isField(D.activeElement); dockState(); }, 0); });
    if (W.visualViewport) on(W.visualViewport, "resize", function () { var vv = W.visualViewport; kb = W.innerHeight - vv.height - vv.offsetTop > 120; dockState(); });
    var ckCheck = function () { ck = !!D.getElementById("cz-ck"); dockState(); };
    if (W.MutationObserver) new MutationObserver(ckCheck).observe(D.body, { childList: true });
    on(W, "cz-consent", function () { setTimeout(ckCheck, 0); });
    ckCheck();
    // the route on the dock's top edge: the plane lands when the pass arrives (CSS scroll timeline; a light scroll
    // listener where there is none)
    var plane = $(".lpx-fly .lpx-plane", dock), end = 1, raf = 0;
    var range = function () { end = Math.max(1, Math.round(contact.getBoundingClientRect().top + W.scrollY - W.innerHeight * .6)); dock.style.setProperty("--fly-end", end + "px"); };
    if (plane && contact) {
      range(); on(W, "load", range); on(W, "resize", range);
      if (W.ResizeObserver) new ResizeObserver(range).observe(main);
      if (!RM.matches && !(W.CSS && CSS.supports && CSS.supports("animation-timeline: scroll()"))) {
        var fly = function () { raf = 0; plane.style.transform = "translateX(" + (Math.max(0, Math.min(1, W.scrollY / end)) * (W.innerWidth - 142)).toFixed(1) + "px)"; };
        on(W, "scroll", function () { if (!raf) raf = requestAnimationFrame(fly); }, { passive: true });
        fly();
      }
    }
  }

  // ---- the hero's stack on a phone: the button (or a sideways swipe) sends the top picture to the back. The two
  // pictures behind load after the page has (html.lpx-ld), and cannot be reached by keyboard while they are covered
  var stack = $(".lpx-stack", main), flipB = $(".lpx-flip", main), cards = stack ? $$(".lpx-card", stack) : [];
  on(W, "load", function () { H.classList.add("lpx-ld"); });
  if (D.readyState === "complete") H.classList.add("lpx-ld");
  if (stack && flipB && cards.length > 1) {
    var N = cards.length, top = 0, busy = false, count = $("span", flipB), live = $(".lpx-live", main), swiped = 0, sx = 0, sy = 0, sw = false;
    var sync = function () {
      cards.forEach(function (c, i) { var p = (i - top + N) % N; c.setAttribute("data-p", p); c.inert = PHONE.matches && p !== 0; });
      if (count) count.textContent = (top + 1) + "/" + N;
    };
    // the pictures behind were asked for small (an edge is all that shows): the sharp copy, once, when the pile is touched
    var sharp = function () {
      sharp = function () {};
      cards.forEach(function (c, i) { if (i) $$("img, source", c).forEach(function (e) { var z = e.getAttribute("sizes"); if (z) e.setAttribute("sizes", z.replace("759px) 150px", "759px) 320px")); }); });
    };
    var flip = function () {
      if (busy) return;
      H.classList.add("lpx-ld"); sharp();
      var out = cards[top], land = function () {
        out.classList.remove("is-out"); top = (top + 1) % N; sync(); busy = false;
        var nm = $(".lpx-card-n span", cards[top]); if (live && nm) live.textContent = nm.textContent;
        ev("lp_toy", { toy: "stack", value: top + 1 });
      };
      if (RM.matches) return land();
      busy = true; out.classList.add("is-out"); setTimeout(land, 90);
    };
    on(flipB, "click", flip);
    on(stack, "pointerdown", function (e) { sw = e.pointerType !== "mouse" && PHONE.matches; sx = e.clientX; sy = e.clientY; if (PHONE.matches) sharp(); });
    on(flipB, "pointerdown", function () { sharp(); });
    on(stack, "pointerup", function (e) {
      if (!sw) return; sw = false;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.5) { swiped = Date.now(); flip(); }
    });
    on(stack, "pointercancel", function () { sw = false; });
    on(stack, "click", function (e) { if (Date.now() - swiped < 500) e.preventDefault(); }, true);
    on(PHONE, "change", sync);
    sync();
  }

  // ---- the festival's posters, a year at a time (phones; a desktop shows all five). Only the poster in view loads with
  // the section, the rest at the first tap or a moment after the toy has been seen
  var ed = $(".lpx-ed", main);
  if (ed) {
    var eb = $$(".lpx-ed-chips .lpx-chip", ed), ef = $$(".lpx-ed-p", ed);
    eb.forEach(function (b) {
      on(b, "click", function () {
        var i = b.getAttribute("data-i");
        ed.classList.add("is-ld");
        eb.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        ef.forEach(function (f) { f.classList.toggle("is-on", f.getAttribute("data-i") === i); });
        ev("lp_toy", { toy: "editions", value: b.textContent.trim() });
      });
    });
    if ("IntersectionObserver" in W) {
      var eio = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { eio.disconnect(); setTimeout(function () { ed.classList.add("is-ld"); }, 1200); } }, { threshold: .4 });
      eio.observe(ed);
    } else ed.classList.add("is-ld");
  }

  // ---- the Core sentence of three brands: tabs (arrow keys, Home, End), one panel in view
  var core = $(".lpx-core", main), tl = core && $(".lpx-core-tabs", core);
  if (tl) {
    var tabs = $$(".lpx-chip", tl), panels = $$(".lpx-core-p", core);
    var sel = function (k, user, focus) {
      tabs.forEach(function (t, i) { var o = i === k; t.classList.toggle("is-on", o); t.setAttribute("aria-selected", String(o)); t.tabIndex = o ? 0 : -1; if (o && focus) t.focus(); });
      panels.forEach(function (p, i) { p.classList.toggle("is-on", i === k); });
      if (user) ev("lp_toy", { toy: "core", value: tabs[k].textContent.trim() });
    };
    tl.setAttribute("role", "tablist"); if (tl.getAttribute("data-label")) tl.setAttribute("aria-label", tl.getAttribute("data-label"));
    tabs.forEach(function (t, i) {
      if (!panels[i]) return;
      t.setAttribute("role", "tab"); t.setAttribute("aria-controls", panels[i].id);
      panels[i].setAttribute("role", "tabpanel"); panels[i].setAttribute("aria-labelledby", t.id);
      on(t, "click", function () { sel(i, true); });
    });
    on(tl, "keydown", function (e) {
      var i = tabs.indexOf(D.activeElement), k = e.key, n = tabs.length;
      if (i < 0) return;
      var j = k === "ArrowRight" || k === "ArrowDown" ? (i + 1) % n : k === "ArrowLeft" || k === "ArrowUp" ? (i - 1 + n) % n : k === "Home" ? 0 : k === "End" ? n - 1 : -1;
      if (j < 0) return;
      e.preventDefault(); sel(j, true, true);
    });
    sel(0);
  }

  // ---- the visit: copy the address (for a ride app), and the live "open now" line when its flag is on
  $$(".lpx-copy", main).forEach(function (b) {
    on(b, "click", function () {
      var t = b.getAttribute("data-copy") || "", box = b.closest(".lpx-visit"), st = box && $(".lpx-visit-s", box);
      var ok = function () {
        if (!st) return;
        st.textContent = st.getAttribute("data-label") || ""; box.classList.add("is-copied");
        clearTimeout(b.__t); b.__t = setTimeout(function () { box.classList.remove("is-copied"); st.textContent = ""; }, 2600);
      };
      var old = function () {
        try { var ta = D.createElement("textarea"); ta.value = t; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0"; D.body.appendChild(ta); ta.select(); var r = D.execCommand("copy"); ta.remove(); b.focus({ preventScroll: true }); if (r) ok(); } catch (e) {}
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, old); else old();
    });
  });
  // flags.liveOpen: the line says what is true now and checks again each minute. flags.callDock: the dock's call
  // button is there only while somebody can pick up
  var ol = $(".lpx-open", main), dc = dock && $(".lpx-dock-call", dock);
  var door = function () {
    var os = studio();
    if (ol) {
      var ox = os && $('[data-k="' + os + '"]', ol);
      $$("[data-k]", ol).forEach(function (x) { x.classList.toggle("is-on", x === ox); });
      ol.classList.toggle("is-open", os === "now"); ol.hidden = !ox;
    }
    if (dc) { dc.hidden = os !== "now"; dock.classList.toggle("has-call", os === "now"); }
  };
  if (ol || dc) { door(); setInterval(function () { if (!D.hidden) door(); }, 60000); }

  // ---- the take-off stub's third chip ("just exploring"): no pass, the drive and the work instead
  var later = D.getElementById("lpx-later"), lc = $('a[data-lp-cta="later-steps"]', main);
  if (later && lc) {
    lc.setAttribute("role", "button"); lc.setAttribute("aria-expanded", "false"); lc.setAttribute("aria-controls", "lpx-later");
    on(lc, "click", function (e) { if (mod(e)) return; e.preventDefault(); var o = later.hidden; later.hidden = !o; lc.setAttribute("aria-expanded", String(o)); lc.classList.toggle("is-on", o); });
    on(lc, "keydown", function (e) { if (e.key === " ") { e.preventDefault(); lc.click(); } });
  }

  // ---- the street's film (the hubs' band, by the same rules as site.js): sources only after the page has loaded and
  // the band is half in view, never with reduced motion, Save-Data or 2g; it stops off screen and in a hidden tab;
  // one pause button, there once the film runs
  var vid = $(".lpx-vid", main), pp = $(".lpx-pp", main), conn = navigator.connection || {};
  if (vid && "IntersectionObserver" in W && !RM.matches && !conn.saveData && !/(^|-)2g$/.test(conn.effectiveType || "")) {
    var vOn = false, vSet = false, vStop = false, vmq = matchMedia("(max-width: 700px)");
    var vType = function (u) { return /-d2-av1(-[0-9a-f]{8})?\.webm(\?|$)/.test(u) ? 'video/webm; codecs="av01.0.08M.08"' : /-av1(-[0-9a-f]{8})?\.webm(\?|$)/.test(u) ? 'video/webm; codecs="av01.0.05M.08"' : /\.webm(\?|$)/.test(u) ? 'video/webm; codecs="vp9"' : "video/mp4"; };
    var vPlay = function () {
      if (!vOn || vStop || D.hidden) { vid.pause(); return; }
      if (!vSet) {
        vSet = true;
        var s = vid.dataset, m = vmq.matches;
        [m ? s.mw : s.dw, (m && s.m) || s.d].filter(Boolean).forEach(function (u) { var x = D.createElement("source"); x.src = u; x.type = vType(u); vid.appendChild(x); });
        vid.load();
      }
      var p = vid.play(); if (p && p.catch) p.catch(function () {});
    };
    on(vid, "playing", function () { vid.classList.add("is-on"); if (pp) pp.hidden = false; });
    on(pp, "click", function () { vStop = !vStop; pp.setAttribute("aria-pressed", String(vStop)); vPlay(); });
    on(D, "visibilitychange", vPlay);
    var arm = function () { new IntersectionObserver(function (es) { vOn = es[0].isIntersecting && es[0].intersectionRatio >= .5; vPlay(); }, { threshold: [0, .5] }).observe(vid.parentNode); };
    if (D.readyState === "complete") arm(); else on(W, "load", arm);
  }
})();
