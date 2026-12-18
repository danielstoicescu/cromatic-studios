// r561d: what only some street pages use, beside lpx.js (the build inlines this file after it on the pages that use
// it, see lpx-more.css). No library, and the page is whole without it: the first card shows its still, every card of
// the work grid is in the page. Nothing here moves with reduced motion, and nothing waits for an animation.
(function () {
  "use strict";
  var W = window, D = document, main = D.querySelector("main.lpx");
  if (!main) return;
  var $ = function (s, r) { return (r || D).querySelector(s); };
  var on = function (el, t, f, o) { if (el) el.addEventListener(t, f, o); };
  var mq = function (m, f) { if (m.addEventListener) m.addEventListener("change", f); else if (m.addListener) m.addListener(f); };
  var RM = matchMedia("(prefers-reduced-motion: reduce)"), PHONE = matchMedia("(max-width: 759px)"), MID = matchMedia("(min-width: 760px) and (max-width: 1099px)"), conn = navigator.connection || {};

  // ---- the work grid on a phone: its first cards, then the rest at one tap (first here, so nothing below can keep
  // the button from working). The cards were in the page all along (lpx-more.css folds them); the button goes once it
  // has done its job and the first new card takes the focus
  var wk = $(".lpx-work", main), wb = wk && $(".lpx-work-b", wk);
  on(wb, "click", function () {
    wk.classList.add("is-all"); wb.parentNode.hidden = true;
    var f = $(".bcard[data-fold]", wk); if (f) f.focus({ preventScroll: true });
    try { if (W.czEvent) W.czEvent("lp_toy", { toy: "work-more", lp: main.getAttribute("data-lp") || "", lp_variant: "ab", lp_lang: D.documentElement.lang === "ro" ? "ro" : "en" }); } catch (e) {}
  });

  // ---- the film on the first card of the stack (Two Minutes' logo), by the rules of the street's band in lpx.js: its
  // sources only after the page has loaded and while the card is half in view, never with reduced motion, Save-Data
  // or 2g; it stops off screen, in a hidden tab and, on a phone, while its card is not the top of the pile; one pause
  // button, there once the film runs. Until then the card shows its still, and it keeps it in a small fan (760 to
  // 1099 px), where the card has no room for a film and a button
  var cv = $(".lpx-cv", main), cpp = $(".lpx-cpp", main), cc = cv && cv.closest(".lpx-card");
  if (cv && cc && "IntersectionObserver" in W && !RM.matches && !conn.saveData && !/(^|-)2g$/.test(conn.effectiveType || "")) {
    var cOn = false, cSet = false, cStop = false, cRan = false;
    var cPlay = function () {
      if (MID.matches) { cv.pause(); cv.classList.remove("is-on"); if (cpp) cpp.hidden = true; return; }
      if (cRan) { cv.classList.add("is-on"); if (cpp) cpp.hidden = false; } // back from a small fan: the film and its button return
      if (!cOn || cStop || D.hidden || (PHONE.matches && cc.getAttribute("data-p") !== "0")) { cv.pause(); return; }
      if (!cSet) {
        cSet = true;
        [[cv.getAttribute("data-av1"), 'video/mp4; codecs="av01.0.05M.10"'], [cv.getAttribute("data-mp4"), 'video/mp4; codecs="avc1.64002A"']].forEach(function (u) {
          if (!u[0]) return;
          var x = D.createElement("source"); x.src = u[0]; x.type = u[1]; cv.appendChild(x);
        });
        cv.load();
      }
      var p = cv.play(); if (p && p.catch) p.catch(function () {});
    };
    on(cv, "playing", function () { cRan = true; cv.classList.add("is-on"); if (cpp) cpp.hidden = false; });
    on(cpp, "click", function () { cStop = !cStop; cpp.setAttribute("aria-pressed", String(cStop)); cPlay(); });
    on(D, "visibilitychange", cPlay);
    mq(PHONE, cPlay); mq(MID, cPlay);
    if ("MutationObserver" in W) new MutationObserver(cPlay).observe(cc, { attributes: true, attributeFilter: ["data-p"] });
    var cArm = function () { new IntersectionObserver(function (es) { cOn = es[0].isIntersecting && es[0].intersectionRatio >= .5; cPlay(); }, { threshold: [0, .5] }).observe(cc); };
    if (D.readyState === "complete") cArm(); else on(W, "load", cArm);
  }
})();
