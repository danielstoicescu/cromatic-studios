/* Two Minutes case, test v3: scroll-linked moments. One rAF per scroll, transforms and custom properties only.
   - [data-px]   pictures drift a little inside their frames (parallax)
   - [data-drift] the big label titles drift the other way, so title and box separate as you pass
   - [data-pip]  Silent Punch: the close-up opens out of the corner (--pp 0..1)
   - .tm-tower   the pinned tower: --tower-p 0..1 on #tm-tower-scene (for Luca's label scene) and the
                 staircase title lights line by line with the same progress
   Reduced motion: nothing moves, everything is shown in its final state. */
(function(){
  var d=document,rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var px=[].slice.call(d.querySelectorAll('[data-px]'));
  var dr=[].slice.call(d.querySelectorAll('[data-drift]'));
  var pip=[].slice.call(d.querySelectorAll('[data-pip]'));
  var tower=d.querySelector('.tm-tower'),scene=d.getElementById('tm-tower-scene');
  var stair=tower?[].slice.call(tower.querySelectorAll('.tm-stair>span')):[];
  var clamp=function(v,a,b){return v<a?a:v>b?b:v};
  // the film peek steps aside while the domino or the tower scene fills the screen
  if('IntersectionObserver' in window){
    var on=new Set();
    var io=new IntersectionObserver(function(es){es.forEach(function(e){e.isIntersecting?on.add(e.target):on.delete(e.target)});d.documentElement.classList.toggle('tm-scene-on',on.size>0)},{rootMargin:'-20% 0px -20% 0px'});
    [d.getElementById('tm-domino-scene'),tower].forEach(function(el){el&&io.observe(el)});
  }
  if(rm){if(scene)scene.style.setProperty('--tower-p','1');pip.forEach(function(p){var f=p.querySelector('.tm-pip3');f&&f.style.setProperty('--pp','0')});return}
  var vh=innerHeight,raf=0;
  function run(){
    raf=0;vh=innerHeight;
    px.forEach(function(el){
      var box=(el.closest('.frame,figure')||el).getBoundingClientRect();
      if(box.bottom<-100||box.top>vh+100)return;
      var k=clamp((box.top+box.height/2-vh/2)/vh,-1,1);
      el.style.setProperty('--py',(k*-box.height*.025).toFixed(1)+'px');
    });
    dr.forEach(function(el){
      var r=el.getBoundingClientRect();
      if(r.bottom<-200||r.top>vh+200)return;
      var k=clamp((r.top+r.height/2-vh/2)/vh,-1,1);
      el.style.setProperty('--dy',(k*Math.min(70,vh*.08)).toFixed(1)+'px');
    });
    pip.forEach(function(sec){
      var f=sec.querySelector('.tm-pip3');if(!f)return;
      var r=f.getBoundingClientRect();
      if(r.bottom<0||r.top>vh)return;
      // 0 while the frame's top is in the lower part of the screen, 1 once the frame sits a little above centre
      var p=clamp((vh*.86-r.top)/(vh*.62),0,1);
      p=p*p*(3-2*p);
      f.style.setProperty('--pp',p.toFixed(3));
    });
    if(tower){
      var t=tower.getBoundingClientRect(),room=t.height-vh;
      var p2=room>0?clamp(-t.top/room,0,1):1;
      if(scene)scene.style.setProperty('--tower-p',p2.toFixed(3));
      tower.style.setProperty('--tower-p',p2.toFixed(3));
      var n=stair.length;
      stair.forEach(function(s,i){
        var a=clamp(p2*1.3*n-(i-1),0,1);
        s.style.setProperty('--o',(.3+.7*a).toFixed(2));
      });
    }
  }
  function req(){if(!raf)raf=requestAnimationFrame(run)}
  addEventListener('scroll',req,{passive:true});
  addEventListener('resize',req);
  addEventListener('load',req);
  run();
})();
