// Impact page: turn an amount into whole units of each item. Anything the amount cannot fully cover stays hidden.
(() => {
  const STOPS = [50, 100, 250, 500, 1000, 2500, 5000, 10000];
  const range = document.getElementById('reachRange');
  const out = document.getElementById('reachAmount');
  const items = [...document.querySelectorAll('#reachList li')];
  const money = (n) => '$' + n.toLocaleString('en-US');
  const show = () => {
    const amount = STOPS[+range.value];
    out.textContent = money(amount);
    range.setAttribute('aria-valuetext', money(amount));
    items.forEach((li) => {
      const n = Math.floor(amount / +li.dataset.cost);
      li.hidden = n === 0;
      li.querySelector('b').textContent = n.toLocaleString('en-US');
      li.querySelector('span').textContent = n === 1 ? li.dataset.one : li.dataset.many;
    });
  };
  range.addEventListener('input', show);
  show();
})();
