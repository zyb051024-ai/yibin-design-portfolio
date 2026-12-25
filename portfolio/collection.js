// Keep the original image links available when scripts are disabled.
for (const set of document.querySelectorAll('[data-picker]')) {
  const plates = [...set.querySelectorAll('a[data-preview]')];
  const section = set.closest('section');
  const controls = document.createElement('div');
  controls.className = 'plate-controls';
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', set.dataset.picker);
  const keys = plates.map(plate => section.id + '-' + plate.getAttribute('href').split('/').pop().split('.')[0]);
  const buttons = plates.map((plate, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = plate.dataset.label;
    button.addEventListener('click', () => select(index));
    plate.addEventListener('previewselect', () => select(index));
    controls.append(button);
    return button;
  });

  function select(index, updateURL = true) {
    plates.forEach((plate, i) => {
      plate.hidden = index !== i;
      buttons[i].setAttribute('aria-pressed', String(i === index));
    });
    if (updateURL) history.replaceState(history.state, '', '#' + keys[index]);
  }

  function restore() {
    const index = keys.indexOf(location.hash.slice(1));
    if (index < 0) return;
    select(index, false);
    section.scrollIntoView({behavior:'instant'});
  }

  set.prepend(controls);
  select(0, false);
  window.addEventListener('hashchange', restore);
  window.addEventListener('load', restore);
}
