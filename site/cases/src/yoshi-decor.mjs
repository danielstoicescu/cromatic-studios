// r474 (Daniel: "make them stand out somehow, maybe even use them. Extract them, make them transparent, use them on the
// page here and there, use them as patches"): the small characters of the Yoshi menu, cut out of the menu pages
// (~/cromatic-ops/refs/cases-2026-11/tools/yoshi-chars.py, near-white flood-filled from the crop's border; a straight
// edge is a deliberate cut: a head peeking over a box, the koi against the page's corner). Decorative: empty alt.
// Peeking: the koi in the problem card's top-right corner (clipped by the card's rounded corner), the horned one over
// the solution box, the rabbit over the result line. Patches: embroidered (twill, a merrowed edge, a stitch line, a
// sewn-on shadow) in the chapters' side columns. Phones: the koi smaller, the horned one, one patch.
// Daniel, 3 Dec 2026: the patches go ("scoatem iconurile din cercuri, de pe stânga, de pe pagina izakaya, de peste
// tot"): no circles in the side columns any more; the peeking characters stay.
// And (Daniel): the page opens on the two illustrated reels instead of the photo; each has its poster as a real
// image under the video (fetchpriority high), so the first paint is the poster.
const m = (n) => `m:yoshi-izakaya/${n}`;
const WH = { "chr-gyoza": [900, 739], "chr-koi": [560, 663], "chr-horned": [278, 198], "chr-cupbunny": [156, 215], "chr-blob": [174, 205], "chr-miso": [420, 314], "chr-traveller": [117, 340] };
const img = (n, cls = "") => `<img${cls ? ` class="${cls}"` : ""} src="${m(n)}" alt=""${WH[n] ? ` width="${WH[n][0]}" height="${WH[n][1]}"` : ""} loading="lazy" decoding="async" draggable="false">`;
const reel = (n, alt) => `<figure style="--r:0.5625" data-fixed-ratio><div class="frame"><img src="${m(n + "-poster")}" alt="" width="480" height="854" fetchpriority="high" decoding="async"><video src="${m(n)}" autoplay muted loop playsinline preload="auto" aria-label="${alt}"></video></div></figure>`;
export const YOSHI_HERO = `<div class="hero-row hero-reels">${reel("reel-cherry", "A layered red and yellow cocktail, a hand-drawn cherry character above it and Japanese type down the side")}${reel("reel-egg", "Chopsticks lift a fried egg off a rice bowl, a hand-drawn character beside it and itadakimasu in Japanese above")}</div>`;
export const YOSHI_DECOR = {
  hero: `<span class="ypeek ypeek-gyoza" aria-hidden="true">${img("chr-gyoza")}</span>`, // r474d (Daniel): out of the hero's bottom-left corner, big
  "problem-top": `<span class="ypeek ypeek-koi" aria-hidden="true">${img("chr-koi")}</span>`,
  solution: `<span class="ypeek ypeek-horned" aria-hidden="true">${img("chr-horned")}</span>`,
  result: `<span class="ypeek ypeek-bunny" aria-hidden="true">${img("chr-cupbunny")}</span>`
};
export const YOSHI_CSS = `/* r474d (Daniel): the hero, editorial: the title and the gyoza on the left, the two reels on the right */
.hero{position:relative}
.hero .inner{position:relative;z-index:1}
.ypeek-gyoza{left:-2.5%;bottom:-9%;width:clamp(240px,30vw,450px);z-index:0}
.ypeek-gyoza img{aspect-ratio:900/739}
@media (min-width:900px){
  .hero .inner{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:clamp(28px,4vw,72px);align-items:start}
  .hero .hero-top{grid-template-columns:minmax(0,1fr);gap:clamp(18px,2vw,28px);padding-bottom:clamp(190px,15.5vw,232px)}
  .hero .hero-media{margin-top:0}
  .hero .hero-reels{width:calc(2 * min(60svh,560px) * .5625 + var(--gutter));max-width:none;margin:0}
  .hero .hero-reels .frame{max-height:min(60svh,560px)}
}
@media (max-width:899px){.hero .inner{padding-bottom:clamp(84px,18vw,150px)}.ypeek-gyoza{width:clamp(130px,30vw,230px);left:-14px;bottom:-22px}}
/* r474: the reels open the page */
.hero-reels{max-width:calc(2 * var(--max-h) * .5625 + var(--gutter));margin-inline:auto}
.hero-reels .frame>video{position:absolute;inset:0}
@media (max-width:640px){.hero-reels{flex-wrap:nowrap}.hero-reels>figure{flex-basis:0}}
/* r474: the menu's characters, peeking */
.problem,.solution-intro,.result .inner{position:relative}
.ypeek{position:absolute;pointer-events:none;line-height:0}
.ypeek img{display:block;width:100%;height:auto}
.ypeek-koi img{aspect-ratio:560/663}.ypeek-horned img{aspect-ratio:278/198}.ypeek-bunny img{aspect-ratio:156/215}
.ypeek-koi{top:0;right:0;width:clamp(96px,20vw,290px);filter:drop-shadow(0 6px 10px rgba(13,12,9,.12))}
.ypeek-horned{bottom:calc(100% - 2px);right:clamp(18px,4vw,56px);width:clamp(66px,7vw,104px)}
.ypeek-bunny{bottom:calc(100% - var(--pad) - 2px);right:var(--pad);width:clamp(54px,5vw,78px)}
.problem .sec-head{padding-right:clamp(80px,18vw,270px)}
@media (max-width:640px){.ypeek-bunny{display:none}.problem .sec-head{padding-right:96px}}`;
