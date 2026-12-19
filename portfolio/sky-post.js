(() => {
  const image = document.getElementById('moment');
  const buttons = Array.from(document.querySelectorAll('.log button'));
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => {
      image.src = 'assets/sky/event' + index + '-1366.png';
      image.alt = '第 ' + (index + 1) + ' 次点击。' + button.dataset.note;
      buttons.forEach(item => item.setAttribute('aria-pressed', String(button===item)));
      document.getElementById('note').textContent = button.dataset.note;
    });
  });
})();
