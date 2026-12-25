(() => {
  'use strict';
  const projects = [["space", "先摆为敬", "空间规划小程序", "#b9d39c", "#f7f5ed"],
    ["nachiyue", "纳齿悦", "口腔护理小程序", "#76d7ff", "#f0faff"],
    ["movie", "观影灵感", "电影推荐应用", "#98b6ff", "#0a101e"],
    ["coffee", "咖啡口味推荐", "小程序点单", "#efc7aa", "#fbf5ed"],
    ["wear", "织序", "数字衣橱", "#c1bafa", "#f5f5ff"],
    ["sky-post", "云朵邮局", "像素游戏 · 开源改编", "#ffdc78", "#0c1b36"],
    ["anniversary", "校庆视觉识别", "品牌 VI 提案", "#ff9a97", "#180c10"],
    ["sheyi", "畲衣三色", "书籍设计 · 160 页", "#eac9a2", "#141212"],
    ["lumina", "Lumina", "夜行护肩 · 概念设计", "#ffca88", "#14111e"],
    ["niufit", "小牛健身", "双十一活动海报", "#ff907c", "#190f10"],
    ["zhejiaren", "浙家人健身", "门店运营 · 已投入使用", "#c6e66d", "#11150e"],
    ["fold", "折角咖啡机", "课程设计延展", "#e7c2a1", "#faf7f3"]];

  const root = document.documentElement;
  const current = root.dataset.project || '';
  const home = !current;
  const base = new URL('.', document.currentScript.src);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(pointer:fine) and (hover:hover)');
  const motion = () => !reduce.matches && !root.hasAttribute('data-paused');
  const easing = 'cubic-bezier(.22,1,.36,1)';
  const project = key => projects.find(([id]) => key===id);
  // On light pages use a darker tint of the destination cover for legible text.
  const nextLink=document.querySelector('.case .next[data-key]');
  const tint=project(nextLink?.dataset.key)?.[3];
  if(tint)nextLink.style.setProperty('--next-accent',root.dataset.mode==='light'?
    'color-mix(in srgb,'+tint+' 42%,#18141c)':tint);
  const section = key => projects.findIndex(([id]) => key===id) >= 6 ? 1 : 0;
  const count = n => String(n+1).padStart(2,'0');
  const activeGroup = () => home ? Number(document.querySelector('[data-filter="visual"]').hasAttribute('aria-current')) : section(current);
  const directory = document.createElement('dialog');
  directory.id='project-index';
  directory.setAttribute('aria-labelledby','index-title');
  directory.innerHTML =
    '<div class="index-inner"><div class="index-head"><h2 id="index-title">项目索引</h2>'+
    '<button type="button" class="index-close" aria-label="关闭项目索引" autofocus><svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m4 4 12 12M4 16 16 4"/></svg></button></div>'+
    '<div class="index-cats" role="group" aria-label="按类别浏览项目"><button type="button">UI 与交互 <small>06</small></button>'+
    '<button type="button">视觉与产品 <small>06</small></button></div><div class="index-items"></div></div>';
  document.body.append(directory);
  const trigger = document.querySelector('.index-trigger');
  const tabs = [...directory.querySelectorAll('.index-cats button')];
  const items = directory.querySelector('.index-items');
  const rail = document.createElement('aside');
  rail.className='project-rail';
  rail.setAttribute('aria-label','快速切换项目');
  rail.innerHTML='<div class="rail-list"></div><button class="rail-more" type="button" aria-label="全部项目" aria-haspopup="dialog" aria-controls="project-index">'+trigger.querySelector('svg').outerHTML+'</button>';
  document.body.append(rail);
  const listings=rail.querySelector('.rail-list');
  function projectLinks(group, compact) {
    const fragment=document.createDocumentFragment();
    projects.forEach(([key,name,kind,colour],i)=>{
      if (Math.floor(i/6)!==group) return;
      const link=document.createElement('a');
      link.href=new URL(key+'.html',base).href;
      link.dataset.key=key;
      link.style.setProperty('--project-color',colour);
      if (key===current) link.setAttribute('aria-current','page');
      link.innerHTML='<span class="item-no">'+count(i)+'</span><span class="item-name">'+name+
        (compact?'':'<small>'+kind+'</small>')+'</span>'+(compact?'':'<span class="item-arrow" aria-hidden="true">↗</span>');
      if(compact) link.setAttribute('aria-label',count(i)+' '+name);
      {
        const thumb=document.createElement('span');
        thumb.className='item-thumb';
        const img=new Image(206,134);
        img.alt='';
        img.decoding='async';
        img.src=new URL('assets/index-previews/'+key+'.webp',base).href;
        thumb.append(img);
        link.querySelector('.item-name').before(thumb);
      }
      fragment.append(link);
    });
    return fragment;
  }
  function list(group) {
    tabs.forEach((button,i)=>button.setAttribute('aria-pressed',String(group===i)));
    items.replaceChildren(projectLinks(group,false));
    if (directory.open) directory.scrollTop=0;
  }
  let source;
  function openDirectory(event) {
    source=event.currentTarget;
    list(activeGroup());
    directory.showModal();
    directory.scrollTop=0;
  }
  trigger.hidden=false;
  trigger.addEventListener('click',openDirectory);
  rail.querySelector('button').addEventListener('click',openDirectory);
  function closeIndex(){
    if (!directory.open || directory.classList.contains('closing')) return;
    if (!motion() || !directory.animate) return directory.close();
    directory.classList.add('closing');
    const end=directory.animate([{opacity:1},{opacity:0,transform:'translateY(14px) scale(.98)'}],
      {duration:165,easing:'ease-in'});
    const finish=()=>{directory.classList.remove('closing');if(directory.open)directory.close()};
    end.finished.then(finish,finish);
  }
  directory.querySelector('.index-close').addEventListener('click',closeIndex);
  directory.addEventListener('cancel',event=>{event.preventDefault();closeIndex()});
  directory.addEventListener('click',e=>{
    if (e.target===directory) closeIndex();
    if (e.target.closest('a[aria-current]') && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      directory.close();
      window.scrollTo({top:0,behavior:motion()?'smooth':'instant'});
    }
  });
  directory.addEventListener('close',()=>source?.focus({preventScroll:true}));
  tabs.forEach((button,i)=>button.addEventListener('click',()=>list(i)));
  if(!home) {
    const small=trigger.cloneNode(true);
    small.classList.add('chapter-index');
    small.addEventListener('click',openDirectory);
    document.querySelector('.case-nav')?.append(small);
  }
  const work=document.getElementById('work');
  let railGroup=-1, trackFrame=0, preferred='';
  function mark(index){
    if(index<0)return;
    const selected=listings.children[index];
    listings.style.setProperty('--track',index+'');
    listings.style.setProperty('--tint',selected.style.getPropertyValue('--project-color'));
    for (const row of listings.children) row.classList.toggle('in-view',row===selected);
  }
  function updateRail(){
    trackFrame=0;
    const group=activeGroup();
    if (railGroup!==group) {
      listings.replaceChildren(projectLinks(group,true));
      railGroup=group;
    }
    const bounds=work?.getBoundingClientRect();
    const show=!home || (bounds.top<innerHeight*.4 && bounds.bottom>innerHeight*.5);
    rail.hidden=!show;
    if (!home) {mark(projects.findIndex(p=>p[0]===current)%6);return;}
    if (!show) return;
    const active=work.querySelector('.portfolio-projects:not([hidden])');
    const id=active.dataset.current||preferred;
    const index=[...listings.children].findIndex(row=>row.dataset.key===id);
    mark(Math.max(index,0));
  }
  function queueRail() {
    if (!trackFrame) trackFrame=requestAnimationFrame(updateRail);
  }
  updateRail();
  if(home) {
    // edition.js tracks the visible project and emits layoutshift on scroll.
    addEventListener('resize',queueRail);
    document.addEventListener('layoutshift',queueRail);
    new MutationObserver(queueRail).observe(work.querySelector('.collections nav'),{subtree:true,attributes:true,attributeFilter:['aria-current']});
  }
  rail.addEventListener('keydown',e=>{
    if(e.key==='Escape') {
      rail.classList.add('collapsed');
      rail.querySelector(':focus')?.blur();
    }
  });
  rail.addEventListener('pointerleave',()=>rail.classList.remove('collapsed'));
  rail.addEventListener('focusin',()=>rail.classList.remove('collapsed'));

  // Keep the native pointer for text, controls in dialogs, touch, and reduced motion.
  const cursor=document.createElement('div');
  cursor.className='studio-cursor';
  cursor.setAttribute('aria-hidden','true');
  cursor.innerHTML='<span class="cursor-body"><span></span></span>';
  document.body.append(cursor);
  const dot=document.createElement('div');
  dot.className='cursor-point';
  dot.setAttribute('aria-hidden','true');
  document.body.append(dot);
  const label=cursor.querySelector('.cursor-body span');
  const contrast=matchMedia('(forced-colors:active)');
  let x=0,y=0,tx=0,ty=0,pointerFrame=0,last,lastTime=0,view=false;
  function stopPointer(){
    root.classList.remove('has-pointer');
    cursor.classList.remove('view','pressed');
    cancelAnimationFrame(pointerFrame);
    last=undefined;pointerFrame=0;lastTime=0;view=false;
  }
  function follow(time){
    pointerFrame=0;
    // Equal convergence time on 60 and 120 Hz displays, with a limit on the trailing distance.
    const elapsed=lastTime ? Math.min(48,Math.max(1,time-lastTime)) : 16;
    lastTime=time;
    const dx=tx-x,dy=ty-y;
    const trail=Math.min(Math.exp(-elapsed/34),(view?18:32)/Math.max(1,Math.hypot(dx,dy)));
    x=tx-dx*trail;
    y=ty-dy*trail;
    const done=Math.abs(tx-x)+Math.abs(ty-y)<.2;
    if(done){ x=tx;y=ty;lastTime=0; }
    cursor.style.transform='translate3d('+x+'px,'+y+'px,0)';
    if(!done)pointerFrame=requestAnimationFrame(follow);
  }
  function point(e) {
    if(e.pointerType!=='mouse' || !fine.matches || !motion() || contrast.matches ||
       e.target.closest('dialog,textarea,input,select,iframe,video,[contenteditable],.email,.card-heading h3,.card-meta,.portfolio-card p') ||
       (e.target.closest('h1,h2,h3,p,li,td,th,figcaption,.credit,.lead') && !e.target.closest('button,a')) ||
       e.clientX>=root.clientWidth || e.clientY>=root.clientHeight) return stopPointer();
    tx=e.clientX;ty=e.clientY;
    if (!root.classList.contains('has-pointer')) {
      x=tx;y=ty;
      cursor.style.transform='translate3d('+x+'px,'+y+'px,0)';
      root.classList.add('has-pointer');
    }
    dot.style.transform='translate3d('+tx+'px,'+ty+'px,0)';
    const target=e.target.closest('a,button,summary,[data-action]');
    const onCover=!!(target?.matches('.portfolio-card') && e.target.closest('.art'));
    if (target!==last || view!==onCover) {
      last=target;
      view=onCover;
      let action='';
      if(view) action='VIEW';
      else if(target?.matches('.next')) action='NEXT';
      else if(target?.matches('[data-preview]:not(.cta):not(.textlink)')) action='ZOOM';
      else if(target?.matches('.sky-play,.play-now,.post .scene a,#movie-prototype,#try-space,.cta[href="#walk"]')) action='PLAY';
      label.textContent=action;
      cursor.dataset.size=action?'action':target?'hover':'idle';
      cursor.style.setProperty('--cursor-hue',project(target?.dataset.key)?.[3] || '');
      cursor.classList.toggle('view',view);
      cursor.classList.toggle('below',action==='PLAY' || target?.classList.contains('next'));
    }
    if(view){
      cursor.style.setProperty('--dx',tx>innerWidth-68?'-26px':'26px');
      cursor.style.setProperty('--dy',ty<68?'26px':'-26px');
    }
    if(!pointerFrame) pointerFrame=requestAnimationFrame(follow);
  }
  document.addEventListener('pointermove',point,{passive:true});
  document.addEventListener('pointerover',point,{passive:true});
  document.addEventListener('pointerout',e=>{if(!e.relatedTarget)stopPointer()});
  document.addEventListener('keydown',e=>{if (e.key==='Tab'||e.key==='Escape')stopPointer()});
  document.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='mouse') stopPointer();
    else if(view && e.button===0) cursor.classList.add('pressed');
  });
  document.addEventListener('pointerup',()=>cursor.classList.remove('pressed'));
  document.addEventListener('pointercancel',stopPointer);
  addEventListener('blur',stopPointer);
  addEventListener('pagehide',stopPointer);
  for(const q of [reduce,fine,contrast]) q.addEventListener('change',stopPointer);
  document.addEventListener('motionchange',()=>{
    if (!motion()) stopPointer();
    try { sessionStorage.setItem('yibin-still',root.hasAttribute('data-paused')?'1':'0') } catch {}
  });
  new MutationObserver(()=>{if(document.querySelector('dialog[open]')) stopPointer()})
    .observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});

  // Local file pages cannot share a native view transition. Carry only a recent
  // card rectangle across this tab, and skip the effect if storage is disabled.
  const transferKey='yibin-cover:'+base.href;
  function receiveCover() {
    if(home || !motion() || !document.body.animate || location.hash) return;
    let origin;
    try {
      origin=JSON.parse(sessionStorage.getItem(transferKey));
      sessionStorage.removeItem(transferKey);
    } catch { return; }
    if (!origin || origin.key!==current || Date.now()-origin.when>2500 ||
        origin.width!==innerWidth || performance.getEntriesByType('navigation')[0]?.type!=='navigate') return;
    const scene=document.querySelector('.scene');
    scene.classList.add('from-card');
    const end=scene.getBoundingClientRect();
    if (end.top>innerHeight*.91 || !end.height || !end.width) {
      scene.classList.remove('from-card');
      return;
    }
    const dx=origin.left-end.left, dy=origin.top-end.top;
    const scale=Math.min(1.08,Math.max(.8,origin.w/end.width));
    scene.animate([
      {transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')',opacity:.15},
      {opacity:1,offset:.5},
      {transform:'none',opacity:1}
    ],{duration:620,easing,fill:'backwards'});
  }
  if(location.protocol==='file:') receiveCover();
  else if(!home) addEventListener('pagereveal',event=>{
    if (event.viewTransition) document.querySelector('.scene')?.classList.add('from-card');
  });

  // A position belongs to one navigation, not every subsequent visit to that project.
  const travelKey=key=>'folio:'+base.href+key;
  function saveTravel(key,value){
    try { sessionStorage.setItem(travelKey(key),JSON.stringify(value)); } catch {}
  }
  function takeTravel(key){
    try {
      const item=JSON.parse(sessionStorage.getItem(travelKey(key)));
      sessionStorage.removeItem(travelKey(key));
      if (item && project(item.key) && Date.now()-item.when<12000) return item;
    } catch {}
  }
  if(!home){
    const origin=takeTravel('origin');
    if (origin?.key===current) {
      try { history.replaceState({...history.state,origin},''); } catch {}
    }
    // Retain the origin across chapter hashes and internal picker changes.
    const start=history.state?.origin;
    addEventListener('hashchange',()=>{
      if(start)history.replaceState({...history.state,origin:start},'');
    });
    document.addEventListener('click',event=>{
      const back=event.target.closest('a[href$="index.html#work"],a[href$="index.html#visual"]');
      if(!back || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || back.target) return;
      const r=document.querySelector('.scene').getBoundingClientRect();
      const snapshot=r.top<innerHeight-60 && r.bottom>100?
        {left:r.left,top:r.top,width:r.width,height:r.height}:null;
      saveTravel('return',{...start,key:current,scene:snapshot,keyboard:event.detail===0,when:Date.now()});
      if(!motion() || location.protocol!=='file:' || !document.body.animate) return;
      event.preventDefault();
      if(leaving)return;
      leaving=true;
      stopPointer();
      root.classList.add('leaving');
      root.style.background='#09090b';
      exitAnimation=document.body.animate([{opacity:1},{opacity:0}],{duration:175,fill:'forwards'});
      exitAnimation.finished.then(()=>{location.assign(back.href);setTimeout(reset,1200)},reset);
    });
  } else {
    const recall=takeTravel('return');
    const isHistory=performance.getEntriesByType('navigation')[0]?.type==='back_forward';
    const record=isHistory ? history.state?.workPosition : recall;
    const card=record && project(record.key) && document.querySelector('.portfolio-card[data-key="'+record.key+'"]');
    if (card && !card.closest('[hidden]')) {
      const art=card.querySelector('.art');
      root.setAttribute('data-recalling','');
      preferred=record.key;
      const originalHash=location.hash;
      // Avoid a second browser fragment scroll after the shared cover has been placed.
      if(originalHash && !isHistory) {
        try { history.replaceState(history.state,'',location.pathname+location.search); } catch {}
      }
      const native=motion() && location.protocol!=='file:' && 'onpagereveal' in window;
      if(native){
        art.style.viewTransitionName='cover-'+record.key;
        setTimeout(()=>art.style.removeProperty('view-transition-name'),1300);
      }
      function locate(){
        if(record.width===innerWidth && (!record.height || record.height===innerHeight) &&
            Number.isFinite(record.y)) window.scrollTo({top:record.y,behavior:'instant'});
        else card.scrollIntoView({block:'center',behavior:'instant'});
        card.closest('[data-collection]').dispatchEvent(new CustomEvent('seek',{detail:record.key}));
        queueRail();
      }
      locate();
      addEventListener('pagereveal',event=>{
        locate();
        event.viewTransition?.finished.finally(()=>art.style.removeProperty('view-transition-name'));
      },{once:true});
      addEventListener('pageshow',()=>requestAnimationFrame(()=>{
        if(originalHash && !isHistory && !location.hash){
          try { history.replaceState(history.state,'',originalHash) } catch {}
        }
        locate();
        if(record.keyboard)card.focus({preventScroll:true});
        if(motion() && !native && art.animate){
          const r=art.getBoundingClientRect(), from=record.scene;
          const transform=from?'translate('+(from.left-r.left)+'px,'+(from.top-r.top)+'px) scale('+
            Math.min(1.55,from.width/r.width)+')':'translateY(-12px) scale(1.035)';
          art.animate([{transformOrigin:'0 0',transform,opacity:.5},
            {transformOrigin:'0 0',transform:'none',opacity:1}],{duration:540,easing});
        }
        if(isHistory) history.replaceState({...history.state,workPosition:null},'');
        requestAnimationFrame(()=>root.removeAttribute('data-recalling'));
      }),{once:true});
      addEventListener('pagehide',()=>art.style.removeProperty('view-transition-name'),{once:true});
    }
  }


  // Preserve standard link navigation, modifier keys and browser history.
  let leaving=false, exitAnimation, artAnimation;
  function reset(){
    leaving=false;
    exitAnimation?.cancel();
    artAnimation?.cancel();
    root.style.removeProperty('background');
    root.classList.remove('leaving');
    document.querySelectorAll('.art.transfer').forEach(el=>{el.classList.remove('transfer');el.style.removeProperty('view-transition-name')});
    if(directory.open) directory.close();
    stopPointer();
    queueRail();
  }
  addEventListener('pageshow',event=>{
    // A first load may finish after the visitor has already opened the index.
    // Only a cached document carries over the outgoing page state.
    if (event.persisted) reset();
    if (home && root.hasAttribute("data-recalling")) return;
    const restore=history.state?.workPosition;
    if (!home || !restore || (!event.persisted &&
        performance.getEntriesByType('navigation')[0]?.type!=='back_forward')) return;
    const card=document.querySelector('.portfolio-card[data-key="'+restore.key+'"]');
    if (!card || card.closest('[hidden]')) return;
    requestAnimationFrame(()=>{
      if (restore.width===innerWidth) window.scrollTo({top:restore.y,behavior:'instant'});
      else card.scrollIntoView({block:'center',behavior:'instant'});
      card.closest('[data-collection]').dispatchEvent(new CustomEvent('seek',{detail:restore.key}));
      preferred=restore.key;queueRail();
      if (restore.keyboard) card.focus({preventScroll:true});
      history.replaceState({...history.state,workPosition:null},'');
    });
  });
  document.addEventListener('click',e=>{
    const link=e.target.closest('a[data-key]');
    if (!link || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey ||
        link.target || !project(link.dataset.key)) return;
    const art=link.querySelector('.art');
    if(home || link.dataset.key!==current) {
      saveTravel('origin',{key:link.dataset.key,y:home && art?scrollY:null,
        width:innerWidth,height:innerHeight,keyboard:e.detail===0,when:Date.now()});
    }
    if (art && home) {
      const workPosition={y:scrollY,width:innerWidth,height:innerHeight,key:link.dataset.key,keyboard:e.detail===0};
      try { history.replaceState({...history.state,workPosition},''); } catch {}
    }
    if (!motion()) return;
    if (location.protocol!=='file:' && 'onpageswap' in window) {
      if (art) {
        art.classList.add('transfer');
        art.style.viewTransitionName='cover-'+link.dataset.key;
      }
      return;
    }
    if(!document.body.animate || link.dataset.key===current) return;
    e.preventDefault();
    if(leaving) return;
    leaving=true;
    if(directory.open) directory.close();
    stopPointer();
    root.classList.add('leaving');
    root.style.background=project(link.dataset.key)[4];
    if(art) {
      const r=art.getBoundingClientRect();
      if(location.protocol==='file:' && r.bottom>100 && r.top<innerHeight-60) {
        try {
          sessionStorage.setItem(transferKey,JSON.stringify({key:link.dataset.key,left:r.left,top:r.top,w:r.width,width:innerWidth,when:Date.now()}));
        } catch {}
      }
      artAnimation=art.animate([{transform:'scale(1)'},{transform:'scale(1.045)'}],{duration:220,fill:'forwards',easing});
    }
    exitAnimation=document.body.animate([{opacity:1},{opacity:0}],{duration:205,fill:'forwards',easing:'ease-in'});
    const dest=link.href;
    exitAnimation.finished.then(()=>{
      location.assign(dest);
      setTimeout(reset,1200);
    },reset);
  });
})();
