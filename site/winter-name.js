/* r630 · Winter mode, idea 3: a tree left lit for someone. Once the tree is lit (by the visitor, in this visit) a quiet
   button on the snow asks for a first name and makes a link: /ro/?mod=skywinter#pentru=Ana (/?mod=skywinter#for=Ana in
   English). Whoever opens it finds the tree lit and their name where the headline has "the brand experiences".
   Privacy: the name travels only in the fragment, the part of an address a browser never sends to a server. The head of the
   page (render.mjs) takes it out of the address before anything else runs, so analytics never sees it either; it stays in
   this tab (sessionStorage) so a reload, a project and back, or the other language keep it.
   A link is untrusted: Latin letters, one space or hyphen between them, 14 at most, a list of words that are not names, and
   it is only ever written as text. Anything else and the page is simply the page.
   No <dialog> in the browser: no button. Reduced motion: the same, without the fade. */
(function () {
  "use strict";
  var D = document, H = D.documentElement, W = window;
  if (!H.classList.contains("mods-ok")) return;
  var ro = /^ro/i.test(H.lang || ""), KEY = "cz-for", MAX = 14, was = null, btn = null, dlg = null, note = null, tm = 0, lit0 = false, mem = "";
  var X = ro ? {
    from: "Un prieten ți-a lăsat bradul aprins.", who: "Numele l-a scris prietenul, nu studioul.", ask: "Lasă-l aprins pentru cineva", too: "Lasă-l și tu aprins pentru cineva",
    h: "Pentru cine lași bradul aprins?", label: "Prenumele", see: "Așa îi deschide pagina:", line: "Suntem aici pentru", ph: "Ana",
    share: "Trimite linkul", copy: "Copiază linkul", done: "Link copiat. Acum trimite-l cui trebuie.", hand: "Copiază-l de aici:", priv: "Numele stă doar în link. Nu ajunge la noi.", close: "Închide",
    e0: "Scrie un prenume.", e1: "Doar litere, un spațiu sau o cratimă.", e2: "Cel mult 14 litere.", e3: "Cu numele ăsta nu merge. Încearcă altul.", text: "I left the tree lit for you." /* r655: what leaves the page is English, like its card */
  } : {
    from: "A friend left the tree lit for you.", who: "Your name was written by them, not by the studio.", ask: "Leave it lit for someone", too: "Leave it lit for someone too",
    h: "Who are you leaving the tree lit for?", label: "First name", see: "This is how the page opens for them:", line: "We’re here for", ph: "Ana",
    share: "Send the link", copy: "Copy the link", done: "Link copied. Now send it to them.", hand: "Copy it from here:", priv: "The name stays in the link. It never reaches us.", close: "Close",
    e0: "Write a first name.", e1: "Only letters, a space or a hyphen.", e2: "14 letters at most.", e3: "That one doesn’t work. Try another name.", text: "I left the tree lit for you."
  };
  function el(tag, cls, txt) { var e = D.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {} return null; }

  /* ── is it a name ── */
  /* the words that are not names, as hashes (FNV-1a), so none of them is written here: SUB anywhere in it, ALL as a whole word */
  var SUB = " 1ry26ve j0hxz7 ykn8e7 19mj789 1ogqgnx 15fvo3p 14fkbtf 1fhzz46 1ob5fz3 1akm78h 14oshhs fee1dy oa70vd 1o3wg8m 157bpup 16dnyit yvi33c 1snrtdf 8tzc1s dn85c5 1dx1jgv 1ct34oz 1g4yd0n 17ztowd 1qgiefl ilbyot jcpve1 rt4tde 91c8js 10kqywf 92ingu v7vpmr ipr8bf 1poljm 1afm2y0 10abylo kuf5rz sriyfs zu4uem 18pq7ke 18xz4u6 1n1qsp5 61ynfk ", ALL = " 1c8m2wt 1c9yn3z 1aphvlf 1liyc50 o3bj36 u74m7v pqb3iw 1rnutik ngd4e0 14h9oi0 1m24kth zk9ty6 1yawuzt 19o6l49 1npkzk5 gngj42 1esczzy vy81mf 19v7bqx 1tuoqs8 1bq7o9k 1mb5nmv 1aa0xqj 1g4wmwe z4446r 1q5twaw 1fcbu2d 1m768du vm7u20 1ddoja5 6ichpm yy78ri 11sx6ip 5kl94a 1p1uv49 1wfnhou 1x6y0cl 10yzs8e 1v7p2w2 1uixnp3 u1wi4w ysn4c2 qgxj9a 1roh10m 1gzjdas gj5v26 1uj6x71 sxd1u7 1o1es41 1egnzfr 1ghghfx 1iodgnt gifeyj tg06pa 9y1fov 19dmk05 ukn0k z0c43p xwdpbt u8no4c kyi3vl l29cmp 1okesgd 1nggdoh 1y0is6t v4nemc ybtvwg 15ei5s8 16igkk4 14uiyea 1sivzcv 1wypmgf 1cilols 1tie12a 1ig06im 1y2o18b i287g 1w4rrqi 13hykkf ly18r1 im60fd elxmhd vwysgf d4is0c 8ico0s lej6io 2ueceh 1gzs6b1 y214pr 1eqiusa 196qswu rod0o9 1cim18i 89jlbz 9xh7ht dgj2n1 ccknv5 9komxf 1yhjq87 1kakzul ag8vnj 16kbepl g5tpip 1klf8tg 1pph5nk ue5o5k ftoa6g f9p2si 1ibjgwo r9p4wz 1czdsdd ly0h5g 1k6umby eweeao la67ji 1qxjizx 16aseas 1x6isv7 kwxwce hzccdx 20hrli 11t585 1ugsu6b 1gdj1mu 1d01r6k 1he70xz 1buez2j 1ateww9 1wu8xk wofcpd 801yu8 13navf3 sftu72 1md4g7 w6ijrc 1p2zsfx tu3al0 eegyoj ouby9s 1d2xigb 1nhzbne 1g2itn yuoq1f 1xs52la yawmle mvz8ui ";
  function fnv(s) { var x = 2166136261, i; for (i = 0; i < s.length; i++) x = Math.imul(x ^ s.charCodeAt(i), 16777619) >>> 0; return " " + x.toString(36) + " "; }
  function bad(n) {
    var f = n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/ß/g, "ss").replace(/ø/g, "o").replace(/đ/g, "d").replace(/ł/g, "l"), t = [f, f.replace(/(.)\1+/g, "$1")], i, j, w, q, all;
    for (q = 0; q < 2; q++) {
      w = t[q].split(/[ -]/); all = w.join(""); w.push(all);
      for (i = 0; i < w.length; i++) if (ALL.indexOf(fnv(w[i])) >= 0) return true;
      for (i = 0; i < all.length; i++) for (j = i + 4; j <= Math.min(all.length, i + 11); j++) if (SUB.indexOf(fnv(all.slice(i, j))) >= 0) return true;
    }
    return false;
  }
  /* [the name, or "" and why not] */
  function name(raw) {
    var n = String(raw == null ? "" : raw).slice(0, 80); if (n.normalize) n = n.normalize("NFC"); else return ["", 1];
    n = n.replace(/[\u2010\u2011]/g, "-").replace(/ş/g, "ș").replace(/Ş/g, "Ș").replace(/ţ/g, "ț").replace(/Ţ/g, "Ț").replace(/^ +| +$/g, "").replace(/ +/g, " ").replace(/ ?- ?/g, "-");
    if (!n) return ["", 0];
    if (!/^[A-Za-zÀ-ÖØ-öø-žƠơƯưȘ-țẞẠ-ỹ]+(?:[ -][A-Za-zÀ-ÖØ-öø-žƠơƯưȘ-țẞẠ-ỹ]+)*$/.test(n)) return ["", 1];
    if (n.length > MAX) return ["", 2];
    if (n.length < 2) return ["", 0];
    if (bad(n)) return ["", 3];
    /* never all capitals, never all small: Ana, Ana-Maria, but McAdam stays */
    if (n === n.toUpperCase() || n === n.toLowerCase()) n = n.toLowerCase().replace(/(^|[ -])(\S)/g, function (m, a, b) { return a + b.toUpperCase(); });
    return [n, -1];
  }
  function given() {
    var raw = W.__czFor, n; W.__czFor = null;
    if (raw != null) { try { n = name(decodeURIComponent(String(raw).replace(/\+/g, " ")))[0]; } catch (e) { n = ""; } ss(KEY, n || null); mem = n; if (n) ss("cz-heart", "1"); }
    return name(ss(KEY) || mem)[0];
  }

  /* ── the headline ── */
  /* big for a short name, still on one line for a long one: a little narrower than the word it replaces, so it stays off the tree */
  function wide(n) {
    try { var x = D.createElement("canvas").getContext("2d"); x.font = "400 100px \"Young Serif\", Georgia, serif"; return Math.max(0.5, Math.min(1.36, 0.92 * x.measureText(ro ? "experiențele" : "experiences").width / x.measureText(n).width)).toFixed(3); } catch (e) { return "1"; }
  }
  function put(n) {
    var h = D.getElementById("pw-h"), say = D.querySelector(".pw-first .f5-say"), k, w; if (!h || was) return;
    was = { nodes: [].slice.call(h.childNodes), label: h.getAttribute("aria-label"), h: h };
    was.nodes.forEach(function (c) { h.removeChild(c); });
    X.line.split(" ").forEach(function (t) { h.appendChild(el("span", "mk-wd", t)); h.appendChild(D.createTextNode(" ")); });
    k = el("span", "pw-k pw-x"); w = el("span", "mk-wd mk-em mk-name", n.replace(/ /g, "\u00a0").replace(/-/g, "\u2011")); w.style.setProperty("--nf", wide(n)); k.appendChild(w); h.appendChild(k);
    h.setAttribute("aria-label", X.line + " " + n);
    if (say) { note = el("p", "mk-from"); note.appendChild(el("b", "", X.from)); note.appendChild(D.createTextNode(" ")); note.appendChild(el("span", "", X.who)); say.insertBefore(note, say.firstChild); }
    H.classList.add("mk-named");
    if (D.fonts && D.fonts.load) D.fonts.load("400 100px \"Young Serif\"", n).then(function () { if (was) w.style.setProperty("--nf", wide(n)); }, function () {});
  }
  function take() {
    if (note && note.parentNode) note.parentNode.removeChild(note); note = null; H.classList.remove("mk-named");
    if (!was) return; var h = was.h; while (h.firstChild) h.removeChild(h.firstChild); was.nodes.forEach(function (c) { h.appendChild(c); });
    if (was.label == null) h.removeAttribute("aria-label"); else h.setAttribute("aria-label", was.label); was = null;
  }

  /* ── the button and the note ── */
  function link(n) { return location.origin + (ro ? "/ro/" : "/") + "?mod=skywinter#" + (ro ? "pentru=" : "for=") + encodeURIComponent(n); }
  /* r652: counted (with consent only, build/consent.mjs) that a link went out and how, never for whom */
  function sent(how) { try { if (W.czEvent) W.czEvent("name_link_share", { how: how }); } catch (e) {} }
  function open() {
    if (!dlg) make(); if (dlg.open) return;
    dlg._in.value = ""; dlg._up(); dlg._say(""); dlg._hand.hidden = true; dlg.showModal(); dlg._in.focus();
  }
  function make() {
    var inp, lab, err, pv, pn, row, go, cp, st, hand, x, can = !!navigator.share, tried = false;
    dlg = el("dialog", "mk-note"); dlg.setAttribute("aria-labelledby", "mk-note-h");
    x = el("button", "mk-nt-x"); x.type = "button"; x.setAttribute("aria-label", X.close); x.appendChild(el("i")); dlg.appendChild(x);
    var h = el("h2", "", X.h); h.id = "mk-note-h"; dlg.appendChild(h);
    lab = el("label", "", X.label); lab.htmlFor = "mk-note-i"; dlg.appendChild(lab);
    inp = el("input"); inp.id = "mk-note-i"; inp.type = "text"; inp.placeholder = X.ph; inp.autocomplete = "off"; inp.setAttribute("autocapitalize", "words"); inp.setAttribute("enterkeyhint", "send"); inp.spellcheck = false; inp.setAttribute("aria-describedby", "mk-note-e"); inp.setAttribute("data-1p-ignore", ""); dlg.appendChild(inp);
    err = el("p", "mk-nt-e"); err.id = "mk-note-e"; err.setAttribute("aria-live", "polite"); dlg.appendChild(err);
    pv = el("div", "mk-nt-p"); pv.appendChild(el("small", "", X.see)); var ln = el("p"); ln.appendChild(D.createTextNode(X.line + " ")); pn = el("b"); ln.appendChild(pn); pv.appendChild(ln); dlg.appendChild(pv);
    row = el("div", "mk-nt-b"); if (can) { go = el("button", "mk-nt-go", X.share); go.type = "button"; row.appendChild(go); } cp = el("button", can ? "mk-nt-cp" : "mk-nt-go", X.copy); cp.type = "button"; row.appendChild(cp); dlg.appendChild(row);
    st = el("p", "mk-nt-s"); st.setAttribute("role", "status"); dlg.appendChild(st);
    hand = el("input", "mk-nt-l"); hand.type = "text"; hand.readOnly = true; hand.hidden = true; hand.setAttribute("aria-label", X.hand); dlg.appendChild(hand);
    dlg.appendChild(el("p", "mk-nt-v", X.priv));
    dlg._in = inp; dlg._hand = hand; dlg._say = function (t) { st.textContent = t; };
    function check(loud) { var r = name(inp.value), m = r[0] ? "" : X["e" + r[1]]; if (!loud && r[1] === 0) m = ""; err.textContent = m; if (m) inp.setAttribute("aria-invalid", "true"); else inp.removeAttribute("aria-invalid"); if (m && loud) inp.focus(); return r[0]; }
    dlg._up = function () { var n = check(false); pn.textContent = n || X.ph; pv.classList.toggle("on", !!n); /* a long name stays on its line, inside the paper */ pn.style.fontSize = ""; if (pn.clientWidth && pn.scrollWidth > pn.clientWidth) pn.style.fontSize = Math.floor(40 * pn.clientWidth / pn.scrollWidth) + "px"; };
    inp.addEventListener("input", function () { dlg._say(""); hand.hidden = true; dlg._up(); });
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); (go || cp).click(); } });
    function copy() {
      var n = check(true), u; if (!n) return; u = link(n);
      function byHand() { dlg._say(X.hand); hand.hidden = false; hand.value = u; hand.focus(); hand.select(); }
      try { navigator.clipboard.writeText(u).then(function () { hand.hidden = true; dlg._say(X.done); sent("copy"); }, byHand); } catch (e) { byHand(); }
    }
    cp.addEventListener("click", copy);
    if (go) go.addEventListener("click", function () {
      var n = check(true); if (!n || tried) return; tried = true;
      navigator.share({ text: X.text, url: link(n) }).then(function () { tried = false; dlg.close(); sent("share"); }, function (e) { tried = false; if (!e || e.name !== "AbortError") copy(); });
    });
    x.addEventListener("click", function () { dlg.close(); });
    /* a tap outside the paper closes it */
    dlg.addEventListener("pointerdown", function (e) { if (e.target !== dlg) return; var r = dlg.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close(); });
    dlg.addEventListener("close", function () { if (btn && !btn.hidden) btn.focus({ preventScroll: true }); });
    D.body.appendChild(dlg);
  }
  /* it shows when the tree is lit: at once if it already was, else after the sleigh has gone by */
  function show() {
    if (!btn) return; clearTimeout(tm); var lit = H.classList.contains("mk-heart");
    if (!lit) { btn.hidden = true; return; }
    if (!btn.hidden) return;
    tm = setTimeout(function () { if (btn && H.classList.contains("mk-heart")) btn.hidden = false; }, lit0 && !W.matchMedia("(prefers-reduced-motion: reduce)").matches ? 4200 : 600);
  }
  new MutationObserver(function () { if (btn && btn.parentNode) show(); }).observe(H, { attributes: true, attributeFilter: ["class"] });

  (W.__czWinter = W.__czWinter || []).push({
    /* before the headline is hung from its lights (mods.js, set) */
    pre: function () { try { var n = given(); if (n) put(n); } finally { H.classList.remove("mk-for"); } },
    on: function () {
      var wall = D.querySelector(".pwall.pw-first"); if (!wall || !W.HTMLDialogElement || !D.createElement("dialog").showModal) return;
      if (!btn) { btn = el("button", "mk-leave"); btn.type = "button"; btn.addEventListener("click", open); }
      btn.textContent = was ? X.too : X.ask; btn.hidden = true; lit0 = ss("cz-heart") !== "1"; /* lit now, not before */ wall.appendChild(btn); show();
    },
    off: function () { clearTimeout(tm); if (dlg && dlg.open) dlg.close(); if (btn && btn.parentNode) btn.parentNode.removeChild(btn); take(); }
  });
  H.classList.contains("m-winter") || H.classList.remove("mk-for");
})();
