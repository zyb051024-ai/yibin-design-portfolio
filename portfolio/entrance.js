// Decide before the first paint, including when the site is opened from disk.
(() => {
  const root = document.documentElement;
  try {
    if (sessionStorage.getItem('yibin-still') === '1') root.setAttribute('data-paused','');
  } catch {}
  if (location.protocol === 'file:') return;
  const optIn = document.createElement('style');
  optIn.media = '(prefers-reduced-motion: no-preference)';
  optIn.textContent = '@view-transition { navigation: auto; }';
  function sync() {
    if (root.hasAttribute('data-paused')) optIn.remove();
    else if (!optIn.isConnected) document.head.append(optIn);
  }
  sync();
  document.addEventListener('motionchange',sync);
})();
