// r512: Anne's OMA page, its moving pieces (see oma-anne.css). Her scripts, kept as she wrote them; only the pictures
// they load (from the oma2 media folder), the selectors (scoped to the OMA cards) and the shelf (a grid of cards now, no edge scrolling) changed.
// r512: the 3D pieces fetch their pictures only when their card comes near (a screen and a half away), not with the page
const omaNear=(el,fn)=>{if(!el)return;if(!('IntersectionObserver' in window))return fn();const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();fn()}},{rootMargin:'150% 0px'});io.observe(el)};
// her pointer: a forest folk with a magnifying glass, on a mouse, over the page's cards only
(()=>{
  const cur=document.createElement('img');cur.id='oma-cur';cur.alt='';cur.setAttribute('aria-hidden','true');cur.src='m:oma2/cursor-look';document.body.appendChild(cur);
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  let x=-200,y=-200,raf=0;
  const place=()=>{raf=0;const w=cur.offsetWidth,hh=cur.offsetHeight;cur.style.translate=`${x-w*0.666}px ${y-hh*0.454}px`; /* r514: the translate property, so the hover wiggle (rotate/scale) turns it about the glass, not the page corner */};
  addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const inPage=!!(e.target.closest&&e.target.closest('.page'));
    document.documentElement.classList.toggle('oma-fine',inPage);cur.classList.toggle('on',inPage);if(!inPage)return;
    x=e.clientX;y=e.clientY;cur.classList.toggle('big',!!e.target.closest('a,button,[role=button],.tap,.oma-phonefig'));if(!raf)raf=requestAnimationFrame(place);});
  document.addEventListener('pointerleave',()=>cur.classList.remove('on'));
  addEventListener('blur',()=>cur.classList.remove('on'));
})();
// the Instagram phone: her twelve posts in the order of the feed; the phone scrolls them slowly, a click opens them bigger
(()=>{
  const P=['m:oma2/poster-01','m:oma2/poster-02','m:oma2/poster-03','m:oma2/poster-04','m:oma2/poster-05','m:oma2/poster-06','m:oma2/poster-07','m:oma2/poster-08','m:oma2/poster-09','m:oma2/poster-10','m:oma2/poster-11','m:oma2/poster-12'];
  const g=document.getElementById('oma-ig');if(!g)return;
  const html=[2,5,6,8,9,12,1,3,11,4,7,10].map(n=>`<img loading="lazy" decoding="async" src="${P[n-1]}" alt="">`).join('');
  g.innerHTML=html;
  const ph=g.closest('.oma-phone'),fig=ph.closest('figure');
  const pop=document.createElement('div');pop.className='oma-feedpop';pop.setAttribute('aria-hidden','true');pop.innerHTML=html;document.body.appendChild(pop);
  const show=()=>{const r=ph.getBoundingClientRect(),pw=pop.offsetWidth,ph2=pop.offsetHeight;
    let x=r.right+24;if(x+pw>innerWidth-12)x=r.left-24-pw;if(x<12)x=Math.max(12,(innerWidth-pw)/2);
    const y=Math.min(Math.max(66,r.top+r.height/2-ph2/2),innerHeight-ph2-12);pop.style.left=x+'px';pop.style.top=y+'px';pop.classList.add('on')};
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){let t0=performance.now(),vis=false;new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(g);
    const tick=t=>{if(vis){const max=g.scrollHeight-g.clientHeight;if(max>0){const k=((t-t0)/1000)%14/14,q=k<.08?0:k<.5?(k-.08)/.42:k<.58?1:1-(k-.58)/.42;g.scrollTop=max*(.5-.5*Math.cos(Math.PI*q))}}requestAnimationFrame(tick)};requestAnimationFrame(tick)}
  const toggle=()=>{if(pop.classList.contains('on'))pop.classList.remove('on');else{pop.scrollTop=0;show()}};
  fig.addEventListener('click',e=>{e.stopPropagation();toggle()});
  fig.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}});
  document.addEventListener('click',e=>{if(!pop.contains(e.target))pop.classList.remove('on')});
  addEventListener('keydown',e=>{if(e.key==='Escape')pop.classList.remove('on')});
  addEventListener('scroll',()=>{if(!pop.matches(':hover'))pop.classList.remove('on')},{passive:true});
})();

// the steel mug
(()=>{
const cv=document.querySelector('.oma-shelf canvas.mug3d');if(!cv)return;
const ctx=cv.getContext('2d');
const ROAST='#5b3335',STEEL=[201,206,196];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const T=13*Math.PI/180,sinT=Math.sin(T),cosT=Math.cos(T);
const HANDLE=Math.PI/2; // handle sits 90deg from the logo
let mask=null,W=0,Hc=0,dpr=1,r=0,H=0,cx=0,top=0,tex=null,body=null,bctx=null,logo=null,ch=null,phi=0,last=0,visible=true;
const load=src=>new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.src=src});
async function assets(){
  logo=await load('m:oma2/logo');
  ch=await load('m:oma2/cast-mug'); // r512: her recoloured character, rendered once to a picture (roast lines, steel fills)
}
function buildTexture(){
  const C=2*Math.PI*r, s=dpr*2;
  tex=document.createElement('canvas');tex.width=Math.round(C*s);tex.height=Math.round(H*s);
  const t=tex.getContext('2d');t.scale(s,s);
  t.fillStyle=`rgb(${STEEL})`;t.fillRect(0,0,C,H);
  // faint brushed-steel streaks
  for(let i=0;i<70;i++){t.fillStyle=`rgba(255,255,255,${Math.random()*.05})`;t.fillRect(Math.random()*C,0,Math.random()*3+.5,H)}
  // artwork drawn on its own layer, then cut into the steel as an engraving
  const art=document.createElement('canvas');art.width=tex.width;art.height=tex.height;
  const g=art.getContext('2d');g.scale(s,s);
  const lw=r*0.78,lh=lw*849/2607,lx=-lw/2,ly=H*0.6;
  const text=(x)=>{g.drawImage(logo,x+lx,ly,lw,lh);
    g.fillStyle='#000';g.font=`${r*0.135}px "Oma Haas","Neue Haas Grotesk Text Pro","Helvetica Neue",Helvetica,Arial,sans-serif`;
    g.textAlign='center';g.textBaseline='top';g.fillText('specialty coffee',x,ly+lh+r*0.07)};
  text(0);text(C); // wraps across the seam
  const chH=H*0.56,chW=chH*ch.width/ch.height;
  g.drawImage(ch,C/2-chW/2,H*0.2,chW,chH);
  // keep only the dark marks (the character's fills are steel coloured), as a black mask
  const id=g.getImageData(0,0,art.width,art.height),d=id.data,sl=.3*STEEL[0]+.59*STEEL[1]+.11*STEEL[2];
  for(let i=0;i<d.length;i+=4){const l=.3*d[i]+.59*d[i+1]+.11*d[i+2];
    const k=Math.min(1,Math.max(0,(sl-l)/(sl-70)));d[i+3]=Math.round(d[i+3]*k);d[i]=d[i+1]=d[i+2]=0}
  g.putImageData(id,0,0);
  const tinted=(rgb)=>{const c=document.createElement('canvas');c.width=art.width;c.height=art.height;
    const x=c.getContext('2d');x.drawImage(art,0,0);x.globalCompositeOperation='source-in';x.fillStyle=rgb;x.fillRect(0,0,c.width,c.height);return c};
  t.setTransform(1,0,0,1,0,0);
  t.globalAlpha=.85;t.drawImage(tinted('rgb(250,252,246)'),0,0.8*s); // lit lower lip of the groove
  t.globalAlpha=.9;t.drawImage(tinted('rgb(92,97,92)'),0,-0.5*s);     // shadowed upper wall
  t.globalAlpha=1;t.drawImage(tinted('rgb(138,143,136)'),0,0);         // matte etched floor
  t.globalAlpha=1;
}
function size(){
  const b=cv.getBoundingClientRect();if(!b.width)return;
  dpr=Math.min(devicePixelRatio||1,2);W=b.width;Hc=b.height;
  cv.width=Math.round(W*dpr);cv.height=Math.round(Hc*dpr);
  r=Math.min(W/3.9,Hc/3.2);H=r*2.3;cx=W/2;top=(Hc-(H*cosT+2*r*sinT))/2+r*sinT;
  body=document.createElement('canvas');body.width=cv.width;body.height=cv.height;bctx=body.getContext('2d');
  // silhouette of a mug with rounded bottom corners: union of horizontal rings
  mask=document.createElement('canvas');mask.width=cv.width;mask.height=cv.height;
  const m=mask.getContext('2d');m.scale(dpr,dpr);m.fillStyle='#000';
  const rb=r*0.3;
  for(let y=0;y<=H;y+=0.4/dpr){
    const d=y-(H-rb),rho=d>0?r-rb+Math.sqrt(Math.max(0,rb*rb-d*d)):r;
    m.beginPath();m.ellipse(cx,top+y*cosT,rho,rho*sinT,0,0,7);m.fill();
  }
  buildTexture();draw();
}
function handlePath(){
  // centre line of the handle in its own plane: [rho, y, nr, ny] with the outward in-plane normal
  const out=r*0.72,y0=H*0.11,y1=H*0.68,rad=r*0.32,P=[];
  const seg=(x0,yA,x1,yB,nr,ny,n)=>{for(let i=0;i<=n;i++)P.push([x0+(x1-x0)*i/n,yA+(yB-yA)*i/n,nr,ny])};
  const arc=(ox,oy,a0,a1,n)=>{for(let i=0;i<=n;i++){const k=a0+(a1-a0)*i/n;P.push([ox+rad*Math.cos(k),oy+rad*Math.sin(k),Math.cos(k),Math.sin(k)])}};
  seg(r*0.9,y0,r+out-rad,y0,0,-1,4);arc(r+out-rad,y0+rad,-Math.PI/2,0,18);
  seg(r+out,y0+rad,r+out,y1-rad,1,0,4);arc(r+out-rad,y1-rad,0,Math.PI/2,18);seg(r+out-rad,y1,r*0.9,y1,0,1,4);
  return P;
}
const LIGHT=(()=>{const v=[-0.45,-0.55,0.7],l=Math.hypot(...v);return v.map(c=>c/l)})();
const VIEW=[0,-Math.sin(13*Math.PI/180),Math.cos(13*Math.PI/180)];
// same studio bands as the body, read by the reflection direction
const ENV=[[0,[60,64,60],.55],[.08,[80,84,80],.25],[.24,[255,255,255],.42],[.33,[255,255,255],.1],[.55,[90,95,90],.12],[.78,[70,74,70],.25],[.9,[255,255,250],.22],[1,[50,54,50],.6]];
function env(t){
  t=Math.min(1,Math.max(0,t));let i=0;while(i<ENV.length-2&&t>ENV[i+1][0])i++;
  const [p0,c0,a0]=ENV[i],[p1,c1,a1]=ENV[i+1],k=(t-p0)/(p1-p0);
  const al=a0+(a1-a0)*k;return STEEL.map((s,j)=>s*(1-al)+(c0[j]+(c1[j]-c0[j])*k)*al);
}
// rounded-rectangle cross-section of the strap: [n offset, b offset, n normal, b normal]
const XS=(()=>{const out=[],hw=1,ht=.46,cr=.4,steps=8;
  const corners=[[ht-cr,hw-cr,0],[-(ht-cr),hw-cr,Math.PI/2],[-(ht-cr),-(hw-cr),Math.PI],[ht-cr,-(hw-cr),1.5*Math.PI]];
  corners.forEach(([cn,cb,a0])=>{for(let i=0;i<=steps;i++){const k=a0+i/steps*Math.PI/2;out.push([cn+cr*Math.cos(k),cb+cr*Math.sin(k),Math.cos(k),Math.sin(k)])}});
  return out})();
function drawHandle(a){
  const P=handlePath(),S=r*0.12; // S = half width of the strap
  const er=[Math.sin(a),0,Math.cos(a)],eb=[Math.cos(a),0,-Math.sin(a)];
  const scr=v=>[cx+v[0],top+v[1]*cosT+v[2]*sinT];
  const depth=v=>v[2]*cosT-v[1]*sinT;
  const dot=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2];
  // build rings of vertices and normals along the path
  const rings=P.map(([rho,y,nr,ny])=>XS.map(([on,ob,nn,nb])=>{
    const R=rho+nr*on*S,Y=y+ny*on*S,B=ob*S;
    const v=[R*er[0]+B*eb[0],Y,R*er[2]+B*eb[2]];
    const n=[nn*nr*er[0]+nb*eb[0],nn*ny,nn*nr*er[2]+nb*eb[2]];
    return {v,n}}));
  const quads=[];
  for(let i=0;i<rings.length-1;i++){const A=rings[i],B=rings[i+1];
    if(Math.hypot(P[i][0]-P[i+1][0],P[i][1]-P[i+1][1])<1e-6)continue;
    for(let j=0;j<XS.length;j++){const j2=(j+1)%XS.length;
      const q=[A[j],B[j],B[j2],A[j2]];
      const n=[0,1,2].map(k=>q.reduce((s,p)=>s+p.n[k],0));const nl=Math.hypot(...n);n.forEach((c,k)=>n[k]=c/nl);
      if(dot(n,VIEW)<=-0.05)continue;
      quads.push({q,n,d:q.reduce((s,p)=>s+depth(p.v),0)/4});
    }}
  quads.sort((x,y)=>x.d-y.d);
  ctx.lineJoin='round';
  for(const f of quads){
    const n=f.n,vn=dot(n,VIEW);
    const R=[2*vn*n[0]-VIEW[0],2*vn*n[1]-VIEW[1],2*vn*n[2]-VIEW[2]]; // reflection
    let c=env(0.5+R[0]*0.62);
    const sky=Math.max(0,-R[1]);c=c.map(x=>x+(255-x)*sky*0.35); // tops catch the light from above
    const h=[LIGHT[0]+VIEW[0],LIGHT[1]+VIEW[1],LIGHT[2]+VIEW[2]],hl=Math.hypot(...h);
    const spec=Math.pow(Math.max(0,dot(n,h.map(x=>x/hl))),40);
    c=c.map(x=>Math.round(Math.min(255,x+(255-x)*spec*0.9)));
    const col=`rgb(${c})`;
    ctx.beginPath();f.q.map(p=>scr(p.v)).forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
    ctx.fillStyle=col;ctx.strokeStyle=col;ctx.lineWidth=.5;ctx.fill();ctx.stroke();
  }
}
function draw(){
  if(!tex)return;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,Hc);
  const bot=top+H*cosT;
  // ground shadow
  const g=ctx.createRadialGradient(cx,bot+r*sinT,0,cx,bot+r*sinT,r*1.5);
  g.addColorStop(0,'rgba(40,30,20,.22)');g.addColorStop(1,'rgba(40,30,20,0)');
  ctx.save();ctx.translate(cx,bot+r*sinT);ctx.scale(1,0.22);ctx.translate(-cx,-(bot+r*sinT));
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,bot+r*sinT,r*1.5,0,7);ctx.fill();ctx.restore();
  const ha=HANDLE+phi, front=Math.cos(ha)>0;
  if(!front)drawHandle(ha);
  // inside of the mug, seen over the rim
  ctx.save();ctx.beginPath();ctx.ellipse(cx,top,r,r*sinT,0,0,7);ctx.clip();
  const ig=ctx.createLinearGradient(cx-r,0,cx+r,0);ig.addColorStop(0,'rgb(150,155,148)');ig.addColorStop(.6,'rgb(110,115,110)');ig.addColorStop(1,'rgb(175,180,172)');
  ctx.fillStyle=ig;ctx.fillRect(cx-r,top-r,2*r,2*r);ctx.restore();
  // body: one texture column per device pixel
  const b=bctx;b.setTransform(1,0,0,1,0,0);b.clearRect(0,0,body.width,body.height);b.globalCompositeOperation='source-over';
  const C=2*Math.PI*r,TW=tex.width,TH=tex.height,x0=Math.floor((cx-r)*dpr),x1=Math.ceil((cx+r)*dpr),hh=H*cosT*dpr;
  for(let px=x0;px<x1;px++){
    const x=(px+.5)/dpr-cx; if(Math.abs(x)>=r)continue;
    const a=Math.asin(x/r),z=Math.sqrt(r*r-x*x);
    let u=((a-phi)/(2*Math.PI))%1;if(u<0)u+=1;
    const sx=Math.min(TW-1,Math.floor(u*TW)), y=(top+z*sinT)*dpr;
    b.drawImage(tex,sx,0,1,TH,px,y,1,hh);
  }
  // fixed studio lighting over the turning body
  b.globalCompositeOperation='source-atop';
  const L=b.createLinearGradient(x0,0,x1,0);
  [[0,'rgba(60,64,60,.55)'],[.08,'rgba(80,84,80,.25)'],[.24,'rgba(255,255,255,.42)'],[.33,'rgba(255,255,255,.1)'],[.55,'rgba(90,95,90,.12)'],[.78,'rgba(70,74,70,.25)'],[.9,'rgba(255,255,250,.22)'],[1,'rgba(50,54,50,.6)']].forEach(([o,c])=>L.addColorStop(o,c));
  b.fillStyle=L;b.fillRect(0,0,body.width,body.height);
  const V=b.createLinearGradient(0,top*dpr,0,(top+H*cosT+r*sinT)*dpr);
  V.addColorStop(0,'rgba(255,255,255,.12)');V.addColorStop(.72,'rgba(255,255,255,0)');V.addColorStop(.86,'rgba(60,64,60,.06)');V.addColorStop(.93,'rgba(255,255,255,.14)');V.addColorStop(1,'rgba(40,44,40,.45)');
  b.fillStyle=V;b.fillRect(0,0,body.width,body.height);
  b.globalCompositeOperation='destination-in';b.drawImage(mask,0,0);
  ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(body,0,0);ctx.setTransform(dpr,0,0,dpr,0,0);
  // rim
  ctx.beginPath();ctx.ellipse(cx,top,r-.6,r*sinT-.3,0,0,7);ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=1.6;ctx.stroke();
  ctx.beginPath();ctx.ellipse(cx,top,r,r*sinT,0,0,Math.PI);ctx.strokeStyle='rgba(120,126,118,.7)';ctx.lineWidth=.8;ctx.stroke();
  if(front)drawHandle(ha);
}
function loop(t){
  if(visible&&!reduce){if(last)phi-=(t-last)/1000*(2*Math.PI/12);draw()}
  last=visible?t:0;requestAnimationFrame(loop);
}
omaNear(cv,()=>assets().then(()=>{size();new ResizeObserver(size).observe(cv);
  new IntersectionObserver(e=>{visible=e[0].isIntersecting;last=0}).observe(cv);
  if(!reduce)requestAnimationFrame(loop)}));
})();
// the wooden keychain
(()=>{
const cv=document.querySelector('.oma-shelf canvas.kc3d');if(!cv)return;
const ctx=cv.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let fc=document.createElement('canvas'),W=0,Hc=0,dpr=1,U=0,R=0,front=null,back=null,logo=null,chSvg=null,t0=0,visible=true;
const load=src=>new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.src=src});
// seeded noise so the grain is the same on every visit
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function wood(D){
  const c=document.createElement('canvas');c.width=c.height=D;const g=c.getContext('2d');
  const bg=g.createRadialGradient(D*.42,D*.38,D*.05,D/2,D/2,D*.55);
  bg.addColorStop(0,'rgb(196,130,76)');bg.addColorStop(1,'rgb(168,104,56)');g.fillStyle=bg;g.fillRect(0,0,D,D);
  seed=7;
  for(let y=-D*.1;y<D*1.1;y+=D*(.006+rnd()*.012)){
    g.beginPath();const ph=rnd()*6,amp=D*(.006+rnd()*.012);
    for(let x=0;x<=D;x+=D/60){const yy=y+amp*Math.sin(x/D*5+ph)+D*.02*Math.sin(x/D*1.7+y/D*3);x?g.lineTo(x,yy):g.moveTo(x,yy)}
    g.strokeStyle=`rgba(${rnd()<.5?'110,60,28':'215,160,105'},${.12+rnd()*.25})`;g.lineWidth=D*(.002+rnd()*.005);g.stroke();
  }
  return c;
}
function engrave(face,mask,s){
  const D=face.width,g=face.getContext('2d');
  const tint=(col)=>{const c=document.createElement('canvas');c.width=c.height=D;const x=c.getContext('2d');x.drawImage(mask,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,D,D);return c};
  g.globalAlpha=.55;g.drawImage(tint('rgb(236,190,140)'),0,.9*s);
  g.globalAlpha=1;g.drawImage(tint('rgb(74,38,16)'),0,-.7*s);
  g.drawImage(tint('rgb(132,70,30)'),0,0);
}
function maskFrom(drawFn,D){
  const c=document.createElement('canvas');c.width=c.height=D;const g=c.getContext('2d');drawFn(g);
  const id=g.getImageData(0,0,D,D),d=id.data;
  for(let i=0;i<d.length;i+=4){const l=.3*d[i]+.59*d[i+1]+.11*d[i+2];d[i+3]=Math.round(d[i+3]*Math.min(1,Math.max(0,(235-l)/180)));d[i]=d[i+1]=d[i+2]=0}
  g.putImageData(id,0,0);return c;
}
function faces(){
  const s=dpr*2,D=Math.round(2*R*s);
  const finish=(c)=>{const g=c.getContext('2d');
    // round off and darken the edge like a sanded bevel
    const e=g.createRadialGradient(D/2,D/2,D*.4,D/2,D/2,D/2);e.addColorStop(0,'rgba(90,45,20,0)');e.addColorStop(.85,'rgba(90,45,20,0)');e.addColorStop(1,'rgba(90,45,20,.45)');
    g.fillStyle=e;g.fillRect(0,0,D,D);
    g.globalCompositeOperation='destination-in';g.fillStyle='#000';g.beginPath();g.arc(D/2,D/2,D/2,0,7);g.fill();g.globalCompositeOperation='source-over';
    // hole for the chain
    g.globalCompositeOperation='destination-out';g.beginPath();g.arc(D/2,D*.09,D*.035,0,7);g.fill();g.globalCompositeOperation='source-over';
    g.beginPath();g.arc(D/2,D*.09,D*.035,0,7);g.strokeStyle='rgba(70,35,15,.8)';g.lineWidth=D*.008;g.stroke();
    return c};
  front=wood(D);back=wood(D);
  const lw=D*.74,lh=lw*849/2607;
  engrave(front,maskFrom(g=>g.drawImage(logo,(D-lw)/2,(D-lh)/2+D*.04,lw,lh),D),s);
  const chH=D*.62,chW=chH*chSvg.width/chSvg.height;
  engrave(back,maskFrom(g=>{g.fillStyle='#fff';g.fillRect(0,0,D,D);g.drawImage(chSvg,(D-chW)/2,D*.24,chW,chH)},D),s);
  finish(front);finish(back);
}
function size(){
  const b=cv.getBoundingClientRect();if(!b.width)return;
  dpr=Math.min(devicePixelRatio||1,2);W=b.width;Hc=b.height;cv.width=fc.width=Math.round(W*dpr);cv.height=fc.height=Math.round(Hc*dpr);
  U=Math.min(W*1.05,Hc);R=U*.24;faces();draw(performance.now());
}
const STEEL='rgb(196,200,194)',STEELD='rgb(120,124,118)',STEELL='rgba(255,255,255,.9)';
function steelStroke(path,w){
  path();ctx.strokeStyle=STEELD;ctx.lineWidth=w;ctx.stroke();
  path();ctx.strokeStyle=STEEL;ctx.lineWidth=w*.65;ctx.stroke();
  ctx.save();ctx.translate(-w*.15,-w*.15);path();ctx.strokeStyle=STEELL;ctx.lineWidth=w*.22;ctx.stroke();ctx.restore();
}
function draw(t){
  if(!front)return;
  const sec=(t-t0)/1000, phi=reduce?0:(sec*2*Math.PI/9)-.3*Math.sin(2*(sec*2*Math.PI/9)), sway=reduce?0:Math.sin(sec*1.1)*2.5*Math.PI/180;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,Hc);
  const top=(Hc-U)/2+U*.03,cx=W/2;
  // split ring (fixed at the top)
  const rr=U*.075,ringY=top+rr;
  steelStroke(()=>{ctx.beginPath();ctx.ellipse(cx,ringY,rr,rr,0,0,7)},U*.014);
  // everything below swings from the bottom of the ring
  ctx.save();ctx.translate(cx,ringY+rr);ctx.rotate(sway);
  // clasp
  const cw=U*.036,chh=U*.05;
  ctx.fillStyle=STEELD;ctx.beginPath();ctx.roundRect(-cw/2,-U*.006,cw,chh,U*.008);ctx.fill();
  const cg=ctx.createLinearGradient(-cw/2,0,cw/2,0);cg.addColorStop(0,'rgb(150,154,148)');cg.addColorStop(.35,'rgb(240,242,238)');cg.addColorStop(1,'rgb(140,144,138)');
  ctx.fillStyle=cg;ctx.beginPath();ctx.roundRect(-cw/2+U*.003,-U*.003,cw-U*.006,chh-U*.006,U*.006);ctx.fill();
  // chain: links turn with the disc
  const linkH=U*.034,n=7,y0=chh-U*.004,chainBot=y0+(n-1)*linkH*.78+linkH;
  for(let i=0;i<n;i++){
    const tw=phi+(i%2?Math.PI/2:0)+i*.06,rx=U*.004+U*.011*Math.abs(Math.cos(tw)),y=y0+i*linkH*.78+linkH/2;
    steelStroke(()=>{ctx.beginPath();ctx.ellipse(0,y,rx,linkH/2,0,0,7)},U*.0075);
  }
  // disc, turning about the vertical axis in perspective
  const c=Math.cos(phi),sn=Math.sin(phi),h=U*.013,cy=chainBot-linkH*.3+R*1.105,Dp=R*7;
  const proj=(u,v,w)=>{const X=u*c+w*sn,Z=-u*sn+w*c,k=Dp/(Dp-Z);return [X*k,cy+v*k,k]};
  // split ring threaded through the hole, looping over the top edge (in the plane of the disc's axis)
  const vc=-.95*R,rrg=.155*R,near=c>=0?1:-1;
  const ringPart=(far)=>{const M=96,sgn=far?-near:near,runs=[[]];
    for(let i=0;i<=M;i++){const a=i/M*Math.PI*sgn,v=vc+rrg*Math.cos(a),w=rrg*Math.sin(a);
      // on the near side, the stretch inside the wood (within the disc's thickness, below its top edge) is hidden
      const hid=!far&&Math.abs(w)<h*1.02&&v>-R*.995;
      if(hid){if(runs[runs.length-1].length)runs.push([]);continue}
      runs[runs.length-1].push(proj(0,v,w))}
    ctx.lineCap='round';
    for(const pts of runs)if(pts.length>1)steelStroke(()=>{ctx.beginPath();pts.forEach((q,k)=>k?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]))},U*.008);
    ctx.lineCap='butt'};
  ringPart(true);
  // wooden edge: quads around the rim that face the viewer, lit from the upper left
  const N=96;
  for(let i=0;i<N;i++){
    const a0=i/N*2*Math.PI,a1=(i+1)/N*2*Math.PI,am=(a0+a1)/2,nz=-Math.cos(am)*sn;
    if(nz<=0.001)continue;
    const nx=Math.cos(am)*c,ny=Math.sin(am),lit=Math.max(.45,Math.min(1.15,.78-.35*nx-.3*ny+.25*nz));
    const q=[proj(R*Math.cos(a0),R*Math.sin(a0),h),proj(R*Math.cos(a1),R*Math.sin(a1),h),proj(R*Math.cos(a1),R*Math.sin(a1),-h),proj(R*Math.cos(a0),R*Math.sin(a0),-h)];
    ctx.beginPath();ctx.moveTo(q[0][0],q[0][1]);for(let j=1;j<4;j++)ctx.lineTo(q[j][0],q[j][1]);ctx.closePath();
    const col=`rgb(${Math.round(158*lit)},${Math.round(94*lit)},${Math.round(48*lit)})`;
    ctx.fillStyle=col;ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=.6;ctx.stroke();
  }
  // the face toward the viewer, drawn in thin vertical slices so it foreshortens in perspective
  const vis=c>=0,face=vis?front:back,w=vis?h:-h,fw=face.width;
  const fx=fc.getContext('2d');fx.setTransform(1,0,0,1,0,0);fx.clearRect(0,0,fc.width,fc.height);fx.setTransform(ctx.getTransform());
  const cols=Math.max(6,Math.ceil(2*R*Math.abs(c)*dpr));
  for(let k=0;k<cols;k++){
    const u0=-R+2*R*k/cols,u1=u0+2*R/cols,p0=proj(u0,0,w),p1=proj(u1,0,w),km=(p0[2]+p1[2])/2;
    const src=vis?(u0+R)/(2*R):(R-u1)/(2*R),dx=Math.min(p0[0],p1[0]),dw=Math.abs(p1[0]-p0[0])+.6/dpr;
    fx.drawImage(face,src*fw,0,fw/cols,fw,dx,cy-R*km,dw,2*R*km);
  }
  // light falls off as the face turns away
  fx.globalCompositeOperation='source-atop';fx.setTransform(1,0,0,1,0,0);
  fx.fillStyle=`rgba(60,30,10,${(1-Math.abs(c))*.4})`;fx.fillRect(0,0,fc.width,fc.height);
  fx.globalCompositeOperation='source-over';
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(fc,0,0);ctx.restore();
  ringPart(false);
  ctx.restore();
}
function loop(t){if(visible)draw(t);requestAnimationFrame(loop)}
omaNear(cv,()=>Promise.all([load('m:oma2/logo'),load('m:oma2/cast-kc')]).then(async([l,c])=>{
  logo=l;chSvg=c; // r512: her character with white fills, rendered once to a picture
  t0=performance.now();size();new ResizeObserver(size).observe(cv);
  new IntersectionObserver(e=>{visible=e[0].isIntersecting}).observe(cv);
  if(!reduce)requestAnimationFrame(loop);
}));
})();
// the tee and the stickers: a tap shows the next one
document.querySelectorAll('.oma-shelf .tap').forEach(f=>{const imgs=[...f.querySelector('.oma-tees').children].map(c=>c.matches('picture')?c.querySelector('img'):c),dots=[...f.querySelectorAll('.oma-dots i')],nm=f.querySelector('.tname');let n=0; // r512: (a picture the build wrapped in <picture>: its img)
const go=()=>{imgs[n].classList.remove('on');dots[n].classList.remove('on');n=(n+1)%imgs.length;imgs[n].classList.add('on');dots[n].classList.add('on');nm&&(nm.textContent=imgs[n].dataset.name)};
f.addEventListener('click',go);f.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}})});
// the canvas tote
(()=>{
const cv=document.querySelector('.oma-shelf canvas.tote3d');if(!cv)return;
const ctx=cv.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const load=src=>new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.src=src});
let W=0,Hc=0,dpr=1,U=0,front=null,back=null,art=null,logo=null,t0=0,visible=true;
const CLOTH=[239,233,184],FOREST='rgb(91,51,53)';
let seed=5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function cloth(TW,TH){
  const c=document.createElement('canvas');c.width=TW;c.height=TH;const g=c.getContext('2d');
  g.fillStyle=`rgb(${CLOTH})`;g.fillRect(0,0,TW,TH);
  seed=5;
  // fine canvas weave: one-pixel warp and weft threads, tiny slubs
  for(let y=0;y<TH;y++){g.fillStyle=`rgba(${y%2?'255,252,228':'175,165,115'},${.025+rnd()*.035})`;g.fillRect(0,y,TW,1)}
  for(let x=0;x<TW;x++){g.fillStyle=`rgba(${x%2?'255,252,228':'175,165,115'},${.02+rnd()*.03})`;g.fillRect(x,0,1,TH)}
  for(let k=0;k<TW*TH/1400;k++){g.fillStyle=`rgba(150,138,90,${.05+rnd()*.07})`;g.fillRect(rnd()*TW,rnd()*TH,1+rnd()*3,1)}
  // hem at the top and a soft seam shadow at the bottom
  g.fillStyle='rgba(120,108,60,.08)';g.fillRect(0,0,TW,TH*.07);
  g.setLineDash([TW*.01,TW*.007]);g.strokeStyle='rgba(110,98,55,.5)';g.lineWidth=Math.max(1,TW*.0025);
  g.beginPath();g.moveTo(0,TH*.055);g.lineTo(TW,TH*.055);g.stroke();g.setLineDash([]);
  const sg=g.createLinearGradient(0,TH*.9,0,TH);sg.addColorStop(0,'rgba(90,80,40,0)');sg.addColorStop(1,'rgba(90,80,40,.14)');g.fillStyle=sg;g.fillRect(0,TH*.9,TW,TH*.1);
  return c;
}
let webbing=null,sc=null;
function makeWebbing(){
  // same canvas as the body: a tile cut from the body cloth (no hem or bottom shading)
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
  const src=cloth(128,512);g.drawImage(src,0,200,64,64,0,0,64,64);
  return c;
}
function printLogo(g,x,y,w){
  const h=w*849/2607,t=document.createElement('canvas');t.width=Math.ceil(w);t.height=Math.ceil(h);const x2=t.getContext('2d');
  x2.drawImage(logo,0,0,w,h);x2.globalCompositeOperation='source-in';x2.fillStyle=FOREST;x2.fillRect(0,0,w,h);
  // screen print: a touch of cloth showing through the ink
  g.save();g.globalAlpha=.93;g.drawImage(t,x,y);g.restore();
}
function faces(){
  const s=dpr*2,TW=Math.round(.62*U*s),TH=Math.round(.68*U*s);
  front=cloth(TW,TH);back=cloth(TW,TH);
  const g=front.getContext('2d');let aw=TW*.5,ah=aw*art.height/art.width;if(ah>TH*.7){ah=TH*.7;aw=ah*art.width/art.height}
  g.save();g.globalAlpha=.96;g.drawImage(art,(TW-aw)/2,TH*.56-ah/2,aw,ah);g.restore();
  const lw=TW*.38;printLogo(back.getContext('2d'),(TW-lw)/2,TH*.5-lw*849/2607/2,lw);
}
function size(){
  const b=cv.getBoundingClientRect();if(!b.width)return;
  dpr=Math.min(devicePixelRatio||1,2);W=b.width;Hc=b.height;cv.width=Math.round(W*dpr);cv.height=Math.round(Hc*dpr);
  U=Math.min(W*1.05,Hc)*.84;faces();draw(performance.now());
}
function draw(t){
  if(!front)return;
  const sec=window.__toteT!=null?window.__toteT:(t-t0)/1000,th=sec*2*Math.PI/12,phi=reduce?-.45:th-.32*Math.sin(2*th);
  const c=Math.cos(phi),sn=Math.sin(phi);
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,Hc);
  const w=.62*U,h=.68*U,d0=.012*U,B=.05*U,Dp=U*3.2,cx=W/2,cy=Hc/2+U*.08+(reduce?0:Math.sin(sec*1.3)*U*.004);
  const zb=u=>B*Math.pow(Math.max(0,Math.cos(Math.PI*u/w)),.55);
  // soft fabric: gentle vertical folds, a sagging top edge between and beside the straps, a rounded belly at the bottom
  const br=reduce?0:Math.sin(sec*1.6),zf=u=>{const e=Math.max(0,Math.cos(Math.PI*u/w));return zb(u)+U*e*(.0016*Math.sin(u/w*Math.PI*5+.8+br*.15)+.0006*Math.sin(u/w*Math.PI*11+2.1))},dz=u=>(zf(u+.5)-zf(u-.5));
  const sx=.18*w,sag=1+.12*br;
  const top=u=>{const a=Math.abs(u);return -h/2+(a<sx?h*.03*sag*Math.pow(Math.cos(Math.PI*a/(2*sx)),2):h*.02*sag*Math.pow((a-sx)/(w/2-sx),1.6))};
  const bot=u=>{const r=Math.abs(2*u/w);return h/2};
  const P=(u,v,z)=>{const X=u*c+z*sn,Z=-u*sn+z*c,k=Dp/(Dp-Z);return [cx+X*k,cy+v*k,k,Z]};
  // floor shadow
  const sh=ctx.createRadialGradient(cx,cy+h/2+U*.006,0,cx,cy+h/2+U*.006,w*.62);
  sh.addColorStop(0,'rgba(90,70,40,.24)');sh.addColorStop(.55,'rgba(90,70,40,.09)');sh.addColorStop(1,'rgba(90,70,40,0)');
  ctx.save();ctx.translate(cx,cy+h/2+U*.006);ctx.scale(1,.14);ctx.translate(-cx,-(cy+h/2+U*.006));ctx.fillStyle=sh;ctx.fillRect(cx-w,cy+h/2-U*.2,2*w,U*.5);ctx.restore();
  ctx.save();if(!reduce){const py=cy-h/2-.36*h;ctx.translate(cx,py);ctx.rotate(Math.sin(sec*.9)*.014);ctx.translate(-cx,-py)}
  // straps: flat webbing loops sewn to each face
  const strap=(side)=>{const sw=.05*U,pts=[],N=120,ux=.18*w,lh=.44*h;
    for(let i=0;i<=N;i++){const a=Math.PI*i/N,u=-ux*Math.cos(a),v=-h/2-lh*Math.sin(a)+.08*h,tu=ux*Math.sin(a),tv=-lh*Math.cos(a),tl=Math.hypot(tu,tv)||1;
      const nu=-tv/tl,nv=tu/tl,env=Math.pow(Math.sin(a),.7),wv=0;
      pts.push([u,v,nu,nv,0,a])}
    const zi=side*(zb(.18*w)+.003*U),tk=.0065*U,z=zi+side*tk;
    const edge=(zz,f)=>pts.map(([u,v,nu,nv,wz])=>P(u+nu*sw*f,v+nv*sw*f,zz+side*wz));
    const facing=side*c;const lit=facing>0?1:.78;
    if(!webbing){webbing=ctx.createPattern(makeWebbing(),'repeat');webbing.setTransform(new DOMMatrix().scale(1/(2*dpr)))}
    const poly=(E1,E2)=>{ctx.beginPath();E1.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));for(let i=E2.length-1;i>=0;i--)ctx.lineTo(E2[i][0],E2[i][1]);ctx.closePath()};
    const shade=a=>{ctx.fillStyle=webbing;ctx.fill();if(a>0){ctx.fillStyle=`rgba(60,50,20,${a})`;ctx.fill()}};
    // thick webbing: inner layer, the two rolled edges, then the outer layer on top
    const Ai=edge(zi,.5),Bi=edge(zi,-.5),A=edge(z,.5),Bp=edge(z,-.5);
    poly(Ai,Bi);shade(.28);
    // rounded rims: each long edge is a soft tube as thick as the webbing
    const zm=(zi+z)/2,tw=tk*pts[0].length*0+tk*Dp/(Dp)*1;
    for(const f of [.5,-.5]){const E=edge(zm,f);const path=()=>{ctx.beginPath();E.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]))};
      ctx.lineCap='round';ctx.lineJoin='round';
      path();ctx.strokeStyle='rgba(150,140,95,.7)';ctx.lineWidth=tw+.6;ctx.stroke();
      path();ctx.strokeStyle=`rgb(${Math.round(CLOTH[0]*lit*.96)},${Math.round(CLOTH[1]*lit*.96)},${Math.round(CLOTH[2]*lit*.96)})`;ctx.lineWidth=tw;ctx.stroke();
      path();ctx.strokeStyle=`rgba(250,246,215,${.45*lit})`;ctx.lineWidth=tw*.3;ctx.stroke();ctx.lineCap='butt'}
    poly(A,Bp);shade(1-lit);
    // soft fold shading along the webbing: painted on a white layer, multiplied in, so segments never band
    if(!sc)sc=document.createElement('canvas');if(sc.width!==cv.width||sc.height!==cv.height){sc.width=cv.width;sc.height=cv.height}
    const g2=sc.getContext('2d');g2.setTransform(1,0,0,1,0,0);g2.fillStyle='#fff';g2.fillRect(0,0,sc.width,sc.height);g2.setTransform(ctx.getTransform());
    const bands=[[-.5,-.3,.07],[-.3,.3,0],[.3,.5,.09]],Fs=bands.map(([f0,f1])=>[edge(z,f0),edge(z,f1)]);
    for(let i=0;i<N;i++){const a=pts[i][5],fold=.11*Math.pow(Math.max(0,Math.sin(a*5+side*.8+1.1)),3)+.07*Math.pow(Math.max(0,Math.sin(a*9+2.3)),4)+.05*Math.pow(Math.sin(a),6);
      bands.forEach(([,,e],j)=>{const d=.45*(fold+e),[E0,E1]=Fs[j];g2.beginPath();g2.moveTo(E0[i][0],E0[i][1]);g2.lineTo(E0[i+1][0],E0[i+1][1]);g2.lineTo(E1[i+1][0],E1[i+1][1]);g2.lineTo(E1[i][0],E1[i][1]);g2.closePath();
        g2.fillStyle=`rgb(${Math.round(255-d*190)},${Math.round(255-d*200)},${Math.round(255-d*235)})`;g2.fill();g2.strokeStyle=g2.fillStyle;g2.lineWidth=.6;g2.stroke()})}
    ctx.save();poly(A,Bp);ctx.clip();ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='multiply';ctx.filter=`blur(${1.6*dpr}px)`;ctx.drawImage(sc,0,0);ctx.filter='none';ctx.restore();
    ctx.strokeStyle='rgba(120,108,60,.4)';ctx.lineWidth=.7;ctx.stroke();
    // ribs and edge stitching along the webbing
    const line=(f,dash,a,lw)=>{ctx.beginPath();pts.forEach(([u,v,nu,nv,wz],i)=>{const q=P(u+nu*sw*f,v+nv*sw*f,z+side*wz);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])});ctx.setLineDash(dash);ctx.strokeStyle=`rgba(110,98,55,${a})`;ctx.lineWidth=lw;ctx.stroke();ctx.setLineDash([])};
        line(.38,[1.6,1.4],.5,.6);line(-.38,[1.6,1.4],.5,.6);
    // stitched box where the strap meets the bag
    for(const end of [0,N]){const [u,v]=pts[end];const q=[P(u-sw/2,v-.0*h,z),P(u+sw/2,v,z),P(u+sw/2,v+.07*h,z),P(u-sw/2,v+.07*h,z)];
      ctx.beginPath();q.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle=webbing;ctx.fill();if(lit<1){ctx.fillStyle=`rgba(60,50,20,${1-lit})`;ctx.fill()}
      ctx.setLineDash([2,2]);ctx.strokeStyle='rgba(110,98,55,.6)';ctx.lineWidth=.7;ctx.stroke();ctx.beginPath();ctx.moveTo(q[0][0],q[0][1]);ctx.lineTo(q[2][0],q[2][1]);ctx.moveTo(q[1][0],q[1][1]);ctx.lineTo(q[3][0],q[3][1]);ctx.stroke();ctx.setLineDash([])}
  };
  const nearSide=c>=0?1:-1;
  strap(-nearSide);
  // body: thin vertical slices of both faces, far ones first
  const cols=Math.max(40,Math.round(w*dpr/2)),quads=[],vis={1:[],'-1':[]};
  for(const side of [1,-1]){const tex=side>0?front:back,TW=tex.width,TH=tex.height;
    for(let i=0;i<cols;i++){const u0=-w/2+w*i/cols,u1=u0+w/cols,um=(u0+u1)/2;
      const z0=side*zf(u0),z1=side*zf(u1);const nx=-dz(um),nz=side;const nl=Math.hypot(nx,nz);
      const rnz=(-nx*sn+nz*c)/nl,rnx=(nx*c+nz*sn)/nl;if(rnz<=0)continue;
      const p0=P(u0,0,z0),p1=P(u1,0,z1);
      const src=side>0?(u0+w/2)/w:(w/2-u1)/w;
      const lit=.5+.5*Math.max(0,-.45*rnx+.85*rnz);
      p0.u=u0;p1.u=u1;vis[side].push({p0,p1,lit});
      quads.push({Z:(p0[3]+p1[3])/2,draw:()=>{
        const x=Math.min(p0[0],p1[0]),ww=Math.abs(p1[0]-p0[0])+.7/dpr,km=(p0[2]+p1[2])/2;
        const tv=top(um),bv=bot(um),a=-h/2+.16*h,b=-h/2+.86*h,sw2=TW/cols,sx2=src*TW;
        ctx.drawImage(tex,sx2,0,sw2,TH*.16,x,cy+tv*km,ww,(a-tv)*km+.5);
        ctx.drawImage(tex,sx2,TH*.16,sw2,TH*.7,x,cy+a*km,ww,(b-a)*km+.5);
        const kz=Dp/(Dp+um*sn);ctx.drawImage(tex,sx2,TH*.86,sw2,TH*.14,x,cy+b*km,ww,bv*kz-b*km);
      }})}}
  // side seams where front and back meet
  for(const u of [-w/2,w/2]){const a=P(u,top(u),0),b=P(u,bot(u),0);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.strokeStyle='rgba(120,108,60,.45)';ctx.lineWidth=2.4;ctx.stroke()}
  quads.sort((a,b)=>a.Z-b.Z).forEach(q=>q.draw());
  // shading as one smooth gradient per face, clipped to the visible part, so slices never band
  for(const side of [1,-1]){const L=vis[side];if(L.length<2)continue;
    const pts=[];L.forEach(q=>{pts.push(q.p0,q.p1)});pts.sort((a,b)=>a[0]-b[0]);
    const xa=pts[0][0],xb=pts[pts.length-1][0];if(xb-xa<1)continue;
    ctx.save();ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(q[0],cy+top(q.u)*q[2]):ctx.moveTo(q[0],cy+top(q.u)*q[2]));
    for(let i=pts.length-1;i>=0;i--)ctx.lineTo(pts[i][0],cy+bot(pts[i].u)*Dp/(Dp+pts[i].u*sn));ctx.closePath();ctx.clip();
    const gd=ctx.createLinearGradient(xa,0,xb,0),step=Math.max(1,Math.floor(L.length/90));
    const S=L.map(q=>({x:(q.p0[0]+q.p1[0])/2,lit:q.lit})).sort((a,b)=>a.x-b.x);
    for(let i=0;i<S.length;i+=step){const q=S[i],o=Math.min(1,Math.max(0,(q.x-xa)/(xb-xa))),dark=Math.max(0,.82-q.lit)*.6,hi=q.lit>.9?(q.lit-.9)*.6:0;
      gd.addColorStop(o,hi?`rgba(255,253,235,${hi})`:`rgba(60,50,20,${dark})`)}
    ctx.fillStyle=gd;ctx.fillRect(xa-2,cy-h,xb-xa+4,2*h);ctx.restore()}
  strap(nearSide);
  ctx.restore();
}
function loop(t){if(visible)draw(t);requestAnimationFrame(loop)}
omaNear(cv,()=>Promise.all([load('m:oma2/mascot-flower'),load('m:oma2/logo')]).then(([a,l])=>{
  art=a;logo=l;t0=performance.now();size();new ResizeObserver(size).observe(cv);
  new IntersectionObserver(e=>{visible=e[0].isIntersecting}).observe(cv);
  if(!reduce)requestAnimationFrame(loop);
}));
})();
// r513-r517: the closing picture comes up over the card that holds the menu, a little faster than the page, and locks on its
// bottom corners (Daniel: "poza de la final să intre cu paralax peste ultimul fold"; "cu marginea decupată peste foldul de
// deasupra"; r517: "întâi să apuci să îl vezi pe el, apoi să fie acoperit": it waits below that card until the card's foot
// reaches the bottom of the screen, so the menu is seen whole first, and is locked by the time the foot is a little under halfway up)
// (Daniel 17 Dec: "să fie inclusă în chenar și odată cu ea să urce și chenarul negru al boxului, să se micșoreze și să se
// strângă"): the picture no longer slides below the card; the card itself is lent the picture's room under the menu (its
// min-height), so the picture is always inside its frame, foot on the card's foot, and as the page scrolls the card draws in
// and the frame rises with the picture until it holds just the menu with the picture over its lower part
(()=>{
const card=document.getElementById('result');if(!card||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const prev=card.previousElementSibling;if(!prev)return;
card.classList.add('oma-px');
let ov=0,nat=0,ext=-1,ticking=false;
const measure=()=>{prev.style.minHeight='';nat=prev.offsetHeight;ov=parseFloat(getComputedStyle(card).marginTop)*-1||0;ext=-1;upd()};
const upd=()=>{ticking=false;const vh=innerHeight,cb=prev.getBoundingClientRect().top+nat; // the card's own foot, without the lent room
  const p=Math.min(1,Math.max(0,(vh-cb)/(vh*.55))),k=1-Math.pow(1-p,1.6);
  const t=Math.round((1-k)*ov); // at the start the picture sits wholly under the menu (its height and the gap), at the end locked
  if(t!==ext){ext=t;prev.style.minHeight=t?(nat+t)+'px':''}};
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(upd)}},{passive:true});
addEventListener('resize',measure);addEventListener('load',measure);measure();
prev.querySelectorAll('img').forEach(i=>{if(!i.complete)i.addEventListener('load',measure,{once:true})}); // (the menu photo is lazy: the card's own height changes when it arrives)
})();
// the forest folk on the hills
(()=>{
// soft ground shadows under each of the forest folk, placed at their feet once the drawing has loaded
const m=document.querySelector('.oma-meadow');if(!m)return;
const R=1344/756;
m.querySelectorAll('.folk').forEach(f=>{
  const sh=document.createElement('span');sh.className='shade';sh.setAttribute('aria-hidden','true');m.querySelector('.marks').after(sh); // r512: after the drawn marks, under every figure (a figure may sit inside a <picture>)
  const place=()=>{const w=parseFloat(f.style.width),l=parseFloat(f.style.left),t=parseFloat(f.style.top);
    const ar=(f.naturalHeight/f.naturalWidth)||1;const h=w*ar*R;
    const k=+(f.dataset.sw||.8),ox=+(f.dataset.sx||-.06),oy=+(f.dataset.sy||0);
    sh.style.left=(l+w/2+ox*w)+'%';sh.style.top=(t+h*(.975+oy))+'%';sh.style.width=(w*k)+'%';if(f.dataset.sa)sh.style.aspectRatio=f.dataset.sa;
    sh.style.setProperty('--gd',f.style.getPropertyValue('--gd'));};
  f.complete&&f.naturalWidth?place():f.addEventListener('load',place,{once:true});
  new MutationObserver(place).observe(f,{attributes:true,attributeFilter:['style']});
});
})();
(()=>{
// the forest folk grow out of the hills one by one when the photo comes into view, back ones first.
// IntersectionObserver works even when the page sits inside a viewer that does the scrolling.
const m=document.querySelector('.oma-meadow');if(!m||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const folk=[...m.querySelectorAll('.folk')].sort((a,b)=>parseFloat(a.style.top)-parseFloat(b.style.top));
folk.forEach((f,i)=>f.style.setProperty('--gd',(i*110)+'ms'));m.classList.add('pre');
new IntersectionObserver(es=>es.forEach(e=>{if(e.intersectionRatio>=.3)m.classList.add('grown');else if(!e.isIntersecting)m.classList.remove('grown')}),{threshold:[0,.3]}).observe(m);
})();

// r515: the #înjurultău ring sticker turns up over the seam when it comes into view, then turns slowly
(()=>{const st=document.querySelector('.oma-ringstk');if(!st)return;if(!('IntersectionObserver' in window)){st.classList.add('in');return}
const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();st.classList.add('in')}},{threshold:.4});io.observe(st)})();

// r516: the posts row slides sideways as the page scrolls past it (from when it comes in at the bottom to when it leaves at the top); a swipe still works
(()=>{const t=document.querySelector('.oma-igtrack');if(!t||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
let tick=false;const go=()=>{tick=false;const r=t.getBoundingClientRect(),vh=innerHeight,max=t.scrollWidth-t.clientWidth;if(max<=0)return;
  const p=Math.min(1,Math.max(0,(vh-r.top)/(vh+r.height)));t.scrollLeft=p*max};
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(go)}},{passive:true});addEventListener('resize',go);go()})();
