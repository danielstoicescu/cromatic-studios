/* r628 · Winter mode, idea 1: the shop windows. On the home page, in winter only, every project of the streets is a
   shop window in the evening. A string of lights hangs over it (one of the ropes of mods.js, same physics, same tap and
   mouse); when the window comes up the screen its bulbs come on from left to right and the light uncovers the picture
   with them, at its full colours. Rules:
     · before it lights the picture is dimmed, never hidden: the project reads at a glance;
     · a window lights once and stays lit; whatever the visitor has gone past is lit too, so no dark trail is left;
     · the faster the scroll the shorter the sweep; above 2,500 px/s, on a jump, on keyboard focus: at once;
     · nothing takes a click: the string is on the lights' canvas, the shade is inside the picture, the card is the link;
     · reduced motion: every window is simply lit.
   Only a transform moves (the shade slides off), and only class names change: off winter nothing is left behind. */
(function () {
  "use strict";
  var D = document, H = D.documentElement, W = window;
  if (!H.classList.contains("mods-ok")) return;
  var all = [], todo = 0, raf = 0, ly = 0, lt = 0, first = true;
  function light(c, ms) {
    if (c.lit) return;
    c.lit = true; todo--;
    c.el.style.setProperty("--vk", ms + "ms"); c.el.classList.add("mk-on");
    if (c.R) { if (ms) c.R.step = ms / 1300 / Math.max(1, c.R.b.length); else { c.R.step = 0; c.R.on = 0; } }
    setTimeout(function () { drop(c); }, ms + 80);
  }
  function drop(c) { if (c.sh && c.lit && c.sh.parentNode) c.sh.parentNode.removeChild(c.sh); if (c.lit) c.sh = null; }
  /* which windows light now: those whose top has come 16% up the screen, and all the ones above. r638: in a fast scroll also the
     ones that will be there in a quarter of a second, so on a busy machine, where frames come late, none is met in the dark; and
     a pause before a jump does not count as a slow scroll */
  function check(now) {
    raf = 0; if (!todo) return;
    var y = W.scrollY, vh = W.innerHeight, t = performance.now(), v = Math.abs(y - ly) / Math.max(16, Math.min(120, t - lt)) * 1000, ln = v > 2500 ? Math.min(vh * 1.5, v * 0.25) : 0;
    ly = y; lt = t;
    all.forEach(function (c) {
      if (c.lit || c.t > y + vh * 0.84 + ln) return;
      light(c, now === true || v > 2500 || c.t + c.h * 0.5 < y ? 0 : Math.round(Math.max(300, 950 - v * 0.4)));
    });
  }
  W.addEventListener("scroll", function () { if (todo && !raf) raf = requestAnimationFrame(check); }, { passive: true });
  D.addEventListener("focusin", function (e) { if (todo) all.forEach(function (c) { if (c.el === e.target) light(c, 0); }); });
  (W.__czWinter = W.__czWinter || []).push({
    /* measured with the other strings of the page: after a load, a resize, a font, a change of world */
    hang: function (a) {
      var sy = W.scrollY, sx = W.scrollX, old = all;
      all = [].map.call(D.querySelectorAll("main .dom-street .bento .bcard.has-media"), function (el) {
        var r = el.getBoundingClientRect(), c = old.filter(function (o) { return o.el === el; })[0] || { el: el, lit: false, sh: null };
        c.t = r.top + sy; c.l = r.left + sx; c.w = r.width; c.h = r.height; c.R = null; return c;
      }).filter(function (c) { return c.w > 110 && c.h > 80; });
      all.forEach(function (c, q) {
        var m = c.el.querySelector(".bc-media"), n = c.w > 620 ? 3 : c.w > 250 ? 2 : 1, pins = [], sags = [], i;
        if (a.red) c.lit = true;
        if (!c.lit && !c.sh && m) { c.sh = D.createElement("i"); c.sh.className = "mk-shade"; c.sh.setAttribute("aria-hidden", "true"); m.appendChild(c.sh); }
        c.el.classList.add("mk-win"); if (c.lit) { c.el.classList.add("mk-on"); drop(c); }
        for (i = 0; i <= n; i++) pins.push([c.l + (i === 0 ? 1 : i === n ? c.w - 1 : c.w * (i / n + (q % 2 ? -0.035 : 0.035) * (n - 1))), c.t - 5 + (i % n ? 3 : 0)]);
        for (i = 0; i < n; i++) sags.push(Math.min(a.ph ? 21 : 30, (pins[i + 1][0] - pins[i][0]) * 0.13));
        c.R = a.rope(pins, sags, { sp: 22, bs: a.ph ? 21 : 27, r: a.ph ? 3.1 : 3.8, seed: q + 11, win: function () { return c.lit; }, step: 0.03 });
        if (c.lit && !a.red) { c.R.on = 0; c.R.step = 0; }
      });
      todo = all.filter(function (c) { return !c.lit; }).length;
      /* the first time: what is already on screen (back from a project, a world picked down the page) is lit at once */
      ly = W.scrollY; lt = performance.now(); check(first); first = false;
    },
    off: function () {
      if (!all.length) return;
      all.forEach(function (c) { if (c.sh && c.sh.parentNode) c.sh.parentNode.removeChild(c.sh); c.el.classList.remove("mk-win", "mk-on"); c.el.style.removeProperty("--vk"); });
      all = []; todo = 0; first = true;
    }
  });
})();
