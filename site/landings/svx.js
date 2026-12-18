// r607 (Daniel 18 Dec: "hai sa refacem in acelasi fel si toate paginile astea"): the service pages' own lines on top of
// lpx.js (site/landings/lpx.js, untouched; the build inlines this file after it, on the service pages only). One job:
// the three services whose chip of the boarding pass is not "Branding" (digital experiences, video, social) tick
// their own chip when an ask opens the pass, once, and say so in the lead (dreams_prefilled), as lpx.js does for
// "Branding" behind flags.prefill. The page is whole without it: the pass opens with nothing ticked.
(function () {
  "use strict";
  var D = document, main = D.querySelector("main.lpx[data-dream]"), form = D.getElementById("czp-form");
  if (!main || !form) return;
  var want = main.getAttribute("data-dream"), done = false, touched = false;
  if (!want) return;
  function flag() { return form.querySelector('input[data-lead][name="dreams_prefilled"]'); }
  function chip() {
    var all = form.querySelectorAll('.czp-chips[data-name="dreams"] .czp-chip');
    for (var i = 0; i < all.length; i++) if (all[i].getAttribute("data-v") === want) return all[i];
    return null;
  }
  function tick() {
    if (done || touched || form.querySelector('.czp-chips[data-name="dreams"] [aria-pressed="true"]')) return;
    var b = chip(), f = flag();
    if (!b) return;
    done = true; b.click(); if (f) f.value = "1";
  }
  // on the asks lpx.js answers to, before it opens the pass (capture): the sheet opens with the chip already on
  D.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href$="#contact"]');
    if (!a || (a.target && a.target !== "_self")) return;
    if (!a.getAttribute("data-lp-cta") && (a.closest("#mm") || a.closest("dialog"))) return;
    tick();
  }, true);
  // the visitor's own hand on the chips ends it. Touching the page's chip takes the note off the lead; touching another
  // one leaves the note, as long as the page's chip is still the one it ticked
  form.addEventListener("click", function (e) {
    var c = e.isTrusted && e.target.closest && e.target.closest(".czp-chip");
    if (!c || c.parentNode.getAttribute("data-name") !== "dreams") return;
    touched = true;
    var f = flag(), b = chip();
    if (c.getAttribute("data-v") === want) done = false;
    if (f) f.value = done && b && b.getAttribute("aria-pressed") === "true" ? "1" : "";
  });
})();
