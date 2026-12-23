(() => {
  // Local files can have separate origins, so browsers may ignore the download attribute.
  if (location.protocol === 'file:') {
    const localResume = document.createElement('script');
    localResume.src = '../assets/resume-local.js';
    document.head.append(localResume);
  }

  const nav = document.querySelector('.case-nav');
  if (!nav) return;
  const links = Array.from(nav.querySelectorAll('a[href^="#"]'));
  const sections = links.map(a => document.getElementById(a.hash.slice(1)));
  let current = -1, pending = false;
  function update() {
    pending = false;
    const extent = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    nav.style.setProperty('--progress', Math.max(0, Math.min(1, scrollY / extent)));
    const position = nav.offsetHeight + Math.max(32, innerHeight * .2);
    let active = sections.findLastIndex(section => section && section.getBoundingClientRect().top <= position);
    if (Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 1) active = links.length - 1;
    if (active === current) return;
    links[current]?.removeAttribute('aria-current');
    links[active]?.setAttribute('aria-current', 'location');
    current = active;
  }
  function queue() {
    if (!pending) requestAnimationFrame(update);
    pending = true;
  }
  addEventListener('scroll', queue, { passive:true });
  addEventListener('resize', queue);
  addEventListener('load', queue);
  if (window.ResizeObserver) new ResizeObserver(queue).observe(document.body);
  // Animate each chapter once, preserving the native scroll and every anchor.
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if ('IntersectionObserver' in window && Element.prototype.animate) {
    const reveal = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting) continue;
        reveal.unobserve(target);
        if (reduced.matches || document.documentElement.hasAttribute('data-paused') || target.contains(document.activeElement)) continue;
        const media = target.matches('img,video,figure,.scene,.screens,.board,.picker') ||
          target.querySelector('img,video');
        const frames = [
          { opacity:.1, translate:media ? '0 36px' : '0 21px' },
          { opacity:1, translate:'0 0' }
        ];
        target.animate(frames, {
          duration:media ? 760 : 570, delay:media ? 65 : 0,
          easing:'cubic-bezier(.22,1,.36,1)', fill:'backwards'
        });
      }
    });
    document.querySelectorAll('.chapter > :is(div,figure,h2,p,video,a,ul,ol),.case .next > span')
      .forEach(node => reveal.observe(node));
  }
  update();
})();
