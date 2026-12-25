// Interactions use the original project images and example data. The figures and
// links remain available in the HTML even if scripting or animation is disabled.
(() => {
  'use strict';
  const root=document.documentElement, page=root.dataset.project;
  const $=(s,scope=document)=>scope.querySelector(s);
  const all=(s,scope=document)=>[...scope.querySelectorAll(s)];
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const moving=()=>!reduced.matches && !root.hasAttribute('data-paused');
  const glide='cubic-bezier(.22,1,.36,1)';
  const effects=new Map();
  function play(node,frames,duration=400,options={}){
    effects.get(node)?.cancel();
    if(!node?.animate || !moving())return;
    const anim=node.animate(frames,{duration,easing:glide,...options});
    effects.set(node,anim);
    anim.finished.then(()=>{if(effects.get(node)===anim)effects.delete(node)},()=>{});
  }
  reduced.addEventListener('change',()=>{if(!moving())for(const a of effects.values())a.cancel()});
  function box(name,markup=''){
    const el=document.createElement('div');
    el.className=name;el.innerHTML=markup;
    return el;
  }
  function arrows(group,buttons){
    group.addEventListener('keydown',e=>{
      const i=buttons.indexOf(e.target);
      if(i<0 || e.altKey || e.ctrlKey || e.metaKey)return;
      const next=({ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:buttons.length-1})[e.key];
      if(next==null)return;
      e.preventDefault();
      const b=buttons[(next+buttons.length)%buttons.length];
      b.focus({preventScroll:true});b.click();
    });
  }
  function swipe(el,change){
    let point,block=false;
    el.classList.add('swipeable');
    el.addEventListener('pointerdown',e=>{
      block=false;
      point=e.isPrimary && e.pointerType!=='mouse' && !e.target.closest('button')?[e.clientX,e.clientY]:null;
    });
    el.addEventListener('pointercancel',()=>point=null);
    el.addEventListener('pointerup',e=>{
      if(!point)return;
      const dx=e.clientX-point[0],dy=e.clientY-point[1]; point=null;
      if(Math.abs(dx)<36 || Math.abs(dx)<Math.abs(dy)*1.35)return;
      block=true;change(dx<0?1:-1);
    });
    el.addEventListener('click',e=>{
      if(!block || !e.detail)return;
      e.preventDefault();e.stopPropagation();block=false;
    },true);
  }
  function choices(host,name,labels,callback,initial=0){
    const bar=box('choices');
    bar.setAttribute('role','group');
    bar.setAttribute('aria-label',name);
    let current=initial;
    const buttons=labels.map((label,i)=>{
      const button=document.createElement('button');
      button.type='button';button.textContent=label;
      button.addEventListener('click',()=>select(i));
      bar.append(button);return button;
    });
    function select(i,first=false){
      const old=current;
      current=(i+buttons.length)%buttons.length;
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(current===j)));
      callback(current,old,first);
    }
    arrows(bar,buttons);
    host.prepend(bar);
    select(initial,true);
    return {select,step:n=>select(current+n),buttons};
  }
  function caption(node,text,first){
    node.textContent=text;
    if(!first)play(node,[{opacity:.2,translate:'0 6px'},{opacity:1,translate:'0 0'}],340);
  }
  function roll(node,value){
    const previous=node.textContent;
    node.removeAttribute('aria-label');
    for(const child of node.children){effects.get(child)?.cancel();effects.delete(child)}
    node.textContent=value;
    if(previous===value || !previous || !moving())return;
    const dir=Number(value)>Number(previous)?1:-1;
    node.setAttribute('aria-label',value);
    node.replaceChildren();
    [...value].forEach((n,i)=>{
      const digit=document.createElement('span');digit.textContent=n;
      digit.setAttribute('aria-hidden','true');
      node.append(digit);
      if(previous[i]!==n)play(digit,[{transform:'translateY('+dir*94+'%)',opacity:.1},{transform:'none',opacity:1}],360,{delay:i*36,fill:'backwards'});
    });
  }
  function space(){
    const table=$('#compare table'), rows=all('tbody tr',table);
    const panel=box('desk-meter','<div class="measure" aria-live="polite" aria-atomic="true"><span>前方留空 <b></b> cm</span><span>预估花费 ¥<b></b></span></div><div class="depth" aria-hidden="true"></div><small></small>');
    table.before(panel);
    const [depth,cost]=all('b',panel);
    choices(panel,'对照两套试摆方案',['A 收纳优先','B 留空优先'],(i,old,first)=>{
      const data=all('td',rows[i]),cm=parseInt(data[0].textContent,10);
      roll(depth,String(cm));roll(cost,data[1].textContent.slice(1));
      panel.style.setProperty('--usable',cm/60);
      caption($('small',panel),i?'比 A 多留 9 cm，少花 129 元。':'桌深 60 cm，收纳占去 22 cm。',first);
      rows.forEach((r,j)=>r.classList.toggle('selected',i===j));
    });
  }
  function nachiyue(){
    const copy=$('#entry .chapter-copy'),phone=$('#entry a[href$="shop.webp"]');
    const frame=box('touch-map');
    phone.before(frame);frame.append(phone);
    const points=[
      ['看包装回购',52,58,'认得包装的人，可以在「每周上新」直接比对商品和价格。'],
      ['问 AI 助手',66,94,'还没想好买哪支？点底栏的「AI 助手」，右侧页面给问题留了一个输入框。'],
      ['查积分',34,94,'积分商城也在底栏。回到首页就能找到，不用逐个打开商品。']
    ];
    const info=box('entry-guide','<div class="explanation" aria-live="polite"></div>');
    copy.append(info);
    const dots=points.map(([name,x,y])=>{
      const dot=document.createElement('button');
      dot.type='button';dot.className='hotspot';dot.setAttribute('aria-label',name);
      dot.style.left=x+'%';dot.style.top=y+'%';frame.append(dot);return dot;
    });
    const group=choices(info,'查看首页入口',points.map(p=>p[0]),(i,old,first)=>{
      dots.forEach((dot,j)=>dot.setAttribute('aria-pressed',String(i===j)));
      $('#entry .phones').classList.toggle('show-assistant',i===1);
      caption($('.explanation',info),points[i][3],first);
    });
    dots.forEach((dot,i)=>{
      dot.addEventListener('click',()=>group.select(i));
      dot.addEventListener('focus',()=>group.select(i));
    });
    arrows(frame,dots);
  }
  function movie(){
    const deck=$('.scene .movie-art'),images=all('.device',deck);
    const [left,right,front]=images;
    const stack=[left,front,right];
    const strip=box('film-strip');$('.scene').append(strip);
    const group=choices(strip,'切换封面主画面',['首页','灵感选片','电影详情'],(i,old,first)=>{
      stack.forEach((screen,j)=>{
        const slot=['front','right','left'][(j-i+3)%3];
        screen.className='device '+slot;
        screen.style.zIndex=j===i?3:1;
        if(!first && i!==old && j===i)
          play(screen,[{translate:(i>old?'28%':'-28%')+' 5%',scale:.92},{translate:'0 0',scale:1}],520);
      });
      if(!first)play($('.setting',deck),[{opacity:.24},{opacity:.6}],560);
    },1);
    swipe(deck.closest('a'),group.step);
  }
  function coffee(){
    const compare=box('recipe','<div class="cup-total" aria-live="polite">试算 ¥<b></b></div><small>仅供比较，示例订单按两份结算。</small>');
    compare.hidden=true;
    $('#walk-phases').after(compare);
    const group=choices(compare,'试算不同浓缩份数的价格',['两份浓缩','三份浓缩'],i=>roll($('b',compare),i?'47':'43'));
    const frame=$('#walk-frame');
    new MutationObserver(()=>{
      compare.hidden=!frame.href.endsWith('coffee-shots.jpg');
      if(compare.hidden)group.select(0);
      play($('#step-title'),[{translate:'0 5px',opacity:.2},{translate:'0 0',opacity:1}],350);
    }).observe(frame,{attributes:true,attributeFilter:['href']});
    arrows($('#walk-phases'),all('#walk-phases button'));
    swipe(frame,d=>$(d>0?'#next-step':'#prev-step').click());
  }
  function wear(){
    const guide=box('icon-study','<div class="icon-grid" aria-hidden="true"></div><div class="icon-notes"><div class="explanation" aria-live="polite"></div></div>');
    $('#icon-rules dl').before(guide);
    const icons=all('.scene .glyph svg'),grid=$('.icon-grid',guide);
    choices($('.icon-notes',guide),'拆解封面图形',['衣橱','搭配','天气'],(i,old,first)=>{
      const icon=icons[i].cloneNode(true);
      icon.setAttribute('stroke-width','2');
      grid.replaceChildren(icon);
      const notes=['对开的柜门和两枚把手，让「数字衣橱」在小尺寸下也能认出来。','用一大一小两颗星，标记智能搭配的入口。','把太阳放在云朵后面，给天气穿搭留一个一眼能认出的符号。'];
      caption($('.explanation',guide),notes[i],first);
      for(const [j,stroke] of [...icon.children].entries()){
        stroke.setAttribute('pathLength','1');
        play(stroke,[{strokeDasharray:'1 1',strokeDashoffset:1},{strokeDasharray:'1 1',strokeDashoffset:0}],610,{delay:j*90,fill:'backwards'});
      }
    });
  }
  function post(){
    const group=$('.log'),buttons=all('button',group);
    arrows(group,buttons);
    group.addEventListener('click',e=>{
      const button=e.target.closest('button');if(!button)return;
      play($('#moment'),[{opacity:.5,clipPath:'inset(4% 0)'},{opacity:1,clipPath:'inset(0)'}],280,{easing:'steps(6,end)'});
      play($('b',button),[{translate:'0 4px'},{translate:'0 -5px'},{translate:'0 0'}],340,{easing:'steps(4,end)'});
    });
  }
  function anniversary(){
    const [mark,pattern]=all('#symbol .plates a');
    const strip=box('symbol-tools','<div class="explanation" aria-live="polite"></div>');
    $('#symbol .plates').before(strip);
    // Only the logo rectangle is masked. No replacement paths or reconstructed lettering.
    const cover=box('logo-masks');
    cover.setAttribute('aria-hidden','true');
    for(let i=0;i<18;i++)cover.append(document.createElement('span'));
    mark.append(cover);
    function build(){
      [...cover.children].forEach((bar,i)=>play(bar,[{scale:'1.1 1'},{scale:'1.1 0'}],410,{delay:Math.abs(8.5-i)*32,fill:'backwards'}));
    }
    const notes=['从中间的拱门向两侧展开，竖线的疏密勾出「90」。','把校门和竖线拆成小段，重复排列，就能铺满不同尺寸的物料。'];
    choices(strip,'查看标志构成',['重看标志构成','看纹样延展'],(i,old,first)=>{
      caption($('.explanation',strip),notes[i],first);
      if(first)return;
      const target=i?pattern:mark;
      if(i)play($('img',pattern),[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],640);
      else build();
      if(target.getBoundingClientRect().top>innerHeight*.78)target.scrollIntoView({behavior:moving()?'smooth':'instant',block:'center'});
    });
    if(window.IntersectionObserver){
      const appear=new IntersectionObserver(entries=>{
        if(entries.some(e=>e.isIntersecting)){appear.disconnect();build()}
      },{threshold:.34});appear.observe(mark);
    }
  }
  function pickers(){
    for(const picker of all('[data-picker]')){
      const bar=$('.plate-controls',picker), buttons=all('button',bar),plates=all('a[data-preview]',picker);
      arrows(bar,buttons);
      swipe(picker,dir=>buttons[(plates.findIndex(p=>!p.hidden)+dir+buttons.length)%buttons.length].click());
      let last=plates.findIndex(p=>!p.hidden);
      new MutationObserver(()=>{
        const i=plates.findIndex(p=>!p.hidden);
        if(i===last || i<0)return;
        const old=plates[last],target=plates[i],forward=i>last;
        last=i;
        if(!moving() || !target.animate)return;
        if(page==='sheyi'){
          // One stationary half and a leaf hinged at the actual centre fold.
          picker.querySelectorAll('.turn-half').forEach(n=>n.remove());
          const still=box('turn-half'),leaf=box('turn-half');
          for(const node of [still,leaf]){
            const img=$('img',old).cloneNode();img.alt='';img.loading='eager';
            node.setAttribute('aria-hidden','true');
            node.append(img);target.append(node);
          }
          const left='inset(0 50% 0 0)',right='inset(0 0 0 50%)';
          still.style.clipPath=forward?left:right;
          leaf.style.clipPath=forward?right:left;
          function turn(node,frames,options){
            const anim=node.animate(frames,{duration:510,easing:glide,...options});
            const done=()=>node.remove();anim.finished.then(done,done);
          }
          turn(still,[{opacity:1},{opacity:0}],{duration:400});
          turn(leaf,[{transform:'perspective(1200px) rotateY(0deg)',filter:'brightness(1)'},{offset:.74,opacity:1},{transform:'perspective(1200px) rotateY('+(forward?-91:91)+'deg)',filter:'brightness(.65)',opacity:0}],{});
        } else if(page==='fold'){
          play(target,[{clipPath:forward?'inset(0 95% 0 0)':'inset(0 0 0 95%)'},{clipPath:'inset(0)'}],500);
        }
      }).observe(picker,{subtree:true,attributeFilter:['hidden']});
    }
  }
  function niufit(){
    const shots=all('#formats .format-pair a');
    const guide=box('format-guide','<div class="explanation" aria-live="polite"></div>');
    $('#formats .format-pair').before(guide);
    const marks=shots.map(a=>{
      const marker=box('poster-focus');marker.setAttribute('aria-hidden','true');a.append(marker);return marker;
    });
    const ranges=[
      [[22,16],[24,15],'长版把原价放在下方。朋友圈版把它移到右侧，年卡价仍然最突出。'],
      [[38,18],[39,18],'赠品和抽奖机会并排放，让读者一眼看到两项福利。'],
      [[69,21],[71,19],'保留奖品图和奖项的对应关系，缩短上下间距。']
    ];
    choices(guide,'比较两版海报的阅读顺序',['年卡价','赠品','奖品'],(i,old,first)=>{
      marks.forEach((mark,j)=>{
        const [top,height]=ranges[i][j];
        mark.style.top=top+'%';mark.style.height=height+'%';
      });
      caption($('.explanation',guide),ranges[i][2],first);
    });
  }
  function zhejiaren(){
    const track=$('#events .trio'),links=all('a',track);
    const strip=box('event-control');
    track.before(strip);track.classList.add('event-reel');
    const go=(i,instant=false)=>{
      const delta=links[i].getBoundingClientRect().left-track.getBoundingClientRect().left;
      track.scrollBy({left:delta,behavior:instant || !moving()?'instant':'smooth'});
    };
    const group=choices(strip,'横向浏览门店活动',['挑战赛','续费','拼团'],(i,old,first)=>{if(!first)go(i)});
    let frame;
    track.addEventListener('scroll',()=>{
      if(frame)return;
      frame=requestAnimationFrame(()=>{
        frame=0;
        const x=track.getBoundingClientRect().left;
        const distances=links.map(link=>Math.abs(link.getBoundingClientRect().left-x));
        const i=distances.indexOf(Math.min(...distances));
        group.buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
      });
    },{passive:true});
    track.addEventListener('keydown',e=>{
      const start=links.indexOf(e.target);
      if(start<0 || !['ArrowLeft','ArrowRight'].includes(e.key) || e.altKey)return;
      e.preventDefault();
      const index=(start+(e.key==='ArrowRight'?1:-1)+links.length)%links.length;
      links[index].focus({preventScroll:true});go(index);
    });
    links.forEach((a,i)=>a.addEventListener('previewselect',()=>go(i,true)));
  }
  function lumina(){
    const host=$('.scene');
    const control=box('lighting','<label for="warmth">页面暖光</label><input id="warmth" type="range" min="0" max="100" value="45"><output for="warmth"></output>');
    host.append(control);
    const range=$('input',control);
    function update(){
      host.style.setProperty('--light',Number(range.value)/100);
      $('output',control).value=range.value+'%';
      range.setAttribute('aria-valuetext',range.value+'%');
    }
    range.addEventListener('input',update);update();
  }
  const cases={space,nachiyue,movie,coffee,wear,'sky-post':post,anniversary,niufit,zhejiaren,lumina};
  pickers();
  cases[page]?.();
})();
