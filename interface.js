(() => {
  const portfolio = document.querySelector('#work');
  const profile = document.querySelector('#about');
  const navigation = document.querySelectorAll('.view-nav [data-view]');
  const motion = document.querySelector('.motion');

  // Local files can have separate origins, so browsers may ignore the download attribute.
  if (location.protocol === 'file:') {
    const localResume = document.createElement('script');
    localResume.src = 'assets/resume-local.js';
    document.head.append(localResume);
  }

  function updateMotion() {
    const paused = document.documentElement.hasAttribute('data-paused');
    motion.hidden = document.querySelector('#bg').dataset.renderer !== 'gpu';
    motion.classList.toggle('paused', paused);
    motion.title = paused ? '播放动效' : '暂停动效';
    motion.setAttribute('aria-label', motion.title);
  }

  motion.addEventListener('click', () => {
    document.documentElement.toggleAttribute('data-paused');
    document.dispatchEvent(new Event('motionchange'));
    updateMotion();
  });

  function showView() {
    const about = location.hash === '#about';
    portfolio.hidden = about;
    profile.hidden = !about;
    document.querySelector('.skip').hidden = about;
    const current = about ? 'profile' : 'portfolio';
    for (const link of navigation) {
      if (link.dataset.view === current) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    if (about) {
      profile.scrollTop = 0;
      if (document.activeElement === document.body) {
        document.querySelector('#profile-name').focus({ preventScroll: true });
      }
    } else if (location.hash === '#work') {
      portfolio.scrollTop = 0;
    }
  }

  document.addEventListener('rendererchange', updateMotion);
  window.addEventListener('hashchange', showView);
  updateMotion();
  showView();
})();
