/* case template behaviour, from beta /work/oma-coffee/: rails, pill titles, mobile padding, wheel on rails */
(function(){
// carousels: prev/next buttons
document.querySelectorAll('[data-rail]').forEach(rail=>{
  const track=rail.querySelector('.track');
  const prev=rail.querySelector('[data-prev]');
  const next=rail.querySelector('[data-next]');
  if(!track||!prev||!next) return;
  const step=()=>{const item=track.firstElementChild;const gap=parseFloat(getComputedStyle(track).columnGap)||0;return item?item.getBoundingClientRect().width+gap:track.clientWidth};
  const update=()=>{
    const max=track.scrollWidth-track.clientWidth-2;
    prev.disabled=track.scrollLeft<=2;
    next.disabled=track.scrollLeft>=max;
    rail.querySelector('.rail-btns').style.visibility=max<=0?'hidden':'visible';
  };
  let down=false,startX=0,startLeft=0,moved=false,target=0,raf=0;
  const follow=()=>{raf=0;track.scrollLeft=target;};
  track.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='mouse'||e.button!==0||track.scrollWidth<=track.clientWidth+2)return;
    down=true;moved=false;startX=e.clientX;startLeft=track.scrollLeft;target=startLeft;
    track.classList.add('is-dragging');
    track.setPointerCapture(e.pointerId);
  });
  track.addEventListener('pointermove',e=>{
    if(!down)return;
    e.preventDefault();
    const dx=e.clientX-startX;
    if(Math.abs(dx)>3)moved=true;
    target=startLeft-dx;
    if(!raf)raf=requestAnimationFrame(follow);
  });
  const endDrag=e=>{
    if(!down)return;
    down=false;
    if(raf){cancelAnimationFrame(raf);raf=0;track.scrollLeft=target;}
    try{track.releasePointerCapture(e.pointerId)}catch(err){}
    const x=track.scrollLeft;
    track.classList.remove('is-dragging');
    track.scrollLeft=x;
  };
  track.addEventListener('pointerup',endDrag);
  track.addEventListener('pointercancel',endDrag);
  track.addEventListener('dragstart',e=>e.preventDefault());
  track.addEventListener('click',e=>{if(moved){e.preventDefault();e.stopPropagation();moved=false;}},true);
  prev.addEventListener('click',()=>track.scrollBy({left:-step(),behavior:'smooth'}));
  next.addEventListener('click',()=>track.scrollBy({left:step(),behavior:'smooth'}));
  // r137c: as on the other case pages, a vertical wheel or trackpad gesture over a rail scrolls it sideways until it
  // reaches an end (then the page scrolls on); the arrow keys step it when it has focus
  track._wheel=1;
  track.addEventListener('wheel',e=>{
    if(e.ctrlKey||Math.abs(e.deltaX)>=Math.abs(e.deltaY))return;
    const max=track.scrollWidth-track.clientWidth;
    if(max<=1)return;
    const d=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?track.clientWidth:1);
    if((d>0&&track.scrollLeft>=max-1)||(d<0&&track.scrollLeft<=1))return;
    e.preventDefault();
    track.style.scrollSnapType='none';clearTimeout(track._ws);track._ws=setTimeout(()=>{track.style.scrollSnapType=''},220);
    track.scrollLeft=Math.max(0,Math.min(max,track.scrollLeft+d));
  },{passive:false});
  track.addEventListener('keydown',e=>{
    if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
    e.preventDefault();
    track.scrollBy({left:(e.key==='ArrowRight'?1:-1)*step(),behavior:'smooth'});
  });
  track.addEventListener('scroll',update,{passive:true});
  addEventListener('resize',update);
  addEventListener('load',update);
  update();
});

// pillar titles: the two pills drop in once, when the chapter first shows
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const titles=[...document.querySelectorAll('.chapter-side .pill-title')];
  titles.forEach(t=>t.classList.add('drop-ready'));
  const dropIo=new IntersectionObserver(es=>es.forEach(e=>{
    if(e.isIntersecting){e.target.classList.add('is-dropped');dropIo.unobserve(e.target);}
  }),{threshold:0,rootMargin:"0px 0px -12% 0px"});
  titles.forEach(t=>dropIo.observe(t)); // r480-C: the titles drop as soon as they are on screen, never wait unseen
}

// mobile: sections that end with text get double bottom padding
const small=matchMedia('(max-width: 640px)');
const tablet=matchMedia('(min-width: 641px) and (max-width: 1024px)');
const TEXT=new Set(['P','FIGCAPTION','LI','CITE','BLOCKQUOTE','H1','H2','H3','H4','SPAN']);
const isHidden=el=>getComputedStyle(el).display==='none';
const lastVisible=el=>{let c=el.lastElementChild;while(c&&isHidden(c))c=c.previousElementSibling;return c;};
const endsWithText=box=>{
  let el=lastVisible(box);
  while(el&&lastVisible(el)&&!el.matches('.btn,.pill,.frame,.to-result,.solution-intro'))el=lastVisible(el);
  return !!el&&TEXT.has(el.tagName)&&!el.closest('.btn,.pill,.frame,.to-result,.solution-intro');
};
const pads=[...document.querySelectorAll('.card')].map(c=>c.lastElementChild).filter(Boolean);
const applyPad=()=>pads.forEach(b=>{
  b.style.paddingBottom='';
  if(!endsWithText(b))return;
  const pb=parseFloat(getComputedStyle(b).paddingBottom);
  if(small.matches)b.style.paddingBottom=(pb*2)+'px';
  else if(tablet.matches)b.style.paddingBottom=(pb+45)+'px';
});
small.addEventListener('change',applyPad);
tablet.addEventListener('change',applyPad);
addEventListener('load',applyPad);
applyPad();

// rails: a vertical wheel or trackpad gesture over a rail scrolls it sideways until it reaches an end
// (r137c: Steam's own script now does this for its [data-rail] tracks and marks them _wheel; not twice)
document.querySelectorAll('.track').forEach(t=>{
  if(t._wheel)return;
  t.addEventListener('wheel',e=>{
    if(e.ctrlKey||Math.abs(e.deltaX)>=Math.abs(e.deltaY))return;
    const max=t.scrollWidth-t.clientWidth;
    if(max<=1)return;
    const d=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?t.clientWidth:1);
    if((d>0&&t.scrollLeft>=max-1)||(d<0&&t.scrollLeft<=1))return;
    e.preventDefault();
    t.style.scrollSnapType='none';clearTimeout(t._ws);t._ws=setTimeout(()=>{t.style.scrollSnapType=''},220);
    t.scrollLeft=Math.max(0,Math.min(max,t.scrollLeft+d));
  },{passive:false});
});

})();
