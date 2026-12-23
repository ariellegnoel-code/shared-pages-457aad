// The daylight page: scrolling from night into day, the three waves, and quiet reveals.
const dialog = document.querySelector('dialog'), open = document.querySelector('#open'), main = document.querySelector('main');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const ease = t => (t = Math.min(1, Math.max(0, t)), t * t * (3 - 2 * t));
const mix = (a, b, t) => a + (b - a) * t;

// Scrolling or swiping up on the night opens the daylight, the same as the button.
let pull = 0, from = null, shut = 0;
const enter = () => { if (!dialog.open && main.matches('.lit,.fallback') && performance.now() - shut > 1400) { pull = 0; open.click(); } };
addEventListener('wheel', e => { if (dialog.open) return; pull = Math.max(0, pull + e.deltaY); if (pull > 90) enter(); }, { passive: true });
main.addEventListener('touchstart', e => { from = dialog.open ? null : e.touches[0].clientY; }, { passive: true });
main.addEventListener('touchend', e => { if (from !== null && from - e.changedTouches[0].clientY > 60) enter(); from = null; }, { passive: true });

// The three lines of the mark open into the three parts of GodWave.
const waves = document.querySelector('.waves'), stage = waves.querySelector('.stage');
const lines = [...stage.querySelectorAll('path')], rows = [...stage.querySelectorAll('li')];
let frame;
function draw(now) {
  frame = dialog.open ? requestAnimationFrame(draw) : 0;
  const box = waves.getBoundingClientRect(), W = stage.clientWidth, H = stage.clientHeight;
  if (box.bottom < 0 || box.top > H) return;
  const run = box.height - H, t = still.matches || run <= 0 ? 1 : ease((-box.top / run - .06) / .56);
  const small = Math.min(300, W * .56), span = mix(small, W + 40, t), left = (W - span) / 2;
  const turns = mix(1, W > 760 ? 2 : 1.25, t), amp = mix(small * .085, Math.min(15, H * .018), t);
  const drift = still.matches ? 0 : now * .0007;
  lines.forEach((line, i) => {
    const end = rows[i].offsetTop + rows[i].parentNode.offsetTop + rows[i].offsetHeight - 14;
    const y = mix(H / 2 + (i - 1) * small * .16, end, t);
    let d = '';
    for (let k = 0; k <= 96; k++) {
      const u = k / 96;
      d += (k ? 'L' : 'M') + (left + u * span).toFixed(1) + ' ' + (y - amp * Math.sin(u * turns * 2 * Math.PI - (drift + i * .9) * t)).toFixed(1);
    }
    line.setAttribute('d', d);
    line.setAttribute('stroke-width', mix(small * .046, 1.4, t).toFixed(2));
    rows[i].style.setProperty('--o', still.matches ? 1 : ease((t - .62 - i * .06) / .26).toFixed(3));
  });
}

const seen = new IntersectionObserver(all => all.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); seen.unobserve(e.target); } }), { root: dialog, rootMargin: '0px 0px -12% 0px' });
const quiet = [...dialog.querySelectorAll('.say .big,.feature img,.feature>div>*,.work li,.turn .big,.end>*')];
quiet.forEach(el => { el.classList.add('hush'); el.style.setProperty('--i', el.closest('.feature>div,.end') ? [...el.parentNode.children].indexOf(el) : 0); });

new MutationObserver(() => {
  cancelAnimationFrame(frame);
  if (!dialog.open) { shut = performance.now(); return; }
  dialog.scrollTop = 0;
  quiet.forEach(el => { el.classList.remove('seen'); seen.observe(el); });
  frame = requestAnimationFrame(draw);
}).observe(dialog, { attributes: true, attributeFilter: ['open'] });
