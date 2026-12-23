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
    animate(element,{opacity:.06,transform:'translateY(26px)'},{opacity:1,transform:'none'},640,delay);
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

  // Reveal only on first entry. Content is fully rendered without JavaScript.
  const seen=new WeakSet();
  if ('IntersectionObserver' in window) {
    const observer=new IntersectionObserver(entries=>{
      for (const {target,isIntersecting} of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        if (!active() || seen.has(target)) continue;
        seen.add(target);
        if (!target.matches('.entry')) {
          rise(target);
          const english=target.querySelector('em');
          if (english) animate(english,{opacity:0},{opacity:1},540,120);
          continue;
        }
        const delay=innerWidth>720 && target.matches(':nth-child(even)')?85:0;
        const art=target.querySelector('.art');
        animate(art,
          {opacity:.15,clipPath:'inset(0 0 25% 0 round 14px)',transform:'translateY(40px) scale(.97)'},
          {opacity:1,clipPath:'inset(0 0 0% 0 round 14px)',transform:'none'},810,delay);
        rise(target.querySelector('.card-heading'),delay+80);
        rise(target.querySelector('p'),delay+125);
      }
    });
    document.querySelectorAll('.block h2,.entry,.about-grid>div').forEach(el=>observer.observe(el));
  }

  // Wipe the old image away over the new one without moving the grid or duplicating links.
  function changeCategory(key, transition) {
    const previous=document.querySelector('.portfolio-projects:not([hidden])');
    if (previous.dataset.collection===key) return;
    document.querySelectorAll('.outgoing').forEach(node=>node.remove());
    const oldArt=[...previous.querySelectorAll('.art')];
    select(categories,'[data-filter="'+key+'"]');
    for (const group of groups) group.hidden=group.dataset.collection!==key;
    if (!transition || !active()) return;
    const toRight=key==='visual';
    const current=document.querySelector('.portfolio-projects:not([hidden])');
    current.querySelectorAll('.entry').forEach((entry,index)=>{
      if (!visible(entry)) return;
      seen.add(entry);
      const delay=(index%2)*55;
      const cover=oldArt[index].cloneNode(true);
      cover.classList.add('outgoing');
      cover.setAttribute('aria-hidden','true');
      entry.append(cover);
      const sweep=animate(cover,{clipPath:'inset(0 0 0 0)'},{
        clipPath:toRight?'inset(0 0 0 100%)':'inset(0 100% 0 0)'},540,delay);
      if (sweep) sweep.finished.then(()=>cover.remove(),()=>cover.remove());
      else cover.remove();
      rise(entry.querySelector('.card-heading'),delay);
      rise(entry.querySelector('p'),delay+65);
    });
    rise(document.querySelector('.book-link:not([hidden])'));
  }
  function route(scroll) {
    const hash=location.hash;
    if (['#visual','#work','#projects-title',''].includes(hash)) {
      changeCategory(hash==='#visual'?'visual':'ui',false);
      if (scroll && hash!=='') work.scrollIntoView({behavior:active()?'smooth':'instant'});
    }
    schedule();
  }
  categories.addEventListener('click',event=>{
    const link=event.target.closest('[data-filter]');
    if (!link || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.replaceState(null,'',link.hash);
    changeCategory(link.dataset.filter,true);
    schedule();
  });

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
    const away=scrollY >= height-1;
    if (root.hasAttribute('data-away')!==away) {
      root.toggleAttribute('data-away',away);
      document.dispatchEvent(new Event('motionchange'));
    }
    header.classList.toggle('scrolled',scrollY>4);
    select(navigation,'[data-section="'+section+'"]');
    progress.style.setProperty('--read',clamp(scrollY/extent));
    if (!active() || away) return;
    copy.style.transform='translateY('+(amount*52)+'px)';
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
    if (['#visual','#projects-title'].includes(location.hash)) work.scrollIntoView({behavior:'instant'});
    relayout();
  });
  document.fonts?.ready.then(relayout);
  route(false);
  updateMotion();
  render();
})();
