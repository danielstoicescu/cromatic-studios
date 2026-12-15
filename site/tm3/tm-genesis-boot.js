/* tm-genesis: start the header once the shelf (site/tm-case.js, earlier in this bundle) has set window.TMShelf. The
   bundle is deferred, so the page is parsed by now. Fonts: Roboto Condensed (the 2016 lockup, the 2020 house names,
   OFL), Round 8 One (the card title, the site's own subset) and Mom's Typewriter (the card text), self-hosted. */
(function () {
  var root = document.querySelector('[data-tg]'); if (!root || !window.TMGenesis) return;
  window.TMGenesis.mount({ root: root, fonts: { roboto: '%%m:tm3/roboto-condensed-genesis%%', round8: '%%m:tm3/round8-one%%', typewriter: '%%m:tm3/moms-typewriter-card-v2%%' } })
    .catch(function (e) { setTimeout(function () { throw e; }); });
})();
