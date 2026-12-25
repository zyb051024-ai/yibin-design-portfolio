(() => {
  'use strict';
  const root=document.documentElement;
  const fine=matchMedia('(pointer:fine) and (hover:hover) and (prefers-reduced-motion:no-preference) and (forced-colors:none)');
  const active=()=>fine.matches && !root.hasAttribute('data-paused') && !document.querySelector('dialog[open]');
  let pending=null,hover=null,frame=0;
  const clamp=n=>Math.min(1,Math.max(-1,n));
  function clear(){
    cancelAnimationFrame(frame);
    frame=0;
    if(hover){
      hover.removeAttribute('data-follow');
      for(const name of ['--u','--v'])hover.style.removeProperty(name);
    }
    hover=pending=null;
  }
  function update(){
    frame=0;
    if(!pending || !active())return clear();
    const {el,x,y}=pending;
    const rect=el.getBoundingClientRect();
    if(!rect.width || !rect.height || rect.bottom<0 || rect.top>innerHeight)return clear();
    if(hover!==el){clear();hover=el;pending={el,x,y}}
    el.dataset.follow='';
    el.style.setProperty('--u',clamp((x-rect.left)/rect.width*2-1).toFixed(3));
    el.style.setProperty('--v',clamp((y-rect.top)/rect.height*2-1).toFixed(3));
  }
  const selector='.portfolio-card .art,.card-heading svg,.primary,.resume-link,.case-actions .cta,.sky-play,.lumina .scene,.fold .scene,.niufit .scene';
  document.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||!fine.matches)return clear();
    const el=e.target.closest(selector);
    if(!el)return clear();
    pending={el,x:e.clientX,y:e.clientY};
    if(!frame)frame=requestAnimationFrame(update);
  },{passive:true});
  document.addEventListener('pointerout',e=>{if(!e.relatedTarget)clear()});
  for (const event of ['blur','pagehide','scroll','resize'])addEventListener(event,clear,{passive:true});
  document.addEventListener('motionchange',clear);
  fine.addEventListener('change',clear);
  document.addEventListener('keydown',e=>{if(e.key==='Tab')clear()});
  // A downward swipe on the handle dismisses the sheet without blocking scrolling.
  const sheet=document.getElementById('project-index');
  const grip=sheet.querySelector('.index-head');
  let start;
  grip.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='touch' || e.target.closest('button') || sheet.scrollTop>0)return;
    grip.setPointerCapture(e.pointerId);
    start=e.clientY;
  });
  grip.addEventListener('pointermove',e=>{
    if(start!=null && !root.hasAttribute('data-paused') && !matchMedia('(prefers-reduced-motion:reduce)').matches)
      sheet.style.translate='0 '+Math.min(100,Math.max(0,e.clientY-start)*.6)+'px';
  });
  for (const event of ['pointercancel','pointerup','lostpointercapture'])grip.addEventListener(event,e=>{
    if(start==null)return;
    if(event==='pointerup' && e.clientY-start>65)sheet.querySelector('.index-close').click();
    start=null;sheet.style.removeProperty('translate');
  });
})();
