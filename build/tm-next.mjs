// r561 (Daniel, 17 Dec, the Two Minutes audit's "next level"): three small things in the browser, none on the server.
//
// VT_HAND: the list side of the cover -> case View Transition. A page that links to a case named here (the work list,
// the homepage, the hubs, the Street Index, another case's "Next case" card) hands the clicked cover to the case the
// way the Street Index does (build/streetindex.mjs, VT): it names the case in sessionStorage "si-vt", opts itself in
// (@view-transition) and names the cover "case-hero"; the case page opts in only when the flag names it. Nothing
// happens without a plain click on a cover, in a browser without cross-document View Transitions, with reduced motion
// or in the map's frame. Back from the case, a page restored from the back/forward cache still has both, so the box
// flies back to its cover; once that has played (or on any other return) the names are cleared.
export const VT_CASES = ["two-minutes"];
export const VT_HAND = `<script>/* r561-vt */(function(){if(!("onpagereveal" in window))return;var D=document,RM=matchMedia("(prefers-reduced-motion: reduce)"),C=new RegExp("^/(?:work|ro/proiecte)/(?:${VT_CASES.join("|")})/$"),st=null,
CSS="@view-transition{navigation:auto}::view-transition-group(*),::view-transition-old(*),::view-transition-new(*){animation-duration:.2s}",EMB=/[?&]embed=1/.test(location.search);
function ss(k,v){try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(x){return null}}
function on(){if(!st){st=D.createElement("style");st.textContent=CSS;D.head.appendChild(st)}}
function off(){if(st){st.remove();st=null}[].forEach.call(D.querySelectorAll("[data-vt-on]"),function(i){i.style.viewTransitionName="";i.removeAttribute("data-vt-on")})}
function to(e){try{return new URL(e.activation.entry.url).pathname}catch(x){return null}}
function q(v){v.ready.catch(function(){});v.updateCallbackDone.catch(function(){});v.finished.catch(function(){})}
/* back from the case (the page reloaded, not kept in memory): this page opts in before its first frame, so the case's box
   fades out over it in 200 ms instead of a hard cut; kept in memory, the cover is still named and the box flies home */
var nt=(performance.getEntriesByType&&(performance.getEntriesByType("navigation")[0]||{}).type)||"";
if(nt==="back_forward"&&!EMB&&!RM.matches&&ss("si-vt-from")===location.pathname&&C.test(ss("si-vt")||""))on();
addEventListener("pageswap",function(e){var v=e.viewTransition;if(!v)return;q(v);if(D.querySelector("[data-vt-on]")&&to(e)!==ss("si-vt"))v.skipTransition()});
addEventListener("pagereveal",function(e){var v=e.viewTransition;if(v){q(v);v.finished.then(off,off)}else off()});
D.addEventListener("click",function(e){if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||RM.matches||EMB)return;
var a=e.target.closest&&e.target.closest("a[href]");if(!a||(a.target&&a.target!=="_self"))return;var u;try{u=new URL(a.href,location.href)}catch(x){return}
if(u.origin!==location.origin||!C.test(u.pathname)||/[?&]embed=1/.test(u.search)||u.pathname===location.pathname)return;
var i=a.querySelector("img");if(!i||!i.getBoundingClientRect().width)return;off();
ss("si-vt",u.pathname);ss("si-vt-from",location.pathname);if(ss("si-vt")!==u.pathname)return;
on();i.style.viewTransitionName="case-hero";i.setAttribute("data-vt-on","")})})();</script>`;
export const vtLinks = (html) => VT_CASES.some((c) => html.includes(`href="/work/${c}/"`) || html.includes(`href="/ro/proiecte/${c}/"`));

// SPEC: "Next case" opens at once. Speculation Rules prerender the one card at the end of a case page (a.czs-next) when
// the visitor shows intent (moderate: a hover of ~200 ms or a press), never in the map's frame, only where the browser
// has them. Each prerender is one real request for the page's HTML: the server holds it only with the HTML cached at
// the edge (Cloudflare), so this goes live together with that cache, never alone.
export const SPEC = `<script>/* r561-spec */(function(){if(/[?&]embed=1/.test(location.search)||!(HTMLScriptElement.supports&&HTMLScriptElement.supports("speculationrules"))||!document.querySelector("a.czs-next"))return;var s=document.createElement("script");s.type="speculationrules";s.textContent=JSON.stringify({prerender:[{where:{selector_matches:"a.czs-next"},eagerness:"moderate"}]});document.head.appendChild(s)})();</script>`;
// GUARD: a case page being prerendered plays nothing until the visitor really opens it: any film's play() waits for the
// activation (prerenderingchange) and then runs as it would have. (The analytics wait too: build/consent.mjs; the
// genesis and the scenes draw on animation frames, which a prerendered page does not get until it is shown.)
export const GUARD = `<script>/* r561-guard */(function(){if(!document.prerendering)return;var P=HTMLMediaElement.prototype,pl=P.play;P.play=function(){var v=this;return new Promise(function(ok,no){document.addEventListener("prerenderingchange",function(){var r=pl.call(v);if(r&&r.then)r.then(ok,no);else ok()},{once:true})})};document.addEventListener("prerenderingchange",function(){P.play=pl},{once:true})})();</script>`;
