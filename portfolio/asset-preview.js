(() => {
  if (!window.HTMLDialogElement?.prototype.showModal) return;
  const preview = document.createElement('dialog');
  preview.className = 'asset-preview';
  preview.setAttribute('aria-labelledby', 'asset-preview-title');
  preview.innerHTML = `
    <div class="viewer-bar">
      <form method="dialog"><button class="viewer-control" autofocus>← 返回项目</button></form>
      <h2 id="asset-preview-title"></h2>
      <button class="viewer-control" type="button" data-full-size disabled>查看原尺寸</button>
    </div>
    <div class="asset-preview-body" tabindex="0" aria-label="图片预览，可滚动查看">
      <img alt="">
    </div>
    <div class="preview-pages" hidden>
      <button type="button" class="viewer-control" data-step="-1">← 上一张</button>
      <output aria-live="polite"></output>
      <button type="button" class="viewer-control" data-step="1">下一张 →</button>
    </div>`;
  document.body.append(preview);
  const title = preview.querySelector('h2');
  const viewport = preview.querySelector('.asset-preview-body');
  const picture = preview.querySelector('img');
  const zoom = preview.querySelector('[data-full-size]');
  const pages = preview.querySelector('.preview-pages');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let opener, gallery, index, swipe, drag;
  const cue = document.createElement('span');
  cue.className = 'pan-cue';
  cue.setAttribute('aria-hidden', 'true');
  cue.textContent = 'DRAG';
  cue.hidden = true;
  preview.append(cue);
  picture.draggable = false;
  const motion = () => !reduced.matches && !document.documentElement.hasAttribute('data-paused');
  const pannable = () => viewport.classList.contains('is-full-size') &&
    (viewport.scrollHeight > viewport.clientHeight || viewport.scrollWidth > viewport.clientWidth);
  function endPan() {
    cue.hidden = true;
    if (drag && viewport.hasPointerCapture(drag.id)) viewport.releasePointerCapture(drag.id);
    viewport.classList.remove('dragging');
    drag = null;
  }
  viewport.addEventListener('pointerdown', e => {
    if (e.button || e.pointerType !== 'mouse' || e.target !== picture || !pannable()) return;
    e.preventDefault();
    cue.hidden = true;
    drag = {id:e.pointerId, x:e.clientX+viewport.scrollLeft, y:e.clientY+viewport.scrollTop};
    viewport.setPointerCapture(e.pointerId);
    viewport.classList.add('dragging');
  });
  viewport.addEventListener('pointermove', e => {
    if (drag && drag.id === e.pointerId) {
      viewport.scrollTo({left:drag.x-e.clientX,top:drag.y-e.clientY,behavior:'instant'});
      return;
    }
    cue.hidden = e.target !== picture || e.pointerType !== 'mouse' || !motion() || !pannable();
    if (cue.hidden) return;
    const rect = preview.getBoundingClientRect();
    const x = Math.min(rect.width-72, e.clientX-rect.left+18);
    const y = Math.min(rect.height-40, e.clientY-rect.top+16);
    cue.style.transform = 'translate3d('+x+'px,'+y+'px,0)';
  });
  viewport.addEventListener('pointerleave', () => { cue.hidden = true; });
  for (const type of ['pointerup','pointercancel','lostpointercapture']) viewport.addEventListener(type, endPan);
  reduced.addEventListener('change',endPan);

  function display(delta = 0) {
    endPan();
    index = (index + delta + gallery.length) % gallery.length;
    const link = gallery[index];
    viewport.classList.remove('is-full-size');
    zoom.textContent = '查看原尺寸';
    zoom.disabled = true;
    title.textContent = link.dataset.preview;
    picture.alt = link.querySelector('img')?.alt || link.dataset.preview;
    picture.src = link.href;
    if (picture.complete && picture.naturalWidth) zoom.disabled = false;
    pages.hidden = gallery.length === 1;
    pages.querySelector('output').textContent = (index + 1) + ' / ' + gallery.length;
    viewport.scrollTo({top:0,left:0,behavior:'instant'});
    if (delta && motion()) {
      picture.getAnimations().forEach(animation => animation.cancel());
      picture.animate([{opacity:.35,transform:'translateX('+delta * 18+'px)'},{opacity:1,transform:'none'}],
        {duration:235,easing:'ease-out'});
    }
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-preview]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = link;
    const group = link.closest('[data-gallery], .movie-board-grid, .gallery, .screens');
    gallery = group ? [...group.querySelectorAll('a[data-preview]')] : [link];
    index = gallery.indexOf(link);
    display();
    preview.showModal();
  });
  pages.addEventListener('click', event => {
    const button = event.target.closest('[data-step]');
    if (button) display(Number(button.dataset.step));
  });
  preview.addEventListener('keydown', event => {
    if (gallery.length < 2 || viewport.classList.contains('is-full-size') || event.altKey || event.metaKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      display(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  viewport.addEventListener('touchstart', event => {
    swipe = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  viewport.addEventListener('touchend', event => {
    if (!swipe || gallery.length < 2 || viewport.classList.contains('is-full-size')) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - swipe.clientX, dy = end.clientY - swipe.clientY;
    swipe = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) display(dx < 0 ? 1 : -1);
  }, {passive:true});
  picture.addEventListener('load', () => { zoom.disabled = false; });
  zoom.addEventListener('click', () => {
    endPan();
    const bounds = viewport.getBoundingClientRect();
    const image = picture.getBoundingClientRect();
    const centerX = bounds.left + viewport.clientWidth / 2;
    const centerY = bounds.top + viewport.clientHeight / 2;
    const imageX = (centerX - image.left) / image.width;
    const imageY = (centerY - image.top) / image.height;
    const fullSize = viewport.classList.toggle('is-full-size');
    const resized = picture.getBoundingClientRect();
    viewport.scrollBy({left:resized.left+resized.width*imageX-centerX,
      top:resized.top+resized.height*imageY-centerY,behavior:'instant'});
    zoom.textContent = fullSize ? '适合窗口' : '查看原尺寸';
  });
  preview.addEventListener('close', () => {
    endPan();
    picture.removeAttribute('src');
    if (opener?.closest('[data-picker]')) {
      opener = gallery[index];
      opener.dispatchEvent(new Event('previewselect'));
    }
    opener?.focus({preventScroll:true});
  });
})();
