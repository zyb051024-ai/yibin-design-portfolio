// Both views reuse the same anchors. Remember which project is in view per collection.
(() => {
  'use strict';
  const root=document.documentElement;
  const groups=[...document.querySelectorAll('.portfolio-projects')];
  const active=()=>groups.find(group=>!group.hidden);
  const controls=document.querySelector('.collections');
  const switcher=controls.querySelector('.switch');
  const buttons=[...switcher.querySelectorAll('button')];
  const bar=document.querySelector('.gallery-nav');
  const [prev,next]=bar.querySelectorAll('button');
  const counter=bar.querySelector('output');
  const header=document.querySelector('.nav');
  const title=document.querySelector('#work-title');
  const narrow=matchMedia('(max-width:580px)');
  const books=[...controls.querySelectorAll('.book-link')];
  function placeBooks(){
    if(narrow.matches)title.after(...books);
    else controls.append(...books);
  }
  placeBooks();
  narrow.addEventListener('change',placeBooks);
  const prefersStill=matchMedia('(prefers-reduced-motion:reduce)');
  const animate=()=>!root.hasAttribute('data-paused')&&!prefersStill.matches;
  const storage='yibin-edition:'+location.pathname;
  const gallery=()=>root.dataset.layout==='gallery';
  const tracks=new WeakMap(groups.map(group=>[group,0]));
  const cards=group=>[...group.children];
  const key=entry=>entry.querySelector('.portfolio-card').dataset.key;
  const indexOf=(group,name)=>cards(group).findIndex(item=>key(item)===name);
  const label=n=>String(n).padStart(2,'0');
  let frame=0,transition;
  // Do not lose a selected project to a neighbouring row on tall screens.
  let pinned=null;
  function pin(group,index){
    pinned={group,index,y:scrollY};
    mark(group,index);
  }
  function centered(group){
    const bounds=group.getBoundingClientRect();
    const x=bounds.left+bounds.width/2;
    const distances=cards(group).map(entry=>{
      const r=entry.getBoundingClientRect();
      return Math.abs(r.left+r.width/2-x);
    });
    return distances.indexOf(Math.min(...distances));
  }
  function visibleRow(group){
    if(pinned?.group===group && Math.abs(scrollY-pinned.y)<2)return pinned.index;
    pinned=null;
    const top=Math.max(header.offsetHeight,controls.getBoundingClientRect().bottom);
    const y=(Math.min(top,innerHeight)+innerHeight)/2;
    const distances=cards(group).map(entry=>{
      const r=entry.getBoundingClientRect();
      if(r.bottom<=top || r.top>=innerHeight)return Infinity;
      return Math.abs(r.top+r.height/2-y);
    });
    const closest=Math.min(...distances);
    if(!Number.isFinite(closest))return tracks.get(group);
    const preferred=tracks.get(group);
    return distances[preferred]<closest+16?preferred:distances.indexOf(closest);
  }
  function mark(group,index){
    if(index<0 || !group.children[index])return;
    tracks.set(group,index);
    group.dataset.current=key(group.children[index]);
  }
  function update(){
    frame=0;
    const group=active();
    if(gallery()){
      const i=centered(group);
      mark(group,i);
      cards(group).forEach((el,j)=>el.toggleAttribute('data-side',j!==i));
      const value=label(i+1)+' / '+label(group.children.length);
      if(counter.value!==value)counter.value=value;
      prev.disabled=i===0;
      next.disabled=i===group.children.length-1;
    } else mark(group,visibleRow(group));
    document.dispatchEvent(new Event('layoutshift'));
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(update)}
  function seek(group,i,instant=false){
    const entry=group.children[i];
    if(!entry)return;
    if(!gallery()){pin(group,i);schedule();return;}
    mark(group,i);
    if(gallery()){
      const item=entry.getBoundingClientRect(),r=group.getBoundingClientRect();
      const distance=item.left-r.left+(item.width-r.width)/2;
      const jump=instant||!animate()||Math.abs(distance)>entry.offsetWidth*1.6;
      if(Math.abs(distance)>=1)group.scrollTo({left:group.scrollLeft+distance,behavior:jump?'instant':'smooth'});
    }
    schedule();
  }
  function layout(mode,interact,keyboard=false){
    const group=active(),fromGallery=gallery();
    const i=interact?(fromGallery?centered(group):visibleRow(group)):tracks.get(group);
    transition?.cancel();
    document.dispatchEvent(new Event('layoutstart'));
    pinned=null;
    root.dataset.layout=mode;
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(mode===b.dataset.view)));
    bar.hidden=!gallery();
    if(!gallery()){
      cards(group).forEach(entry=>entry.removeAttribute('data-side'));
      group.scrollLeft=0;
    }
    seek(group,i,true);
    if(interact){
      // Change the scroll position before painting, never scroll past intermediate rows.
      const entry=group.children[i];
      const offset=header.offsetHeight;
      const toolbar=getComputedStyle(controls).position==='sticky'?controls.offsetHeight:0;
      const margin=innerWidth<=720?16:24;
      const target=gallery()?bar:entry;
      const room=innerHeight-offset-toolbar;
      const first=group.firstElementChild;
      const onFirstRow=Math.abs(first.offsetTop-entry.offsetTop)<4;
      let top=target.getBoundingClientRect().top-offset-toolbar-margin;
      if(gallery()){
        const need=entry.getBoundingClientRect().bottom-offset;
        if(need<=room && bar.getBoundingClientRect().top>=offset+toolbar)top=0;
        else top=bar.getBoundingClientRect().top-offset-toolbar-4;
      }else if(onFirstRow && top>=0 && entry.getBoundingClientRect().bottom<innerHeight)top=0;
      if(Math.abs(top)>1)window.scrollBy({top,behavior:'instant'});
      pin(group,i);
      if(keyboard)entry.querySelector('a').focus({preventScroll:true});
      if(animate())transition=group.animate([{opacity:.45},{opacity:1}],{duration:260,easing:'ease-out'});
      try{sessionStorage.setItem(storage,mode)}catch{}
    }
    schedule();
  }
  switcher.hidden=false;
  for(const b of buttons)b.addEventListener('click',e=>{
    if(root.dataset.layout!==b.dataset.view)layout(b.dataset.view,true,e.detail===0);
  });
  prev.addEventListener('click',()=>seek(active(),tracks.get(active())-1));
  next.addEventListener('click',()=>seek(active(),tracks.get(active())+1));
  for(const group of groups){
    group.addEventListener('scroll',schedule,{passive:true});
    group.addEventListener('seek',e=>seek(group,indexOf(group,e.detail),true));
    function choose(e){
      const entry=e.target.closest('.entry');
      if(gallery()||!entry||group.dataset.current===key(entry))return;
      pin(group,cards(group).indexOf(entry));
      schedule();
    }
    group.addEventListener('pointermove',choose,{passive:true});
    group.addEventListener('pointerdown',choose,{passive:true});
    group.addEventListener('keydown',e=>{
      if(!gallery()||e.ctrlKey||e.metaKey||e.altKey||!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
      e.preventDefault();
      const index=cards(group).indexOf(e.target.closest('.entry'));
      const last=group.children.length-1;
      const i=({Home:0,End:last,ArrowRight:Math.min(last,index+1),ArrowLeft:Math.max(0,index-1)})[e.key];
      if(index===i)seek(group,i);
      else group.children[i].querySelector('a').focus({preventScroll:true});
    });
    group.addEventListener('focusin',e=>{
      if(!gallery())choose(e);
      else if(e.target.matches(':focus-visible'))seek(group,cards(group).indexOf(e.target.closest('.entry')));
    });
  }
  document.addEventListener('categorychange',()=>{
    transition?.cancel();
    pinned=null;
    if(gallery())seek(active(),tracks.get(active()),true);
    schedule();
  });
  addEventListener('resize',()=>{pinned=null;if(gallery())seek(active(),tracks.get(active()),true);schedule()});
  addEventListener('scroll',()=>{if(!gallery())schedule()},{passive:true});
  let initial;
  try{initial=sessionStorage.getItem(storage)}catch{}
  layout(initial==='gallery'?'gallery':'spread',false);
})();

