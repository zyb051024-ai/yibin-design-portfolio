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
    ["niufit", "小牛健身", "双十一活动海报", "#ff907c", "#190f10"],
    ["zhejiaren", "浙家人健身", "门店运营 · 已投入使用", "#c6e66d", "#11150e"],
    ["fold", "折角咖啡机", "课程设计延展", "#e7c2a1", "#faf7f3"],
    ["lumina", "Lumina", "夜行护肩 · 概念设计", "#ffca88", "#14111e"]];

  const root = document.documentElement;
  const current = root.dataset.project || '';
  const home = !current;
  const base = new URL('.', document.currentScript.src);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(pointer:fine) and (hover:hover)');
  const motion = () => !reduce.matches && !root.hasAttribute('data-paused');
  const easing = 'cubic-bezier(.22,1,.36,1)';
  const project = key => projects.find(([id]) => key===id);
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
      else {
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
  directory.querySelector('.index-close').addEventListener('click',()=>directory.close());
  directory.addEventListener('click',e=>{
    if (e.target===directory) directory.close();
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
  let railGroup=-1, trackFrame=0;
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
    if (!home || !show) return;
    const center=innerHeight*.5;
    const cards=[...work.querySelectorAll('.portfolio-projects:not([hidden]) .portfolio-card')];
    const nearest=cards.map(el=>el.getBoundingClientRect()).reduce((best,r)=>Math.min(best,Math.abs(r.top+r.height/2-center)),Infinity);
    for (let i=0;i<cards.length;i++) {
      const r=cards[i].getBoundingClientRect();
      listings.children[i]?.classList.toggle('in-view',Math.abs(r.top+r.height/2-center)<=nearest+4);
    }
  }
  function queueRail() {
    if (!trackFrame) trackFrame=requestAnimationFrame(updateRail);
  }
  updateRail();
  if(home) {
    addEventListener('scroll',queueRail,{passive:true});
    addEventListener('resize',queueRail);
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
  let x=0,y=0,tx=0,ty=0,pointerFrame=0,last;
  function stopPointer(){
    root.classList.remove('has-pointer');
    cancelAnimationFrame(pointerFrame);
    last=undefined;pointerFrame=0;
  }
  function follow(){
    pointerFrame=0;
    x+=(tx-x)*.32;
    y+=(ty-y)*.32;
    cursor.style.transform='translate3d('+x+'px,'+y+'px,0)';
    if (Math.abs(tx-x)+Math.abs(ty-y)>.25) pointerFrame=requestAnimationFrame(follow);
  }
  function point(e) {
    if(e.pointerType!=='mouse' || !fine.matches || !motion() || contrast.matches ||
       e.target.closest('dialog,textarea,input,select,iframe,video,[contenteditable],.email') ||
       e.clientX>=root.clientWidth || e.clientY>=root.clientHeight) return stopPointer();
    tx=e.clientX;ty=e.clientY;
    if (!root.classList.contains('has-pointer')) {
      x=tx;y=ty;
      root.classList.add('has-pointer');
    }
    dot.style.transform='translate3d('+tx+'px,'+ty+'px,0)';
    const target=e.target.closest('a,button,summary,[data-action]');
    if (target!==last) {
      last=target;
      let action='';
      if(target?.matches('.portfolio-card')) action='VIEW';
      else if(target?.matches('.next')) action='NEXT';
      else if(target?.matches('[data-preview]:not(.cta):not(.textlink)')) action='ZOOM';
      else if(target?.matches('.sky-play,.play-now,.post .scene a,#movie-prototype,#try-space,.cta[href="#walk"]')) action='PLAY';
      const colour=project(target?.dataset.key)?.[3] || '';
      label.textContent=action;
      cursor.dataset.size=action?'action':target?'hover':'idle';
      cursor.style.setProperty('--cursor-hue',colour);
      cursor.classList.toggle('below',action==='PLAY' || target?.classList.contains('next'));
    }
    if(!pointerFrame) pointerFrame=requestAnimationFrame(follow);
  }
  document.addEventListener('pointermove',point,{passive:true});
  document.addEventListener('pointerover',point,{passive:true});
  document.addEventListener('pointerout',e=>{if(!e.relatedTarget)stopPointer()});
  document.addEventListener('keydown',e=>{if (e.key==='Tab'||e.key==='Escape')stopPointer()});
  document.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse') stopPointer()});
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
    const restore=history.state?.workPosition;
    if (!home || !restore || (!event.persisted &&
        performance.getEntriesByType('navigation')[0]?.type!=='back_forward')) return;
    const card=document.querySelector('.portfolio-card[data-key="'+restore.key+'"]');
    if (!card || card.closest('[hidden]')) return;
    requestAnimationFrame(()=>{
      if (restore.width===innerWidth) window.scrollTo({top:restore.y,behavior:'instant'});
      else card.scrollIntoView({block:'center',behavior:'instant'});
      if (restore.keyboard) card.focus({preventScroll:true});
      history.replaceState({...history.state,workPosition:null},'');
    });
  });
  document.addEventListener('click',e=>{
    const link=e.target.closest('a[data-key]');
    if (!link || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey ||
        link.target || !project(link.dataset.key)) return;
    const art=link.querySelector('.art');
    if (art && home) {
      const workPosition={y:scrollY,width:innerWidth,key:link.dataset.key,keyboard:e.detail===0};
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
