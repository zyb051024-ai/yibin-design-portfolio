(() => {
  const root = document.documentElement;
  const header = document.querySelector('.nav');
  const hero = document.querySelector('.hero');
  const copy = hero.querySelector('.bio');
  const motion = hero.querySelector('.motion');
  const progress = header.querySelector('.page-progress');
  const navigation = header.querySelector('nav');
  const categories = document.querySelector('.collections nav');
  const work = document.querySelector('#work');
  const about = document.querySelector('#about');
  const groups = [...document.querySelectorAll('[data-collection]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const active = () => !reduced.matches && !root.hasAttribute('data-paused');
  const easing = 'cubic-bezier(.22,1,.36,1)';
  const visible = node => {
    const box = node.getBoundingClientRect();
    return box.bottom > 0 && box.top < innerHeight;
  };
  const animate = (element, from, to, duration, delay=0) => {
    if (!active() || !element.animate) return;
    return element.animate([from,to],{duration,delay,easing,fill:'backwards'});
  };
  function rise(element, delay=0) {
    animate(element,{opacity:.1,translate:'0 12px'},{opacity:1,translate:'none'},400,delay);
  }
  if (location.protocol === 'file:') {
    const resume = document.createElement('script');
    resume.src='assets/resume-local.js';
    document.head.append(resume);
    for (const book of document.querySelectorAll('.book-link')) {
      book.removeAttribute('download');
      book.target='_blank';
      book.rel='noopener';
      book.setAttribute('aria-label',book.getAttribute('aria-label').replace('下载','在新标签页打开'));
      book.querySelector('span').textContent='↗';
    }
  }

  // Keep each marker aligned with the actual text at every breakpoint.
  function follow(nav, link) {
    const target=link || nav.querySelector('[aria-current]');
    if (!target) return;
    nav.style.setProperty('--line-x',target.offsetLeft+'px');
    nav.style.setProperty('--line-width',target.offsetWidth+'px');
  }
  function select(nav, selector) {
    const link=nav.querySelector(selector);
    if (!link || link.hasAttribute('aria-current')) return;
    nav.querySelector('[aria-current]')?.removeAttribute('aria-current');
    link.setAttribute('aria-current','location');
    follow(nav,link);
  }
  for (const nav of [categories,navigation]) {
    nav.addEventListener('pointerover',event=>{
      const link=event.target.closest('a');
      if (link && event.pointerType==='mouse') follow(nav,link);
    });
    nav.addEventListener('pointerleave',()=>follow(nav));
    nav.addEventListener('focusin',event=>follow(nav,event.target.closest('a')));
    nav.addEventListener('focusout',()=>follow(nav));
    follow(nav);
  }

  // Keep a single stagger between a card's picture and all of its text.
  const seen=new WeakSet();
  const elements=entry=>[...entry.querySelectorAll('.card-heading,p,.card-meta')];
  function caption(entry,delay=100){
    for(const node of elements(entry)){
      animate(node,{opacity:.06,translate:'0 10px'},{opacity:1,translate:'none'},380,delay);
    }
  }
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries){
        if(!isIntersecting)continue;
        observer.unobserve(target);
        if(seen.has(target)||!active()||root.hasAttribute('data-recalling')||target.contains(document.activeElement))continue;
        seen.add(target);
        if(!target.matches('.entry')){
          rise(target);
          const english=target.querySelector('em');
          if(english)animate(english,{opacity:0},{opacity:1},380,75);
          continue;
        }
        if(root.dataset.layout==='gallery')continue;
        animate(target.querySelector('.art'),{opacity:.25,translate:'0 16px'},{opacity:1,translate:'none'},460);
        caption(target);
      }
    });
    document.querySelectorAll('.block h2,.entry,.about-grid>div').forEach(el=>observer.observe(el));
  }

  // Warm the real images (including the two CSS backgrounds) before a category wipe.
  const artCache=new Map();
  const loadedImage=img=>{
    img.loading='eager';
    if(img.decode)return img.decode().catch(()=>{});
    return img.complete?Promise.resolve():new Promise(done=>{
      img.addEventListener('load',done,{once:true});
      img.addEventListener('error',done,{once:true});
    });
  };
  function warm(key){
    if(artCache.has(key))return artCache.get(key);
    const group=work.querySelector('.portfolio-projects[data-collection="'+key+'"]');
    const images=[...group.children].slice(0,2).flatMap(entry=>[...entry.querySelectorAll('.art img')]);
    if(key==='visual'){
      for(const file of ['portfolio/assets/anniversary/board6.webp','assets/materials.webp','assets/paper.svg']){
        const img=new Image();
        img.src=file;images.push(img);
      }
    }
    const ready=Promise.all(images.map(loadedImage));
    artCache.set(key,ready);
    return ready;
  }
  function anticipate(e){
    const link=e.target.closest('[data-filter],a[href="#visual"],a[href="#work"]');
    if(link)warm(link.hash==='#visual'?'visual':'ui');
  }
  for(const type of ['pointerover','focusin','pointerdown'])document.addEventListener(type,anticipate,{passive:true});
  if('IntersectionObserver' in window){
    const nearby=new IntersectionObserver(entries=>{
      if(!entries.some(e=>e.isIntersecting))return;
      nearby.disconnect();
      warm('visual');
    },{rootMargin:'200px 0px'});
    nearby.observe(work);
  }

  let request=0;
  const currentGroup=()=>work.querySelector('.portfolio-projects:not([hidden])');
  function clearWipe(){
    work.querySelectorAll('.outgoing').forEach(node=>node.remove());
  }
  document.addEventListener('layoutstart',()=>{
    clearWipe();
    for(const a of currentGroup().getAnimations({subtree:true})){
      if(!a.transitionProperty&&!a.animationName)a.cancel();
    }
  });
  function changeCategory(key,transition){
    const previous=currentGroup();
    clearWipe();
    if(previous.dataset.collection===key)return;
    const first=previous.firstElementChild.getBoundingClientRect();
    const sticky=categories.getBoundingClientRect().top<=header.offsetHeight+5;
    const deep=transition && sticky && first.top<header.offsetHeight+categories.offsetHeight-6;
    const gallery=root.dataset.layout==='gallery';
    const wipe=transition&&active()&&!deep&&!gallery;
    const oldArt=wipe?[...previous.querySelectorAll('.art')]:[];
    select(categories,'[data-filter="'+key+'"]');
    for(const group of groups)group.hidden=group.dataset.collection!==key;
    const current=currentGroup();
    if(deep){
      window.scrollBy({top:current.getBoundingClientRect().top-header.offsetHeight-categories.offsetHeight-20,behavior:'instant'});
    }
    document.dispatchEvent(new Event('categorychange'));
    if(!transition||!active())return;
    if(!wipe){
      animate(current,{opacity:.4},{opacity:1},245);
      return;
    }
    const toRight=key==='visual';
    [...current.children].slice(0,2).forEach((entry,index)=>{
      if(!visible(entry))return;
      seen.add(entry);
      const cover=oldArt[index].cloneNode(true);
      cover.classList.add('outgoing');
      cover.removeAttribute('data-follow');
      cover.setAttribute('aria-hidden','true');
      const destination=entry.querySelector('.art');
      cover.style.width=destination.offsetWidth+'px';
      cover.style.height=destination.offsetHeight+'px';
      entry.append(cover);
      const sweep=animate(cover,{clipPath:'inset(0 0 0 0)'},{
        clipPath:toRight?'inset(0 0 0 100%)':'inset(0 100% 0 0)'},400);
      if(sweep)sweep.finished.then(()=>cover.remove(),()=>cover.remove());
      else cover.remove();
      caption(entry,45);
    });
    rise(document.querySelector('.book-link:not([hidden])'));
  }
  function cancelRequest(){
    ++request;
    categories.removeAttribute('aria-busy');
  }
  function route(scroll){
    const hash=location.hash;
    cancelRequest();
    if(['#visual','#work','#projects-title',''].includes(hash)){
      const key=hash==='#visual'?'visual':'ui';
      if(key==='visual')warm(key);
      changeCategory(key,false);
      if(scroll&&hash!=='')work.scrollIntoView({behavior:active()?'smooth':'instant'});
    }
    schedule();
  }
  categories.addEventListener('click',async event=>{
    const link=event.target.closest('[data-filter]');
    if(!link||event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    cancelRequest();
    if(link.hasAttribute('aria-current'))return;
    const ticket=request;
    const key=link.dataset.filter;
    categories.setAttribute('aria-busy','true');
    // If a connection stalls, keep the navigation usable.
    let timeout;
    await Promise.race([warm(key),new Promise(done=>{timeout=setTimeout(done,1400)})]);
    clearTimeout(timeout);
    if(ticket!==request)return;
    categories.removeAttribute('aria-busy');
    history.replaceState(history.state,'',link.hash);
    changeCategory(key,true);
    schedule();
  });
  addEventListener('pagehide',cancelRequest);
  addEventListener('resize',clearWipe);
  const spark=work.querySelector('#work-title .sign');
  let sparked=Boolean(location.hash);

  // Stop particle rendering when the hero leaves the viewport.
  let frame=0;
  const clamp=value=>Math.max(0,Math.min(1,value));
  function schedule() {
    if (!frame) frame=requestAnimationFrame(render);
  }
  function render() {
    frame=0;
    const extent=Math.max(1,root.scrollHeight-innerHeight);
    const threshold=Math.min(innerHeight*.33,240);
    const section=scrollY>=extent-2 || about.getBoundingClientRect().top<threshold?'about':
      work.getBoundingClientRect().top<threshold?'work':'top';
    const height=hero.offsetHeight;
    const amount=clamp(scrollY/height);
    // The sticky header still covers part of the hero after its contents leave the screen.
    const away=scrollY >= height-header.offsetHeight-1;
    if (root.hasAttribute('data-away')!==away) {
      root.toggleAttribute('data-away',away);
      document.dispatchEvent(new Event('motionchange'));
    }
    header.classList.toggle('scrolled',scrollY>4);
    select(navigation,'[data-section="'+section+'"]');
    progress.style.setProperty('--read',clamp(scrollY/extent));
    if (!active()) return;
    hero.style.setProperty('--disperse',clamp((amount-.11)/.57));
    if(!sparked && amount>.62){
      sparked=true;
      if(!away && visible(spark) && spark.animate) spark.animate([
        {opacity:.4,transform:'scale(.62) rotate(-22deg)'},
        {opacity:1,color:'#fff',transform:'scale(1.18) rotate(3deg)',offset:.48},
        {opacity:1,transform:'none'}
      ],{duration:460,easing:'ease-out'});
    }
    if (away) return;
    copy.style.transform='translate3d('+(-amount*4)+'vw,'+(amount*92)+'px,0)';
    copy.style.opacity=1-clamp((amount-.18)/.66);
  }
  function updateMotion() {
    const paused=root.hasAttribute('data-paused');
    motion.hidden=reduced.matches;
    motion.classList.toggle('paused',paused);
    motion.title=paused?'播放页面动效':'暂停页面动效';
    motion.setAttribute('aria-label',motion.title);
    if (!active()) {
      root.classList.remove('intro-play');
      document.getAnimations().filter(a=>!a.animationName).forEach(a=>a.cancel());
      copy.style.removeProperty('transform');
      copy.style.removeProperty('opacity');
      hero.style.removeProperty('--disperse');
      clearWipe();
    }
    document.dispatchEvent(new Event('motionchange'));
    schedule();
  }
  motion.addEventListener('click',()=>{
    root.toggleAttribute('data-paused');
    updateMotion();
  });
  reduced.addEventListener('change',updateMotion);
  function relayout() {
    follow(navigation);
    follow(categories);
    schedule();
  }
  addEventListener('resize',relayout);
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('hashchange',()=>route(true));
  addEventListener('pageshow',relayout);
  addEventListener('load',()=>{
    if (!root.hasAttribute('data-recalling') && ['#visual','#projects-title'].includes(location.hash)) work.scrollIntoView({behavior:'instant'});
    relayout();
  });
  document.fonts?.ready.then(relayout);
  route(false);
  updateMotion();
  render();
})();
