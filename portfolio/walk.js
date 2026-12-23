(() => {
  const steps = [
    ['home', '从首页开始', '先从搜索框说说你喜欢的味道。', '搜索低酸'],
    ['search', '看低酸的三种选择', '想要一点奶香和甜味，选第一杯燕麦拿铁。', '看燕麦拿铁'],
    ['detail', '读推荐理由', '低酸、微甜、奶感平衡。燕麦本身的轻微甜感，正好符合这次的偏好。', '进入定制'],
    ['custom', '确认杯型和温度', '杯型、温度和咖啡豆分组展示，继续往下看浓缩份数。', '查看浓缩份数'],
    ['shots', '检查浓缩份数', '示例选了两份浓缩和燕麦奶。原型中加一份浓缩，价格会从 43 元变成 47 元。', '按两份加购'],
    ['cart', '核对购物车', '购物车已有一件商品，接下来核对门店和订单。', '去结算'],
    ['pay', '确认示例订单', '示例金额为 43 元。这里仅展示支付流程。', '模拟付款'],
    ['done', '查看取餐时间', '页面显示预计取餐时间和饮品信息，继续查看制作进度。', '查看订单'],
    ['order', '找到刚才的订单', '燕麦拿铁正在制作，页面显示预计 8 分钟后可取。', '重新体验']
  ];
  const prev = document.querySelector('#prev-step');
  const next = document.querySelector('#next-step');
  const frame = document.querySelector('#walk-frame');
  const picture = frame.querySelector('img');
  let index = 0;
  const phases = [['选口味',0],['调配方',3],['确认订单',5],['查订单',8]];
  const jumps = phases.map(([name, step]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name;
    button.addEventListener('click', () => show(step));
    document.getElementById('walk-phases').append(button);
    return button;
  });
  function markPhase() {
    const active = phases.findLastIndex(([,start]) => start <= index);
    jumps.forEach((button,i) => button.setAttribute('aria-pressed', String(i === active)));
  }
  markPhase();
  function show(i) {
    const direction = i < index ? -1 : 1;
    index = i;
    markPhase();
    document.querySelector('.walk-meter').style.setProperty('--fraction', (i + 1) / steps.length);
    if (!document.documentElement.hasAttribute('data-paused') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      picture.getAnimations().forEach(animation => animation.cancel());
      picture.animate([{ transform: 'translateX(' + direction*12 + '%)', opacity: .3 },
        { transform: 'none', opacity: 1 }], {duration:280, easing:'cubic-bezier(.2,.78,.25,1)'});
    }
    const [name, title, note, action] = steps[i];
    document.querySelector('#step-title').textContent = String(i + 1).padStart(2, '0') + ' / 09　' + title;
    document.querySelector('#step-note').textContent = note;
    picture.alt = frame.dataset.preview = title;
    picture.src = frame.href = 'assets/mini/coffee-' + name + '.jpg';
    prev.disabled = i === 0;
    next.textContent = action + (i === steps.length - 1 ? ' ↻' : ' →');
    if (prev.disabled && document.activeElement === prev) next.focus({preventScroll:true});
  }
  prev.addEventListener('click', () => show(Math.max(0, index - 1)));
  next.addEventListener('click', () => show((index + 1) % steps.length));
  document.querySelector('.walk-controls').hidden = false;
})();
