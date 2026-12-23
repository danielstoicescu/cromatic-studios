/* r629 · Winter mode, idea 2: the form of the home page is a letter to Strada Olari 9. The form itself is the one in
   build/boarding.mjs, untouched: same fields, names, checks, request, consent and counting. Here it only gets a sheet of
   paper (winter-letter.css, class mk-letter), a header with a stamp, and what happens after the server has answered:
     · yes: the sheet folds into an envelope, the stamp goes on it, the postmark strikes, and the reindeer of the footer
       carries it off (no reindeer on screen: the envelope leaves by itself). The confirmation is there from the start,
       for the eye and for a screen reader; the show is laid over it and nothing waits for it;
     · no (an error, no network): the sheet stays filled in, the button works again, and next to it there is a way to send
       the same words by email. The answer "too many" (429) keeps the form's own message.
   The stamp is the one won at the tree if it was lit in this visit, else the plain one of the house.
   Reduced motion: no flight. Off winter everything is taken back. If any of this fails the form works as always. */
(function () {
  "use strict";
  var D = document, H = D.documentElement, W = window;
  if (!H.classList.contains("mods-ok") || !W.fetch || !W.Response) return;
  var ro = /^ro/i.test(H.lang || ""), form = null, head = null, slot = null, api = null, fly = null, undo = [], bye = 0;
  var X = ro ? {
    doc: "Scrisoare către Cromatic Studios", h: "Scrisoare către Cromatic Studios", s: "Bifezi, semnezi, o trimiți.", go: "Trimite scrisoarea",
    printing: "O punem în plic…", hello: "Scrisoarea ta a plecat,", sent: "O citim la prima cafea și îți răspundem într-o zi lucrătoare. Ai o copie în inbox.",
    fail: "Scrisoarea n-a plecat. Tot ce ai scris e încă aici: mai încearcă o dată sau", mail: "trimite-o pe email", from: "De la", city: "București"
  } : {
    doc: "Letter to Cromatic Studios", h: "Letter to Cromatic Studios", s: "Tick, sign, send.", go: "Send the letter",
    printing: "Putting it in the envelope…", hello: "Your letter is on its way,", sent: "We read it over the first coffee and answer within one working day. A copy is in your inbox.",
    fail: "The letter didn’t leave. Everything you wrote is still here: try again, or", mail: "send it by email", from: "From", city: "Bucharest"
  };
  function red() { return W.matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function el(tag, cls, txt) { var e = D.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function T() { return W.__CZP_T && form ? W.__CZP_T[form.getAttribute("data-lang") || "en"] : null; }

  /* ── the sheet ── */
  /* the face of a stamp: the page's own stamps, copied (their words follow the date there, so they do here too) */
  function face() {
    var won = H.classList.contains("mk-heart") ? D.querySelector(".mk-stamp.mk-st-gift > .mk-st-in") : null, src = won || D.querySelector(".mk-stamp.mk-st-olari > .mk-st-in"), c, im;
    if (!src) return null;
    c = src.cloneNode(true); c.style.transform = ""; im = c.querySelector("img"); if (im) im.loading = "eager";
    c._k = (won ? "won" : "plain") + src.textContent; return c;
  }
  function stick() {
    if (!slot) return; var f = face(); if (!f || (slot.firstChild && slot.firstChild._k === f._k)) return;
    slot.textContent = ""; slot.appendChild(f);
  }
  /* the words: put on top of the mod's own (mods.js copy()), and taken back only if they are still ours */
  function swap(get, set, v) { var old = get(); if (old === v) return; set(v); undo.push(function () { if (get() === v) set(old); }); }
  function words() {
    if (undo.length || form.classList.contains("done")) return; var t = T(), b = form.querySelector(".czp-go > span");
    if (!t || !b) return;
    swap(function () { return b.textContent; }, function (v) { b.textContent = v; }, X.go);
    swap(function () { return form.getAttribute("aria-label"); }, function (v) { form.setAttribute("aria-label", v); }, X.doc);
    ["printing", "hello", "sent"].forEach(function (k) { swap(function () { return t[k]; }, function (v) { t[k] = v; }, X[k]); });
  }
  function dress() {
    var f = D.querySelector("#contact form.czp"); if (!f || !f.querySelector(".czp-go")) return;
    form = f; if (f.classList.contains("mk-letter")) return;
    f.classList.add("mk-letter");
    if (!head) { head = el("div", "mk-lt-h"); head.appendChild(el("b", "", X.h)); head.appendChild(el("span", "", X.s)); slot = el("div", "mk-lt-st"); slot.setAttribute("aria-hidden", "true"); head.appendChild(slot); }
    f.insertBefore(head, f.firstChild);
    /* the sheet can be sent (the button is lit): the reindeer walks in, so it is there when it is needed */
    if (!f._mkL) { f._mkL = new MutationObserver(function () { if (api && f.classList.contains("mk-letter") && f.classList.contains("mk-ready") && !f.classList.contains("done")) api.call(); }); f._mkL.observe(f, { attributes: true, attributeFilter: ["class"] }); }
  }
  function undress() {
    if (fly) fly.end(true);
    undo.splice(0).forEach(function (u) { u(); });
    if (head && head.parentNode) head.parentNode.removeChild(head);
    if (form) { form.classList.remove("mk-letter", "mk-fly"); form.style.minHeight = ""; form.style.removeProperty("--lt-top"); }
    if (api && api.deer()) api.deer().keep = false;
  }
  /* while someone writes, the reindeer waits: a finger on the button is not a finger on the reindeer */
  function wait(v) { var d = api && api.deer(); clearTimeout(bye); if (!d) return; if (v) d.keep = true; else bye = setTimeout(function () { if (!fly && api.deer()) api.deer().keep = false; }, 900); }
  function inForm(e) { return form && form.classList.contains("mk-letter") && form.contains(e.target); }
  D.addEventListener("pointerdown", function (e) { if (inForm(e)) { wait(true); wait(false); } }, true);
  D.addEventListener("pointermove", function (e) { if (inForm(e)) { wait(true); wait(false); } }, { capture: true, passive: true });

  /* the message grows when it is entered, after the browser has already brought it into view: on a phone its end would be
     under the keyboard. Looked at once it has grown, and once more when the keyboard is up */
  function inView(t) {
    if (D.activeElement !== t) return; var v = W.visualViewport, b = t.getBoundingClientRect().bottom + 16 - (v ? v.offsetTop + v.height : W.innerHeight);
    if (b > 0) W.scrollBy({ top: b, behavior: "instant" });
  }
  D.addEventListener("focusin", function (e) { if (!inForm(e) || e.target.name !== "msg" || !W.matchMedia("(pointer: coarse)").matches) return; W.requestAnimationFrame(function () { inView(e.target); }); setTimeout(inView, 420, e.target); });

  /* ── the answer ── */
  function mailto(b) {
    var t = (b.msg || "") + "\n\n" + b.name + " · " + b.email + (b.phone ? " · " + b.phone : "") + "\nDreaming about: " + ((b.dreams || []).join(", ") || "-") + "\nBusiness: " + (b.biz || "-") + " · When: " + (b.when || "-");
    return "mailto:hi@cromaticstudios.com?subject=" + encodeURIComponent("Boarding pass " + b.ref + " · " + b.name) + "&body=" + encodeURIComponent(t);
  }
  /* the form's script knows three answers: yes, "too many" (the sheet stays) and anything else (the sheet is replaced and
     the mail app opens). In the letter the third becomes the second, with its own words */
  function failed(b) {
    var t = T(), old = t.busy; t.busy = X.fail;
    setTimeout(function () {
      if (t.busy === X.fail) t.busy = old;
      var s = form.querySelector(".czp-status"), a; if (!s || s.textContent !== X.fail) return;
      a = el("a", "", X.mail); a.href = mailto(b); s.appendChild(D.createTextNode(" ")); s.appendChild(a); s.appendChild(D.createTextNode("."));
    }, 0);
    return new Response(null, { status: 429 });
  }
  var f0 = W.fetch;
  W.fetch = function (u, o) {
    var p = f0.apply(this, arguments), b;
    if (!form || !form.classList.contains("mk-letter") || String(u).indexOf("/api/boarding") < 0 || !o || o.method !== "POST") return p;
    try { b = JSON.parse(o.body); } catch (e) { return p; }
    return p.then(function (r) {
      if (!form.classList.contains("mk-letter") || r.status === 429) return r;
      if (!r.ok) return failed(b);
      /* r652: counted with consent only (build/consent.mjs), and not when the server says it is one of our own tests */
      r.clone().json().then(function (j) { if (!(j && j.internal) && W.czEvent) W.czEvent("letter_sent", { by_name_link: b.name_link ? "yes" : "no" }); }).catch(function () {});
      try { depart(b); } catch (e) { if (fly) fly.end(true); if (W.console) console.warn("[winter] letter", e); }
      return r;
    }, function (e) { if (!form.classList.contains("mk-letter")) throw e; return failed(b); });
  };

  /* ── the way to Olari 9 ── */
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function io(u) { return u * u * (3 - 2 * u); }
  function out(u) { return 1 - Math.pow(1 - u, 3); }
  /* called with the answer in hand, before the form's script replaces the sheet with the confirmation */
  function depart(b) {
    var r = form.getBoundingClientRect(), sy = W.scrollY, vh = W.innerHeight, H0 = r.height, d = api && (api.call(), api.deer()), still = red(), ph = H.clientWidth < 900;
    var on = d && (d.st === "idle" || d.st === "in"), more = on && !still ? clamp(d.y + 46 - (sy + vh), 0, vh * 0.42) : 0;
    /* where the confirmation is read: a fifth down the screen (after the page has moved to show the reindeer), inside the form's own place */
    var pad = Math.round(clamp(vh * (ph ? 0.16 : 0.2) + more - r.top, 0, Math.max(0, H0 - 200)));
    var paper = null, env = null, raf = 0, S = null, moved = false, acts = [], stop = function () { moved = true; };
    if (!still) {
      paper = el("div", "czp mk-letter mk-paper"); paper.setAttribute("aria-hidden", "true"); paper.inert = true;
      [].forEach.call(form.children, function (c) { if (c.tagName !== "CANVAS") paper.appendChild(c.cloneNode(true)); });
      [].forEach.call(paper.querySelectorAll("[id],[name],[for]"), function (e) { e.removeAttribute("id"); e.removeAttribute("name"); e.removeAttribute("for"); e.classList.remove("mk-e"); });
      paper.style.left = r.left + W.scrollX + "px"; paper.style.top = r.top + sy + "px"; paper.style.width = r.width + "px"; paper.style.height = H0 + "px";
      D.body.appendChild(paper);
    }
    form.style.minHeight = H0 + "px"; form.style.setProperty("--lt-top", pad + "px"); form.classList.add("mk-fly");
    H.style.overflowAnchor = "none"; if (d) d.keep = true;
    fly = { end: function (cut) {
      cancelAnimationFrame(raf); [paper, env].forEach(function (e) { if (e && e.parentNode) e.parentNode.removeChild(e); });
      ["wheel", "touchstart", "keydown"].forEach(function (k) { W.removeEventListener(k, stop); });
      fly = null; if (d) d.keep = false; settle(cut);
    } };
    setTimeout(function () {
      if (!fly) return; if (!form.classList.contains("done")) { fly.end(true); return; }
      if (still) { fly.end(false); return; }
      try { show(); } catch (e) { fly.end(true); if (W.console) console.warn("[winter] letter", e); }
    }, 0);
    function show() {
      var Ew = Math.min(300, r.width * 0.8), Eh = Math.round(Ew * 0.62), cx = r.left + W.scrollX + r.width / 2, y0 = r.top + sy, sc = (Ew - 30) / r.width, Sh = Eh * 0.86, ct = Math.max(0, H0 - Sh / sc);
      var ok = form.querySelector(".czp-ok").getBoundingClientRect(), okb = ok.bottom + W.scrollY, dt = d && on ? d.y - 128 * d.sc : 1e9, view = sy + more, cy = clamp(Math.min(view + vh * 0.6, dt - Eh / 2 - 10), okb + Eh / 2 + 26, 1e9);
      var st, pm, q0 = slot && slot.getBoundingClientRect(), svis = q0 && q0.top > 0 && q0.bottom < vh && slot.firstChild, sx0 = 60, sy0 = -170, sk0 = 1.7, f = face(), id = "mkltpm", dd = new Date(), p2 = function (v) { return (v < 10 ? "0" : "") + v; };
      env = el("div", "mk-env"); env.setAttribute("aria-hidden", "true"); env.style.width = Ew + "px"; env.style.height = Eh + "px";
      var inn = el("div", "mk-env-in"), fr = el("span", "mk-env-f", X.from + " "), to = el("span", "mk-env-t"); fr.appendChild(el("b", "", String(b.first || b.name || "").slice(0, 24)));
      ["Cromatic Studios", "Strada Olari 9", X.city].forEach(function (t, q) { to.appendChild(el(q ? "span" : "b", "", t)); });
      st = el("div", "mk-env-s mk-st-sm"); if (f) st.appendChild(f); pm = el("div", "mk-env-p");
      pm.innerHTML = "<svg viewBox=\"0 0 100 100\"><defs><path id=\"" + id + "\" d=\"M50 50m-35 0a35 35 0 1 1 70 0a35 35 0 1 1-70 0\"/></defs><g fill=\"none\" stroke=\"#F65342\"><circle cx=\"50\" cy=\"50\" r=\"46\" stroke-width=\"3\"/><circle cx=\"50\" cy=\"50\" r=\"25\" stroke-width=\"2\"/></g><text font-size=\"12.5\" fill=\"#F65342\" letter-spacing=\".5\"><textPath href=\"#" + id + "\" startOffset=\"2%\"></textPath></text><text x=\"50\" y=\"55\" text-anchor=\"middle\" font-size=\"15\" fill=\"#F65342\"></text></svg>";
      pm.querySelector("textPath").textContent = X.city + " · Strada Olari 9 ·"; pm.firstChild.lastChild.textContent = p2(dd.getDate()) + "." + p2(dd.getMonth() + 1) + "." + String(dd.getFullYear()).slice(2);
      inn.appendChild(fr); inn.appendChild(to); env.appendChild(inn); env.appendChild(st); env.appendChild(pm); D.body.appendChild(env);
      /* the stamp comes from its place in the letter if that is on screen */
      if (svis) { sk0 = q0.width / 60; sx0 = q0.left + q0.width / 2 - (cx - W.scrollX + Ew / 2 - 14 - 30); sy0 = q0.top + q0.height / 2 - (cy - sy - Eh / 2 + 14 + 39); }
      function at(x, y, s, a) { env.style.transform = "translate(" + (x - Ew / 2).toFixed(1) + "px," + (y - Eh / 2).toFixed(1) + "px) scale(" + s.toFixed(4) + ") rotate(" + a.toFixed(2) + "deg)"; }
      st.style.opacity = pm.style.opacity = "0"; env.style.opacity = "0";
      /* the page moves a little, only if the reindeer stands under the edge, and only until the visitor moves it */
      var from = W.scrollY, want = sy + more;
      ["wheel", "touchstart", "keydown"].forEach(function (k) { W.addEventListener(k, stop, { passive: true }); });
      acts.push([0.05, 0.9, function (u) { if (!moved && Math.abs(want - from) > 2) W.scrollTo({ top: from + (want - from) * io(u), behavior: "instant" }); }]);
      /* the sheet folds up to its last third and gets smaller, above the envelope's mouth; then it goes in */
      var mx = cx - r.width * sc / 2, my = cy - Eh / 2 - Sh * 0.66;
      var sheet = function (x, y, s, top, bot) { paper.style.transform = "translate(" + (x - r.left - W.scrollX).toFixed(1) + "px," + (y - y0).toFixed(1) + "px) scale(" + s.toFixed(4) + ")"; paper.style.clipPath = "inset(" + top.toFixed(1) + "px 0 " + bot.toFixed(1) + "px 0)"; };
      acts.push([0, 0.55, function (u) { var e = io(u), s = 1 + (sc - 1) * e, c = ct * out(u); sheet(r.left + W.scrollX + (mx - r.left - W.scrollX) * e, (y0 + c - c * s) * (1 - e) + (my - c * s) * e, s, c, 0); }]);
      acts.push([0.38, 0.3, function (u) { env.style.opacity = Math.min(1, u * 2.5); at(cx, cy + 46 * (1 - out(u)), 1, 0); }]);
      acts.push([0.68, 0.32, function (u) { var y = my + Sh * 0.8 * io(u); sheet(mx, y - ct * sc, sc, ct, Math.max(0, (y + Sh - (cy + Eh / 2 - 8)) / sc)); if (u === 1) { paper.style.display = "none"; } }]);
      /* the stamp: thrown on, it sways as paper does and sticks; then the postmark, and the envelope gives under it */
      acts.push([0.92, 0.5, function (u) { var e = out(u), w = Math.sin(u * 9) * (1 - e); st.style.opacity = Math.min(1, u * 6); st.style.transform = "translate(" + (sx0 * (1 - e) + 12 * w).toFixed(1) + "px," + (sy0 * (1 - e)).toFixed(1) + "px) rotate(" + (4 * e + 14 * w).toFixed(2) + "deg) scale(" + (1 + (sk0 - 1) * (1 - e)).toFixed(3) + ")"; }]);
      acts.push([1.5, 0.3, function (u) { var t = u * 0.3, k = 1 + 0.5 * Math.exp(-14 * t) * Math.cos(24 * t); pm.style.opacity = Math.min(0.94, t / 0.07); pm.style.transform = "rotate(-14deg) scale(" + k.toFixed(3) + ")"; at(cx, cy + 5 * Math.sin(Math.PI * u), 1 - 0.03 * Math.sin(Math.PI * u), 0); }]);
      var ride = function () { return d && api && api.deer() === d && (d.st === "idle" || d.st === "in") && d.y > W.scrollY + 60 && d.y < W.scrollY + W.innerHeight + 40 && d.x < H.clientWidth + 20; }, yes = null, sE, lx = 0, off = 0;
      var back = function () { var g = d.st === "flee" ? 1 : 0, bob = -5 * Math.sin(6.2832 * d.ph + 0.6) * g; return [d.x - 2 * d.sc, d.y - (62 - bob) * d.sc - Eh * sE / 2 - (d.rear || 0) * 9 * d.sc, (d.rear || 0) * 20 + g * 5 * Math.cos(6.2832 * d.ph)]; };
      acts.push([2, 0.55, function (u) {
        if (yes === null) { yes = ride(); sE = 58 * Math.max(0.8, d ? d.sc : 1) / Ew; }
        var e = io(u), p; if (yes && api.deer()) { p = back(); at(cx + (p[0] - cx) * e, cy + (p[1] - cy) * e - 64 * Math.sin(Math.PI * u), 1 + (sE - 1) * e, -9 * Math.sin(u * 6) * (1 - u)); }
        else { at(cx - 26 * e, cy - 30 * e, 1 - 0.4 * e, -8 * e); }
        if (u === 1 && yes) yes = api.run();
      }]);
      /* on its back, to the edge of the page; or alone, on the wind */
      acts.push([2.55, 6, function (u) {
        var t = u * 6, p;
        if (yes) { p = back(); lx = p[0]; at(p[0], p[1], sE, p[2]); if (d.st === "gone" || d.st === "out" || lx < -40) return true; if (d.st === "idle") { off += 1; if (off > 30) return true; } return; }
        at(cx - 26 - 240 * t - 520 * t * t, cy - 30 - 60 * t - 26 * Math.sin(t * 7), 0.6 - 0.12 * Math.min(1, t), -8 + 9 * Math.sin(t * 7 + 1)); return cx - 240 * t - 520 * t * t < -Ew;
      }]);
      raf = requestAnimationFrame(step);
    }
    function step(now) {
      if (!fly) return; if (S === null) S = now; var t = (now - S) / 1000, left = 0;
      try { acts.forEach(function (a) { if (a.x) return; if (t < a[0]) { left++; return; } var u = Math.min(1, (t - a[0]) / a[1]); if (a[2](u) === true || u === 1) a.x = 1; else left++; }); } catch (e) { left = 0; if (W.console) console.warn("[winter] letter", e); }
      if (left) raf = requestAnimationFrame(step); else fly.end(false);
    }
  }
  /* the letter has gone: the form's empty place closes, without moving the line being read */
  function settle(cut) {
    var ok = form && form.querySelector(".czp-ok"), a, h, t0, h1;
    if (!form) return;
    if (!ok) { form.classList.remove("mk-fly"); form.style.minHeight = ""; form.style.removeProperty("--lt-top"); H.style.overflowAnchor = ""; return; }
    W.__czStill = performance.now() + 900; /* mods.js: the sky does not fly for this */ a = ok.getBoundingClientRect().top; h = form.offsetHeight; form.style.setProperty("--lt-top", "0px"); a -= ok.getBoundingClientRect().top;
    form.style.minHeight = Math.max(0, h - a) + "px"; if (a) W.scrollBy({ top: -a, behavior: "instant" });
    var fin = function () { form.classList.remove("mk-fly"); form.style.minHeight = ""; form.style.removeProperty("--lt-top"); H.style.overflowAnchor = ""; };
    if (cut || red()) { fin(); return; }
    h = form.offsetHeight; form.style.minHeight = "0px"; h1 = form.offsetHeight; form.style.minHeight = h + "px"; t0 = performance.now();
    (function g(now) { var u = clamp((now - t0) / 550, 0, 1); if (!form.classList.contains("mk-letter")) { fin(); return; } form.style.minHeight = h + (h1 - h) * io(u) + "px"; if (u < 1) requestAnimationFrame(g); else fin(); })(t0);
  }

  new MutationObserver(function () { if (head && head.parentNode) setTimeout(stick, 60); }).observe(H, { attributes: true, attributeFilter: ["class"] });
  (W.__czWinter = W.__czWinter || []).push({
    on: function () { dress(); if (form) words(); },
    hang: function (a) { api = a; if (!form) dress(); if (form) { words(); stick(); } },
    off: undress
  });
})();
