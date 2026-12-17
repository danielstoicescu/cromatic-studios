/* tm-genesis: start the header once the shelf (site/tm-case.js, earlier in this bundle) has set window.TMShelf. The
   bundle is deferred, so the page is parsed by now. Fonts: Roboto Condensed (the 2016 lockup, the 2020 house names,
   OFL), Round 8 One (the card title, the site's own subset) and Mom's Typewriter (the card text), self-hosted.
   v9.3 (Daniel 17 Dec: "da. direct pe live"): on the phone the opening plays as video (AV1 first, H.264 otherwise; the
   player makes the <video> and picks 2x or 1x), then hands over to the canvas at the clean TWO MIN beat. */
(function () {
  var root = document.querySelector('[data-tg]'); if (!root || !window.TMGenesis) return;
  var V = {
    '2x': { poster: '%%m:tm3/tm-genesis-phone-2x.webp%%', av1: '%%m:tm3/tm-genesis-phone-2x.av1.mp4%%', h264: '%%m:tm3/tm-genesis-phone-2x.h264.mp4%%', lvl: '09' },
    '1x': { poster: '%%m:tm3/tm-genesis-phone-1x.webp%%', av1: '%%m:tm3/tm-genesis-phone-1x.av1.mp4%%', h264: '%%m:tm3/tm-genesis-phone-1x.h264.mp4%%', lvl: '05' }
  };
  var set = function (x) { var v = V[x]; return { poster: v.poster, sources: [
    { src: v.av1, type: 'video/mp4; codecs="av01.0.' + v.lvl + 'M.10"' },
    { src: v.h264, type: 'video/mp4; codecs="avc1.64002A"' } ] }; };
  window.TMGenesis.mount({ root: root, fonts: { roboto: '%%m:tm3/roboto-condensed-genesis%%', round8: '%%m:tm3/round8-one%%', typewriter: '%%m:tm3/moms-typewriter-card-v2%%' },
    video: { '2x': set('2x'), '1x': set('1x') } })
    .catch(function (e) { setTimeout(function () { throw e; }); });
})();
